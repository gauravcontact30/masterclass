/**
 * @jest-environment node
 */
import { courseSyllabus, entrySteps, LAB_CATEGORIES, LAB_SECTIONS, LAB_SOURCES, labSectionsFor } from "@/lib/exam-lab";
import { CATEGORY_ICONS, entryIcon, SECTION_ICONS } from "@/components/exam-lab-icons";
import { isFree, playlist } from "@/lib/streams";

/*
 * Exam Labs (lib/exam-lab.ts, lib/server/exam-lab.ts): thirteen sections; the first sample paper of every exam is free,
 * every other paper and all the question lists, quizzes, most asked questions and Quick Q&A are for members of the
 * exam's category only, and none of that leaves the server for anyone else. Government exams are served only where exam
 * content is offered; IELTS and technologies everywhere.
 */
const streamAccess = jest.fn(); const indiaAccess = jest.fn();
jest.mock("@/lib/server/streams-access", () => ({ streamAccess: () => streamAccess() }));
jest.mock("@/lib/server/audience", () => ({ indiaAccess: () => indiaAccess() }));

import { examLabContent, examLabSuggest, examLabSummary } from "@/lib/server/exam-lab";

const NONE = { tech: false, board: false, exams: false, ielts: false };
const visitor = { signedIn: false, member: NONE }, freeUser = { signedIn: true, member: NONE };
const memberOf = (group: keyof typeof NONE) => ({ signedIn: true, member: { ...NONE, [group]: true } });
const status = (promise: Promise<unknown>) => promise.then(() => 200, (error: { status?: number }) => error.status);
beforeEach(() => { jest.clearAllMocks(); indiaAccess.mockResolvedValue(true); streamAccess.mockResolvedValue(visitor); });

test("there are the requested sections, each with an exam, in order", () => {
  expect(LAB_SECTIONS.map(s => s.id)).toEqual(["tech", "govt", "tet", "ielts", "income-tax", "upsc", "ssc", "police", "medical", "engineering", "higher", "management", "ca", "bcom", "mcom", "computer"]);
  for (const section of LAB_SECTIONS) expect([section.id, section.entries.length > 0]).toEqual([section.id, true]);
  // Keys are unique within a section.
  for (const section of LAB_SECTIONS) expect(new Set(section.entries.map(e => e.key)).size).toBe(section.entries.length);
});

test("every exam has a labelled category and an icon, and every section an icon", () => {
  for (const section of LAB_SECTIONS) {
    expect([section.id, Boolean(SECTION_ICONS[section.id])]).toEqual([section.id, true]);
    for (const entry of section.entries) {
      expect([entry.key, LAB_CATEGORIES[entry.category]?.length, Boolean(CATEGORY_ICONS[entry.category]), Boolean(entryIcon(entry))]).toEqual([entry.key, 2, true, true]);
    }
  }
});

test("outside the exam region only Technologies and IELTS are listed", () => {
  expect(labSectionsFor(false).map(s => s.id)).toEqual(["tech", "ielts"]);
  expect(labSectionsFor(true)).toHaveLength(16);
});

test("an exam's course videos have only the first one free, and its syllabus covers every video", () => {
  for (const section of LAB_SECTIONS) for (const entry of section.entries.filter(e => e.video)) {
    const steps = entrySteps(entry);
    expect([entry.key, steps.length > 0]).toEqual([entry.key, true]);
    expect([entry.key, isFree(steps[0])]).toEqual([entry.key, true]);
    const withVideo = courseSyllabus(entry.video).flatMap(c => c.topics).filter(t => t.step).map(t => t.step!.id);
    expect(new Set(withVideo)).toEqual(new Set(playlist(entry.video!).steps.map(s => s.id)));
  }
});

test.each([...LAB_SOURCES.keys()].filter(key => ["banks", "mca", "ielts", "tech:react", "tech:tanstack-libraries/query", "neet", "cuet"].includes(key)))(
  "%s: the summary lists papers with only the first free, and counts but no questions", async key => {
    const summary = await examLabSummary(key);
    expect(summary.papers.length).toBeGreaterThan(0);
    expect(summary.papers.filter(p => p.free).map(p => p.index)).toEqual([0]);
    expect(summary.counts.objective).toBeGreaterThan(0);
    expect(summary.counts.subjective).toBeGreaterThan(0);
    expect(summary.counts.quick).toBeGreaterThan(0);
    expect(JSON.stringify(summary)).not.toMatch(/"options"|"answer"/);
    expect(summary.info.pattern.length).toBeGreaterThan(20);
  });

test("government exams have sample papers first, then year-wise papers", async () => {
  const { papers } = await examLabSummary("banks");
  expect(papers[0].kind).toBe("sample");
  expect(papers.some(p => p.kind === "year" && p.year === 2025)).toBe(true);
});

test("the first paper is free; the rest and every list need a membership of the exam's own category", async () => {
  expect(await status(examLabContent("banks", "papers", 0))).toBe(200);
  for (const [kind, index] of [["papers", 1], ["subjective", 0], ["objective", 0], ["quiz", 0], ["asked", 0], ["quick", 0]] as const) {
    streamAccess.mockResolvedValue(visitor); expect([kind, await status(examLabContent("banks", kind, index))]).toEqual([kind, 401]);
    streamAccess.mockResolvedValue(freeUser); expect([kind, await status(examLabContent("banks", kind, index))]).toEqual([kind, 402]);
    // An IELTS membership does not open a government exam.
    streamAccess.mockResolvedValue(memberOf("ielts")); expect([kind, await status(examLabContent("banks", kind, index))]).toEqual([kind, 402]);
    streamAccess.mockResolvedValue(memberOf("exams")); expect([kind, await status(examLabContent("banks", kind, index))]).toEqual([kind, 200]);
  }
  streamAccess.mockResolvedValue(memberOf("tech")); expect(await status(examLabContent("tech:react", "objective", 0))).toBe(200);
  streamAccess.mockResolvedValue(memberOf("exams")); expect(await status(examLabContent("tech:react", "objective", 0))).toBe(402);
  streamAccess.mockResolvedValue(freeUser); expect(await status(examLabSuggest("mca", "objective", "binary"))).toBe(402);
});

test("government exams are not served outside the exam region; IELTS and technologies are", async () => {
  indiaAccess.mockResolvedValue(false);
  expect(await status(examLabSummary("ssc"))).toBe(403);
  expect(await status(examLabContent("ssc", "papers", 0))).toBe(403);
  expect(await status(examLabSummary("ielts"))).toBe(200);
  expect(await status(examLabContent("tech:nextjs", "papers", 0))).toBe(200);
});

test("members get paged, filtered questions, quizzes and quick answers", async () => {
  streamAccess.mockResolvedValue(memberOf("exams"));
  const summary = await examLabSummary("mca");
  expect(summary.chapters).toEqual(expect.arrayContaining(["Mathematics", "Computer Awareness"]));
  const page = await examLabContent("mca", "objective", 0, { ch: "Computer Awareness" });
  expect(page.kind === "objective" && page.questions.length > 0 && page.questions.every(q => q.ch === "Computer Awareness" && q.options)).toBe(true);
  const searched = await examLabContent("mca", "objective", 0, { q: "binary" });
  expect(searched.kind === "objective" && searched.total > 0).toBe(true);
  // NIMCET marking: 12 marks with 3 off for Mathematics.
  const maths = await examLabContent("mca", "objective", 0, { ch: "Mathematics" });
  expect(maths.kind === "objective" && maths.questions[0].marks === 12 && maths.questions[0].negative === 3).toBe(true);
  const quiz = await examLabContent("mca", "quiz", 3);
  expect(quiz.kind === "quiz" && quiz.mcqs.length === 10 && quiz.written.length === 4).toBe(true);
  expect(await examLabContent("mca", "quiz", 3)).toEqual(quiz);
  const quick = await examLabContent("mca", "quick", 0);
  expect(quick.kind === "quick" && quick.items.length).toBe(12);
  expect(await examLabSuggest("mca", "objective", "binary")).not.toHaveLength(0);
});

test("a technology's practice papers carry objective and subjective sections and use every question", async () => {
  streamAccess.mockResolvedValue(memberOf("tech"));
  const summary = await examLabSummary("tech:react");
  const papers = await Promise.all(summary.papers.map(p => examLabContent("tech:react", "papers", p.index)));
  const ids = new Set(papers.flatMap(p => p.kind === "papers" ? p.paper.questions.map(q => q.id) : []));
  expect(ids.size).toBe(summary.counts.objective + summary.counts.subjective);
  const first = papers[0]; expect(first.kind === "papers" && Object.keys(first.paper.sectionNames ?? {})).toEqual(["A", "B"]);
});

test("government exams have a test series: full mock tests and subject-wise tests, after the sample papers", async () => {
  for (const key of ["neet", "jee"]) {
    const { papers } = await examLabSummary(key);
    const kinds = papers.map(p => p.kind);
    expect(kinds[0]).toBe("sample");
    expect(papers.filter(p => p.free).map(p => p.index)).toEqual([0]);
    const tests = papers.filter(p => p.kind === "mock");
    expect(tests.some(p => /Mock Test/.test(p.title))).toBe(true);
    expect(tests.some(p => / test$/.test(p.title))).toBe(true);
    // Sample papers, then the test series, then year-wise papers.
    expect(kinds.indexOf("mock")).toBeGreaterThan(kinds.lastIndexOf("sample"));
    expect(kinds.indexOf("year")).toBeGreaterThan(kinds.lastIndexOf("mock"));
  }
  streamAccess.mockResolvedValue(memberOf("exams"));
  const { papers } = await examLabSummary("neet");
  const subjectTest = papers.find(p => p.kind === "mock" && / test$/.test(p.title))!;
  const paper = await examLabContent("neet", "papers", subjectTest.index);
  expect(paper.kind === "papers" && paper.paper.questions.length).toBe(25);
});

test.each(["course:ca-f1", "course:ca-x6", "course:bc-fa", "course:bc-gst", "course:mc-sapm"])("%s: a chapter-wise syllabus for everyone, sample papers and chapter tests, and only the first paper free", async key => {
  const summary = await examLabSummary(key);
  expect(summary.syllabus).toHaveLength(5);
  for (const chapter of summary.syllabus!) expect(chapter.topics.length).toBeGreaterThanOrEqual(3);
  expect(summary.papers[0].kind).toBe("sample");
  expect(summary.papers.filter(p => p.kind === "mock").length).toBeGreaterThanOrEqual(4);
  expect(summary.papers.filter(p => p.free).map(p => p.index)).toEqual([0]);
  expect(summary.chapters.length).toBe(5);
  expect(summary.counts.subjective).toBeGreaterThan(summary.counts.objective);
  expect(JSON.stringify(summary)).not.toMatch(/"options"|"answer"/);
  expect(await status(examLabContent(key, "papers", 0))).toBe(200);
  expect(await status(examLabContent(key, "papers", 1))).toBe(401);
  streamAccess.mockResolvedValue(freeUser); expect(await status(examLabContent(key, "objective", 0))).toBe(402);
  streamAccess.mockResolvedValue(memberOf("exams"));
  const chapter = summary.chapters[2];
  const page = await examLabContent(key, "objective", 0, { ch: chapter });
  expect(page.kind === "objective" && page.questions.length > 0 && page.questions.every(q => q.ch === chapter)).toBe(true);
  const test = await examLabContent(key, "papers", summary.papers.findIndex(p => p.kind === "mock"));
  expect(test.kind === "papers" && test.paper.questions.length).toBeGreaterThanOrEqual(2);
});
