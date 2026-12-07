import { forBoard, type BoardId, type ClassId, type Item, type Mcq, type Pack, type PackSubject, type SubjectId } from "./types";
/*
 * Boards, classes, subjects and paper patterns: safe for the browser. The questions themselves load on the server only
 * (./bank.ts), served to members by app/api/exams/bank (user request 2026-12-07: question banks behind the membership check).
 */

/* The three boards, their two public examinations, and the theory-paper pattern each subject is usually set in. */
export type Pattern = { marks: number; minutes: number; paper: string; sections: string };
export type Board = { id: BoardId; code: string; name: string; full: string; tagline: string; exams: Record<ClassId, { short: string; name: string }>; patterns: Record<ClassId, Record<PackSubject, Pattern>> };

export const CLASSES: { id: ClassId; label: string }[] = [
  { id: "9", label: "Secondary · Class 9" }, { id: "10", label: "High School · Class 10" }, { id: "11", label: "Senior Secondary · Class 11" }, { id: "12", label: "Intermediate · Class 12" },
];
/** Classes whose papers the board itself sets (9 and 11 sit school examinations on the board's pattern). */
export const isBoardYear = (cls: ClassId) => cls === "10" || cls === "12";
export const SUBJECTS: { id: SubjectId; name: string; code: string }[] = [
  { id: "math", name: "Math", code: "∑" }, { id: "physics", name: "Physics", code: "Φ" }, { id: "organic", name: "Organic Chemistry", code: "⌬" },
  { id: "inorganic", name: "Inorganic Chemistry", code: "⚗" }, { id: "english", name: "English", code: "Aa" }, { id: "commerce", name: "Commerce", code: "₹" },
];
/** The hand-authored pack a subject reads from. */
export const packOf = (subject: SubjectId): PackSubject => subject === "organic" || subject === "inorganic" ? "chemistry" : subject;
/** A board's paper pattern for a subject (both chemistry subjects sit in the Chemistry paper). */
export const patternOf = (board: Board, cls: ClassId, subject: SubjectId) => board.patterns[cls][packOf(subject)];
/** Organic chapters of the chemistry packs; every other chemistry chapter (inorganic and physical) is Inorganic. */
const ORGANIC = /carbon|alcohol|aldehyde|ketone|carboxylic|amine|biomolecule|haloalkane|haloarene|hydrocarbon|organic|polymer/i;
export const sideOf = (chapter: string): "organic" | "inorganic" => ORGANIC.test(chapter) ? "organic" : "inorganic";

const p = (marks: number, minutes: number, paper: string, sections: string): Pattern => ({ marks, minutes, paper, sections });
/** Class 9 and 11 papers are set by schools on the board's Class 10 and 12 pattern. */
const school = (year: Record<PackSubject, Pattern>): Record<PackSubject, Pattern> =>
  Object.fromEntries(Object.entries(year).map(([key, pattern]) => [key, { ...pattern, paper: `${pattern.paper} (school examination)` }])) as Record<PackSubject, Pattern>;
const years = (ten: Record<PackSubject, Pattern>, twelve: Record<PackSubject, Pattern>): Record<ClassId, Record<PackSubject, Pattern>> => ({ "9": school(ten), "10": ten, "11": school(twelve), "12": twelve });

export const BOARDS: Board[] = [
  {
    id: "up", code: "UP", name: "UP Board", full: "Uttar Pradesh Madhyamik Shiksha Parishad", tagline: "High School and Intermediate, on the NCERT syllabus",
    exams: { "9": { short: "Class 9", name: "Class 9 Annual Examination (school)" }, "10": { short: "High School", name: "High School Examination (Class 10)" }, "11": { short: "Class 11", name: "Class 11 Annual Examination (school)" }, "12": { short: "Intermediate", name: "Intermediate Examination (Class 12)" } },
    patterns: years(
      {
        math: p(70, 195, "Mathematics", "Part A: 20 one-mark multiple-choice questions on the OMR sheet · Part B: 50 marks of descriptive questions"),
        physics: p(70, 195, "Science (Physics portion)", "Part A: 20 one-mark multiple-choice questions · Part B: descriptive questions across Physics, Chemistry and Biology"),
        chemistry: p(70, 195, "Science (Chemistry portion)", "Part A: 20 one-mark multiple-choice questions · Part B: descriptive questions across Physics, Chemistry and Biology"),
        english: p(70, 195, "English", "Part A: 20 one-mark multiple-choice questions · Part B: reading, writing, grammar and literature"),
        commerce: p(70, 195, "Commerce", "Part A: 20 one-mark multiple-choice questions · Part B: descriptive questions on book-keeping and commerce"),
      },
      {
        math: p(100, 195, "Mathematics", "Multiple-choice, very short, short and long answer questions with internal choice"),
        physics: p(70, 195, "Physics", "Multiple-choice, very short, short and long answer questions; numericals and derivations"),
        chemistry: p(70, 195, "Chemistry", "Multiple-choice, very short, short and long answer questions; reactions and numericals"),
        english: p(100, 195, "English", "Reading, writing, grammar and literature (prose, poetry and supplementary reader)"),
        commerce: p(100, 195, "Book-keeping and Accountancy, Business Studies", "Multiple-choice, very short, short and long answer questions; journal entries, accounts and theory"),
      },
    ),
  },
  {
    id: "cbse", code: "CBSE", name: "CBSE", full: "Central Board of Secondary Education", tagline: "Class 10 and Class 12, with competency and case-based questions",
    exams: { "9": { short: "Class 9", name: "Class 9 Annual Examination (school)" }, "10": { short: "Class 10", name: "Secondary School Examination (Class 10)" }, "11": { short: "Class 11", name: "Class 11 Annual Examination (school)" }, "12": { short: "Class 12", name: "Senior School Certificate Examination (Class 12)" } },
    patterns: years(
      {
        math: p(80, 180, "Mathematics (Standard)", "Section A: MCQs and assertion-reason · B: 2 marks · C: 3 marks · D: 5 marks · E: case-based, 4 marks"),
        physics: p(80, 180, "Science (Physics portion)", "Section A: MCQs · B: 2 marks · C: 3 marks · D: 5 marks · E: case-based; Physics carries about a third of the paper"),
        chemistry: p(80, 180, "Science (Chemistry portion)", "Section A: MCQs · B: 2 marks · C: 3 marks · D: 5 marks · E: case-based; Chemistry carries about a third of the paper"),
        english: p(80, 180, "English Language and Literature", "Section A: Reading · B: Writing and Grammar · C: Literature"),
        commerce: p(80, 180, "Elements of Book-keeping and Accountancy, Elements of Business", "Objective, short answer and long answer questions on accounts and business"),
      },
      {
        math: p(80, 180, "Mathematics", "Section A: MCQs and assertion-reason · B: 2 marks · C: 3 marks · D: 5 marks · E: case-based, 4 marks"),
        physics: p(70, 180, "Physics", "Section A: MCQs · B: 2 marks · C: 3 marks · D: case-based, 4 marks · E: long answer, 5 marks"),
        chemistry: p(70, 180, "Chemistry", "Section A: MCQs · B: 2 marks · C: 3 marks · D: case-based, 4 marks · E: long answer, 5 marks"),
        english: p(80, 180, "English Core", "Section A: Reading · B: Creative Writing · C: Literature"),
        commerce: p(80, 180, "Accountancy, Business Studies", "Accountancy: MCQs, short and long answers · Business Studies: MCQs, case-based and long answers"),
      },
    ),
  },
  {
    id: "icse", code: "ICSE", name: "ICSE / ISC", full: "Council for the Indian School Certificate Examinations", tagline: "ICSE for Class 10 and ISC for Class 12, with separate science papers",
    exams: { "9": { short: "ICSE Class 9", name: "ICSE Class 9 Annual Examination (school)" }, "10": { short: "ICSE", name: "ICSE Examination (Class 10)" }, "11": { short: "ISC Class 11", name: "ISC Class 11 Annual Examination (school)" }, "12": { short: "ISC", name: "ISC Examination (Class 12)" } },
    patterns: years(
      {
        math: p(80, 150, "Mathematics", "Section A: 40 marks, compulsory · Section B: 40 marks, attempt any four questions"),
        physics: p(80, 120, "Physics (Science Paper 1)", "Section A: 40 marks, compulsory · Section B: 40 marks, attempt any four questions"),
        chemistry: p(80, 120, "Chemistry (Science Paper 2)", "Section A: 40 marks, compulsory · Section B: 40 marks, attempt any four questions"),
        english: p(80, 120, "English Language (Paper 1)", "Composition · letter · notice and e-mail · comprehension · grammar"),
        commerce: p(80, 120, "Commercial Studies", "Section A: 40 marks, compulsory · Section B: 40 marks, attempt any four questions"),
      },
      {
        math: p(80, 180, "Mathematics", "Section A: compulsory · Section B or Section C: choose one"),
        physics: p(70, 180, "Physics (Paper 1, Theory)", "Section A: objective · B: short answer · C: long answer · D: case or detailed answer"),
        chemistry: p(70, 180, "Chemistry (Paper 1, Theory)", "Section A: objective · B: short answer · C: long answer · D: case or detailed answer"),
        english: p(80, 180, "English Language (Paper 1)", "Composition · directed writing · proposal · grammar · comprehension"),
        commerce: p(80, 180, "Accounts, Commerce", "Accounts: short answers, then a choice of sections · Commerce: short and long answers"),
      },
    ),
  },
];

export type Test = { id: string; title: string; mcqs: Mcq[]; short: Item[]; long: Item[]; marks: number; minutes: number };
const take = <T,>(rows: T[], start: number, count: number): T[] => rows.length ? Array.from({ length: Math.min(count, rows.length) }, (_, index) => rows[(start + index) % rows.length]) : [];

/**
 * A board's test series for one subject: three mini mocks drawn from that board's questions only, each with a
 * multiple-choice part and two written parts, timed in proportion to the board's own paper.
 */
export function buildTests(source: Pack, board: Board, cls: ClassId, subject: SubjectId): Test[] {
  const offset = BOARDS.indexOf(board);
  const mcqs = forBoard(source.mcqs, board.id); const items = forBoard(source.items, board.id);
  const shorts = items.filter(item => item.kind === "bank" || item.kind === "unsolved"); const longs = items.filter(item => item.kind === "important" || item.kind === "solved");
  const pattern = patternOf(board, cls, subject);
  return [0, 1, 2].map(n => {
    const m = take(mcqs, offset + n * 3, 5); const s = take(shorts, offset + n * 3, 3); const l = take(longs, offset * 2 + n * 3, 3);
    const marks = m.length + [...s, ...l].reduce((sum, item) => sum + item.marks, 0);
    return { id: `${board.id}-${cls}-${subject}-t${n + 1}`, title: `${board.exams[cls].short} ${SUBJECTS.find(x => x.id === subject)!.name} · Test ${n + 1}`, mcqs: m, short: s, long: l, marks, minutes: Math.max(15, Math.round(marks * pattern.minutes / pattern.marks / 5) * 5) };
  });
}
