/**
 * Write the Hard and Complex code examples of every API in the landing API Studio's catalog (user request 2026-12-03),
 * so each API has Simple, Hard and Complex like the Next.js 16 deep dives. Simple is the card's own example.
 *
 * Per API, Claude reads the verified official card (content/official/api/<package>.json: summary, syntax, parameters,
 * return value, gotchas and the official example) and writes the two levels from it, nothing else: no web search, so a
 * call is cheap. checkExamples (lib/api-studio/example-levels.ts) rejects a draft that does not use the API, leaves
 * code unfinished, or whose Complex level is not a real multi-file project. Accepted examples land in
 * content/official/api-examples/<package>.json, which lib/server/api-examples.ts reads at request time, so the site
 * shows them without a rebuild.
 *
 * Resumable: APIs already written are skipped, and so are the ones the report shows were rejected (--retry-rejected
 * retries them). Every outcome and its token cost is appended to --report, and a total is printed at the end.
 *
 *   npm run official:examples -- --dry-run                          # the work per package and an estimated cost, no calls
 *   npm run official:examples -- --packages nextjs --limit 5        # a pilot of five
 *   npm run official:examples -- --packages react --only useState   # one API
 *   npm run official:examples -- --names-file names.json          # only these: { "<package>": ["<name>", …] }
 *   npm run official:examples -- --model claude-sonnet-5-5          # a cheaper model
 *
 * Needs ANTHROPIC_API_KEY. --concurrency (default 4) caps APIs in flight.
 */
import { appendFileSync, existsSync, mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import Anthropic from "@anthropic-ai/sdk";
import { API_PACKAGES } from "../lib/api-docs";
import { API_DETAILS } from "../lib/api-docs-details";
import { officialCardSchema, officialSlug, type OfficialCard } from "../lib/official-content/card";
import { apiExamplesDraftSchema, checkExamples, type ApiExamples } from "../lib/api-studio/example-levels";

/* ---------------- Arguments ---------------- */
const argv = process.argv.slice(2);
const flag = (name: string) => argv.includes(`--${name}`);
const option = (name: string) => { const at = argv.indexOf(`--${name}`); return at >= 0 ? argv[at + 1] : undefined; };
const list = (name: string) => option(name)?.split(",").map(item => item.trim()).filter(Boolean);

const model = option("model") ?? "claude-opus-5-5";
const effort = option("effort") ?? "medium";
const concurrency = Number(option("concurrency") ?? 4);
const limit = option("limit") ? Number(option("limit")) : Infinity;
const only = list("only"), packages = list("packages");
/** --names-file: a JSON object of package id → the API names to write, for a run scoped to an approved list. */
const namesFile = option("names-file");
const allowed = namesFile ? JSON.parse(readFileSync(namesFile, "utf8")) as Record<string, string[]> : undefined;
const allowedSets = allowed ? new Map(Object.entries(allowed).map(([id, names]) => [officialSlug(id), new Set(names)])) : undefined;
const dryRun = flag("dry-run"), retryRejected = flag("retry-rejected");
const cardsDir = join(process.cwd(), "content", "official", "api");
const outDir = join(process.cwd(), "content", "official", "api-examples");
const reportPath = option("report") ?? join(process.cwd(), "content", "official", "report-api-examples.jsonl");
/** USD per million tokens; override with --price-in / --price-out. */
const PRICES: Record<string, [number, number]> = { "claude-opus-5-5": [4, 20], "claude-opus-5": [5, 25], "claude-sonnet-5-5": [3, 15], "claude-sonnet-5": [3, 15], "claude-haiku-5-5": [1, 5] };
const [priceIn, priceOut] = [Number(option("price-in") ?? PRICES[model]?.[0] ?? 4), Number(option("price-out") ?? PRICES[model]?.[1] ?? 20)];
/** Typical tokens per API, for the dry run's estimate (measure with a pilot and pass --est-in / --est-out). */
const [estIn, estOut] = [Number(option("est-in") ?? 2500), Number(option("est-out") ?? 6000)];

/* ---------------- Work list ---------------- */
/** `facts`: what the model may rely on, from the verified official card or, for an API that has none, its hand-written
 *  reference (lib/api-docs-details.ts: LangGraph's functional API, Langfuse, the AWS and QA pages…). */
type Facts = { summary: string; explanation: string; syntax: string; parameters: unknown; returns: unknown; gotchas: string[]; keyPoints: string[]; since: string; officialExample: { title: string; code: string; language: string } };
type Work = { file: string; key: string; label: string; packageName: string; facts: Facts; source: "card" | "reference" };

const cardFacts = (card: OfficialCard): Facts => ({ summary: card.summary, explanation: card.explanation, syntax: card.syntax, parameters: card.parameters, returns: card.returns, gotchas: card.gotchas, keyPoints: card.keyPoints, since: card.since, officialExample: card.example });

function work(): Work[] {
  const names = new Map(API_PACKAGES.map(pkg => [officialSlug(pkg.id), pkg.name]));
  const wanted = packages?.map(officialSlug);
  const cards = readdirSync(cardsDir).filter(name => name.endsWith(".json")).map(name => name.slice(0, -5))
    .filter(file => !wanted || wanted.includes(file))
    .flatMap(file => Object.entries(JSON.parse(readFileSync(join(cardsDir, `${file}.json`), "utf8")) as Record<string, unknown>).flatMap(([key, value]) => {
      const parsed = officialCardSchema.safeParse(value);
      // Only cards with an official example: it is the Simple level the other two build on.
      if (!parsed.success || !parsed.data.example.code.trim()) return [];
      const packageName = names.get(file) ?? file;
      return [{ file, key, label: `${packageName} › ${key}`, packageName, facts: cardFacts(parsed.data), source: "card" as const }];
    }));
  // Then every catalog API whose Simple example is its hand-written reference's code (no card example), as the
  // reference and API pages show it (lib/server/api-examples.ts apiExampleLevels), so those get Hard and Complex too.
  const covered = new Set(cards.map(item => `${item.file}\u0000${item.key}`));
  const references = API_PACKAGES.filter(pkg => !wanted || wanted.includes(officialSlug(pkg.id))).flatMap(pkg => pkg.entries.flatMap(entry => {
    const file = officialSlug(pkg.id), detail = API_DETAILS[`${pkg.id}:${entry.name}`];
    if (!detail?.code.trim() || covered.has(`${file}\u0000${entry.name}`)) return [];
    const facts: Facts = { summary: detail.description, explanation: "", syntax: detail.signature, parameters: detail.parameters, returns: detail.returns, gotchas: [], keyPoints: detail.notes, since: "",
      officialExample: { title: `${entry.name} in use`, code: detail.code, language: detail.language } };
    return [{ file, key: entry.name, label: `${pkg.name} › ${entry.name} (reference)`, packageName: pkg.name, facts, source: "reference" as const }];
  }));
  return [...cards, ...references];
}

/* ---------------- Output files ---------------- */
const readJson = (path: string): Record<string, ApiExamples> => existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : {};
const fileLocks = new Map<string, Promise<void>>();
function save(file: string, key: string, examples: ApiExamples) {
  const path = join(outDir, `${file}.json`);
  const next = (fileLocks.get(path) ?? Promise.resolve()).catch(() => undefined).then(async () => {
    const all = readJson(path);
    all[key] = examples;
    const sorted = Object.fromEntries(Object.entries(all).sort(([a], [b]) => a.localeCompare(b)));
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(`${path}.tmp`, `${JSON.stringify(sorted, null, 1)}\n`);
    // Windows refuses the rename while a dev server has the file open, so wait and try again.
    for (let attempt = 0; ; attempt++) {
      try { renameSync(`${path}.tmp`, path); return; } catch (failure) {
        if (attempt === 5 || (failure as NodeJS.ErrnoException).code !== "EPERM") throw failure;
        await new Promise(done => setTimeout(done, 500 * (attempt + 1)));
      }
    }
  });
  fileLocks.set(path, next);
  return next;
}
function rejectedKeys() {
  const rejected = new Set<string>();
  if (!existsSync(reportPath)) return rejected;
  for (const line of readFileSync(reportPath, "utf8").split("\n")) {
    if (!line.trim()) continue;
    const row = JSON.parse(line) as { file: string; key: string; status: string };
    const id = `${row.file}\u0000${row.key}`;
    if (row.status === "rejected") rejected.add(id); else rejected.delete(id);
  }
  return rejected;
}

/* ---------------- One API ---------------- */
const JSON_SCHEMA = (() => {
  const str = { type: "string" };
  const obj = (properties: Record<string, unknown>, optional: string[] = []) => ({ type: "object", additionalProperties: false, required: Object.keys(properties).filter(key => !optional.includes(key)), properties });
  const file = obj({ path: str, lang: { type: "string", enum: ["ts", "tsx", "py", "bash", "json", "http"] }, code: str });
  const level = obj({ title: str, summary: str, files: { type: "array", items: file }, run: str, output: str });
  return obj({ hard: level, complex: level });
})();

const SYSTEM = `You write teaching code examples for software engineers. You work only from the official API card you are given: never invent options, parameters, return values or behaviour the card does not support, and follow the card's syntax exactly. Answer with one JSON object and nothing else.`;

function instructions({ facts: known, key, packageName }: Work) {
  const facts = { api: key, package: packageName, ...known };
  return `Here is the verified official card for ${JSON.stringify(key)} from ${packageName}:

${JSON.stringify(facts, null, 1)}

Its official example is the Simple level. Write the two levels above it, in the same language as the official example:

- "hard": one file (two at most) that uses ${key} with its options or parameters from the card, handles the errors or edge cases the card or its gotchas name, and shows the result. 25–70 lines.
- "complex": a small real project of 2–5 files (for example a module, the code that uses it, and a config or test file) in which ${key} does real work in a realistic feature. Paths are project-relative, such as "app/page.tsx" or "src/service.py". 60–200 lines in all.

For each level:
- "title": a short name for what the example builds; "summary": one sentence on what it shows beyond the level below it.
- "files": complete, runnable code with real imports. No placeholders, no "..." and no TODO. Comments explain the non-obvious lines.
- "run": the command that runs it (for example "npx tsx main.ts", "python main.py", "npm run dev"), naming the entry file; "output": what that prints or shows, short and plausible for the code, or "" when it prints nothing.
- "lang" per file: ts, tsx, py, bash, json or http.

Answer with the JSON object only.`;
}

type Usage = { input: number; output: number; cost: number };
type Outcome = { status: "ok" | "rejected"; reason?: string; examples?: ApiExamples; usage: Usage };
const client = new Anthropic({ maxRetries: 6 });

async function write(work: Work): Promise<Outcome> {
  const params = {
    model, max_tokens: 24000, system: SYSTEM, thinking: { type: "adaptive" },
    messages: [{ role: "user", content: instructions(work) }],
    output_config: { effort, format: { type: "json_schema", schema: JSON_SCHEMA } },
  } as unknown as Anthropic.MessageStreamParams;
  const response = await client.messages.stream(params).finalMessage();
  const usage: Usage = { input: response.usage.input_tokens, output: response.usage.output_tokens, cost: 0 };
  usage.cost = (usage.input * priceIn + usage.output * priceOut) / 1e6;
  const text = response.content.flatMap(block => block.type === "text" ? [block.text] : []).join("");
  let raw: unknown;
  try { raw = JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)); } catch { return { status: "rejected", reason: "unparseable_reply", usage }; }
  const parsed = apiExamplesDraftSchema.safeParse(raw);
  if (!parsed.success) return { status: "rejected", reason: `schema: ${parsed.error.issues[0]?.path.join(".")} ${parsed.error.issues[0]?.message}`, usage };
  const draft = parsed.data;
  // Optional strings come back empty rather than missing; drop them so the editor shows no empty run.
  for (const level of [draft.hard, draft.complex]) { if (!level.run) delete level.run; if (!level.output) delete level.output; }
  const problem = checkExamples(work.key, draft);
  if (problem) return { status: "rejected", reason: problem, usage };
  return { status: "ok", examples: { ...draft, checkedAt: new Date().toISOString() }, usage };
}

/* ---------------- Run ---------------- */
async function main() {
  const all = work();
  const rejected = retryRejected ? new Set<string>() : rejectedKeys();
  const existing = new Map<string, Record<string, ApiExamples>>();
  const done = (item: Work) => {
    if (!existing.has(item.file)) existing.set(item.file, readJson(join(outDir, `${item.file}.json`)));
    return Boolean(existing.get(item.file)![item.key]);
  };
  const queue = all.filter(item => !rejected.has(`${item.file}\u0000${item.key}`) && (!only || only.includes(item.key)) && (!allowedSets || allowedSets.get(item.file)?.has(item.key)) && !done(item)).slice(0, limit);
  console.log(`api examples: ${all.length} APIs with a Simple example (${all.filter(item => item.source === "reference").length} from hand-written references), ${queue.length} to write with ${model} (effort ${effort})`);
  if (dryRun) {
    const byFile = new Map<string, number>();
    for (const item of queue) byFile.set(item.file, (byFile.get(item.file) ?? 0) + 1);
    for (const [file, count] of byFile) console.log(`  ${file}: ${count}`);
    const each = (estIn * priceIn + estOut * priceOut) / 1e6;
    console.log(`Estimated: about $${each.toFixed(3)} per API, $${(each * queue.length).toFixed(0)} in all (at ${estIn} in / ${estOut} out tokens; a pilot measures the real figure).`);
    return;
  }
  mkdirSync(dirname(reportPath), { recursive: true });
  const totals = { ok: 0, rejected: 0, error: 0, cost: 0 };
  let next = 0, stop = false;
  const worker = async () => {
    while (!stop && next < queue.length) {
      const item = queue[next++];
      const at = new Date().toISOString();
      try {
        let outcome = await write(item);
        // A cut-off reply or a failed check is often a one-off: one more try.
        if (outcome.status === "rejected") { const spent = outcome.usage.cost; outcome = await write(item); outcome.usage.cost += spent; }
        totals.cost += outcome.usage.cost;
        if (outcome.examples) await save(item.file, item.key, outcome.examples);
        totals[outcome.status]++;
        appendFileSync(reportPath, `${JSON.stringify({ at, file: item.file, key: item.key, status: outcome.status, reason: outcome.reason, usage: outcome.usage })}\n`);
        console.log(`${outcome.status === "ok" ? "✓" : "✗"} ${item.label}${outcome.reason ? `  (${outcome.reason})` : ""}  $${outcome.usage.cost.toFixed(3)}`);
      } catch (failure) {
        totals.error++;
        const message = failure instanceof Error ? failure.message : String(failure);
        appendFileSync(reportPath, `${JSON.stringify({ at, file: item.file, key: item.key, status: "error", reason: message.slice(0, 300) })}\n`);
        console.log(`! ${item.label}  ${message.slice(0, 160)}`);
        if (/credit balance|authentication|invalid x-api-key|output_config|json_schema|invalid_request/i.test(message)) stop = true;
      }
    }
  };
  await Promise.all(Array.from({ length: Math.max(1, concurrency) }, worker));
  const attempted = totals.ok + totals.rejected;
  console.log(`\n${totals.ok} written, ${totals.rejected} rejected, ${totals.error} errors — $${totals.cost.toFixed(2)}${attempted ? ` ($${(totals.cost / attempted).toFixed(3)} per API)` : ""}`);
  if (stop) process.exitCode = 1;
}

main();
