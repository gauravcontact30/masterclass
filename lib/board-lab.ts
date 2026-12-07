import { chemistrySide, findStep, isOrganicTopic, MIXED_CHEMISTRY, playlist, type StreamStep, type StreamTech } from "./streams";
import { EXAM_PLAYLISTS } from "./streams-exams";
import { EXAM_VIDEO } from "./streams-exam-videos";
import { TOPIC_VIDEO } from "./streams-topic-videos";
import type { BoardId, ClassId, Stars, SubjectId } from "./board-exams/types";
import { packOf, sideOf } from "./board-exams/boards";
import { syllabusFor } from "./board-exams/syllabus";
import type { Paper } from "./board-exams/sample-papers";

/*
 * Board Exam Lab (user request 2026-11-28), a section of MCB Streams on the landing page (components/landing-board-lab.tsx):
 * for UP Board (Hindi medium), CBSE and ICSE / ISC, Class 9 to 12 (9 and 11 since 2026-12-07), and Maths, Physics,
 * Organic Chemistry, Inorganic Chemistry, English and Commerce (since 2026-12-07): video lessons, 20 years of sample papers, subjective and objective questions with answers, a
 * quiz with answers, and the most asked questions; since 2026-11-28 also the full syllabus with our topic notes (every
 * topic, with or without a video yet), Quick Q&A, revision notes and formula sheets, and the exam pattern and dates.
 *
 * Free: the first video of each subject and the first (newest) sample paper. Everything else needs a Board Exams
 * membership (or a Tech one, which covers every category), as for Streams videos (lib/server/streams-access.ts). The
 * videos are checked by /api/streams/play; the papers and questions come from /api/streams/board-lab
 * (lib/server/board-lab.ts), which sends locked material only to members.
 */
export const LAB_KINDS = ["papers", "subjective", "objective", "quiz", "asked", "quick", "notes"] as const;
export type LabKind = (typeof LAB_KINDS)[number];
export const LAB_BOARDS: BoardId[] = ["up", "cbse", "icse"];
export const LAB_CLASSES: ClassId[] = ["9", "10", "11", "12"];
export const LAB_SUBJECTS: SubjectId[] = ["math", "physics", "organic", "inorganic", "english", "commerce"];
/** Questions per page in the subjective, objective and most-asked lists. */
export const LAB_PAGE = 8;
/** A quiz: this many objective and subjective questions, drawn afresh for each quiz number. */
export const QUIZ_MCQS = 10, QUIZ_WRITTEN = 4, QUIZ_SETS = 20;

/** Checked video playlists exist for Classes 10 and 12 (not Commerce); other combinations teach from the syllabus alone. */
const PLAYLIST: Record<BoardId, Partial<Record<ClassId, Partial<Record<SubjectId, StreamTech>>>>> = {
  up: {
    "10": { math: "up10-maths", physics: "up10-physics", organic: "up10-organic", inorganic: "up10-inorganic", english: "up10-english" },
    "12": { math: "up12-maths", physics: "up12-physics", organic: "up12-organic", inorganic: "up12-inorganic", english: "up12-english" },
  },
  cbse: {
    "10": { math: "board10-maths", physics: "board10-physics", organic: "board10-chemistry", inorganic: "board10-chemistry", english: "board10-english" },
    "12": { math: "board12-maths", physics: "board12-physics", organic: "board12-chemistry", inorganic: "board12-chemistry", english: "board12-english" },
  },
  icse: {
    "10": { math: "icse10-maths", physics: "icse10-physics", organic: "icse10-chemistry", inorganic: "icse10-chemistry", english: "icse10-english" },
    "12": { math: "isc12-maths", physics: "isc12-physics", organic: "isc12-chemistry", inorganic: "isc12-chemistry", english: "isc12-english" },
  },
};
export const labPlaylist = (board: BoardId, cls: ClassId, subject: SubjectId): StreamTech | null => PLAYLIST[board][cls]?.[subject] ?? null;
/** The video lessons of a board, class and subject, in playlist order; mixed chemistry playlists give their organic or inorganic half. */
export function labSteps(board: BoardId, cls: ClassId, subject: SubjectId): StreamStep[] {
  const tech = labPlaylist(board, cls, subject);
  if (!tech) return [];
  const steps = playlist(tech).steps;
  return MIXED_CHEMISTRY.includes(tech) && (subject === "organic" || subject === "inorganic") ? steps.filter(s => chemistrySide(s) === subject) : steps;
}

/** A syllabus topic: our three study points, and its video lesson when one has been checked and added. */
export type SyllabusTopic = { no: number; title: string; points: readonly string[]; step: StreamStep | null };
export type SyllabusChapter = { title: string; level: string; summary: string; topics: SyllabusTopic[] };
/**
 * The whole syllabus of a board, class and subject from its playlist (lib/streams-exams.ts), topic by topic, including
 * the topics that have no video yet. Mixed chemistry playlists give their organic or inorganic half.
 */
export function labSyllabus(board: BoardId, cls: ClassId, subject: SubjectId): SyllabusChapter[] {
  const tech = labPlaylist(board, cls, subject);
  const source = tech && EXAM_PLAYLISTS.find(p => p.id === tech);
  if (!tech || !source) return syllabusOnly(board, cls, subject);
  const mixed = MIXED_CHEMISTRY.includes(tech) && (subject === "organic" || subject === "inorganic");
  let index = 0, no = 0;
  return source.chapters.map(chapter => ({ title: chapter.title, level: chapter.level, summary: chapter.summary,
    topics: chapter.topics.flatMap(([title, points]) => {
      const key = `${tech}#${index++}`;
      if (mixed && (isOrganicTopic(title, chapter.title) ? "organic" : "inorganic") !== subject) return [];
      // The same lookup as lib/streams.ts topicVideo: the exam video list first, then the topic video list.
      const id = EXAM_VIDEO[key] ?? TOPIC_VIDEO[key];
      return [{ no: ++no, title, points, step: (id && findStep(id)) || null }];
    }) })).filter(chapter => chapter.topics.length > 0);
}

/** The syllabus of a class and subject with no playlist yet (lib/board-exams/syllabus.ts): every chapter, with no video. */
function syllabusOnly(board: BoardId, cls: ClassId, subject: SubjectId): SyllabusChapter[] {
  const chemistry = packOf(subject) === "chemistry";
  let no = 0;
  return syllabusFor(cls, packOf(subject), board).map(unit => ({ title: unit.title, level: unit.level, summary: unit.summary,
    topics: unit.chapters.filter(([chapter]) => !chemistry || sideOf(chapter) === subject).map(([title, points]) => ({ no: ++no, title, points, step: null })) }))
    .filter(chapter => chapter.topics.length > 0);
}

export const isBoard = (v: unknown): v is BoardId => LAB_BOARDS.includes(v as BoardId);
export const isClass = (v: unknown): v is ClassId => LAB_CLASSES.includes(v as ClassId);
export const isSubject = (v: unknown): v is SubjectId => LAB_SUBJECTS.includes(v as SubjectId);
export const isKind = (v: unknown): v is LabKind => LAB_KINDS.includes(v as LabKind);

/* ---------- Search and filters (question lists and quizzes; applied on the server) ---------- */
export type MarksBand = "1-2" | "3" | "4" | "5+";
export type LabFilters = { q?: string; ch?: string; marks?: MarksBand; type?: "subjective" | "objective"; stars?: 4 | 5 };
export const MARKS_BANDS: MarksBand[] = ["1-2", "3", "4", "5+"];
export const inBand = (marks: number, band: MarksBand) => band === "1-2" ? marks <= 2 : band === "5+" ? marks >= 5 : marks === Number(band);
/** Lower-cased search words; a row matches when its text holds every one. */
export const searchTerms = (query: string | undefined) => (query ?? "").toLowerCase().split(/\s+/).map(t => t.trim()).filter(Boolean).slice(0, 8);
export const matchesTerms = (text: string, terms: string[]) => { const hay = text.toLowerCase(); return terms.every(t => hay.includes(t)); };
/** Filters as query parameters, for /api/streams/board-lab. */
export const filterQuery = (f: LabFilters) => Object.entries(f).filter(([, v]) => v !== undefined && v !== "").map(([k, v]) => `&${k}=${encodeURIComponent(String(v))}`).join("");
export const SUGGEST_LIMIT = 8;
/** Whether a question passes the search and filters: every search word in its text, answer, options or chapter. */
export function questionPasses(q: LabQuestion, f: LabFilters, terms: string[]) {
  if (f.ch && q.ch !== f.ch) return false;
  if (f.marks && !inBand(q.marks, f.marks)) return false;
  if (f.type && (f.type === "objective") !== Boolean(q.options)) return false;
  if (f.stars && (q.stars ?? 0) < f.stars) return false;
  return !terms.length || matchesTerms(`${q.q} ${q.answer} ${q.ch} ${(q.options ?? []).join(" ")}`, terms);
}

/* ---------- What /api/streams/board-lab answers ---------- */
/** A question with its answer: written (subjective) or multiple choice (objective, `options` and `correct` set). */
export type LabQuestion = { id: string; ch: string; q: string; marks: number; answer: string; steps: string[]; hint?: string; stars?: Stars; asked?: string; options?: string[]; correct?: number;
  /** Exam Labs: marks taken off for a wrong answer, a passage the question is about, and a code block shown above it. */
  negative?: number; context?: string; contextLabel?: string; code?: string };
/** A one-line question and its short answer (Quick Q&A). */
export type LabQuick = { id: string; topic: string; q: string; a: string };
export type LabSheet = { title: string; lines: string[] };
/** The board's paper for this class and subject, its next examination date and where its official papers are. */
export type LabExam = { exam: string; paper: string; marks: number; minutes: number; sections: string;
  next: { date: string | null; shift: string | null; paper: string; status: "official" | "awaiting" };
  window: { title: string; window: string; status: "official" | "awaiting" | "school"; source: string };
  site: string; links: { label: string; href: string; note: string }[] };
/** `year` is 0 for a paper that belongs to no year (Exam Labs); `kind` tells sample papers, the test series (mock, subject and chapter tests) and year-wise papers apart there. */
export type LabPaperInfo = { index: number; title: string; year: number; marks: number; minutes: number; questions: number; free: boolean; kind?: "sample" | "mock" | "year"; series?: string };
/** Always sent, to members and non-members alike: how much there is, never the questions themselves. */
export type LabSummary = { member: boolean; signedIn: boolean; papers: LabPaperInfo[]; counts: Record<Exclude<LabKind, "papers">, number>; chapters: string[];
  /** Quick Q&A topics, for its filter. */
  quickTopics: string[]; exam: LabExam };
export type LabContent =
  | { kind: "papers"; paper: Paper }
  | { kind: "subjective" | "objective" | "asked"; page: number; pages: number; total: number; questions: LabQuestion[] }
  | { kind: "quiz"; set: number; sets: number; mcqs: LabQuestion[]; written: LabQuestion[] }
  | { kind: "quick"; page: number; pages: number; total: number; items: LabQuick[] }
  | { kind: "notes"; sheets: LabSheet[] };
/** Quick Q&A items per page. */
export const QUICK_PAGE = 12;
/** "algebra.formulas" → "Algebra formulas": revision sheet titles are written like file names. */
export const sheetName = (title: string) => { const t = title.replace(/[._-]+/g, " ").trim(); return t ? t[0].toUpperCase() + t.slice(1) : title; };
