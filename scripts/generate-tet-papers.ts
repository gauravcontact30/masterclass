/**
 * Writes the full-length TET and Super TET year papers (lib/competitive-exams/tet-papers.ts) with Claude.
 *
 *   npm run exams:tet-papers -- [--only ctet-2026-p1,super-tet-2026] [--model claude-sonnet-5-5] [--effort medium]
 *                                [--concurrency 6] [--max-cost 95] [--dry-run]
 *
 * One call writes one section of one paper, in Hindi and English. A second call solves the same questions without
 * their answers; a question stays only when that solve picks the same option, is confident and finds no problem with
 * it, so a paper never shows an answer two independent solves disagree on. Questions that fail are written again (up
 * to three rounds). A section is saved under content/exams/tet-papers/parts as soon as it is complete, so a stopped
 * run resumes where it left off; a paper whose sections are all complete is assembled into
 * content/exams/tet-papers/<id>.json, and lib/server/tet-paper-files.ts (loaders) and lib/competitive-exams/tet-papers-ready.ts
 * (ids for the page) are rewritten to list every assembled paper.
 */
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { balance, TET_PAPERS, type TetPaperFile, type TetPaperMeta, type TetQuestion, type TetSection } from "../lib/competitive-exams/tet-papers";

/* ---------------- Arguments ---------------- */
const argv = process.argv.slice(2);
const flag = (name: string) => argv.includes(`--${name}`);
const option = (name: string) => { const at = argv.indexOf(`--${name}`); return at >= 0 ? argv[at + 1] : undefined; };
const only = option("only")?.split(",").map(s => s.trim()).filter(Boolean);
const model = option("model") ?? "claude-sonnet-5-5";
const effort = option("effort") ?? "medium";
const concurrency = Number(option("concurrency") ?? 6);
const maxCost = Number(option("max-cost") ?? 95);
const dryRun = flag("dry-run");
const PRICES: Record<string, [number, number]> = { "claude-opus-5-5": [4, 20], "claude-sonnet-5-5": [3, 15], "claude-haiku-5-5": [1, 5] };
const [priceIn, priceOut] = PRICES[model] ?? [4, 20];

const outDir = join(process.cwd(), "content", "exams", "tet-papers");
const partsDir = join(outDir, "parts");
const reportPath = join(process.cwd(), "content", "exams", "report-tet-papers.jsonl");
const filesModule = join(process.cwd(), "lib", "server", "tet-paper-files.ts");
const readyModule = join(process.cwd(), "lib", "competitive-exams", "tet-papers-ready.ts");
const ROUNDS = 3;

/* ---------------- Shapes ---------------- */
const draftSchema = z.object({
  passages: z.array(z.object({ text: z.string().min(40), textHi: z.string().min(40) })),
  questions: z.array(z.object({
    topic: z.string().min(1), passage: z.number().int(), q: z.string().min(3), qHi: z.string().min(3),
    options: z.array(z.string().min(1)).length(4), optionsHi: z.array(z.string().min(1)).length(4),
    correct: z.number().int().min(0).max(3), why: z.string().min(5), whyHi: z.string().min(5),
  })).min(1),
});
type Draft = z.infer<typeof draftSchema>;
const solveSchema = z.object({ answers: z.array(z.object({ n: z.number().int(), answer: z.number().int().min(-1).max(3), confident: z.boolean(), problem: z.string() })) });
/** A finished section: its questions with passage indexes into its own passages. */
type Part = { passages: Draft["passages"]; questions: Draft["questions"] };

const str = { type: "string" }, int = { type: "integer" };
const obj = (properties: Record<string, unknown>) => ({ type: "object", additionalProperties: false, required: Object.keys(properties), properties });
const DRAFT_JSON = obj({
  passages: { type: "array", items: obj({ text: str, textHi: str }) },
  questions: { type: "array", items: obj({ topic: str, passage: int, q: str, qHi: str, options: { type: "array", items: str }, optionsHi: { type: "array", items: str }, correct: int, why: str, whyHi: str }) },
});
const SOLVE_JSON = obj({ answers: { type: "array", items: obj({ n: int, answer: int, confident: { type: "boolean" }, problem: str }) } });

/* ---------------- Prompts ---------------- */
const SYSTEM = `You write practice questions for Indian teacher eligibility and recruitment exams (CTET, UPTET and UP Super TET), for a study platform whose students read them in Hindi or English. Every question has exactly one correct option that any subject expert would agree on. Use only facts you are certain of; when unsure of a fact, choose another question. Write original questions and passages: never copy a question from a real exam paper. Answer with one JSON object and nothing else.`;

function languageRule(section: TetSection) {
  if (section.language === "hi") return "This is the Hindi language section: write every field in Hindi (Devanagari), and repeat exactly the same text in qHi, optionsHi, whyHi and textHi.";
  if (section.language === "en") return "This is the English language section: write every field in English, and repeat exactly the same text in qHi, optionsHi, whyHi and textHi (Hindi-medium candidates also take this section in English).";
  if (section.language === "mixed") return "This is the language section: write Hindi questions in Hindi, English questions in English and Sanskrit questions in Sanskrit with Hindi instructions, and repeat exactly the same text in qHi, optionsHi, whyHi and textHi.";
  return "Write q, options and why in clear, simple English, and qHi, optionsHi and whyHi as the same question in natural Hindi (Devanagari) as Hindi-medium exam papers write it, keeping the usual Hindi terms (for example बाल विकास, आकलन, समावेशी शिक्षा) and names (पियाजे, वाइगोत्स्की, कोहलबर्ग). The Hindi must mean exactly the same, with the options in the same order.";
}

function writePrompt(paper: TetPaperMeta, section: TetSection, n: number, avoid: string[]) {
  const passages = section.language === "hi" || section.language === "en";
  return `Write ${n} multiple-choice questions for the "${section.name}" section of a practice paper in the pattern of ${paper.title}.
Cover: ${section.topics}.${n < section.count ? ` (These ${n} replace questions that failed a check, so spread them over the topics as the section would.)` : ""}
Level and style: as in real ${paper.series} papers of about ${paper.year}${paper.level ? ` (Paper ${paper.level}, for teachers of Classes ${paper.level === 1 ? "1 to 5" : "6 to 8"})` : ""}: direct, unambiguous stems; pedagogy questions about real classroom situations.

Rules:
- Exactly 4 options, one of them correct; the wrong ones plausible. Spread the correct option evenly over the four positions (correct is its index, 0 to 3).
- No "all of the above" or "none of the above", no trick wording, no two options that are both defensible.
- why: one or two sentences on why the answer is right.
- topic: a short English label for the subtopic, such as "Piaget's stages" or "Fractions".
- ${languageRule(section)}
- ${passages ? `Unseen passages and poems: write each one yourself (a prose passage of 150 to 250 words; a poem of 8 to 14 lines), put it once in passages, and give each question on it that passage's index (from 0) in passage. Other questions have passage -1.` : "This section has no passages: return passages as an empty list and passage -1 on every question."}
- Do not repeat or closely paraphrase any of these questions from our other papers:
${avoid.length ? avoid.map(s => `  • ${s}`).join("\n") : "  (none yet)"}`;
}

function solvePrompt(part: Part) {
  const passages = part.passages.map((p, i) => `Passage ${i}:\n${p.text}`).join("\n\n");
  const questions = part.questions.map((q, i) => `${i + 1}.${q.passage >= 0 ? ` (Passage ${q.passage})` : ""} ${q.q}\n${q.options.map((o, j) => `   ${"ABCD"[j]}. ${o}`).join("\n")}`).join("\n");
  return `${passages ? `${passages}\n\n` : ""}Solve each question on your own, as an expert examiner would. For each, give n (its number), answer (0 for A to 3 for D), confident (false if you are not sure), and problem: an empty string if the question is sound, otherwise one sentence on what is wrong (no correct option, more than one defensible option, a factual error, or unclear wording). Use answer -1 when no option is correct.

${questions}`;
}

/* ---------------- Calls ---------------- */
type Usage = { input: number; output: number; cost: number };
const client = new Anthropic({ maxRetries: 6 });
async function call(system: string, prompt: string, schema: object, maxTokens: number): Promise<{ raw: unknown; usage: Usage }> {
  const params = {
    model, max_tokens: maxTokens, system, thinking: { type: "adaptive" },
    messages: [{ role: "user", content: prompt }],
    output_config: { effort, format: { type: "json_schema", schema } },
  } as unknown as Anthropic.MessageStreamParams;
  const response = await client.messages.stream(params).finalMessage();
  const usage = { input: response.usage.input_tokens, output: response.usage.output_tokens, cost: 0 };
  usage.cost = (usage.input * priceIn + usage.output * priceOut) / 1e6;
  const text = response.content.flatMap(block => block.type === "text" ? [block.text] : []).join("");
  let raw: unknown = null;
  try { raw = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)); } catch {}
  return { raw, usage };
}

/** Drops questions that point at a missing passage, and passages no question uses. */
function tidy(part: Part): Part {
  const questions = part.questions.filter(q => q.passage < part.passages.length && q.passage >= -1);
  const used = [...new Set(questions.filter(q => q.passage >= 0).map(q => q.passage))].sort((a, b) => a - b);
  const index = new Map(used.map((old, i) => [old, i]));
  return { passages: used.map(i => part.passages[i]), questions: questions.map(q => ({ ...q, passage: q.passage >= 0 ? index.get(q.passage)! : -1 })) };
}
/** Appends `more` to `part`, moving its passage indexes past part's. */
const merge = (part: Part, more: Part): Part => ({
  passages: [...part.passages, ...more.passages],
  questions: [...part.questions, ...more.questions.map(q => ({ ...q, passage: q.passage >= 0 ? q.passage + part.passages.length : -1 }))],
});

/** Writes and checks one section until it has its full count of questions that passed, or the rounds run out. */
async function writeSection(paper: TetPaperMeta, index: number, avoid: () => string[]): Promise<{ part: Part | null; usage: Usage; dropped: string[] }> {
  const section = paper.sections[index];
  const usage: Usage = { input: 0, output: 0, cost: 0 };
  const add = (u: Usage) => { usage.input += u.input; usage.output += u.output; usage.cost += u.cost; };
  const dropped: string[] = [];
  let kept: Part = { passages: [], questions: [] };
  for (let round = 0; round < ROUNDS && kept.questions.length < section.count; round++) {
    const need = section.count - kept.questions.length;
    const written = await call(SYSTEM, writePrompt(paper, section, need, [...avoid(), ...kept.questions.map(q => q.q.slice(0, 110))]), DRAFT_JSON, 32000);
    add(written.usage);
    const parsed = draftSchema.safeParse(written.raw);
    if (!parsed.success) { dropped.push(`round ${round + 1}: unreadable reply (${parsed.error.issues[0]?.path.join(".")} ${parsed.error.issues[0]?.message})`); continue; }
    const fresh = tidy({ passages: parsed.data.passages, questions: parsed.data.questions.slice(0, need) });
    const solved = await call("You are an expert examiner for Indian teacher eligibility tests. Answer with one JSON object and nothing else.", solvePrompt(fresh), SOLVE_JSON, 16000);
    add(solved.usage);
    const check = solveSchema.safeParse(solved.raw);
    if (!check.success) { dropped.push(`round ${round + 1}: unreadable solve`); continue; }
    const verdict = new Map(check.data.answers.map(a => [a.n, a]));
    const pass = fresh.questions.filter((q, i) => {
      const v = verdict.get(i + 1);
      const ok = v && v.answer === q.correct && v.confident && !v.problem.trim();
      if (!ok) dropped.push(`${q.q.slice(0, 80)} — ${v ? (v.problem.trim() || (v.answer !== q.correct ? `solve picked ${"ABCD"[v.answer] ?? "none"}, key ${"ABCD"[q.correct]}` : "not confident")) : "not solved"}`);
      return ok;
    });
    kept = merge(kept, tidy({ passages: fresh.passages, questions: pass }));
  }
  return { part: kept.questions.length >= section.count ? { passages: kept.passages, questions: kept.questions.slice(0, section.count) } : null, usage, dropped };
}

/* ---------------- Files ---------------- */
const partPath = (paper: TetPaperMeta, index: number) => join(partsDir, `${paper.id}--${index}.json`);
const readJson = <T,>(path: string): T | null => { try { return JSON.parse(readFileSync(path, "utf8")) as T; } catch { return null; } };

function assemble(paper: TetPaperMeta): boolean {
  const parts = paper.sections.map((_, i) => readJson<Part>(partPath(paper, i)));
  if (parts.some(p => !p)) return false;
  const passages: TetPaperFile["passages"] = [];
  const questions: TetQuestion[] = [];
  parts.forEach((part, section) => {
    const offset = passages.length;
    passages.push(...part!.passages);
    for (const q of part!.questions) questions.push({ id: `${paper.id}-${questions.length + 1}`, section, topic: q.topic, ...(q.passage >= 0 ? { passage: q.passage + offset } : {}),
      q: q.q, qHi: q.qHi, options: q.options, optionsHi: q.optionsHi, correct: q.correct, why: q.why, whyHi: q.whyHi });
  });
  const file: TetPaperFile = { ...paper, passages, questions: balance(questions, paper.id), model, writtenAt: new Date().toISOString() };
  writeFileSync(join(outDir, `${paper.id}.json`), `${JSON.stringify(file)}\n`);
  paper.sections.forEach((_, i) => rmSync(partPath(paper, i), { force: true }));
  return true;
}

function writeFilesModule() {
  const ids = TET_PAPERS.map(p => p.id).filter(id => existsSync(join(outDir, `${id}.json`)));
  const lines = ids.map(id => `  ${JSON.stringify(id)}: () => import("@/content/exams/tet-papers/${id}.json").then(m => m.default as unknown as TetPaperFile),`);
  writeFileSync(filesModule, `// Generated by scripts/generate-tet-papers.ts: do not edit by hand.
// One loader per written paper in content/exams/tet-papers, so a paper is read only when it is asked for.
import "server-only";
import type { TetPaperFile } from "@/lib/competitive-exams/tet-papers";

export const TET_PAPER_FILES: Record<string, () => Promise<TetPaperFile>> = {
${lines.join("\n")}
};
`);
  // The page lists only papers that are written (client-safe: ids only, no questions).
  writeFileSync(readyModule, `// Generated by scripts/generate-tet-papers.ts: do not edit by hand.
/** The TET year papers written so far (content/exams/tet-papers), which the Sample Papers tab lists. */
export const READY_TET_PAPERS: string[] = ${JSON.stringify(ids)};
`);
  return ids.length;
}

/* ---------------- Run ---------------- */
async function main() {
  mkdirSync(partsDir, { recursive: true });
  if (flag("rebalance")) {
    for (const paper of TET_PAPERS) {
      const path = join(outDir, `${paper.id}.json`), file = readJson<TetPaperFile>(path);
      if (file) { writeFileSync(path, `${JSON.stringify({ ...file, questions: balance(file.questions, paper.id) })}
`); console.log(`rebalanced ${paper.id}`); }
    }
    writeFilesModule();
    return;
  }
  const papers = TET_PAPERS.filter(p => !only || only.includes(p.id)).filter(p => !existsSync(join(outDir, `${p.id}.json`)));
  // Questions already written, by section name, so a new paper does not repeat them.
  const stems = new Map<string, string[]>();
  const remember = (name: string, qs: string[]) => stems.set(name, [...(stems.get(name) ?? []), ...qs]);
  for (const file of readdirSync(outDir).filter(f => f.endsWith(".json"))) {
    const paper = readJson<TetPaperFile>(join(outDir, file));
    paper?.questions.forEach(q => remember(paper.sections[q.section].name, [q.q.slice(0, 110)]));
  }
  for (const paper of TET_PAPERS) paper.sections.forEach((s, i) => { const part = readJson<Part>(partPath(paper, i)); if (part) remember(s.name, part.questions.map(q => q.q.slice(0, 110))); });

  const queue = papers.flatMap(paper => paper.sections.map((section, index) => ({ paper, section, index }))).filter(w => !existsSync(partPath(w.paper, w.index)));
  const questionCount = queue.reduce((sum, w) => sum + w.section.count, 0);
  console.log(`tet papers: ${papers.length} to write, ${queue.length} sections, ${questionCount} questions with ${model} (effort ${effort}), stop at $${maxCost}`);
  if (dryRun) { for (const p of papers) console.log(`  ${p.id}: ${p.sections.reduce((s, x) => s + x.count, 0)} questions`); return; }

  const totals = { ok: 0, short: 0, error: 0, cost: 0 };
  let next = 0, stop = false;
  const worker = async () => {
    while (!stop && next < queue.length) {
      if (totals.cost >= maxCost) { stop = true; console.log(`Stopping: spent $${totals.cost.toFixed(2)} of the $${maxCost} cap.`); break; }
      const { paper, section, index } = queue[next++];
      const label = `${paper.id} › ${section.name}`;
      const at = new Date().toISOString();
      try {
        // The 80 most recent questions of this section kind from other papers (a longer list costs more and helps little).
        const { part, usage, dropped } = await writeSection(paper, index, () => (stems.get(section.name) ?? []).slice(-80));
        totals.cost += usage.cost;
        if (part) { writeFileSync(partPath(paper, index), JSON.stringify(part)); remember(section.name, part.questions.map(q => q.q.slice(0, 110))); totals.ok++; }
        else totals.short++;
        appendFileSync(reportPath, `${JSON.stringify({ at, paper: paper.id, section: section.name, status: part ? "ok" : "short", dropped, usage })}\n`);
        console.log(`${part ? "✓" : "✗"} ${label}  ${dropped.length} dropped  $${usage.cost.toFixed(3)}`);
        if (part && assemble(paper)) console.log(`■ ${paper.id} assembled`);
      } catch (failure) {
        totals.error++;
        const message = failure instanceof Error ? failure.message : String(failure);
        appendFileSync(reportPath, `${JSON.stringify({ at, paper: paper.id, section: section.name, status: "error", reason: message.slice(0, 300) })}\n`);
        console.log(`! ${label}  ${message.slice(0, 160)}`);
        if (/credit balance|authentication|invalid x-api-key|output_config|json_schema|invalid_request/i.test(message)) stop = true;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, worker));
  const written = writeFilesModule();
  console.log(`\n${totals.ok} sections written, ${totals.short} short, ${totals.error} errors — $${totals.cost.toFixed(2)}. ${written} papers ready.`);
  if (stop) process.exitCode = 1;
}

main();
