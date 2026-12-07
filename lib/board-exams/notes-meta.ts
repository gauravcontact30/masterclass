/*
 * Subject Notes: the subjects, branches and chapter types (lib/board-exams/notes.ts builds the books). Kept apart from
 * the loaders so the page (components/subject-notes.tsx) imports this without bundling any notes: the notes are served
 * by app/api/exams/notes, which locks them for accounts without a membership.
 */
import type { ClassId, Mcq } from "./types";

export type NotesSubject = "math" | "physics" | "chemistry" | "english" | "commerce" | "accounts" | "business" | "banking" | "fmm";
/**
 * The subject tabs. Accountancy, Business Studies, Banking and Financial Markets Management are subjects of their own
 * (user request 2026-12-07), each one branch of the Commerce book, in the classes that teach them (`classes`).
 */
export const NOTES_SUBJECTS: { id: NotesSubject; name: string; short: string; classes?: ClassId[] }[] = [
  { id: "math", name: "Mathematics", short: "Maths" }, { id: "physics", name: "Physics", short: "Physics" }, { id: "chemistry", name: "Chemistry", short: "Chemistry" },
  { id: "english", name: "English", short: "English" }, { id: "commerce", name: "Commerce", short: "Commerce" },
  { id: "accounts", name: "Accountancy", short: "Accountancy", classes: ["11", "12"] }, { id: "business", name: "Business Studies", short: "Business Studies", classes: ["11", "12"] },
  { id: "banking", name: "Banking", short: "Banking", classes: ["11"] }, { id: "fmm", name: "Financial Markets Management", short: "FMM", classes: ["11"] },
];
/** Whether a class has notes for the subject. */
export const offered = (subject: NotesSubject, cls: ClassId) => NOTES_SUBJECTS.find(s => s.id === subject)?.classes?.includes(cls) ?? true;
/** The Commerce branch a subject of its own reads. */
export const STREAM_BRANCH: Partial<Record<NotesSubject, Branch>> = { accounts: "Accountancy", business: "Business Studies", banking: "Banking", fmm: "Financial Markets Management" };
/** Whether a pack chapter of Commerce belongs to the subject (Accountancy or Business Studies; every chapter for Commerce). */
export const inSubject = (subject: NotesSubject, chapter: string) => !STREAM_BRANCH[subject] || branchOf("commerce", chapter) === STREAM_BRANCH[subject];
export type Branch = "Organic" | "Inorganic" | "Physical" | "Literature" | "Grammar & Writing" | "Accountancy" | "Business Studies" | "Banking" | "Financial Markets Management";
/** A subject's branch tabs; the page shows only those the chosen class has chapters in (Banking and Financial Markets Management: Class 11). */
export const BRANCHES: Partial<Record<NotesSubject, Branch[]>> = {
  chemistry: ["Organic", "Inorganic", "Physical"], english: ["Literature", "Grammar & Writing"], commerce: ["Accountancy", "Business Studies", "Banking", "Financial Markets Management"],
};

const PHYSICAL = /solution|electrochem|kinetic|thermodynamic|equilibri|states of matter|gas law|study of gas|basic concepts|mole concept|structure of (the )?atom|surface chemistry|solid state|redox|mole|stoichiometr/i;
const ACCOUNTS = /account|ledger|journal|trial balance|depreciation|reconciliation|bills of exchange|partner|goodwill|share capital|debenture|financial statement|ratio|cash flow|book-keeping|cash book|capital and revenue|final accounts|profit-sharing|dissolution|admission|retirement|gst/i;
const WRITING = /grammar|writing|letter|tense|voice|narration|speech|essay|notice|comprehension|reading|composition|report|article|precis|transformation|punctuation|vocabulary|synonym|antonym|substitution|idiom|phrase|spelling|determiner|modal|clause|preposition|conjunction|editing|omission|e-mail|email|message|advertisement|invitation|debate|story/i;

const LITERATURE = /literature|first flight|footprints|prose|poem|poetry|drama|play|novel|reader|flamingo|vistas|hornbill|snapshots|beehive|moments|treasure chest|reverie|echoes/i;
export function branchOf(subject: NotesSubject, chapter: string, side?: "organic" | "inorganic", unit = ""): Branch | null {
  if (subject === "chemistry") return side === "organic" ? "Organic" : PHYSICAL.test(chapter) ? "Physical" : "Inorganic";
  if (subject === "commerce") return ACCOUNTS.test(chapter) ? "Accountancy" : "Business Studies";
  // A chapter of a literature reader is Literature even when its title says "letter" ("A Letter to God").
  if (subject === "english") return LITERATURE.test(unit) || /^literature/i.test(chapter) ? "Literature" : WRITING.test(chapter) ? "Grammar & Writing" : "Literature";
  return null;
}

/** A block of a formula sheet: its heading and its lines. */
export type FormulaBlock = { heading: string; lines: string[] };
export type Worked = { q: string; marks: number; stars?: number; steps: string[]; answer: string };
export type BoardQuestion = { id: string; q: string; marks: number; stars?: number; answer: string; steps: string[]; hint?: string };
export type NoteChapter = {
  id: string; title: string; unit: string; branch: Branch | null;
  /** The chapter's study points (syllabus), or the first short facts when the syllabus has none. */
  concepts: string[];
  quick: { q: string; a: string }[];
  remember: { q: string; a: string }[];
  tips: string[];
  formulas: FormulaBlock[];
  /** True when the formula blocks are the subject's whole sheet, not this chapter's own. */
  formulasShared: boolean;
  worked: Worked[];
  questions: BoardQuestion[];
  mcqs: NoteMcq[];
  /** Five-star (most regularly asked) questions in the chapter. */
  topRated: number;
  minutes: number;
  /** Set on a chapter served without its notes: the account has no membership (lockBook). */
  locked?: boolean;
};
/** `hi`: the book's own Hindi (English text to Hindi), for chapters written in both languages (lib/board-exams/notes-authored.ts);
 *  `hiComplete`: every chapter has it, so the page needs no "translation coming" note. */
export type NotesBook = { chapters: NoteChapter[]; units: string[]; hi?: Record<string, string>; hiComplete?: boolean };
/** An MCQ in a chapter's quiz; `from` names the chapter it was borrowed from when the chapter has fewer than ten. */
export type NoteMcq = Mcq & { from?: string };

/** How regularly the chapter's questions come up, from its five-star count. */
export const weightOf = (chapter: NoteChapter): { label: string; tone: "high" | "mid" | "core" } =>
  chapter.topRated >= 3 ? { label: "High-yield", tone: "high" } : chapter.topRated >= 1 ? { label: "Frequently asked", tone: "mid" } : { label: "Core chapter", tone: "core" };
