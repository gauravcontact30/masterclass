import "server-only";
import { ENGLISH_EXAM_VOCABULARY } from "@/lib/pro-learn/english-exam-vocabulary";
import { RELATED_HINDI } from "@/lib/pro-learn/english-related-hindi";
import { IDIOMS, PHRASAL_VERBS } from "@/lib/ielts/library";
import { PASSAGES } from "@/lib/english/reading";
import { formsOf, glossText, type EnglishLevel, type GlossedPassage, type GlossEntry, type PracticeIdiom, type PracticeWord, type WordUsage } from "@/lib/english/practice";
import extra from "@/content/english/vocab-extra.json";
import idiomsHindi from "@/content/english/idioms-hindi.json";
import usageNotes from "@/content/english/vocab-usage.json";

/*
 * The material of the IELTS "Improve English" page (/api/english/practice, components/improve-english.tsx): the
 * vocabulary handbook's words with their level and five example sentences (content/english/vocab-extra.json, built by
 * scripts/build-english-practice.ts), Hindi for every meaning and for the synonyms and antonyms, the IELTS idioms and
 * phrasal verbs with Hindi, and the reading passages with every handbook word glossed. Built once per server.
 */
type Extra = { level: EnglishLevel; examples: string[] };
const EXTRA = extra as Record<string, Extra>;
const IDIOM_HINDI = idiomsHindi as Record<string, string>;
const USAGE = usageNotes as unknown as Record<string, WordUsage>;
const related = (word: string) => ({ word, ...(RELATED_HINDI[word.toLowerCase()] ? { hindi: RELATED_HINDI[word.toLowerCase()] } : {}) });

/** A word without a built level yet reads as medium; its examples are then the handbook's sentence alone. */
let words: PracticeWord[] | null = null;
export function practiceWords(): PracticeWord[] {
  return words ??= ENGLISH_EXAM_VOCABULARY.map(w => {
    const more = EXTRA[w.word];
    return { word: w.word, category: w.category, level: more?.level ?? "medium", pronunciation: w.pronunciation, meaning: w.meaning, hindi: w.hindi,
      examples: [w.sentence, ...(more?.examples ?? [])], synonyms: w.synonyms.map(related), antonyms: w.antonyms.map(related), ...(USAGE[w.word] ? { usage: USAGE[w.word] } : {}) };
  });
}
export const wordsOfLevel = (level: EnglishLevel) => practiceWords().filter(w => w.level === level);
export const levelCounts = () => Object.fromEntries((["simple", "medium", "high", "tough"] as EnglishLevel[]).map(level => [level, wordsOfLevel(level).length])) as Record<EnglishLevel, number>;

export function practiceIdioms(): PracticeIdiom[] {
  return [...IDIOMS.map(e => ({ ...e, kind: "Idiom" as const })), ...PHRASAL_VERBS.map(e => ({ ...e, kind: "Phrasal verb" as const }))]
    .map(e => ({ term: e.term, kind: e.kind, meaning: e.meaning, example: e.example, ...(e.note ? { note: e.note } : {}), ...(IDIOM_HINDI[e.term] ? { hindi: IDIOM_HINDI[e.term] } : {}) }));
}

/** Every passage as runs of text and handbook words, with a glossary of the words it uses. */
let passages: GlossedPassage[] | null = null;
export function glossedPassages(): GlossedPassage[] {
  if (passages) return passages;
  const lookup = new Map<string, string>();
  // Only words worth a gloss: everyday ("simple") words like "together" or "fair" are left as plain text.
  for (const w of practiceWords()) if (w.level !== "simple") for (const form of formsOf(w.word)) if (!lookup.has(form)) lookup.set(form, w.word);
  const byWord = new Map(practiceWords().map(w => [w.word, w]));
  return passages = PASSAGES.map(p => {
    const paragraphs = p.paragraphs.map(text => glossText(text, lookup));
    const glossary: Record<string, GlossEntry> = {};
    for (const run of paragraphs.flat()) if (typeof run !== "string") {
      const w = byWord.get(run.word)!;
      glossary[w.word] = { word: w.word, meaning: w.meaning, hindi: w.hindi, pronunciation: w.pronunciation, level: w.level };
    }
    return { id: p.id, title: p.title, topic: p.topic, level: p.level, minutes: p.minutes, paragraphs, questions: p.questions, glossary };
  });
}
