import "server-only";
import { indiaAccess } from "./audience";
import { HttpError } from "./http-error";
import { streamAccess } from "./streams-access";
import { BOARDS, isBoardYear, packOf, patternOf } from "@/lib/board-exams/boards";
import { loadPack, loadQuick } from "@/lib/board-exams/bank";
import { OFFICIAL, UPCOMING_WINDOW, schoolWindow, upcomingFor } from "@/lib/board-exams/papers";
import type { QuickItem } from "@/lib/quick-qa";
import { forBoard, type BoardId, type ClassId, type Item, type Mcq, type Sheet, type SubjectId } from "@/lib/board-exams/types";
import { mostImportant, rankAll, type Ranked } from "@/lib/board-exams/importance";
import { buildPapers, type Paper } from "@/lib/board-exams/sample-papers";
import { rng, shuffle } from "@/lib/board-exams/generated/util";
import { localizeExamData, type ExamDictionary } from "@/lib/exam-locale";
import { HINDI_SHARDS } from "@/lib/locales/hi";
import { LAB_PAGE, questionPasses, matchesTerms, QUICK_PAGE, QUIZ_MCQS, QUIZ_SETS, QUIZ_WRITTEN, searchTerms, SUGGEST_LIMIT, type LabContent, type LabExam, type LabFilters, type LabKind, type LabQuestion, type LabSummary } from "@/lib/board-lab";

/*
 * The Board Exam Lab's papers and questions (lib/board-lab.ts). Built on the server from the same material as the
 * Board Exams dashboard (loadPack, the star ratings and the paper builder), so a page sends only what it shows.
 * Rule (user request 2026-11-28): the first sample paper of each board, class and subject is free; every other paper,
 * the question lists, the quiz, the most asked questions, Quick Q&A and the revision notes need a Board Exams (or Tech)
 * membership. The exam pattern, dates and official links are public information and free.
 * Exam content is served only where it is offered, like the exam videos.
 */
type Material = { items: Item[]; mcqs: Mcq[]; asked: Ranked[]; papers: Paper[]; quick: QuickItem[]; sheets: Sheet[]; exam: LabExam };
const cache = new Map<string, Promise<Material>>();

async function dictionary(cls: ClassId, subject: SubjectId): Promise<ExamDictionary> {
  const shards = await Promise.all(["common", `board-${cls}-${subject}`].map(name => HINDI_SHARDS[name]?.().then(m => m.default, () => ({})) ?? {}));
  return Object.assign({}, ...shards);
}

async function build(board: BoardId, cls: ClassId, subject: SubjectId, hindi: boolean): Promise<Material> {
  const [raw, rawQuick] = await Promise.all([loadPack(cls, subject), loadQuick(cls, subject)]);
  const words = hindi ? await dictionary(cls, subject) : null;
  const pack = words ? localizeExamData(raw, words) : raw;
  const quick = words ? localizeExamData(rawQuick, words) : rawQuick;
  const info = BOARDS.find(b => b.id === board)!;
  const pattern = patternOf(info, cls, subject);
  const items = forBoard(pack.items, board), mcqs = forBoard(pack.mcqs, board);
  const asked = mostImportant(items, mcqs, cls, subject);
  const prefix = board === "icse" ? info.exams[cls].short : `${info.code} ${info.exams[cls].short}`;
  // The same papers as the dashboard's year-wise papers: newest year first.
  const set = buildPapers(rankAll(items, mcqs, cls, subject), board, cls, subject,
    marks => Math.max(15, Math.ceil((marks * pattern.minutes) / pattern.marks / 5) * 5), prefix, pattern.marks, asked);
  const next = upcomingFor(board, cls, packOf(subject));
  const exam: LabExam = { exam: info.exams[cls].name, paper: pattern.paper, marks: pattern.marks, minutes: pattern.minutes, sections: pattern.sections,
    next: { date: next.date, shift: next.shift, paper: next.paper, status: next.status }, window: isBoardYear(cls) ? UPCOMING_WINDOW[board] : schoolWindow(board, cls), site: OFFICIAL[board].site, links: OFFICIAL[board].links };
  return { items, mcqs, asked, papers: set.years, quick, sheets: pack.sheets, exam };
}
const material = (board: BoardId, cls: ClassId, subject: SubjectId, hindi: boolean) => {
  const key = `${board}-${cls}-${subject}-${hindi ? "hi" : "en"}`;
  let pending = cache.get(key);
  if (!pending) cache.set(key, pending = build(board, cls, subject, hindi).catch(error => { cache.delete(key); throw error; }));
  return pending;
};

const LETTERS = ["a", "b", "c", "d", "e", "f"];
const written = (item: Item, stars?: Ranked["stars"], asked?: string): LabQuestion =>
  ({ id: item.id, ch: item.ch, q: item.q, marks: item.marks, answer: item.a, steps: item.steps ?? [], hint: item.hint, stars: stars ?? item.stars, asked });
const objective = (mcq: Mcq, stars?: Ranked["stars"], asked?: string): LabQuestion =>
  ({ id: mcq.id, ch: mcq.ch, q: mcq.q, marks: 1, options: mcq.options, correct: mcq.correct, answer: `(${LETTERS[mcq.correct]}) ${mcq.options[mcq.correct]}`, steps: mcq.why ? [mcq.why] : [], stars, asked });
const ranked = (row: Ranked) => row.type === "subjective" ? written(row.item, row.stars, row.asked) : objective(row.mcq, row.stars, row.asked);

export type LabRequest = { board: BoardId; cls: ClassId; subject: SubjectId; hindi: boolean };

async function gate() {
  if (!await indiaAccess()) throw new HttpError(403, "region_unavailable");
  return streamAccess();
}

/** How much there is for a board, class and subject, and whether this viewer is a member. Never the questions. */
export async function labSummary({ board, cls, subject, hindi }: LabRequest): Promise<LabSummary> {
  const [access, m] = await Promise.all([gate(), material(board, cls, subject, hindi)]);
  return {
    member: access.member.board, signedIn: access.signedIn,
    papers: m.papers.map((p, index) => ({ index, title: p.title, year: p.year ?? 0, marks: p.marks, minutes: p.minutes, questions: p.questions.length, free: index === 0 })),
    counts: { subjective: m.items.length, objective: m.mcqs.length, quiz: QUIZ_SETS, asked: m.asked.length, quick: m.quick.length, notes: m.sheets.length },
    chapters: [...new Set([...m.items.map(i => i.ch), ...m.mcqs.map(q => q.ch)])],
    quickTopics: [...new Set(m.quick.map(item => item.topic))], exam: m.exam,
  };
}

/** Members only: up to SUGGEST_LIMIT question texts that contain the search words, for the search box's suggestions. */
export async function labSuggest(request: LabRequest, kind: "subjective" | "objective" | "asked", query: string): Promise<string[]> {
  const terms = searchTerms(query);
  // The access check and the cached material load side by side, as in labSummary; nothing is returned before the check.
  const [access, m] = await Promise.all([gate(), terms.length ? material(request.board, request.cls, request.subject, request.hindi) : null]);
  if (!access.signedIn) throw new HttpError(401, "signin_required");
  if (!access.member.board) throw new HttpError(402, "subscription_required");
  if (!m) return [];
  const rows = kind === "subjective" ? m.items.map(i => i.q) : kind === "objective" ? m.mcqs.map(q => q.q) : m.asked.map(r => r.type === "subjective" ? r.item.q : r.mcq.q);
  return [...new Set(rows.filter(text => matchesTerms(text, terms)))].slice(0, SUGGEST_LIMIT);
}

/** One paper, page or quiz: the first paper for anyone, the rest for members (401 to sign in, 402 to subscribe). */
export async function labContent(request: LabRequest, kind: LabKind, index: number, filters: LabFilters = {}): Promise<LabContent> {
  const [access, m] = await Promise.all([gate(), material(request.board, request.cls, request.subject, request.hindi)]);
  const free = kind === "papers" && index === 0;
  if (!free && !access.signedIn) throw new HttpError(401, "signin_required");
  if (!free && !access.member.board) throw new HttpError(402, "subscription_required");
  if (kind === "papers") {
    const paper = m.papers[index];
    if (!paper) throw new HttpError(404, "not_found");
    return { kind, paper };
  }
  if (kind === "quiz") {
    const set = Math.min(Math.max(index, 0), QUIZ_SETS - 1);
    // Seeded by board, class, subject and quiz number, so a quiz is the same on every visit.
    const seed = [...`${request.board}-${request.cls}-${request.subject}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
    const r = rng(seed + set * 7919);
    // A quiz can be on one chapter; it falls back to the whole subject when the chapter has too few questions.
    const ofChapter = <T extends { ch: string }>(rows: T[], min: number) => { const own = filters.ch ? rows.filter(row => row.ch === filters.ch) : rows; return own.length >= min ? own : rows; };
    const mcqs = ofChapter(m.mcqs, 4), items = ofChapter(m.items, 1);
    const short = items.filter(i => i.marks <= 3);
    return { kind, set, sets: QUIZ_SETS, mcqs: shuffle(r, mcqs).slice(0, QUIZ_MCQS).map(q => objective(q)), written: shuffle(r, short.length ? short : items).slice(0, QUIZ_WRITTEN).map(i => written(i)) };
  }
  if (kind === "notes") return { kind, sheets: m.sheets };
  if (kind === "quick") {
    const words = searchTerms(filters.q);
    const rows = m.quick.filter(item => (!filters.ch || item.topic === filters.ch) && (!words.length || matchesTerms(`${item.q} ${item.a} ${item.topic}`, words)));
    const pages = Math.max(1, Math.ceil(rows.length / QUICK_PAGE)); const page = Math.min(Math.max(index, 0), pages - 1);
    return { kind, page, pages, total: rows.length, items: rows.slice(page * QUICK_PAGE, (page + 1) * QUICK_PAGE) };
  }
  const terms = searchTerms(filters.q);
  const all: LabQuestion[] = (kind === "subjective" ? m.items.map(i => written(i)) : kind === "objective" ? m.mcqs.map(q => objective(q)) : m.asked.map(ranked)).filter(q => questionPasses(q, filters, terms));
  const pages = Math.max(1, Math.ceil(all.length / LAB_PAGE));
  const page = Math.min(Math.max(index, 0), pages - 1);
  return { kind, page, pages, total: all.length, questions: all.slice(page * LAB_PAGE, (page + 1) * LAB_PAGE) };
}
