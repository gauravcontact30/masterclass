/*
 * Builds the generated part of the IELTS "Improve English" page (components/improve-english.tsx, user request
 * 2026-12-01) through the Vercel AI Gateway, once, into content/english/:
 *  - vocab-extra.json: for every word of the vocabulary handbook (lib/pro-learn/english-exam-vocabulary.ts), its level
 *    (simple, medium, high, tough) and four more example sentences, so each word has five with the handbook's own;
 *  - idioms-hindi.json: the Hindi meaning of every idiom and phrasal verb of the IELTS library (lib/ielts/library.ts).
 * Hand-authored meanings, Hindi glosses, synonyms, antonyms and pronunciations stay in the handbook. Every reply is
 * checked (level, four sentences that each use the word); a word that fails is asked again on the next run, and words
 * already built are kept, so the script resumes.
 *
 * Run: npx tsx --env-file=.env --tsconfig tsconfig.json scripts/build-english-practice.ts [--limit N]
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { gateway, generateText, Output } from "ai";
import { z } from "zod";
import { ENGLISH_EXAM_VOCABULARY } from "@/lib/pro-learn/english-exam-vocabulary";
import { IDIOMS, PHRASAL_VERBS } from "@/lib/ielts/library";

const DIR = path.join(process.cwd(), "content", "english");
const VOCAB = path.join(DIR, "vocab-extra.json"), IDIOM = path.join(DIR, "idioms-hindi.json");
const MODEL = process.env.AI_GATEWAY_MODEL || "anthropic/claude-sonnet-5";
const BATCH = 30, PARALLEL = 4;
const limitArg = process.argv.indexOf("--limit"); const LIMIT = limitArg > 0 ? Number(process.argv[limitArg + 1]) : Infinity;

type Extra = { level: "simple" | "medium" | "high" | "tough"; examples: string[] };
const read = <T,>(file: string): T => existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) as T : {} as T;
const write = (file: string, data: unknown) => writeFileSync(file, `${JSON.stringify(data, Object.keys(data as object).sort(), 0).replace(/^\{/, "{\n").replace(/\}$/, "\n}")}\n`);
const sortedWrite = (file: string, data: Record<string, unknown>) => writeFileSync(file, `${JSON.stringify(Object.fromEntries(Object.entries(data).sort(([a], [b]) => a.localeCompare(b))), null, 1)}\n`);

/** A sentence uses the word when it contains the word or an inflection of its stem (judge, judged, judging, judgement). */
const uses = (sentence: string, word: string) => {
  const lower = sentence.toLowerCase(), w = word.toLowerCase();
  const stem = w.length > 5 ? w.slice(0, Math.max(4, w.length - 3)) : w.replace(/e$/, "");
  return lower.includes(w) || lower.includes(stem);
};

const LEVELS = `simple: everyday words an intermediate (B1) learner already meets often (e.g. "candid", "brief", "eager").
medium: common in news, office email and IELTS band 6–7 writing (e.g. "articulate", "feasible", "diligent").
high: educated, formal or professional words for band 7.5–8+ (e.g. "cogent", "meticulous", "pragmatic").
tough: rare, literary or advanced words most fluent speakers seldom use (e.g. "laconic", "obsequious", "pusillanimous").`;

async function vocabulary() {
  const done = read<Record<string, Extra>>(VOCAB);
  const todo = ENGLISH_EXAM_VOCABULARY.filter(w => !done[w.word]).slice(0, LIMIT);
  console.log(`vocabulary: ${Object.keys(done).length} built, ${todo.length} to build`);
  const batches: (typeof todo)[] = []; for (let i = 0; i < todo.length; i += BATCH) batches.push(todo.slice(i, i + BATCH));
  const schema = z.object({ words: z.array(z.object({ word: z.string(), level: z.enum(["simple", "medium", "high", "tough"]), examples: z.array(z.string()).describe("Exactly four sentences.") })) });
  let next = 0, failed = 0;
  const worker = async () => {
    while (next < batches.length) {
      const batch = batches[next++];
      try {
        const { output } = await generateText({
          model: gateway(MODEL), maxRetries: 2, abortSignal: AbortSignal.timeout(180_000), output: Output.object({ schema }),
          system: "You write English-learning material for Indian learners preparing for IELTS and for professional work. Natural, correct British-or-neutral English. No names of real people or companies.",
          prompt: [
            "For each word below give:",
            `1. its level, by these rules:\n${LEVELS}`,
            "2. exactly four NEW example sentences (8–22 words each) that use the word itself in the meaning given, in four different settings: the workplace (meeting, email, client, project), study or exams, everyday life, and news or society. Different from the existing sentence. Use the word naturally; an inflected form (plural, past tense) is fine.",
            "Return every word, spelled exactly as given.",
            "",
            ...batch.map(w => `- ${w.word} (${w.category}): ${w.meaning} Existing sentence: "${w.sentence}"`),
          ].join("\n"),
        });
        for (const row of output.words) {
          const own = batch.find(w => w.word.toLowerCase() === row.word.toLowerCase());
          const examples = row.examples.map(s => s.trim()).filter(s => s.length > 20 && uses(s, own?.word ?? row.word));
          if (own && examples.length >= 4) done[own.word] = { level: row.level, examples: examples.slice(0, 4) }; else failed++;
        }
        sortedWrite(VOCAB, done);
        console.log(`  ${Object.keys(done).length}/${ENGLISH_EXAM_VOCABULARY.length}`);
      } catch (error) { failed += batch.length; console.warn(`  batch failed: ${String(error).slice(0, 200)}`); }
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  console.log(`vocabulary: ${Object.keys(done).length} built, ${failed} to retry on the next run`);
}

async function idioms() {
  const done = read<Record<string, string>>(IDIOM);
  const todo = [...IDIOMS, ...PHRASAL_VERBS].filter(e => !done[e.term]);
  console.log(`idioms and phrasal verbs: ${Object.keys(done).length} built, ${todo.length} to build`);
  for (let i = 0; i < todo.length; i += 50) {
    const batch = todo.slice(i, i + 50);
    const { output } = await generateText({
      model: gateway(MODEL), maxRetries: 2, abortSignal: AbortSignal.timeout(180_000),
      output: Output.object({ schema: z.object({ items: z.array(z.object({ term: z.string(), hindi: z.string().describe("The meaning in simple, natural Hindi (Devanagari), not a word-for-word translation.") })) }) }),
      system: "You translate the meanings of English idioms and phrasal verbs into simple, natural Hindi (Devanagari) for Indian learners. Give the sense, as a Hindi speaker would say it, in at most 12 words.",
      prompt: batch.map(e => `- ${e.term}: ${e.meaning}`).join("\n"),
    });
    for (const item of output.items) { const own = batch.find(e => e.term.toLowerCase() === item.term.toLowerCase()); if (own && /[ऀ-ॿ]/.test(item.hindi)) done[own.term] = item.hindi.trim(); }
    sortedWrite(IDIOM, done);
  }
  console.log(`idioms and phrasal verbs: ${Object.keys(done).length} built`);
}

/*
 * vocab-usage.json (user request 2026-12-01: "more English usage of the word"): for every word, its part of speech,
 * word family, common collocations, sentence patterns, register and one usage tip. Collocations must contain the word.
 */
const USAGE = path.join(DIR, "vocab-usage.json");
async function usage() {
  const done = read<Record<string, unknown>>(USAGE);
  const todo = ENGLISH_EXAM_VOCABULARY.filter(w => !done[w.word]).slice(0, LIMIT);
  console.log(`usage: ${Object.keys(done).length} built, ${todo.length} to build`);
  const batches: (typeof todo)[] = []; for (let i = 0; i < todo.length; i += BATCH) batches.push(todo.slice(i, i + BATCH));
  const schema = z.object({ words: z.array(z.object({
    word: z.string(),
    partOfSpeech: z.string().describe("e.g. adjective, noun, verb (transitive), adverb"),
    family: z.array(z.string()).describe("Other forms of the word with their part of speech, e.g. 'tentatively (adverb)'. Empty when there are none."),
    collocations: z.array(z.string()).describe("4 to 6 natural, common collocations, each containing the word, e.g. 'a tentative agreement'."),
    patterns: z.array(z.string()).describe("1 to 3 grammar patterns showing how the word fits a sentence, e.g. 'be tentative about + noun/-ing'."),
    register: z.enum(["formal", "neutral", "informal"]),
    tip: z.string().describe("One practical usage tip or common mistake for Indian learners, at most 30 words."),
  })) });
  let next = 0, failed = 0;
  const worker = async () => {
    while (next < batches.length) {
      const batch = batches[next++];
      try {
        const { output } = await generateText({
          model: gateway(MODEL), maxRetries: 2, abortSignal: AbortSignal.timeout(180_000), output: Output.object({ schema }),
          system: "You are a careful English lexicographer writing learner-dictionary usage notes for Indian learners preparing for IELTS and professional work. Be accurate: only real, frequent collocations and forms.",
          prompt: ["For each word below, in the meaning given, write its usage note. Return every word, spelled exactly as given.", "", ...batch.map(w => `- ${w.word}: ${w.meaning}`)].join("\n"),
        });
        for (const row of output.words) {
          const own = batch.find(w => w.word.toLowerCase() === row.word.toLowerCase());
          const collocations = row.collocations.map(c => c.trim()).filter(c => uses(c, own?.word ?? row.word));
          if (own && collocations.length >= 3 && row.patterns.length && row.tip.trim()) done[own.word] = { ...row, word: undefined, collocations: collocations.slice(0, 6), patterns: row.patterns.slice(0, 3), family: row.family.slice(0, 5) };
          else failed++;
        }
        sortedWrite(USAGE, done);
        console.log(`  usage ${Object.keys(done).length}/${ENGLISH_EXAM_VOCABULARY.length}`);
      } catch (error) { failed += batch.length; console.warn(`  usage batch failed: ${String(error).slice(0, 200)}`); }
    }
  };
  await Promise.all(Array.from({ length: PARALLEL }, worker));
  console.log(`usage: ${Object.keys(done).length} built, ${failed} to retry on the next run`);
}

mkdirSync(DIR, { recursive: true });
void (async () => { if (!process.argv.includes("--usage-only")) { await idioms(); await vocabulary(); } await usage(); })().catch(error => { console.error(error); process.exitCode = 1; });
void write;
