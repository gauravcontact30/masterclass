/*
 * Test your preparation (user request 2026-12-07): on the landing page, after API Docs, seven objective questions
 * with answers for every technology and exam, and a new set every Monday at 00:00 IST (the content week,
 * lib/ist-week.ts). Earlier weeks' sets move to "Test your preparation: history", listed by date and paginated.
 *
 * A week's set is drawn from the existing question banks (lib/server/test-prep.ts): each track's questions are put
 * in a fixed shuffled order and every week takes the next seven, so no question repeats until the whole bank has
 * been shown, and any past week's set can be rebuilt without storing anything.
 *
 * This file is the catalogue and is client-safe: categories, tracks, links and week dates.
 */
import { istWeek, weekStartDate } from "./ist-week";

/** Exam categories are shown in India only (the audience rule); Tech interviews are for everyone. */
export type PrepCategory = "tech" | "board" | "govt";
/** `locked`: a members' question as a non-member receives it: the question only, no options, answer or explanation. */
export type PrepQuestion = { id: string; q: string; code?: string; options: string[]; correct: number; why?: string; topic?: string; asked?: string; locked?: true };
/** `board`, `cls`: a Board exams set's board and class; the sections show them as tabs above the subject chips. */
export type PrepBoard = "up" | "cbse" | "icse";
export type PrepClass = "9" | "10" | "11" | "12";
export type PrepTrack = { id: string; name: string; category: PrepCategory; href: string; techId?: string; board?: PrepBoard; cls?: PrepClass; questions: PrepQuestion[]; pool: number };
export type PrepWeek = { week: number; date: string; tracks: PrepTrack[] };

export const PREP_PER_WEEK = 7;
/** Questions of every set open to everyone (user rule 2026-12-07); the rest open with a subscription. */
export const PREP_FREE = 2;

/** A question past the free ones, as a non-member receives it: what it asks, nothing that answers it. */
const lockedQuestion = ({ id, q, topic }: PrepQuestion): PrepQuestion => ({ id, q, ...(topic ? { topic } : {}), options: [], correct: -1, locked: true });
/** A week's sets as everyone may receive them: the first PREP_FREE questions of each in full, the rest locked. */
export const publicPrepWeek = (set: PrepWeek): PrepWeek =>
  ({ ...set, tracks: set.tracks.map(track => ({ ...track, questions: track.questions.map((item, i) => i < PREP_FREE ? item : lockedQuestion(item)) })) });
/** Rows per page wherever the sections paginate: the track picker and the history's dates (user rule 2026-12-07). */
export const PREP_PAGE_SIZE = 5;

export const PREP_CATEGORIES: { id: PrepCategory; name: string; india: boolean }[] = [
  { id: "tech", name: "Tech interviews", india: false },
  { id: "board", name: "Board exams", india: true },
  { id: "govt", name: "Top govt. exams", india: true },
];

/** The Board exams boards, in tab order (user request 2026-12-07): each has its own sets, Class 9 to 12. */
export const PREP_BOARDS: { id: PrepBoard; name: string }[] = [
  { id: "up", name: "UP Board" }, { id: "cbse", name: "CBSE Board" }, { id: "icse", name: "ICSE Board" },
];
/** The Board exams classes, in tab order (user request 2026-12-07): each class has its own sets. */
export const PREP_CLASSES: { id: PrepClass; name: string }[] = [
  { id: "9", name: "Class 9" }, { id: "10", name: "Class 10" }, { id: "11", name: "Class 11" }, { id: "12", name: "Class 12" },
];
/** The Board exams subjects; a set's id is `board-<board>-<class>-<subject>`, e.g. board-cbse-10-math. */
export const PREP_BOARD_SUBJECTS = [
  { id: "math", name: "Maths" }, { id: "physics", name: "Physics" }, { id: "organic", name: "Organic Chemistry" },
  { id: "inorganic", name: "Inorganic Chemistry" }, { id: "english", name: "English" }, { id: "commerce", name: "Commerce" },
] as const;
const BOARD_TRACKS: Omit<PrepTrack, "questions" | "pool">[] = PREP_BOARDS.flatMap(board => PREP_CLASSES.flatMap(cls => PREP_BOARD_SUBJECTS.map(subject =>
  ({ id: `board-${board.id}-${cls.id}-${subject.id}`, name: subject.name, category: "board" as const, href: "/board-exams", board: board.id, cls: cls.id }))));
/** A Board exams set's subject, from its id. */
export const boardSubjectOf = (trackId: string) => /^board-(?:up|cbse|icse)-(?:9|10|11|12)-(\w+)$/.exec(trackId)?.[1];

/** The tracks, in the order their chips appear; `techId` picks the logo. */
export const PREP_TRACKS: Omit<PrepTrack, "questions" | "pool">[] = [
  { id: "agentic-ai", name: "Agentic AI", category: "tech", href: "/interview-questions/agentic-ai", techId: "agentic-ai" },
  { id: "aws", name: "AWS", category: "tech", href: "/interview-questions/aws", techId: "aws" },
  { id: "nextjs", name: "Next.js", category: "tech", href: "/interview-questions/nextjs", techId: "nextjs" },
  { id: "flutter-dart", name: "Flutter & Dart", category: "tech", href: "/interview-questions", techId: "flutter" },
  { id: "ts-js", name: "TypeScript & JavaScript", category: "tech", href: "/interview-questions/typescript", techId: "typescript" },
  { id: "react", name: "React", category: "tech", href: "/interview-questions/react", techId: "react" },
  { id: "python", name: "Python", category: "tech", href: "/interview-questions/python", techId: "python" },
  { id: "nodejs", name: "Node.js", category: "tech", href: "/interview-questions/nodejs", techId: "nodejs" },
  { id: "langchain", name: "LangChain & LangGraph", category: "tech", href: "/interview-questions/langchain", techId: "langchain" },
  { id: "system-design", name: "System Design", category: "tech", href: "/interview-questions/system-design" },
  ...BOARD_TRACKS,
  { id: "nda", name: "NDA", category: "govt", href: "/competitive-exams" },
  { id: "bank-po", name: "Bank PO", category: "govt", href: "/competitive-exams" },
  { id: "ca", name: "CA", category: "govt", href: "/competitive-exams" },
  { id: "ias-pcs", name: "IAS & PCS", category: "govt", href: "/competitive-exams" },
  { id: "railways", name: "Railways", category: "govt", href: "/competitive-exams" },
  { id: "tet", name: "TET & Super TET", category: "govt", href: "/tet-exam" },
  { id: "income-tax", name: "Income Tax", category: "govt", href: "/competitive-exams" },
  { id: "mba", name: "MBA (CAT)", category: "govt", href: "/competitive-exams" },
  { id: "ssc", name: "SSC", category: "govt", href: "/competitive-exams" },
  { id: "jee", name: "JEE", category: "govt", href: "/competitive-exams" },
  { id: "neet", name: "NEET", category: "govt", href: "/competitive-exams" },
  { id: "gate", name: "GATE", category: "govt", href: "/competitive-exams" },
  { id: "ugc-net", name: "UGC NET", category: "govt", href: "/competitive-exams" },
  { id: "police", name: "Police", category: "govt", href: "/competitive-exams" },
];

/** The first week the history lists: the Monday the weekly sets start from (2 November 2026). */
export const PREP_FIRST_WEEK = istWeek(Date.UTC(2026, 10, 2));

/** Past weeks, newest first: every week from PREP_FIRST_WEEK up to the one before `current`. */
export const prepHistoryWeeks = (current: number) => Array.from({ length: Math.max(0, current - PREP_FIRST_WEEK) }, (_, i) => current - 1 - i);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "Mon 7 Dec 2026": written out by hand so the server and the browser print the same text. */
export function prepDate(week: number) {
  const [y, m, d] = weekStartDate(week).split("-").map(Number);
  return `Mon ${d} ${MONTHS[m - 1]} ${y}`;
}
