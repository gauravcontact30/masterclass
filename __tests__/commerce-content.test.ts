/**
 * @jest-environment node
 */
import { COURSE_SUBJECTS } from "@/lib/commerce/catalog";
import ca from "@/lib/commerce/content-ca";
import bcom from "@/lib/commerce/content-bcom";
import mcom from "@/lib/commerce/content-mcom";

/*
 * CA, B.Com and M.Com content (lib/commerce): every subject on the cards has its syllabus and questions, chapter by
 * chapter, and every question is well formed.
 */
const CONTENT = { ca, bcom, mcom };

test("every subject in the catalogue has content, and there is no content without a subject", () => {
  for (const subject of COURSE_SUBJECTS) expect([subject.id, Boolean(CONTENT[subject.course][subject.id])]).toEqual([subject.id, true]);
  for (const [course, subjects] of Object.entries(CONTENT)) for (const id of Object.keys(subjects))
    expect([id, COURSE_SUBJECTS.some(s => s.id === id && s.course === course)]).toEqual([id, true]);
});

test.each(COURSE_SUBJECTS.map(s => [s.id, s] as const))("%s covers its syllabus chapter by chapter with questions and answers", (_, subject) => {
  const content = CONTENT[subject.course][subject.id];
  expect(content.chapters).toHaveLength(5);
  for (const chapter of content.chapters) {
    expect(chapter.summary.length).toBeGreaterThan(5);
    expect(chapter.topics.length).toBeGreaterThanOrEqual(3);
    for (const topic of chapter.topics) expect([topic.title, topic.points.length]).toEqual([topic.title, 3]);
  }
  expect(content.mcq.length).toBeGreaterThanOrEqual(8);
  expect(content.written.length).toBeGreaterThanOrEqual(2);
  expect(content.quick.length).toBeGreaterThanOrEqual(5);
  // Every chapter has at least one multiple-choice question.
  expect(new Set(content.mcq.map(q => q.chapter)).size).toBe(5);
  for (const q of content.mcq) {
    expect(q.options).toHaveLength(4);
    expect(new Set(q.options).size).toBe(4);
    expect(q.why.length).toBeGreaterThan(3);
  }
  for (const w of content.written) expect(w.points.length).toBeGreaterThanOrEqual(3);
});
