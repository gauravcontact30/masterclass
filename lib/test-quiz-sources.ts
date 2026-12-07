import type { MockPattern, QuizQuestion, QuizSource } from "./test-quiz";
import { BOARDS } from "./board-exams/boards";
import { loadPack } from "./board-exams/bank-client";
import { rankAll } from "./board-exams/importance";
import { forBoard, type BoardId, type ClassId, type SubjectId } from "./board-exams/types";
import { EXAMS, type ExamId } from "./competitive-exams/exams";
import { loadExam } from "./competitive-exams/bank-client";
import { marksFor } from "./competitive-exams/marking";
import { COURSE_SUBJECTS } from "./commerce/catalog";
import { bankIds, INTERVIEW_TECHS, loadInterviewBank, type InterviewKind } from "./interview-bank";
import { arrangeOptions } from "./interview-questions";

/*
 * The question banks each dashboard's Test Quiz offers (lib/test-quiz.ts, user request 2026-12-01), each turned into
 * the quiz's own question shape when it is chosen (every bank loads as its own chunk, so the page ships none of them):
 *  - tech:   the interview banks of every technology, one by one or a whole kind at once (Frontend, Backend, ...);
 *  - boards: UP Board, CBSE and ICSE, Class 9 to 12, one subject or all six;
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
const SUBJECTS: [SubjectId, string][] = [["math", "Maths"], ["physics", "Physics"], ["organic", "Organic Chemistry"], ["inorganic", "Inorganic Chemistry"], ["english", "English"], ["commerce", "Commerce"]];
/** The boards as the dashboards name them. */
const BOARD_NAME: Record<BoardId, string> = { up: "UP Board", cbse: "CBSE Board", icse: "ICSE Board" };
const PACK_SHARD: Record<SubjectId, string> = { math: "math", physics: "physics", organic: "organic", inorganic: "inorganic", english: "english", commerce: "commerce" };
async function boardQuestions(board: BoardId, cls: ClassId, subject: SubjectId, area: (chapter: string) => string): Promise<QuizQuestion[]> {
  const pack = await loadPack(cls, subject);
  const short = BOARDS.find(b => b.id === board)!.code;
  return rankAll(pack.items, forBoard(pack.mcqs, board), cls, subject).flatMap(row => row.type !== "objective" ? [] : [{
    id: row.mcq.id, subject: area(row.mcq.ch), q: row.mcq.q, options: row.mcq.options, correct: row.mcq.correct, why: row.mcq.why, marks: 1, negative: 0,
    stars: row.stars, asked: row.asked ? `${short} board papers · ${row.asked}` : undefined }]);
}
function boardSources(): QuizSource[] {
  return BOARDS.flatMap(board => (["9", "10", "11", "12"] as ClassId[]).flatMap(cls => {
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
/*
 * Full-length mocks on each paper's official pattern (user request 2026-12-02): the sections in paper order, questions
 * per section and the minutes, from the latest notification we know of. Subject names are the banks' own.
 */
const GS = /polity|history|geograph|econom|environment|science|knowledge|awareness|current|sports|defence|banking|agenc|cbi|corruption|criminal|forensic/i;
const QUANT = /quant|numeracy|math|arithmetic/i;
const REASON = /reason|intelligence/i;
const MOCKS: Partial<Record<ExamId, MockPattern>> = {
  upsc: { paper: "UPSC Civil Services (IAS) Prelims · GS Paper I", minutes: 120, sections: [{ name: "General Studies", match: GS, count: 70 }, { name: "CSAT: Numeracy & Reasoning", count: 30 }],
    note: "100 questions, 200 marks, 2 hours; one-third of a question's marks is deducted for a wrong answer. The real GS Paper I is all General Studies; this mock adds CSAT practice where the bank's GS questions run short." },
  "state-psc": { paper: "State PSC (PCS) Prelims · General Studies", minutes: 120, sections: [{ name: "General Studies", match: GS, count: 90 }, { name: "Aptitude & Reasoning", count: 60 }],
    note: "150 questions, 2 hours (UPPSC pattern), one-third negative marking." },
  tet: { paper: "CTET Paper I (Classes 1–5)", minutes: 150, sections: [{ name: "Child Development & Pedagogy", match: /child|pedagog|inclusive|education/i, count: 30 }, { name: "Mathematics", match: /^math/i, count: 30 }, { name: "Environmental Studies & GK", match: /environment|science|polity|history|geograph|knowledge/i, count: 30 }, { name: "Reasoning", count: 60 }],
    note: "150 questions, 150 marks, 2 h 30 min, no negative marking." },
  cbi: { paper: "SSC CGL Tier 1 (CBI Sub-Inspector)", minutes: 60, sections: [{ name: "General Intelligence & Reasoning", match: REASON, count: 25 }, { name: "General Awareness", match: GS, count: 25 }, { name: "Quantitative Aptitude", count: 50 }],
    note: "100 questions, 200 marks, 60 minutes, −0.50 for a wrong answer." },
  ssc: { paper: "SSC CGL Tier 1", minutes: 60, sections: [{ name: "General Intelligence & Reasoning", match: REASON, count: 25 }, { name: "General Awareness", match: GS, count: 25 }, { name: "Quantitative Aptitude", match: QUANT, count: 25 }, { name: "English Comprehension", count: 25 }] },
  nda: { paper: "NDA & NA · Paper I Mathematics", minutes: 150, sections: [{ name: "Mathematics", match: /math/i, count: 120 }], note: "120 questions, 300 marks, 2 h 30 min, one-third negative marking." },
  banks: { paper: "IBPS PO Prelims", minutes: 60, sections: [{ name: "Reasoning Ability", match: REASON, count: 35 }, { name: "Quantitative Aptitude", match: QUANT, count: 35 }, { name: "English Language", count: 30 }] },
  railways: { paper: "RRB NTPC CBT-1", minutes: 90, sections: [{ name: "General Awareness", match: GS, count: 40 }, { name: "Mathematics", match: QUANT, count: 30 }, { name: "General Intelligence & Reasoning", count: 30 }] },
};
const exactly = (name: string) => new RegExp(`^${name}$`, "i");
/** JEE Main, JEE Advanced, NEET and CPMT, from the JEE and NEET banks with each paper's own marking. */
function entranceSources(): QuizSource[] {
  const from = (exam: "jee" | "neet", marks: number, negative: number, asked?: string) => async (): Promise<QuizQuestion[]> => (await loadExam(exam)).objective.map(o =>
    ({ id: o.id, subject: o.subject, q: o.q, options: o.options, correct: o.correct, why: o.why, marks, negative, stars: o.stars, asked: o.asked ?? asked }));
  const pcm = (count: number) => [{ name: "Physics", match: exactly("Physics"), count }, { name: "Chemistry", match: exactly("Chemistry"), count }, { name: "Mathematics", count }];
  const group = "Engineering & Medical entrance";
  return [
    { id: "entrance:jee-main", name: "IIT JEE Main", group, hint: "NTA JEE Main Paper 1 (B.E./B.Tech): Physics, Chemistry, Mathematics", pace: 144, load: from("jee", 4, 1),
      mock: { paper: "JEE Main Paper 1 (B.E./B.Tech)", minutes: 180, sections: pcm(25), note: "75 questions, 300 marks, 3 hours: +4 for a correct answer, −1 for a wrong one. Numerical-value questions appear here as options." } },
    { id: "entrance:jee-advanced", name: "IIT JEE Advanced", group, hint: "JEE Advanced Paper 1 and 2 (single-correct MCQs): Physics, Chemistry, Mathematics", pace: 200, load: from("jee", 3, 1),
      mock: { paper: "JEE Advanced · Paper 1", minutes: 180, sections: pcm(17), note: "Single-correct MCQs: +3 for a correct answer, −1 for a wrong one. 3 hours per paper." } },
    { id: "entrance:neet", name: "NEET UG", group, hint: "NTA NEET UG: Physics, Chemistry, Biology (Botany and Zoology)", pace: 60, load: from("neet", 4, 1),
      mock: { paper: "NEET UG", minutes: 180, sections: [{ name: "Physics", match: exactly("Physics"), count: 45 }, { name: "Chemistry", match: exactly("Chemistry"), count: 45 }, { name: "Biology", count: 90 }],
        note: "180 questions, 720 marks, 3 hours: +4 for a correct answer, −1 for a wrong one." } },
    { id: "entrance:cpmt", name: "CPMT (Pre-Medical)", group, hint: "Combined Pre-Medical Test pattern: Physics, Chemistry, Biology (state PMTs now admit through NEET UG)", pace: 60, load: from("neet", 4, 1, "Pre-medical (CPMT / PMT) pattern question"),
      mock: { paper: "CPMT · Physics, Chemistry, Biology", minutes: 180, sections: [{ name: "Physics", match: exactly("Physics"), count: 50 }, { name: "Chemistry", match: exactly("Chemistry"), count: 50 }, { name: "Biology", count: 50 }],
        note: "State CPMTs now admit through NEET UG, so this mock marks +4 for a correct answer and −1 for a wrong one, as NEET does." } },
  ];
}
/** CA papers, and B.Com and M.Com subjects, each a bank of its own (chapters are the subjects of the result). */
function commerceSources(): QuizSource[] {
  const content = { ca: () => import("./commerce/content-ca"), bcom: () => import("./commerce/content-bcom"), mcom: () => import("./commerce/content-mcom") } as const;
  const label = { ca: "CA", bcom: "B.Com", mcom: "M.Com" } as const;
  const asked = { ca: "ICAI pattern practice question", bcom: "University semester exam pattern question", mcom: "University semester exam pattern question" } as const;
  const one = (course: keyof typeof content, subjectId: string, name: string) => async (): Promise<QuizQuestion[]> => {
    const pack = (await content[course]()).default[subjectId];
    return (pack?.mcq ?? []).map((q, i) => ({ id: `${subjectId}-o${i + 1}`, subject: pack.chapters[q.chapter]?.title.replace(/^Unit \d+ · /, "") ?? name, q: q.q, options: q.options, correct: q.correct,
      why: q.why, marks: 1, negative: 0, asked: asked[course] }));
  };
  return (["ca", "bcom", "mcom"] as const).flatMap(course => {
    const subjects = COURSE_SUBJECTS.filter(subject => subject.course === course);
    const all: QuizSource[] = course === "ca" ? [] : [{ id: `${course}:all`, name: `${label[course]}: all subjects`, group: `${label[course]} exams`, hint: subjects.map(s => s.name).join(", "), pace: 54,
      // Every subject at once: each question's subject is its paper, so the result reads subject by subject.
      load: async () => (await Promise.all(subjects.map(async s => (await one(course, s.id, s.name)()).map(q => ({ ...q, subject: s.name }))))).flat() }];
    return [...all, ...subjects.map(subject => ({ id: `${course}:${subject.id}`, name: `${label[course]} ${subject.name}`, group: course === "ca" ? `CA Exams · ${subject.level}` : `${label[course]} exams`,
      hint: course === "ca" ? subject.covers : `${subject.level} · ${subject.covers}`, pace: course === "ca" ? 72 : 54, load: one(course, subject.id, subject.name) }))];
  });
}
function examSources(): QuizSource[] {
  const exams: QuizSource[] = EXAMS.map(exam => ({ id: `exam:${exam.id}`, name: exam.name, group: "Government exams", hint: exam.covers, pace: EXAM_PACE[exam.id] ?? 60, shards: ["common", `exam-${exam.id}`], mock: MOCKS[exam.id],
    load: async () => (await loadExam(exam.id)).objective.map(o => {
      // Marks follow the exam's own scheme, read from the English subject (NDA marks Maths and GAT differently).
      const { correct, wrong } = marksFor(exam.id, o.subject);
      return { id: o.id, subject: o.subject, q: o.q, options: o.options, correct: o.correct, why: o.why, marks: correct, negative: wrong, stars: o.stars, asked: o.asked };
    }) }));
  return [...exams, ...entranceSources(), ...commerceSources()];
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
  return [{ id: "ielts:all", name: "All skills", group: "IELTS", hint: IELTS_SKILLS.join(", "), pace: 60, load: () => ieltsQuestions(),
    mock: { paper: "IELTS Academic · objective sections", minutes: 60, sections: [{ name: "Reading", match: exactly("Reading"), count: 20 }, { name: "Vocabulary & Grammar", match: /vocab|grammar|linking/i, count: 15 }, { name: "Band scores", count: 5 }],
      note: "A timed hour like the Reading paper; Writing and Speaking are practised in Improve English." } },
    ...IELTS_SKILLS.map(skill => ({ id: `ielts:${skill}`, name: skill, group: "IELTS skills", pace: skill === "Reading" ? 90 : 45, load: () => ieltsQuestions(skill) }))];
}

export function quizSources(dashboard: QuizDashboard): QuizSource[] {
  return dashboard === "tech" ? techSources() : dashboard === "boards" ? boardSources() : dashboard === "exams" ? examSources() : ieltsSources();
}
