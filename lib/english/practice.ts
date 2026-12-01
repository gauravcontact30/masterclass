/*
 * Shared shapes and logic of the IELTS "Improve English" page (components/improve-english.tsx, user request
 * 2026-12-01): its words, idioms and glossed reading passages (served by /api/english/practice from
 * lib/server/english-practice.ts), the vocabulary quiz built from them, and the reading glossary.
 */
export type EnglishLevel = "simple" | "medium" | "high" | "tough";
export const ENGLISH_LEVELS: { id: EnglishLevel; en: string; hi: string; note: string }[] = [
  { id: "simple", en: "Simple", hi: "आसान", note: "Everyday words a B1 learner meets often" },
  { id: "medium", en: "Medium", hi: "मध्यम", note: "Office email, news and IELTS band 6–7" },
  { id: "high", en: "High", hi: "उच्च", note: "Formal and professional, band 7.5–8+" },
  { id: "tough", en: "Tough", hi: "कठिन", note: "Rare and advanced words" },
];
export const isEnglishLevel = (value: unknown): value is EnglishLevel => ENGLISH_LEVELS.some(level => level.id === value);

/** A related word (synonym or antonym) with its Hindi meaning when the handbook has one. */
export type Related = { word: string; hindi?: string };
/** How a word is used: part of speech, word family, collocations, sentence patterns, register and a tip. */
export type WordUsage = { partOfSpeech: string; family: string[]; collocations: string[]; patterns: string[]; register: "formal" | "neutral" | "informal"; tip: string };
export type PracticeWord = {
  word: string; category: string; level: EnglishLevel; pronunciation?: string;
  meaning: string; hindi?: string;
  /** Five sentences: the handbook's own, then four more in different settings. */
  examples: string[];
  synonyms: Related[]; antonyms: Related[];
  /** Usage notes (content/english/vocab-usage.json), when built. */
  usage?: WordUsage;
};
export type PracticeIdiom = { term: string; kind: "Idiom" | "Phrasal verb"; meaning: string; hindi?: string; example: string; note?: string };
/** A passage's text as runs: plain text, or a handbook word (as written) pointing at its glossary entry. */
export type Run = string | { text: string; word: string };
export type GlossEntry = { word: string; meaning: string; hindi?: string; pronunciation?: string; level: EnglishLevel };
export type GlossedPassage = { id: string; title: string; topic: string; level: string; minutes: number; paragraphs: Run[][]; questions: { q: string; answer: string }[]; glossary: Record<string, GlossEntry> };

/* ---------------------------------------------------------------- Glossing */
/** Every written form of a word the glossary should catch: plurals, -ed, -ing, -ly, y→ies and silent-e forms. */
export function formsOf(word: string): string[] {
  const w = word.toLowerCase();
  const forms = new Set([w, `${w}s`, `${w}es`, `${w}ed`, `${w}d`, `${w}ing`, `${w}ly`, `${w}ness`]);
  if (w.endsWith("e")) { const stem = w.slice(0, -1); forms.add(`${stem}ing`); forms.add(`${stem}ed`); forms.add(`${stem}y`); }
  if (w.endsWith("y")) { const stem = w.slice(0, -1); forms.add(`${stem}ies`); forms.add(`${stem}ied`); forms.add(`${stem}ily`); }
  if (w.endsWith("le")) forms.add(`${w.slice(0, -1)}y`);
  if (/[^aeiou][aeiou][bdgmnprt]$/.test(w) && w.length <= 6) { forms.add(`${w}${w.at(-1)}ed`); forms.add(`${w}${w.at(-1)}ing`); }
  return [...forms];
}

/** Splits text into runs, marking each word whose form is in `lookup` (form → handbook word). */
export function glossText(text: string, lookup: Map<string, string>): Run[] {
  const runs: Run[] = []; let last = 0;
  for (const match of text.matchAll(/[A-Za-z]+(?:-[A-Za-z]+)*/g)) {
    const word = lookup.get(match[0].toLowerCase());
    if (!word) continue;
    if (match.index > last) runs.push(text.slice(last, match.index));
    runs.push({ text: match[0], word }); last = match.index + match[0].length;
  }
  if (last < text.length) runs.push(text.slice(last));
  return runs;
}

/* ---------------------------------------------------------------- Vocabulary quiz */
export type VocabQuestion = { id: string; kind: "meaning" | "synonym" | "antonym" | "blank"; word: PracticeWord; prompt: string; options: string[]; correct: number };

function random(seed: number) { let s = seed >>> 0 || 1; return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const shuffle = <T,>(rows: T[], next: () => number) => { const out = [...rows]; for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(next() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; } return out; };
const blankOut = (sentence: string, word: string) => {
  const pattern = new RegExp(`\\b(${formsOf(word).sort((a, b) => b.length - a.length).map(f => f.replace(/[-]/g, "\\-")).join("|")})\\b`, "i");
  return pattern.test(sentence) ? sentence.replace(pattern, "_____") : null;
};

/**
 * `count` questions from `words`, in four kinds: what a word means, its synonym, its antonym, and the word that
 * completes a sentence. Distractors come from other words of the same level; for an antonym question the word's own
 * synonyms are the distractors, which is what makes them worth thinking about.
 */
export const VOCAB_KINDS: VocabQuestion["kind"][] = ["meaning", "synonym", "antonym", "blank"];
export function vocabQuiz(words: PracticeWord[], count: number, seed: number, allowed: VocabQuestion["kind"][] = VOCAB_KINDS): VocabQuestion[] {
  const next = random(seed);
  const picked = shuffle(words, next).slice(0, count);
  const others = (word: PracticeWord, take: (w: PracticeWord) => string | undefined, n = 3) =>
    shuffle(words.filter(w => w.word !== word.word && !word.synonyms.some(s => s.word === w.word)), next).map(take).filter((v): v is string => Boolean(v)).filter((v, i, all) => all.indexOf(v) === i).slice(0, n);
  return picked.map((word, i) => {
    const possible: VocabQuestion["kind"][] = ["meaning", "blank", ...(word.synonyms.length ? ["synonym" as const] : []), ...(word.antonyms.length ? ["antonym" as const] : [])];
    const kinds = possible.filter(k => allowed.includes(k));
    let kind = kinds.length ? kinds[Math.floor(next() * kinds.length)] : "meaning";
    let prompt = "", right = "", wrong: string[] = [];
    const blank = kind === "blank" ? blankOut(word.examples[0] ?? "", word.word) ?? blankOut(word.examples.find(e => blankOut(e, word.word)) ?? "", word.word) : null;
    if (kind === "blank" && !blank) kind = allowed.includes("meaning") || !allowed.length ? "meaning" : kinds.find(k => k !== "blank") ?? "meaning";
    if (kind === "meaning") { prompt = `What does “${word.word}” mean?`; right = word.meaning; wrong = others(word, w => w.meaning); }
    else if (kind === "blank") { prompt = `Choose the word that best completes the sentence: ${blank}`; right = word.word; wrong = others(word, w => w.word); }
    else if (kind === "synonym") { const s = word.synonyms[Math.floor(next() * word.synonyms.length)]; prompt = `Which word is closest in meaning to “${word.word}”?`; right = s.word; wrong = [...word.antonyms.map(a => a.word).slice(0, 1), ...others(word, w => w.word)].slice(0, 3); }
    else { const a = word.antonyms[Math.floor(next() * word.antonyms.length)]; prompt = `Which word is the opposite of “${word.word}”?`; right = a.word; wrong = [...shuffle(word.synonyms.map(s => s.word), next), ...others(word, w => w.word)].slice(0, 3); }
    const options = shuffle([right, ...wrong.filter(w => w !== right).slice(0, 3)], next);
    return { id: `${seed}-${i}-${word.word}`, kind, word, prompt, options, correct: options.indexOf(right) };
  });
}
