/*
 * Subject Notes (Board Exams dashboard, user request 2026-12-07): chapter-by-chapter study notes for every board,
 * class and subject, assembled from the hand-authored material the dashboard already holds, so every chapter is
 * covered and nothing is invented here:
 *  - the syllabus units and each chapter's three study points (lib/board-lab.ts labSyllabus);
 *  - the question packs (lib/board-exams/boards.ts loadPack): short-answer facts, exam tips, worked solutions,
 *    most-important questions with star ratings, and MCQs with explanations;
 *  - the subject's formula and rule sheets, matched to the chapter by its heading;
 *  - the one-line Quick Q&A (loadQuick).
 * Chemistry is one subject here, with each chapter tagged Organic, Inorganic or Physical; Commerce chapters are tagged
 * Accountancy or Business Studies, English chapters Literature or Grammar & Writing.
 */
import { labSyllabus } from "../board-lab";
import { loadPack, loadQuick } from "./bank";
import type { QuickItem } from "../quick-qa";
import { LIT_10, LIT_UNITS, type LitChapter } from "./notes-literature";
import { authoredBook } from "./notes-authored";
import { ICSE_LIT_UNITS, ISC_LIT_UNITS, LIT_ICSE_10, LIT_ISC_12 } from "./notes-literature-cisce";
import { forBoard, type BoardId, type ClassId, type Item, type Sheet, type SubjectId } from "./types";
import { branchOf, STREAM_BRANCH, type BoardQuestion, type FormulaBlock, type NoteChapter, type NoteMcq, type NotesBook, type NotesSubject } from "./notes-meta";
// The light part (subjects, branches, types) lives in ./notes-meta so the page can import it without the notes themselves.
export * from "./notes-meta";

const words = (text: string) => text.toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(w => w.length > 3 && !STOP.has(w));
const STOP = new Set(["and", "the", "with", "from", "their", "some", "basic", "introduction", "concepts", "chapter", "part", "first", "look", "study"]);
/** A stable order (a small string hash), so a chapter's picks are the same on every visit. */
const hash = (text: string) => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return h >>> 0; };
const stable = <T extends { id: string }>(rows: T[]) => [...rows].sort((a, b) => hash(a.id) - hash(b.id));

function blocksOf(sheets: Sheet[]): FormulaBlock[] {
  const blocks: FormulaBlock[] = [];
  for (const sheet of sheets) {
    let current: FormulaBlock | null = null;
    for (const line of sheet.lines) {
      if (line.startsWith("// ")) { current = { heading: line.slice(3).trim(), lines: [] }; blocks.push(current); }
      else if (line.trim()) { if (!current) { current = { heading: sheet.title.replace(/[._-]+/g, " "), lines: [] }; blocks.push(current); } current.lines.push(line.trim()); }
    }
  }
  return blocks.filter(block => block.lines.length > 0);
}
const matches = (heading: string, chapter: string) => { const a = words(heading), b = new Set(words(chapter)); return a.some(word => b.has(word) || [...b].some(other => other.startsWith(word.slice(0, 6)) && word.length > 5)); };

const SUBJECT_IDS: Record<NotesSubject, SubjectId[]> = { math: ["math"], physics: ["physics"], chemistry: ["organic", "inorganic"], english: ["english"], commerce: ["commerce"],
  accounts: ["commerce"], business: ["commerce"], banking: ["commerce"], fmm: ["commerce"] };

/** Every chapter of a board, class and subject, with its notes. Loads the subject's packs (their own chunks). */
export async function loadNotes(board: BoardId, cls: ClassId, subject: NotesSubject): Promise<NotesBook> {
  const stream = STREAM_BRANCH[subject];
  if (stream) {
    // A Commerce branch as a subject: its chapters of the Commerce book, with the book's Hindi.
    const book = await loadNotes(board, cls, "commerce");
    const chapters = book.chapters.filter(c => c.branch === stream);
    return { ...book, chapters, units: book.units.filter(unit => chapters.some(c => c.unit === unit)) };
  }
  if (subject === "commerce" && cls === "11") return withAuthored(board, await import("./notes-commerce-11").then(m => m.COMMERCE_11));
  const parts = await Promise.all(SUBJECT_IDS[subject].map(async id => ({ id, pack: await loadPack(cls, id), quick: await loadQuick(cls, id).catch((): QuickItem[] => []), syllabus: labSyllabus(board, cls, id) })));
  const chapters: NoteChapter[] = [];
  const units: string[] = [];
  for (const { id, pack, quick, syllabus } of parts) {
    const side = id === "organic" || id === "inorganic" ? id : undefined;
    const items = forBoard(pack.items, board), mcqs = forBoard(pack.mcqs, board);
    const blocks = blocksOf(pack.sheets);
    // Syllabus units and study points by chapter title.
    const unitOf = new Map<string, string>(), pointsOf = new Map<string, readonly string[]>();
    for (const unit of syllabus) for (const topic of unit.topics) { unitOf.set(topic.title.toLowerCase(), unit.title); pointsOf.set(topic.title.toLowerCase(), topic.points); }
    // Packs sometimes name a chapter two ways ("Aldehydes and Ketones" beside the syllabus's "Aldehydes, Ketones and
    // Carboxylic Acids"); a pack chapter outside the syllabus folds into the syllabus chapter it shares a word with.
    const listed = syllabus.flatMap(unit => unit.topics.map(topic => topic.title));
    const aliasOf = (ch: string) => {
      if (listed.includes(ch)) return ch;
      const mine = words(ch.replace(/\(revision\)/i, ""));
      return listed.find(title => { const theirs = words(title); return mine.length > 0 && mine.some(word => theirs.includes(word)); }) ?? ch;
    };
    const chOf = new Map<string, string>();
    for (const row of [...items, ...mcqs]) if (!chOf.has(row.ch)) chOf.set(row.ch, aliasOf(row.ch));
    const home = (row: { ch: string }) => chOf.get(row.ch) ?? row.ch;
    const order = [...new Set([...listed, ...items.map(home), ...mcqs.map(home)])];
    const built: NoteChapter[] = [];
    for (const title of order) {
      const own = items.filter(item => home(item) === title), ownMcqs = mcqs.filter(item => home(item) === title);
      if (own.length + ownMcqs.length === 0) continue;
      const key = title.toLowerCase();
      const unit = unitOf.get(key) ?? (subject === "chemistry" ? (side === "organic" ? "Organic chemistry" : "Inorganic and physical chemistry") : "More chapters");
      if (!units.includes(unit)) units.push(unit);
      const bankRows = own.filter(item => item.kind === "bank");
      const withSteps = own.filter(item => item.steps?.length).sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0) || b.steps!.length - a.steps!.length);
      const chapterBlocks = blocks.filter(block => matches(block.heading, title));
      const questions = pickQuestions(own);
      const quickRows = quick.filter(item => item.topic === title).slice(0, 4).map(item => ({ q: item.q, a: item.a }));
      // Short-answer facts; a chapter without them (grammar, vocabulary) takes its MCQs' answers and reasons.
      const remember = bankRows.length ? bankRows.slice(0, 6).map(item => ({ q: item.q, a: item.a }))
        : stable(ownMcqs).slice(0, 6).map(item => ({ q: item.q, a: `${item.options[item.correct]}${item.why && !item.why.toLowerCase().includes(item.options[item.correct].toLowerCase()) ? `. ${item.why}` : ""}` }));
      const concepts = [...(pointsOf.get(key) ?? remember.slice(0, 3).map(row => row.q.replace(/\?$/, "")))];
      const tips = [...new Set(own.map(item => item.hint).filter((hint): hint is string => Boolean(hint)))].slice(0, 3);
      const worked = withSteps.slice(0, 2).map(item => ({ q: item.q, marks: item.marks, stars: item.stars, steps: item.steps!, answer: item.a }));
      const chapter: NoteChapter = {
        id: `${side ?? subject}:${title}`, title, unit, branch: branchOf(subject, title, side, unit), concepts, quick: quickRows, remember, tips,
        formulas: chapterBlocks.length ? chapterBlocks : (subject === "math" || subject === "physics" || subject === "chemistry" || subject === "commerce" ? blocks : []),
        formulasShared: chapterBlocks.length === 0, worked, questions, mcqs: stable(ownMcqs).slice(0, 10),
        topRated: own.filter(item => item.stars === 5).length, minutes: 0,
      };
      built.push(chapter);
    }
    // Ten MCQs a chapter: one with fewer borrows from the other chapters of its unit, and says which.
    for (const chapter of built) {
      if (chapter.mcqs.length < 10) {
        const others = stable(mcqs.filter(item => home(item) !== chapter.title && built.find(c => c.title === home(item))?.unit === chapter.unit));
        chapter.mcqs = [...chapter.mcqs, ...others.slice(0, 10 - chapter.mcqs.length).map(item => ({ ...item, from: home(item) }))];
      }
      chapter.minutes = readMinutes(chapter);
      chapters.push(chapter);
    }
  }
  if (subject === "english" && cls === "10") return board === "icse" ? withLiterature(chapters.filter(notNcertMix), units, LIT_ICSE_10, ICSE_LIT_UNITS, "icse10") : withLiterature(chapters, units, LIT_10, LIT_UNITS, "lit10");
  if (subject === "english" && cls === "12" && board === "icse") return withLiterature(chapters.filter(notNcertMix), units, LIT_ISC_12, ISC_LIT_UNITS, "isc12");
  return { chapters, units };
}

/**
 * Prescribed literature, first, in book order: Class 10 English on CBSE and UP Board (First Flight and Footprints without
 * Feet, lib/board-exams/notes-literature.ts), and ICSE Class 10 and ISC Class 12 (the 2027 CISCE lists,
 * lib/board-exams/notes-literature-cisce.ts). A chapter the packs already hold keeps its own questions after these.
 */
/** The ICSE and ISC packs' one "English Literature" chapter mixes in NCERT texts CISCE does not prescribe; the real list replaces it. */
const notNcertMix = (chapter: NoteChapter) => chapter.unit !== "English Literature";
const uniqueQ = <T extends { q: string }>(rows: T[]) => rows.filter((row, i) => rows.findIndex(other => other.q === row.q) === i);
function withLiterature(chapters: NoteChapter[], units: string[], book: LitChapter[], bookUnits: readonly string[], prefix: string): NotesBook {
  const rest = [...chapters];
  const lit: NoteChapter[] = book.map((item: LitChapter, i) => {
    const at = rest.findIndex(c => c.title.toLowerCase() === item.title.toLowerCase());
    const old = at >= 0 ? rest.splice(at, 1)[0] : null;
    const questions: BoardQuestion[] = item.questions.map(([marks, q, answer], n) => ({ id: `${prefix}-${i}-q${n}`, q, marks, answer, steps: [] }));
    const mcqs: NoteMcq[] = item.mcqs.map(([q, options, correct, why], n) => ({ id: `${prefix}-${i}-m${n}`, ch: item.title, q, options: [...options], correct, why }));
    return {
      id: old?.id ?? `english:${item.title}`, title: item.title, unit: item.unit, branch: "Literature",
      concepts: [...item.points], quick: uniqueQ([...item.quick.map(([q, a]) => ({ q, a })), ...(old?.quick ?? [])]).slice(0, 4),
      remember: uniqueQ([{ q: "Author", a: item.by }, ...item.quick.map(([q, a]) => ({ q, a })), ...(old?.remember ?? [])]).slice(0, 6),
      tips: old?.tips.length ? old.tips : ["Name the character and quote a key phrase: examiners reward exact detail from the text.", "Short answers: about 40–50 words. Long answers: about 100–120 words, with an opening line, two or three points and a conclusion."],
      formulas: [], formulasShared: false, worked: [],
      questions: uniqueQ([...questions, ...(old?.questions ?? [])]).slice(0, 5),
      mcqs: uniqueQ([...mcqs, ...(old?.mcqs.filter(m => !m.from) ?? [])]).slice(0, 10), topRated: old?.topRated ?? 0, minutes: 0,
    };
  });
  // Ten quiz questions a chapter, borrowing from the same book.
  for (const chapter of lit) {
    if (chapter.mcqs.length < 10) {
      const siblings = lit.filter(c => c !== chapter && c.unit === chapter.unit);
      // Two from each sibling, more when the unit is small (a play in three acts), so every chapter reaches ten.
      const each = Math.max(2, Math.ceil((10 - chapter.mcqs.length) / Math.max(1, siblings.length)));
      const others = stable(siblings.flatMap(c => c.mcqs.filter(m => !m.from).slice(0, each).map(m => ({ ...m, from: c.title }))));
      chapter.mcqs = [...chapter.mcqs, ...others.slice(0, 10 - chapter.mcqs.length)];
    }
    chapter.minutes = readMinutes(chapter);
  }
  return { chapters: [...lit, ...rest], units: [...bookUnits, ...units.filter(unit => !bookUnits.includes(unit))].filter(unit => [...lit, ...rest].some(c => c.unit === unit)) };
}

/**
 * A class and subject written in English and Hindi (Class 11 Commerce): the book is the whole subject, in its own order,
 * with every chapter's quiz filled to ten from the other chapters of its unit.
 */
function withAuthored(board: BoardId, text: string): NotesBook {
  const book = authoredBook("c11", "commerce", text, board);
  for (const chapter of book.chapters) {
    if (chapter.mcqs.length < 10) {
      const siblings = book.chapters.filter(c => c !== chapter && c.unit === chapter.unit);
      const each = Math.max(2, Math.ceil((10 - chapter.mcqs.length) / Math.max(1, siblings.length)));
      const others = stable(siblings.flatMap(c => c.mcqs.filter(m => !m.from).slice(0, each).map(m => ({ ...m, from: c.title }))));
      chapter.mcqs = [...chapter.mcqs, ...others.slice(0, 10 - chapter.mcqs.length)];
    }
    chapter.minutes = readMinutes(chapter);
  }
  return { chapters: book.chapters, units: book.units, hi: book.hi, hiComplete: true };
}

/**
 * One free chapter, the rest locked (user request 2026-12-07): without a membership the notes API
 * (app/api/exams/notes) serves the book's first chapter whole and every other chapter as its title, unit and branch
 * only, so locked notes never reach the browser. The book's Hindi keeps only the lines still in it.
 */
export function lockBook(book: NotesBook): NotesBook & { free: string | null } {
  const free = book.chapters[0]?.id ?? null;
  const chapters = book.chapters.map((chapter): NoteChapter => chapter.id === free ? chapter : {
    id: chapter.id, title: chapter.title, unit: chapter.unit, branch: chapter.branch, concepts: [], quick: [], remember: [], tips: [], formulas: [], formulasShared: false,
    worked: [], questions: [], mcqs: [], topRated: 0, minutes: chapter.minutes, locked: true,
  });
  let hi = book.hi;
  if (hi) {
    const shown = new Set<string>();
    const walk = (value: unknown) => { if (typeof value === "string") shown.add(value); else if (Array.isArray(value)) value.forEach(walk); else if (value && typeof value === "object") Object.values(value).forEach(walk); };
    walk(chapters); walk(book.units);
    hi = Object.fromEntries(Object.entries(hi).filter(([english]) => shown.has(english)));
  }
  return { ...book, chapters, hi, free };
}

/** Three to five board-style questions: one each of 2, 3 and 5 marks where the chapter has them, highest rated first. */
function pickQuestions(items: Item[]): BoardQuestion[] {
  const ranked = [...items].filter(item => item.kind !== "bank" || item.marks >= 2).sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0) || (b.steps?.length ?? 0) - (a.steps?.length ?? 0));
  const picked: Item[] = [];
  const band = (item: Item) => item.marks <= 2 ? 2 : item.marks <= 3 ? 3 : 5;
  for (const want of [2, 3, 5]) { const found = ranked.find(item => band(item) === want && !picked.includes(item)); if (found) picked.push(found); }
  for (const item of ranked) { if (picked.length >= 5) break; if (!picked.includes(item) && (item.steps?.length || item.marks >= 3)) picked.push(item); }
  return picked.sort((a, b) => a.marks - b.marks).map(item => ({ id: item.id, q: item.q, marks: item.marks, stars: item.stars, answer: item.a, steps: item.steps ?? [], hint: item.hint }));
}

function readMinutes(chapter: NoteChapter) {
  const text = [...chapter.concepts, ...chapter.quick.flatMap(r => [r.q, r.a]), ...chapter.remember.flatMap(r => [r.q, r.a]), ...chapter.tips,
    ...chapter.worked.flatMap(w => [w.q, ...w.steps]), ...chapter.questions.flatMap(q => [q.q, q.answer, ...q.steps]), ...chapter.mcqs.flatMap(m => [m.q, ...m.options])].join(" ");
  return Math.max(3, Math.round(text.split(/\s+/).length / 180));
}

