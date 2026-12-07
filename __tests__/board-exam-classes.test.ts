import { BOARDS, CLASSES, SUBJECTS, buildTests, packOf } from "@/lib/board-exams/boards";
import { loadPack, loadQuick } from "@/lib/board-exams/bank";
import { syllabusFor } from "@/lib/board-exams/syllabus";
import { forBoard } from "@/lib/board-exams/types";

/* Classes 9 to 12, every subject (Commerce included) and every board load a full set of material (2026-12-07). */
jest.setTimeout(120_000);

test("every class and subject has 300+ questions, 300+ MCQs with a valid answer, 200 quick questions and a sheet", async () => {
  for (const { id: cls } of CLASSES) for (const { id: subject } of SUBJECTS) {
    const [pack, quick] = await Promise.all([loadPack(cls, subject), loadQuick(cls, subject)]);
    const label = `${cls}-${subject}`;
    expect([label, pack.items.length >= 300, pack.mcqs.length >= 300, quick.length >= 200, pack.sheets.length > 0]).toEqual([label, true, true, true, true]);
    expect([label, pack.mcqs.filter(m => m.correct < 0 || m.correct >= m.options.length || new Set(m.options).size !== m.options.length).map(m => m.q)]).toEqual([label, []]);
    const ids = [...pack.items, ...pack.mcqs].map(row => row.id);
    expect([label, new Set(ids).size]).toEqual([label, ids.length]);
    expect([label, pack.items.some(i => i.kind === "solved"), pack.items.some(i => i.kind === "unsolved")]).toEqual([label, true, true]);
    for (const board of BOARDS) {
      expect([label, board.id, buildTests(pack, board, cls, subject).every(t => t.mcqs.length && t.short.length && t.long.length)]).toEqual([label, board.id, true]);
      expect(forBoard(pack.mcqs, board.id).length).toBeGreaterThan(250);
    }
  }
});

test("Class 9, 11 and Commerce have a syllabus on every board", () => {
  for (const { id: cls } of CLASSES) for (const { id: subject } of SUBJECTS) {
    if ((cls === "10" || cls === "12") && subject !== "commerce") continue;
    for (const board of BOARDS) expect([cls, subject, board.id, syllabusFor(cls, packOf(subject), board.id).length > 0]).toEqual([cls, subject, board.id, true]);
  }
});
