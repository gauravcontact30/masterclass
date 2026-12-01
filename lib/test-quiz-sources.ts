import type { QuizQuestion, QuizSource } from "./test-quiz";
import { BOARDS, loadPack } from "./board-exams/boards";
import { rankAll } from "./board-exams/importance";
import { forBoard, type BoardId, type ClassId, type SubjectId } from "./board-exams/types";
import { EXAMS, loadExam, type ExamId } from "./competitive-exams/exams";
import { marksFor } from "./competitive-exams/marking";
import { COURSE_SUBJECTS } from "./commerce/catalog";
import { bankIds, INTERVIEW_TECHS, loadInterviewBank, type InterviewKind } from "./interview-bank";
import { arrangeOptions } from "./interview-questions";

/*
 * The question banks each dashboard's Test Quiz offers (lib/test-quiz.ts, user request 2026-12-01), each turned into
 * the quiz's own question shape when it is chosen (every bank loads as its own chunk, so the page ships none of them):
 *  - tech:   the interview banks of every technology, one by one or a whole kind at once (Frontend, Backend, ...);
 *  - boards: UP Board, CBSE and ICSE, Class 10 and 12, one subject or all five;
 *  - exams:  every government exam of the Competitive Exams dashboard with its own marking (negative marks too),
 *            and the CA papers (Foundation, Intermediate, Final);
 *  - ielts:  the IELTS objective bank, all skills or one skill.
 */
export type QuizDashboard = "tech" | "boards" | "exams" | "ielts";

/* ---------- Tech: interview banks ---------- */
const KIND_NAME: Record<InterviewKind, string> = {
  ai: "AI & agents", frontend: "Frontend", backend: "Backend", testing: "Testing", state: "State management",
  language: "Languages", cloud: "Cloud", tooling: "Tooling & DevOps", design: "System design", data: "Data & APIs",
};
async function techQuestions(bank: string, subject: string): Promise<QuizQuestion[]> {
  const set = await loadInterviewBank(bank);
  return set.objective.map((o, i) => {
    const { options, answer } = arrangeOptions(o);
    const companies = o.companies?.map(c => c.company) ?? [];
    return { id: `${bank}-o${i + 1}`, subject, q: o.question, code: o.code, options, correct: answer, why: o.why, marks: 1, negative: 0, stars: o.stars,
      asked: companies.length ? `Reported in interviews at ${companies.join(", ")}` : o.stars >= 5 ? "Asked in most interviews on this topic" : o.stars >= 4 ? "Asked often in interviews" : "Asked from time to time in interviews" };
  });
}
const techName = (bank: string) => {
  const [id, tab] = bank.split("/"); const tech = INTERVIEW_TECHS.find(t => t.id === id)!;
  return tab ? tech.tabs?.find(t => t.id === tab)?.title ?? tech.title : tech.title;
};
function techSources(): QuizSource[] {
  const kinds = [...new Set(INTERVIEW_TECHS.map(t => t.kind))];
  const mixed: QuizSource[] = kinds.map(kind => {
    const banks = INTERVIEW_TECHS.filter(t => t.kind === kind).flatMap(bankIds);
    return { id: `tech-kind:${kind}`, name: `${KIND_NAME[kind]}: all technologies`, group: "Mixed tests", hint: banks.map(techName).join(", "), pace: 60,
      load: async () => (await Promise.all(banks.map(bank => techQuestions(bank, techName(bank))))).flat() };
  });
  const single: QuizSource[] = INTERVIEW_TECHS.flatMap(tech => bankIds(tech).map(bank => ({ id: `tech:${bank}`, name: techName(bank), group: KIND_NAME[tech.kind], hint: tech.tagline, pace: 60,
    load: () => techQuestions(bank, techName(bank)) })));
  return [...mixed, ...single];
}

/* ---------- Board exams: UP Board, CBSE, ICSE ---------- */
const SUBJECTS: [SubjectId, string][] = [["math", "Maths"], ["physics", "Physics"], ["organic", "Organic Chemistry"], ["inorganic", "Inorganic Chemistry"], ["english", "English"]];
/** The boards as the dashboards name them. */
const BOARD_NAME: Record<BoardId, string> = { up: "UP Board", cbse: "CBSE Board", icse: "ICSE Board" };
const PACK_SHARD: Record<SubjectId, string> = { math: "math", physics: "physics", organic: "organic", inorganic: "inorganic", english: "english" };
async function boardQuestions(board: BoardId, cls: ClassId, subject: SubjectId, area: (chapter: string) => string): Promise<QuizQuestion[]> {
  const pack = await loadPack(cls, subject);
  const short = BOARDS.find(b => b.id === board)!.code;
  return rankAll(pack.items, forBoard(pack.mcqs, board), cls, subject).flatMap(row => row.type !== "objective" ? [] : [{
    id: row.mcq.id, subject: area(row.mcq.ch), q: row.mcq.q, options: row.mcq.options, correct: row.mcq.correct, why: row.mcq.why, marks: 1, negative: 0,
    stars: row.stars, asked: row.asked ? `${short} board papers · ${row.asked}` : undefined }]);
}
function boardSources(): QuizSource[] {
  return BOARDS.flatMap(board => (["10", "12"] as ClassId[]).flatMap(cls => {
    const group = `${BOARD_NAME[board.id]} · Class ${cls}`;
    const shards = (subjects: SubjectId[]) => ["common", ...subjects.map(s => `board-${cls}-${PACK_SHARD[s]}`)];
    return [
      { id: `board:${board.id}-${cls}-all`, name: `All subjects · Class ${cls}`, group, hint: SUBJECTS.map(([, name]) => name).join(", "), pace: 60, shards: shards(SUBJECTS.map(([id]) => id)),
        load: async () => (await Promise.all(SUBJECTS.map(([id, name]) => boardQuestions(board.id, cls, id, () => name)))).flat() },
      ...SUBJECTS.map(([id, name]) => ({ id: `board:${board.id}-${cls}-${id}`, name: `${name} · Class ${cls}`, group, hint: board.exams[cls].name, pace: 60, shards: shards([id]),
        load: () => boardQuestions(board.id, cls, id, chapter => chapter) })),
    ] satisfies QuizSource[];
  }));
}

/* ---------- Government exams and CA ---------- */
/** Seconds a question gets in the real paper (its questions and minutes), roughly. */
const EXAM_PACE: Partial<Record<ExamId, number>> = {
  nda: 75, defence: 60, banks: 36, railways: 54, ssc: 36, upsc: 72, "state-psc": 60, tet: 60, cbi: 36, "income-tax": 36, ib: 36, police: 54,
  insurance: 36, epfo: 48, "coast-guard": 45, isro: 60, gate: 110, "ugc-net": 72,
};
function examSources(): QuizSource[] {
  const exams: QuizSource[] = EXAMS.map(exam => ({ id: `exam:${exam.id}`, name: exam.name, group: "Government exams", hint: exam.covers, pace: EXAM_PACE[exam.id] ?? 60, shards: ["common", `exam-${exam.id}`],
    load: async () => (await loadExam(exam.id)).objective.map(o => {
      // Marks follow the exam's own scheme, read from the English subject (NDA marks Maths and GAT differently).
      const { correct, wrong } = marksFor(exam.id, o.subject);
      return { id: o.id, subject: o.subject, q: o.q, options: o.options, correct: o.correct, why: o.why, marks: correct, negative: wrong, stars: o.stars, asked: o.asked };
    }) }));
  const ca: QuizSource[] = COURSE_SUBJECTS.filter(subject => subject.course === "ca").map(subject => ({ id: `ca:${subject.id}`, name: `CA ${subject.name}`, group: `CA Exams · ${subject.level}`, hint: subject.covers, pace: 72,
    load: async () => {
      const content = (await import("./commerce/content-ca")).default[subject.id];
      return content.mcq.map((q, i) => ({ id: `${subject.id}-o${i + 1}`, subject: content.chapters[q.chapter]?.title.replace(/^Unit \d+ · /, "") ?? subject.name, q: q.q, options: q.options, correct: q.correct,
        why: q.why, marks: 1, negative: 0, asked: "ICAI pattern practice question" }));
    } }));
  return [...exams, ...ca];
}

/* ---------- IELTS ---------- */
const IELTS_SKILLS = ["Reading", "Vocabulary", "Grammar", "Linking", "Band scores"] as const;
async function ieltsQuestions(skill?: string): Promise<QuizQuestion[]> {
  const { ieltsBank } = await import("./ielts/bank");
  return ieltsBank().filter(item => item.options && item.correct !== undefined && (!skill || item.skill === skill)).map(item => ({
    id: item.id, subject: item.skill, q: item.q, options: item.options!, correct: item.correct!, why: item.steps.join(" "), marks: 1, negative: 0, stars: item.stars,
    context: item.context, contextLabel: item.contextLabel, asked: "IELTS-style question in the current test format" }));
}
function ieltsSources(): QuizSource[] {
  return [{ id: "ielts:all", name: "All skills", group: "IELTS", hint: IELTS_SKILLS.join(", "), pace: 60, load: () => ieltsQuestions() },
    ...IELTS_SKILLS.map(skill => ({ id: `ielts:${skill}`, name: skill, group: "IELTS skills", pace: skill === "Reading" ? 90 : 45, load: () => ieltsQuestions(skill) }))];
}

export function quizSources(dashboard: QuizDashboard): QuizSource[] {
  return dashboard === "tech" ? techSources() : dashboard === "boards" ? boardSources() : dashboard === "exams" ? examSources() : ieltsSources();
}
