/**
 * @jest-environment node
 */
import { isFree, playlist } from "@/lib/streams";
import { LAB_BOARDS, LAB_CLASSES, LAB_SUBJECTS, labPlaylist, labSteps, labSyllabus } from "@/lib/board-lab";
import { EXAM_PLAYLISTS } from "@/lib/streams-exams";

/*
 * The Board Exam Lab (lib/board-lab.ts, lib/server/board-lab.ts): the first video of each subject and the first sample
 * paper are free; every other paper, the question lists, the quiz and the most asked questions are for members only,
 * and none of that leaves the server for anyone else.
 */
const streamAccess = jest.fn(); const indiaAccess = jest.fn();
jest.mock("@/lib/server/streams-access", () => ({ streamAccess: () => streamAccess() }));
jest.mock("@/lib/server/audience", () => ({ indiaAccess: () => indiaAccess() }));

import { labContent, labSuggest, labSummary } from "@/lib/server/board-lab";

const NONE = { tech: false, board: false, exams: false, ielts: false };
const visitor = { signedIn: false, member: NONE }, freeUser = { signedIn: true, member: NONE }, member = { signedIn: true, member: { ...NONE, board: true } };
const status = (promise: Promise<unknown>) => promise.then(() => 200, (error: { status?: number }) => error.status);
const lab = { board: "up" as const, cls: "10" as const, subject: "math" as const, hindi: false };
beforeEach(() => { jest.clearAllMocks(); indiaAccess.mockResolvedValue(true); streamAccess.mockResolvedValue(visitor); });

test("every subject's first video is free and the rest are not", () => {
  for (const board of LAB_BOARDS) for (const cls of LAB_CLASSES) for (const subject of LAB_SUBJECTS) {
    const steps = labSteps(board, cls, subject);
    if (!steps.length) continue;
    expect([board, cls, subject, isFree(steps[0])]).toEqual([board, cls, subject, true]);
    expect(steps.slice(1).filter(isFree)).toEqual([]);
  }
});

test("organic and inorganic halves of a mixed chemistry playlist cover every step once", () => {
  for (const board of ["cbse", "icse"] as const) for (const cls of LAB_CLASSES.filter(c => labPlaylist(board, c, "organic"))) {
    const organic = labSteps(board, cls, "organic").map(s => s.id), inorganic = labSteps(board, cls, "inorganic").map(s => s.id);
    expect([...organic, ...inorganic].sort()).toEqual(playlist(labPlaylist(board, cls, "organic")!).steps.map(s => s.id).sort());
  }
});

test("the summary lists 20 years of papers, newest first and only the first free, with counts but no questions", async () => {
  const summary = await labSummary(lab);
  expect(summary.papers).toHaveLength(20);
  expect(summary.papers[0].year).toBe(2025);
  expect(summary.papers.filter(p => p.free).map(p => p.index)).toEqual([0]);
  expect(summary.counts.subjective).toBeGreaterThan(0);
  expect(JSON.stringify(summary)).not.toMatch(/"answer"|"steps"/);
});

test("the first paper is open to anyone; everything else is 401 signed out, 402 on a free plan, open to members", async () => {
  const first = await labContent(lab, "papers", 0);
  expect(first.kind === "papers" && first.paper.questions.length).toBeGreaterThan(0);
  for (const [kind, index] of [["papers", 1], ["subjective", 0], ["objective", 0], ["quiz", 0], ["asked", 0]] as const) {
    streamAccess.mockResolvedValue(visitor); expect(await status(labContent(lab, kind, index))).toBe(401);
    streamAccess.mockResolvedValue(freeUser); expect(await status(labContent(lab, kind, index))).toBe(402);
    streamAccess.mockResolvedValue(member); expect(await status(labContent(lab, kind, index))).toBe(200);
  }
});

test("members get paged questions with answers and a quiz; exam material is served only where it is offered", async () => {
  streamAccess.mockResolvedValue(member);
  const page = await labContent({ ...lab, board: "cbse", cls: "12", subject: "organic" }, "objective", 1);
  expect(page.kind === "objective" && page.questions.every(q => q.options && q.correct !== undefined && q.answer)).toBe(true);
  const quiz = await labContent(lab, "quiz", 3);
  expect(quiz.kind === "quiz" && [quiz.mcqs.length, quiz.written.length]).toEqual([10, 4]);
  indiaAccess.mockResolvedValue(false);
  expect(await status(labContent(lab, "papers", 0))).toBe(403);
  expect(await status(labSummary(lab))).toBe(403);
});

test("UP Board Hindi medium translates the material", async () => {
  streamAccess.mockResolvedValue(member);
  const page = await labContent({ ...lab, hindi: true }, "subjective", 0);
  expect(page.kind === "subjective" && page.questions.some(q => /[ऀ-ॿ]/.test(q.q))).toBe(true);
});

test("search and filters narrow the list on the server, and suggestions are for members only", async () => {
  streamAccess.mockResolvedValue(member);
  const all = await labContent(lab, "subjective", 0);
  const summary = await labSummary(lab);
  const chapter = summary.chapters[0];
  const byChapter = await labContent(lab, "subjective", 0, { ch: chapter });
  expect(byChapter.kind === "subjective" && byChapter.questions.every(q => q.ch === chapter)).toBe(true);
  expect(byChapter.kind === "subjective" && all.kind === "subjective" && byChapter.total).toBeLessThan(all.kind === "subjective" ? all.total : 0);
  const searched = await labContent(lab, "subjective", 0, { q: "Prove irrational" });
  expect(searched.kind === "subjective" && searched.total > 0 && searched.questions.every(q => /prove/i.test(`${q.q} ${q.answer} ${q.ch}`) && /irrational/i.test(`${q.q} ${q.answer} ${q.ch}`))).toBe(true);
  const fives = await labContent(lab, "subjective", 0, { marks: "5+" });
  expect(fives.kind === "subjective" && fives.questions.every(q => q.marks >= 5)).toBe(true);
  const stars = await labContent(lab, "asked", 0, { type: "objective", stars: 5 });
  expect(stars.kind === "asked" && stars.questions.every(q => q.options && q.stars === 5)).toBe(true);
  const none = await labContent(lab, "objective", 0, { q: "zzqqxx-no-such-words" });
  expect(none.kind === "objective" && [none.total, none.questions.length]).toEqual([0, 0]);
  const tips = await labSuggest(lab, "subjective", "irrational");
  expect(tips.length).toBeGreaterThan(0); expect(tips.length).toBeLessThanOrEqual(8);
  expect(tips.every(t => /irrational/i.test(t))).toBe(true);
  streamAccess.mockResolvedValue(visitor); expect(await status(labSuggest(lab, "subjective", "irrational"))).toBe(401);
  streamAccess.mockResolvedValue(freeUser); expect(await status(labSuggest(lab, "subjective", "irrational"))).toBe(402);
});

test("the syllabus lists every topic, with a video wherever one exists, and chemistry halves cover the playlist once", () => {
  for (const board of LAB_BOARDS) for (const cls of LAB_CLASSES) for (const subject of LAB_SUBJECTS) {
    const chapters = labSyllabus(board, cls, subject);
    const topics = chapters.flatMap(c => c.topics);
    expect([board, cls, subject, topics.length > 0]).toEqual([board, cls, subject, true]);
    // Every video of the subject appears in its syllabus, in order.
    expect(topics.filter(t => t.step).map(t => t.step!.id)).toEqual(labSteps(board, cls, subject).map(s => s.id));
    expect(topics.map(t => t.no)).toEqual(topics.map((_, i) => i + 1));
  }
  for (const board of ["cbse", "icse"] as const) for (const cls of LAB_CLASSES.filter(c => labPlaylist(board, c, "organic"))) {
    const both = labSyllabus(board, cls, "organic").flatMap(c => c.topics).length + labSyllabus(board, cls, "inorganic").flatMap(c => c.topics).length;
    const playlistTopics = EXAM_PLAYLISTS.find(p => p.id === labPlaylist(board, cls, "organic"))!.chapters.reduce((n, c) => n + c.topics.length, 0);
    expect(both).toBe(playlistTopics);
  }
});

test("Quick Q&A and revision notes are for members; exam details come free with the summary", async () => {
  const summary = await labSummary(lab);
  expect(summary.counts.quick).toBeGreaterThan(0);
  expect(summary.counts.notes).toBeGreaterThan(0);
  expect(summary.exam.marks).toBeGreaterThan(0);
  expect(summary.exam.links.length).toBeGreaterThan(0);
  expect(summary.exam.next.date).toBe("2027-02-13"); // UP Board High School Mathematics, UPMSP notice of 12 October 2026
  for (const kind of ["quick", "notes"] as const) {
    streamAccess.mockResolvedValue(visitor); expect(await status(labContent(lab, kind, 0))).toBe(401);
    streamAccess.mockResolvedValue(freeUser); expect(await status(labContent(lab, kind, 0))).toBe(402);
  }
  streamAccess.mockResolvedValue(member);
  const quick = await labContent(lab, "quick", 0);
  expect(quick.kind === "quick" && quick.items.length).toBe(12);
  const topic = summary.quickTopics[0];
  const byTopic = await labContent(lab, "quick", 0, { ch: topic });
  expect(byTopic.kind === "quick" && byTopic.items.every(item => item.topic === topic)).toBe(true);
  const notes = await labContent(lab, "notes", 0);
  expect(notes.kind === "notes" && notes.sheets.length).toBe(summary.counts.notes);
});
