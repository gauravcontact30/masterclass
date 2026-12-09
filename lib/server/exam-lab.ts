import "server-only";
import { indiaAccess } from "./audience";
import { HttpError } from "./http-error";
import { streamAccess } from "./streams-access";
import { ALL_EXAMS, type ExamId } from "@/lib/competitive-exams/exams";
import { loadExam, loadQuick } from "@/lib/competitive-exams/bank";
import { buildExamPapers, objectiveQuestion, writtenQuestion } from "@/lib/competitive-exams/papers";
import { MARKING } from "@/lib/competitive-exams/marking";
import { CALENDAR } from "@/lib/competitive-exams/calendar";
import { buildIeltsPapers, ieltsBank } from "@/lib/ielts/bank";
import { ACADEMIC_WORDS, IDIOMS, PHRASAL_VERBS } from "@/lib/ielts/library";
import { INTERVIEW_TECHS, loadInterviewBank } from "@/lib/interview-bank";
import { arrangeOptions } from "@/lib/interview-questions";
import { rng, shuffle } from "@/lib/board-exams/generated/util";
import type { Paper, PaperQuestion } from "@/lib/board-exams/sample-papers";
import type { Stars } from "@/lib/board-exams/types";
import { LAB_PAGE, matchesTerms, questionPasses, QUICK_PAGE, QUIZ_MCQS, QUIZ_SETS, QUIZ_WRITTEN, searchTerms, SUGGEST_LIMIT, type LabContent, type LabFilters, type LabKind, type LabQuestion, type LabQuick } from "@/lib/board-lab";
import { LAB_SOURCES, TECH_PAPER_MCQS, TECH_PAPER_WRITTEN, type ExamLabInfo, type ExamLabSummary, type LabSource } from "@/lib/exam-lab";
import { COURSE_SUBJECTS, type CourseId } from "@/lib/commerce/catalog";
import type { CourseContent } from "@/lib/commerce/parse";
import { buildSubjective } from "@/lib/competitive-exams/subjective";
import type { Objective, Subjective } from "@/lib/competitive-exams/types";
import type { SyllabusChapter } from "@/lib/board-lab";
import { localizeExamData, type ExamDictionary } from "@/lib/exam-locale";
import { HINDI_SHARDS } from "@/lib/locales/hi";
import { EXAM_HINDI_REVIEWED, hindiPaper, hindiQuestion } from "@/lib/locales/exam-hi-reviewed";

/*
 * The Exam Labs' papers and questions (lib/exam-lab.ts), built on the server from the same material as the
 * Competitive Exams and IELTS dashboards and the interview banks, so a page sends only what it shows.
 * Rule (user request 2026-11-28): the first sample paper of each exam is free; every other paper, the question lists,
 * the quizzes, the most asked questions and Quick Q&A need a membership of the exam's category (Government Exams,
 * IELTS or Tech; Tech covers all). The pattern, marking and official site are public information and free.
 * Government-exam material is served only where exam content is offered; IELTS and technologies everywhere.
 *
 * Hindi medium (user request 2026-12-01, for TET first): with `hindi`, a government exam's questions, papers, subjects,
 * pattern and notes come in Hindi, from the same shards as the Competitive Exams dashboard (lib/locales/hi) with the
 * hand-reviewed strings on top (lib/locales/exam-hi-reviewed.ts). IELTS, technologies and courses stay in English.
 */
type Material = { objective: LabQuestion[]; subjective: LabQuestion[]; asked: LabQuestion[]; papers: Paper[]; quick: LabQuick[]; info: ExamLabInfo; syllabus?: SyllabusChapter[] };
const cache = new Map<string, Promise<Material>>();

const fromPaper = (q: PaperQuestion): LabQuestion => ({ id: q.id, ch: q.ch, q: q.q, marks: q.marks, answer: q.answer, steps: q.steps, hint: q.hint, stars: q.stars,
  options: q.options, correct: q.correct, negative: q.negative, context: q.context, contextLabel: q.contextLabel });
const byStars = (rows: LabQuestion[]) => [...rows].sort((a, b) => (b.stars ?? 0) - (a.stars ?? 0));
const CHECK = "Patterns, marking and dates change between notifications: confirm them with the official notification before you apply.";
const CHECK_HI = "पैटर्न, अंकन और तिथियाँ हर अधिसूचना के साथ बदल सकती हैं: आवेदन से पहले आधिकारिक अधिसूचना से पुष्टि करें।";

/** The Hindi dictionary of a government exam: the shared and exam shards, then the hand-reviewed strings. */
async function hindiDictionary(id: ExamId): Promise<ExamDictionary> {
  const shards = await Promise.all(["common", `exam-${id}`].map(name => HINDI_SHARDS[name]?.().then(m => m.default, () => ({})) ?? {}));
  return Object.assign({}, ...shards, EXAM_HINDI_REVIEWED);
}
async function examMaterial(id: ExamId, hindi: boolean): Promise<Material> {
  const meta = ALL_EXAMS.find(e => e.id === id)!;
  const [pack, quickItems, words] = await Promise.all([loadExam(id), loadQuick(id), hindi ? hindiDictionary(id) : null]);
  // Built in English (marking and the year-wise papers read the English subjects and "asked" notes), then translated.
  const set = buildExamPapers(pack, id, meta.name);
  const calendar = CALENDAR[id];
  const say = (text: string) => words?.[text] ?? text;
  const question = (q: LabQuestion): LabQuestion => words ? hindiQuestion(q, words) : q;
  const subjectTest = `${id}-subject-`;
  const paper = (p: Paper): Paper => !words ? p
    : hindiPaper(p, words, p.id.startsWith(subjectTest) ? `${say(p.id.slice(subjectTest.length))} टेस्ट · ${say(meta.name)}` : undefined);
  return {
    objective: pack.objective.map(o => question(fromPaper(objectiveQuestion(o, id)))),
    subjective: pack.subjective.map(s => question(fromPaper(writtenQuestion(s)))),
    asked: set.asked.map(q => question(fromPaper(q))),
    // Sample papers first (the first one is free), then the test series (full mock tests and subject-wise tests,
    // user request 2026-11-28), then the year-wise practice papers, newest first.
    papers: [...set.sample, ...set.mock, ...subjectTests(pack.objective, id, meta.name, set.mock[0]?.minutes ?? 60), ...set.years].map(paper),
    quick: words ? localizeExamData(quickItems, words) : quickItems,
    info: { name: say(meta.name), covers: say(meta.covers), pattern: say(meta.pattern), written: say(meta.written), marking: say(MARKING[id].basis),
      body: calendar?.body ? say(calendar.body) : null, site: calendar?.site ?? null, siteLabel: calendar?.siteLabel ?? null, frequency: calendar?.frequency ? say(calendar.frequency) : null, note: words ? CHECK_HI : CHECK },
  };
}

/** Questions in one subject-wise test, and how many such tests there are at most. */
const SUBJECT_TEST = 25, SUBJECT_TESTS = 6;
/**
 * Subject-wise tests: one test of SUBJECT_TEST questions for each of the exam's largest subjects (up to SUBJECT_TESTS),
 * timed at half a full paper's pace for half its questions, with the exam's own marking.
 */
function subjectTests(objective: Objective[], exam: ExamId, examName: string, fullMinutes: number): Paper[] {
  const bySubject = new Map<string, Objective[]>();
  for (const o of objective) bySubject.set(o.subject, [...(bySubject.get(o.subject) ?? []), o]);
  return [...bySubject.entries()].filter(([, rows]) => rows.length >= 15).sort((a, b) => b[1].length - a[1].length).slice(0, SUBJECT_TESTS)
    .map(([subject, rows]) => {
      const r = rng([...`${exam}-${subject}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 13));
      const questions = shuffle(r, rows).slice(0, SUBJECT_TEST).map(o => ({ ...objectiveQuestion(o, exam), section: "A" }));
      return { id: `${exam}-subject-${subject}`, kind: "mock" as const, title: `${examName} ${subject} test`, questions,
        marks: Math.round(questions.reduce((n, q) => n + q.marks, 0) * 100) / 100, minutes: Math.max(10, Math.ceil((fullMinutes * questions.length) / 50 / 5) * 5),
        sectionNames: { A: subject }, note: `A subject-wise test in ${subject}: ${questions.length} questions in the exam's own marking, with answers.` };
    });
}

/**
 * Practice papers built from a question bank: `mcqs` objective (section A) and `written` subjective (section B)
 * questions each, until every question has been used at least once.
 */
function practicePapers({ id, name, objective, subjective, mcqs, written, minutes, note, writtenLabel }: { id: string; name: string; objective: LabQuestion[]; subjective: LabQuestion[];
  mcqs: number; written: number; minutes: number; note: string; writtenLabel: string }): Paper[] {
  const count = Math.max(1, Math.ceil(Math.max(objective.length / mcqs, subjective.length / written)));
  const r = rng([...id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 11));
  const a = shuffle(r, objective), b = shuffle(r, subjective);
  const pick = <T,>(rows: T[], size: number, i: number) => rows.length ? Array.from({ length: Math.min(size, rows.length) }, (_, k) => rows[(i * size + k) % rows.length]) : [];
  return Array.from({ length: count }, (_, i) => {
    const questions = [...pick(a, mcqs, i).map(q => toPaperQuestion(q, "A")), ...pick(b, written, i).map(q => toPaperQuestion(q, "B"))];
    return { id: `${id}-paper-${i + 1}`, kind: "sample", title: `${name} Practice Paper ${i + 1}`, questions, marks: questions.reduce((n, q) => n + q.marks, 0), minutes,
      sectionNames: { A: "Objective · 1 mark each", B: writtenLabel }, note };
  });
}
const toPaperQuestion = (q: LabQuestion, section: string): PaperQuestion => ({ id: q.id, ch: q.ch, q: q.code ? `${q.q}\n\n${q.code}` : q.q, stars: q.stars, marks: q.marks, section,
  options: q.options, correct: q.correct, steps: q.steps, answer: q.answer });

function ieltsMaterial(): Material {
  const bank = ieltsBank();
  const set = buildIeltsPapers(bank);
  const rows = bank.map(fromPaper);
  // Quick Q&A: what each academic word, idiom and phrasal verb means.
  const quick: LabQuick[] = ([["Academic words", ACADEMIC_WORDS], ["Idioms", IDIOMS], ["Phrasal verbs", PHRASAL_VERBS]] as const).flatMap(([topic, list]) =>
    list.map((entry, i) => ({ id: `ielts-k-${topic}-${i}`, topic, q: `What does “${entry.term}” mean?`, a: `${entry.meaning} Example: ${entry.example}` })));
  return {
    objective: rows.filter(q => q.options), subjective: rows.filter(q => !q.options), asked: set.asked.map(fromPaper),
    papers: [...set.sample, ...set.years], quick,
    info: { name: "IELTS", covers: "IELTS Academic and General Training: Listening, Reading, Writing and Speaking",
      pattern: "Listening: 4 parts, 40 questions, about 30 minutes. Reading: 3 passages, 40 questions, 60 minutes. Writing: Task 1 and Task 2, 60 minutes. Speaking: a face-to-face interview in 3 parts, 11 to 14 minutes. Each skill is scored 0 to 9 and the overall band is their average.",
      written: "Writing Task 2 essays and Speaking Part 3 model answers", marking: "Band scores 0–9 per skill; Listening and Reading raw scores out of 40 convert to a band",
      body: "IELTS is jointly owned by the British Council, IDP IELTS and Cambridge University Press & Assessment", site: "https://ielts.org/", siteLabel: "ielts.org",
      frequency: "Test dates most weeks, on paper or on computer", note: "IELTS does not publish its test papers, so every set here is original practice material in the current format." },
  };
}

async function techMaterial(bank: string): Promise<Material> {
  const tech = INTERVIEW_TECHS.find(t => t.id === bank.split("/")[0])!;
  const tab = tech.tabs?.find(t => `${tech.id}/${t.id}` === bank);
  const name = tab?.title ?? tech.title;
  const set = await loadInterviewBank(bank);
  const stars = (n: number) => Math.min(5, Math.max(3, n)) as Stars;
  const objective: LabQuestion[] = set.objective.map((o, i) => { const { options, answer } = arrangeOptions(o);
    return { id: `${bank}-o${i + 1}`, ch: name, q: o.question, marks: 1, options, correct: answer, answer: `(${"abcd"[answer]}) ${options[answer]}`, steps: [o.why], stars: stars(o.stars), code: o.code }; });
  const subjective: LabQuestion[] = set.subjective.map((s, i) => ({ id: `${bank}-s${i + 1}`, ch: name, q: s.question, marks: 5, answer: s.answer, steps: [], stars: stars(s.stars), code: s.code }));
  const papers = practicePapers({ id: bank, name, objective, subjective, mcqs: TECH_PAPER_MCQS, written: TECH_PAPER_WRITTEN, minutes: 45,
    writtenLabel: "Subjective · 5 marks each", note: "A practice paper from our interview question bank, with model answers." });
  return {
    objective, subjective, asked: byStars([...objective, ...subjective]), papers,
    quick: objective.map(q => ({ id: `${q.id}-k`, topic: name, q: q.q, a: `${q.options![q.correct!]}. ${q.steps[0] ?? ""}`.trim() })),
    info: { name, covers: tab?.tagline ?? tech.tagline, pattern: `Technical interviews on ${name} usually mix short conceptual questions, a few multiple-choice or "what does this print?" checks, and one or two questions you talk through in depth.`,
      written: "Model answers to talk through in an interview", marking: null, body: null, site: null, siteLabel: null, frequency: null,
      note: "Star ratings show how often a question comes up in interviews, from our research; they are not an official count." },
  };
}

/* ---------- CA, B.Com and M.Com (lib/commerce) ---------- */
const COURSE_CONTENT: Record<CourseId, () => Promise<{ default: Record<string, CourseContent> }>> = {
  ca: () => import("@/lib/commerce/content-ca"), bcom: () => import("@/lib/commerce/content-bcom"), mcom: () => import("@/lib/commerce/content-mcom"),
};
const COURSE_INFO: Record<CourseId, Omit<ExamLabInfo, "name" | "covers">> = {
  ca: { pattern: "Foundation: four papers of 100 marks; Accounting and Business Laws are descriptive (3 hours), Quantitative Aptitude and Business Economics are objective (2 hours) with a quarter mark off for a wrong answer. Intermediate: six papers of 100 marks in two groups, each with 30 marks of multiple-choice questions and 70 descriptive. Final: six papers in two groups; papers 1 to 5 have 30 marks of case-based multiple-choice questions, and Paper 6 Integrated Business Solutions is an open-book case study paper. Pass: 40 in each paper and 50% in aggregate (of each group from Intermediate).",
    written: "Descriptive answers with workings, written to the ICAI pattern", marking: "100 marks a paper; 40 to pass each paper and 50% in aggregate",
    body: "The Institute of Chartered Accountants of India (ICAI)", site: "https://www.icai.org/", siteLabel: "icai.org",
    frequency: "Several attempts a year, in windows ICAI notifies (Foundation and Intermediate in January, May and September)",
    note: "Practice material written by us from the ICAI syllabus, not ICAI's own papers. Laws and rates change with each Finance Act and notification: follow ICAI's study material for your attempt." },
  bcom: { pattern: "Semester examinations set by your university. A typical theory paper carries 70 to 75 marks in a 3-hour end-semester exam plus 25 to 30 marks of internal assessment, with short and long answer questions; many universities add objective questions. Under NEP 2020, B.Com runs for six semesters, or eight for an Honours degree with research.",
    written: "Short and long answers, unit by unit", marking: "Usually 40% to pass each paper; check your university's ordinance",
    body: "Your university, under the UGC curriculum framework", site: "https://www.ugc.gov.in/", siteLabel: "ugc.gov.in",
    frequency: "Two semester examinations a year, usually November–December and May–June",
    note: "Units follow the core syllabus most universities teach; names and order differ, so match units with your own university's syllabus." },
  mcom: { pattern: "Semester examinations set by your university over four semesters. A typical theory paper carries 70 to 80 marks in a 3-hour end-semester exam plus internal assessment of 20 to 30 marks, with analytical and case-based long answers; most programmes include a research project or dissertation.",
    written: "Analytical long answers and case discussion, unit by unit", marking: "Usually 40% to pass each paper; check your university's ordinance",
    body: "Your university, under the UGC curriculum framework", site: "https://www.ugc.gov.in/", siteLabel: "ugc.gov.in",
    frequency: "Two semester examinations a year, usually November–December and May–June",
    note: "Units follow the core syllabus most universities teach; names and order differ, so match units with your own university's syllabus." },
};
const LETTERS = ["a", "b", "c", "d"];

/**
 * A CA paper or a B.Com / M.Com subject: its syllabus chapter by chapter (free to read), its questions (the written
 * answers, then the quick facts and short-answer forms of its multiple-choice questions, as the government exams
 * build theirs), sample papers, and a test for each chapter.
 */
async function courseMaterial(course: CourseId, id: string): Promise<Material> {
  const subject = COURSE_SUBJECTS.find(s => s.id === id)!;
  const content = (await COURSE_CONTENT[course]()).default[id];
  const chapterName = (n: number) => content.chapters[n]?.title ?? subject.name;
  const firstOfChapter = new Set(content.chapters.map((_, n) => content.mcq.findIndex(q => q.chapter === n)));
  const objective: LabQuestion[] = content.mcq.map((q, i) => ({ id: `${id}-o${i + 1}`, ch: chapterName(q.chapter), q: q.q, marks: 1, options: q.options, correct: q.correct,
    answer: `(${LETTERS[q.correct]}) ${q.options[q.correct]}`, steps: [q.why], stars: firstOfChapter.has(i) ? 5 : 4 }));
  // The same subjective set the government exams have: written answers, then quick facts, then short-answer forms.
  const authored: Subjective[] = content.written.map((w, i) => ({ id: `${id}-s${i + 1}`, subject: chapterName(w.chapter), q: w.q, a: w.points, stars: 5, asked: "", form: "descriptive" }));
  const quickItems = content.quick.map((k, i) => ({ id: `${id}-k${i + 1}`, topic: chapterName(k.chapter), q: k.q, a: k.a }));
  const asObjective: Objective[] = objective.map(q => ({ id: q.id, subject: q.ch, q: q.q, options: q.options!, correct: q.correct!, why: q.steps[0] ?? "", stars: (q.stars ?? 4) as 4 | 5, asked: "" }));
  const subjective: LabQuestion[] = buildSubjective(subject.name, authored, quickItems, asObjective).map(row => ({ id: row.id, ch: row.subject, q: row.q, stars: row.stars,
    marks: row.form === "descriptive" ? 5 : row.form === "short" ? 2 : 1, answer: row.a[0] ?? "", steps: row.a.slice(1) }));
  const sample = practicePapers({ id, name: subject.name, objective, subjective: subjective.filter(q => q.marks >= 2), mcqs: 10, written: 4, minutes: 60,
    writtenLabel: "Subjective · 5 marks for long answers, 2 for short", note: course === "ca" ? COURSE_INFO.ca.note : "A practice paper from our question bank for this subject, with model answers. It is not your university's own question paper." });
  // A test for each chapter: its multiple-choice questions and its short answers.
  const chapterTests: Paper[] = content.chapters.map((chapter, n) => {
    const questions = [...objective.filter(q => q.ch === chapter.title).map(q => toPaperQuestion(q, "A")), ...subjective.filter(q => q.ch === chapter.title && q.marks === 2).slice(0, 3).map(q => toPaperQuestion(q, "B"))];
    return { id: `${id}-chapter-${n + 1}`, kind: "mock" as const, title: `${chapter.title.replace(/^Unit \d+ · /, "")} test`, questions, marks: questions.reduce((sum, q) => sum + q.marks, 0),
      minutes: Math.max(10, questions.length * 2), sectionNames: { A: "Objective · 1 mark each", B: "Short answers · 2 marks each" }, note: `A test on ${chapter.title}, with answers.` };
  }).filter(test => test.questions.length >= 2);
  let no = 0;
  const syllabus: SyllabusChapter[] = content.chapters.map(chapter => ({ title: chapter.title, level: subject.level, summary: chapter.summary,
    topics: chapter.topics.map(topic => ({ no: ++no, title: topic.title, points: topic.points, step: null })) }));
  return {
    objective, subjective, asked: byStars([...objective, ...subjective]), papers: [...sample, ...chapterTests], syllabus,
    quick: quickItems,
    info: { name: subject.name, covers: subject.covers, ...COURSE_INFO[course] },
  };
}

function build(source: LabSource, hindi: boolean): Promise<Material> {
  return source.kind === "exam" ? examMaterial(source.exam as ExamId, hindi) : source.kind === "ielts" ? Promise.resolve(ieltsMaterial())
    : source.kind === "course" ? courseMaterial(source.course, source.subject) : techMaterial(source.bank);
}
/** Only government exams have a Hindi medium; for anything else `hindi` is ignored. */
const hasHindiMedium = (key: string) => LAB_SOURCES.get(key)?.source.kind === "exam";
const material = (key: string, hindi = false) => {
  const medium = hindi && hasHindiMedium(key);
  const id = medium ? `${key}|hi` : key;
  let pending = cache.get(id);
  if (!pending) cache.set(id, pending = build(LAB_SOURCES.get(key)!.source, medium).catch(error => { cache.delete(id); throw error; }));
  return pending;
};

async function gate(key: string) {
  const group = LAB_SOURCES.get(key)?.group;
  if (!group) throw new HttpError(404, "not_found");
  if (group === "exams" && !await indiaAccess()) throw new HttpError(403, "region_unavailable");
  const access = await streamAccess();
  return { signedIn: access.signedIn, member: access.member[group] };
}
async function members(key: string) {
  const access = await gate(key);
  if (!access.signedIn) throw new HttpError(401, "signin_required");
  if (!access.member) throw new HttpError(402, "subscription_required");
}
/**
 * The access check and the exam's material together: the check (session, membership, region) is a network round trip and
 * the material a cached build, so neither waits on the other. Nothing is returned unless the check passes. An unknown
 * key is not loaded at all; its check answers 404.
 */
async function checked<T>(check: Promise<T>, key: string, hindi: boolean): Promise<[T, Material]> {
  const [access, m] = await Promise.all([check, LAB_SOURCES.has(key) ? material(key, hindi) : null]);
  return [access, m!];
}

/** How much there is for an exam, its public details, and whether this viewer is a member. Never the questions. */
export async function examLabSummary(key: string, hindi = false): Promise<ExamLabSummary> {
  const [access, m] = await checked(gate(key), key, hindi);
  return {
    member: access.member, signedIn: access.signedIn,
    papers: m.papers.map((p, index) => ({ index, title: p.title, year: p.year ?? 0, kind: p.kind, marks: p.marks, minutes: p.minutes, questions: p.questions.length, free: index === 0, ...(p.series ? { series: p.series } : {}) })),
    counts: { subjective: m.subjective.length, objective: m.objective.length, quiz: QUIZ_SETS, asked: m.asked.length, quick: m.quick.length, notes: 0 },
    chapters: [...new Set([...m.objective, ...m.subjective].map(q => q.ch))],
    quickTopics: [...new Set(m.quick.map(item => item.topic))], info: m.info, ...(m.syllabus ? { syllabus: m.syllabus } : {}),
  };
}

/** Members only: up to SUGGEST_LIMIT question texts that contain the search words. */
export async function examLabSuggest(key: string, kind: "subjective" | "objective" | "asked", query: string, hindi = false): Promise<string[]> {
  const terms = searchTerms(query);
  if (!terms.length) { await members(key); return []; }
  const [, m] = await checked(members(key), key, hindi);
  return [...new Set(m[kind].map(q => q.q).filter(text => matchesTerms(text, terms)))].slice(0, SUGGEST_LIMIT);
}

/** One paper, page or quiz: the first paper for anyone, the rest for members (401 to sign in, 402 to subscribe). */
export async function examLabContent(key: string, kind: Exclude<LabKind, "notes">, index: number, filters: LabFilters = {}, hindi = false): Promise<LabContent> {
  const [, m] = await checked<unknown>(kind === "papers" && index === 0 ? gate(key) : members(key), key, hindi);
  if (kind === "papers") {
    const paper = m.papers[index];
    if (!paper) throw new HttpError(404, "not_found");
    return { kind, paper };
  }
  if (kind === "quiz") {
    const set = Math.min(Math.max(index, 0), QUIZ_SETS - 1);
    const r = rng([...key].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) + set * 7919);
    const ofChapter = (rows: LabQuestion[], min: number) => { const own = filters.ch ? rows.filter(row => row.ch === filters.ch) : rows; return own.length >= min ? own : rows; };
    return { kind, set, sets: QUIZ_SETS, mcqs: shuffle(r, ofChapter(m.objective, 4)).slice(0, QUIZ_MCQS), written: shuffle(r, ofChapter(m.subjective, 1)).slice(0, QUIZ_WRITTEN) };
  }
  if (kind === "quick") {
    const words = searchTerms(filters.q);
    const rows = m.quick.filter(item => (!filters.ch || item.topic === filters.ch) && (!words.length || matchesTerms(`${item.q} ${item.a} ${item.topic}`, words)));
    const pages = Math.max(1, Math.ceil(rows.length / QUICK_PAGE)); const page = Math.min(Math.max(index, 0), pages - 1);
    return { kind, page, pages, total: rows.length, items: rows.slice(page * QUICK_PAGE, (page + 1) * QUICK_PAGE) };
  }
  const terms = searchTerms(filters.q);
  const all = m[kind].filter(q => questionPasses(q, filters, terms));
  const pages = Math.max(1, Math.ceil(all.length / LAB_PAGE));
  const page = Math.min(Math.max(index, 0), pages - 1);
  return { kind, page, pages, total: all.length, questions: all.slice(page * LAB_PAGE, (page + 1) * LAB_PAGE) };
}
