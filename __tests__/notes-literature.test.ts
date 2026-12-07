import { loadNotes } from "@/lib/board-exams/notes";
import { LIT_ICSE_10, LIT_ISC_12 } from "@/lib/board-exams/notes-literature-cisce";

describe("Subject Notes: prescribed English literature", () => {
  it.each([
    ["icse", "10", LIT_ICSE_10, ["Julius Caesar: Act III", "The Pedestrian", "A Considerable Speck"]],
    ["icse", "12", LIT_ISC_12, ["Macbeth: Act V", "There Will Come Soft Rains", "Death be not Proud"]],
  ] as const)("%s Class %s leads with the 2027 CISCE texts, each with a full quiz", async (board, cls, book, titles) => {
    const notes = await loadNotes(board, cls, "english");
    expect(notes.chapters.slice(0, book.length).map(c => c.title)).toEqual(book.map(c => c.title));
    for (const title of titles) expect(notes.chapters.some(c => c.title === title)).toBe(true);
    for (const chapter of notes.chapters.slice(0, book.length)) {
      expect(chapter.branch).toBe("Literature");
      expect(chapter.mcqs).toHaveLength(10);
      expect(chapter.questions.length).toBeGreaterThanOrEqual(3);
    }
    // The pack's old chapter mixed in NCERT texts CISCE does not prescribe.
    expect(notes.chapters.some(c => c.unit === "English Literature")).toBe(false);
    expect(new Set(notes.chapters.flatMap(c => c.mcqs.filter(m => !m.from).map(m => m.id))).size).toBe(notes.chapters.flatMap(c => c.mcqs.filter(m => !m.from)).length);
  });

  it("keeps the NCERT readers for CBSE Class 10", async () => {
    const notes = await loadNotes("cbse", "10", "english");
    expect(notes.chapters[0].title).toBe("A Letter to God");
    expect(notes.chapters.some(c => c.title === "Julius Caesar: Act III")).toBe(false);
  });
});
