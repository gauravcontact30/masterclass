/*
 * The authoring shape of Tech Notes (lib/tech-notes/content/*): short keys so a topic stays readable on a few lines.
 * lib/tech-notes/notes.ts turns these into the TechTopic the page reads.
 */
import type { Asked, Level, Stars, TechId } from "./meta";

export type TopicSrc = {
  /** Title. */ t: string;
  /** Unit of the technology's syllabus. */ u: string;
  /** Library of a family (TanStack Query, Router…). */ b?: string;
  /** How often it comes up, 3–5 (default 4). */ s?: Stars;
  /** Key ideas. */ i: string[];
  /** Worth remembering: question, answer, stars (default 4); defaults to the interview questions. */ k?: [string, string, Stars?][];
  /** How often interviews ask it; defaults from the stars (5 most, 4 often, 3 sometimes). */ a?: Asked;
  /** Pitfalls and good practice. */ tip?: string[];
  /** Code: title, language, source. */ c?: [string, string, string][];
  /** Interview questions: question, answer, level (default mid), star rating (default the topic's). */ q: [string, string, Level?, Stars?][];
  /** MCQs: question, options, index of the correct one, why, star rating (default the topic's). */ m?: [string, string[], number, string, Stars?][];
  /** Structured study notes: heading and its points, in reading order (user request 2026-12-09). */ n?: [string, string[]][];
};
export type ContentPack = Partial<Record<TechId, TopicSrc[]>>;

/**
 * A compact syllabus topic (lib/tech-notes/content/outline-*.ts), so every technology covers its whole syllabus:
 * title, unit, stars, key ideas, interview questions and answers, and optionally MCQs, a library and the interview
 * frequency.
 */
export const o = (t: string, u: string, s: Stars, i: string[], q: [string, string, Level?][], m: TopicSrc["m"] = [], extra: Partial<Pick<TopicSrc, "b" | "a" | "c" | "tip" | "n">> = {}): TopicSrc => ({ t, u, s, i, q, m, ...extra });
