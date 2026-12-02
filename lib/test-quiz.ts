/*
 * Test Quiz (user request 2026-12-01): a timed objective test inside each dashboard (Tech Learning, Board Exams,
 * Government Exams, IELTS). The reader picks a question bank, the subjects, how many questions, a timer and how often
 * the questions are asked; answers every question in any order (mark for review, change answers); then submits the
 * whole test and gets the score with negative marking, a grade, subject-wise strengths and the areas to improve, and
 * every question with its answer, explanation, marks and where it was asked before.
 *
 * This file is the engine, shared and framework-free: questions, picking, timing and scoring. The banks each
 * dashboard offers are in lib/test-quiz-sources.ts and the page is components/test-quiz.tsx.
 */

/** One objective question, already in the quiz's own shape whatever bank it came from. */
export type QuizQuestion = {
  id: string;
  /** The subject or chapter it belongs to: results are grouped by it (strengths and areas to improve). */
  subject: string;
  q: string; code?: string; options: string[]; correct: number; why?: string;
  /** A passage the question is about (IELTS Reading), shown above it. */
  context?: string; contextLabel?: string;
  /** Marks for a right answer, and taken off for a wrong one (0: no negative marking). */
  marks: number; negative: number;
  /** How often it is asked (3 to 5 stars), and where and when, as the bank records it. */
  stars?: number; asked?: string;
};

/** A question bank the reader can test on. `shards` are the Hindi dictionaries it reads in (lib/locales/hi). */
export type QuizSource = { id: string; name: string; group: string; hint?: string; shards?: string[];
  /** Seconds a question gets at the exam's own pace (the "exam pace" timer). */
  pace: number;
  /** The real paper's pattern, for a full-length mock (user request 2026-12-02): sections, questions and duration. */
  mock?: MockPattern;
  load: () => Promise<QuizQuestion[]> };

/**
 * A full-length mock on the official pattern: the paper's sections in order, how many questions each holds and the
 * whole paper's minutes. A section takes the subjects its `match` finds; a section without `match` takes the rest.
 * When the bank holds fewer questions than a section needs, the section is as long as the bank allows.
 */
export type MockSection = { name: string; match?: RegExp; count: number };
export type MockPattern = { paper: string; minutes: number; sections: MockSection[]; note?: string };

/** The mock section a subject belongs to. */
export function sectionOf(mock: MockPattern, subject: string): string {
  return (mock.sections.find(s => s.match?.test(subject)) ?? mock.sections.find(s => !s.match) ?? mock.sections[0]).name;
}
/** Questions the pattern asks for in all. */
export const mockSize = (mock: MockPattern) => mock.sections.reduce((n, s) => n + s.count, 0);

/** A mock paper: each section's quota drawn from its own subjects (spread like pickQuestions), sections in paper order. */
export function pickMock(pool: QuizQuestion[], mock: MockPattern, seed: number): QuizQuestion[] {
  const out: QuizQuestion[] = [];
  mock.sections.forEach((section, i) => {
    const own = pool.filter(q => sectionOf(mock, q.subject) === section.name);
    out.push(...pickQuestions(own, { subjects: [], rating: "any", count: section.count, seed: seed + i * 7919 }));
  });
  return out;
}

export const QUESTION_COUNTS = [10, 20, 30, 50, 100] as const;
/** Timer choices: "pace" gives each question the bank's own pace; a number is minutes for the whole test; 0 is no timer. */
export type TimerChoice = "pace" | 0 | 5 | 10 | 15 | 30 | 60;
export const TIMERS: TimerChoice[] = ["pace", 5, 10, 15, 30, 60, 0];
export type Rating = "any" | "4" | "5";

/** Seconds for the whole test, or null without a timer. */
export function testSeconds(timer: TimerChoice, count: number, paceSeconds: number): number | null {
  if (timer === 0) return null;
  return timer === "pace" ? Math.max(60, Math.round(count * paceSeconds)) : timer * 60;
}

/** A small seeded random generator, so a test (and its retake) is the same set in the same order. */
export function seeded(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s = (s + 0x6d2b79f5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function shuffled<T>(rows: T[], random: () => number): T[] {
  const out = [...rows];
  for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
}

export type QuizChoice = { subjects: string[]; rating: Rating; count: number; seed: number };
/** Questions the choice allows: the chosen subjects (none chosen: all) at the chosen rating or above. */
export const eligible = (pool: QuizQuestion[], { subjects, rating }: Pick<QuizChoice, "subjects" | "rating">) =>
  pool.filter(q => (!subjects.length || subjects.includes(q.subject)) && (rating === "any" || (q.stars ?? 3) >= Number(rating)));

/**
 * The test: `count` questions from the eligible ones, spread across the chosen subjects in proportion to their size
 * (so a small subject is not crowded out), then shuffled. Never the same question twice.
 */
export function pickQuestions(pool: QuizQuestion[], choice: QuizChoice): QuizQuestion[] {
  const random = seeded(choice.seed);
  const rows = eligible(pool, choice);
  const count = Math.min(choice.count, rows.length);
  const bySubject = new Map<string, QuizQuestion[]>();
  for (const q of shuffled(rows, random)) bySubject.set(q.subject, [...(bySubject.get(q.subject) ?? []), q]);
  // Round-robin over the subjects, largest share first, until the test is full.
  const queues = [...bySubject.values()].sort((a, b) => b.length - a.length);
  const picked: QuizQuestion[] = [];
  while (picked.length < count) for (const queue of queues) { const next = queue.shift(); if (next && picked.length < count) picked.push(next); }
  return shuffled(picked, random);
}

export type Answers = Record<string, number | undefined>;
export type QuestionResult = { question: QuizQuestion; chosen: number | undefined; status: "correct" | "wrong" | "skipped"; earned: number };
export type SubjectResult = { subject: string; total: number; correct: number; wrong: number; skipped: number; score: number; max: number; percent: number };
export type QuizResult = {
  rows: QuestionResult[]; score: number; max: number; percent: number; correct: number; wrong: number; skipped: number;
  /** Right answers out of the questions attempted. */
  accuracy: number;
  /** Lowest score first. */
  subjects: SubjectResult[];
  /** Below 60%: the areas to work on, weakest first. At 80% or more: the strong areas. */
  improve: SubjectResult[]; strong: SubjectResult[];
  grade: Grade;
};
export type Grade = { mark: "A+" | "A" | "B" | "C" | "D"; en: string; hi: string };
const round = (n: number) => Math.round(n * 100) / 100;

export function gradeOf(percent: number): Grade {
  if (percent >= 90) return { mark: "A+", en: "Outstanding: exam ready", hi: "उत्कृष्ट: परीक्षा के लिए तैयार" };
  if (percent >= 75) return { mark: "A", en: "Very good: polish the few gaps", hi: "बहुत अच्छा: कुछ कमियाँ दूर करें" };
  if (percent >= 60) return { mark: "B", en: "Good: revise the weaker subjects", hi: "अच्छा: कमज़ोर विषय दोहराएँ" };
  if (percent >= 40) return { mark: "C", en: "Fair: more practice needed", hi: "ठीक: और अभ्यास चाहिए" };
  return { mark: "D", en: "Keep going: start with the basics below", hi: "लगे रहें: नीचे दिए मूल विषयों से शुरू करें" };
}

/** The whole test marked: right answers earn their marks, wrong ones lose the negative marks, skipped ones nothing. */
export function scoreQuiz(questions: QuizQuestion[], answers: Answers): QuizResult {
  const rows: QuestionResult[] = questions.map(question => {
    const chosen = answers[question.id];
    const status = chosen === undefined ? "skipped" : chosen === question.correct ? "correct" : "wrong";
    return { question, chosen, status, earned: status === "correct" ? question.marks : status === "wrong" ? -question.negative : 0 };
  });
  const tally = (list: QuestionResult[]) => {
    const score = round(list.reduce((n, r) => n + r.earned, 0)), max = round(list.reduce((n, r) => n + r.question.marks, 0));
    return { score, max, percent: max ? Math.max(0, Math.round((score / max) * 100)) : 0,
      correct: list.filter(r => r.status === "correct").length, wrong: list.filter(r => r.status === "wrong").length, skipped: list.filter(r => r.status === "skipped").length };
  };
  const all = tally(rows);
  const names = [...new Set(questions.map(q => q.subject))];
  const subjects = names.map(subject => { const own = rows.filter(r => r.question.subject === subject); return { subject, total: own.length, ...tally(own) }; })
    .sort((a, b) => a.percent - b.percent || b.total - a.total);
  const attempted = all.correct + all.wrong;
  return { rows, ...all, accuracy: attempted ? Math.round((all.correct / attempted) * 100) : 0, subjects,
    improve: subjects.filter(s => s.percent < 60), strong: subjects.filter(s => s.percent >= 80).reverse(), grade: gradeOf(all.percent) };
}

/**
 * Where a question was asked, as chips: "CTET 2016, CTET 2019, UPTET 2021" gives CTET (2016, 2019) and UPTET (2021);
 * text without a year ("Asked often, 2001–2025", "TET (frequently asked GK)") stays as one note.
 */
const MONTH = /\s*\b(?:January|February|March|April|May|June|July|August|September|October|November|December|Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sep|Sept|Oct|Nov|Dec)$/i;
export function askedChips(asked: string | undefined): { exams: { exam: string; years: string[] }[]; note: string | null } {
  if (!asked?.trim()) return { exams: [], note: null };
  const exams: { exam: string; years: string[] }[] = [];
  let last = "";
  for (const raw of asked.split(/[,;]/)) {
    const part = raw.trim(); if (!part) continue;
    const years = part.match(/\b(?:19|20)\d{2}\b(?:\s*[–-]\s*(?:19|20)?\d{2,4})?/g);
    let exam = part.replace(/\b(?:19|20)\d{2}\b(?:\s*[–-]\s*(?:19|20)?\d{2,4})?/g, "").replace(/\s+/g, " ").trim();
    // A month or session belongs to the year ("UGC NET June 2019, December 2021": June 2019 and December 2021).
    const session = MONTH.exec(exam)?.[0].trim();
    if (session) exam = exam.slice(0, exam.length - session.length).trim();
    // Only "<exam> <year>" pieces become chips; anything else ("Asked in most years, 2001–2025") is a note.
    if (!years || /\b[a-z]{2,}\s+[a-z]{2,}\b/.test(exam)) return { exams: [], note: asked.trim() };
    const name = exam || last; last = name;
    const labels = years.map(year => session ? `${session} ${year}` : year);
    const row = exams.find(e => e.exam === name);
    if (row) row.years.push(...labels); else exams.push({ exam: name, years: labels });
  }
  return exams.length ? { exams, note: null } : { exams: [], note: asked.trim() };
}

/** One finished test, kept in this browser for the score board. */
export type Attempt = { at: number; source: string; sourceName: string; count: number; score: number; max: number; percent: number; correct: number; wrong: number; skipped: number; seconds: number };
export const HISTORY_LIMIT = 30;
/** Best, average and this attempt's place among the reader's attempts (1 is best). */
export function scoreboard(history: Attempt[], current?: Attempt) {
  const sorted = [...history].sort((a, b) => b.percent - a.percent || a.seconds - b.seconds);
  return {
    attempts: history.length,
    best: sorted[0] ?? null,
    average: history.length ? Math.round(history.reduce((n, a) => n + a.percent, 0) / history.length) : 0,
    rank: current ? sorted.findIndex(a => a.at === current.at) + 1 : 0,
    personalBest: Boolean(current && sorted[0]?.at === current.at && history.length > 1),
  };
}

/**
 * Where the time went (per-question seconds, recorded while testing): overall, on right, wrong and skipped answers, by
 * subject, and the questions that took longest. Questions never opened count as 0 seconds.
 */
export type TimeReport = { total: number; average: number; byStatus: Record<QuestionResult["status"], number>; bySubject: { subject: string; seconds: number; average: number }[]; slowest: { no: number; id: string; seconds: number; status: QuestionResult["status"] }[] };
export function timeReport(rows: QuestionResult[], seconds: Record<string, number>): TimeReport {
  const of = (r: QuestionResult) => Math.round(seconds[r.question.id] ?? 0);
  const total = rows.reduce((n, r) => n + of(r), 0);
  const avg = (list: QuestionResult[]) => list.length ? Math.round(list.reduce((n, r) => n + of(r), 0) / list.length) : 0;
  const subjects = [...new Set(rows.map(r => r.question.subject))];
  return {
    total, average: avg(rows),
    byStatus: { correct: avg(rows.filter(r => r.status === "correct")), wrong: avg(rows.filter(r => r.status === "wrong")), skipped: avg(rows.filter(r => r.status === "skipped")) },
    bySubject: subjects.map(subject => { const own = rows.filter(r => r.question.subject === subject); return { subject, seconds: own.reduce((n, r) => n + of(r), 0), average: avg(own) }; }).sort((a, b) => b.average - a.average),
    slowest: rows.map((r, i) => ({ no: i + 1, id: r.question.id, seconds: of(r), status: r.status })).filter(r => r.seconds > 0).sort((a, b) => b.seconds - a.seconds).slice(0, 5),
  };
}

/** "12:05" or "1:02:05". */
export function clock(seconds: number) {
  const s = Math.max(0, Math.round(seconds)), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}` : `${m}:${String(r).padStart(2, "0")}`;
}
