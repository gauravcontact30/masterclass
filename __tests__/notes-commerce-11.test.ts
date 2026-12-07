import { BRANCHES, inSubject, loadNotes, NOTES_SUBJECTS, offered, type NoteChapter } from "@/lib/board-exams/notes";

/** Every string a reader sees in a chapter (not ids, branches or answer keys). */
const shown = (c: NoteChapter) => [c.title, c.unit, ...c.concepts, ...c.quick.flatMap(r => [r.q, r.a]), ...c.remember.flatMap(r => [r.q, r.a]), ...c.tips,
  ...c.formulas.flatMap(f => [f.heading, ...f.lines]), ...c.worked.flatMap(w => [w.q, w.answer, ...w.steps]), ...c.questions.flatMap(q => [q.q, q.answer]),
  ...c.mcqs.filter(m => !m.from).flatMap(m => [m.q, m.why, ...m.options])];

describe("Subject Notes: Class 11 Commerce in English and Hindi", () => {
  it.each(["cbse", "up", "icse"] as const)("%s has Accountancy, Business Studies, Banking and Financial Markets Management, chapter by chapter", async board => {
    const book = await loadNotes(board, "11", "commerce");
    expect(book.hiComplete).toBe(true);
    for (const branch of BRANCHES.commerce!) expect(book.chapters.filter(c => c.branch === branch).length).toBeGreaterThanOrEqual(8);
    // Bills of Exchange is set by UP Board and ISC, not by CBSE.
    expect(book.chapters.some(c => c.title === "Bills of Exchange")).toBe(board !== "cbse");
    expect(new Set(book.chapters.map(c => c.id)).size).toBe(book.chapters.length);
    for (const unit of book.units) expect(book.chapters.some(c => c.unit === unit)).toBe(true);
  });

  it("gives every chapter its points, answers, tips, board questions and a ten-question quiz", async () => {
    const book = await loadNotes("cbse", "11", "commerce");
    for (const c of book.chapters) {
      expect(c.concepts).toHaveLength(3);
      expect(c.quick.length).toBeGreaterThanOrEqual(3);
      expect(c.remember.length).toBeGreaterThanOrEqual(4);
      expect(c.tips.length).toBeGreaterThanOrEqual(2);
      expect(c.questions.length).toBeGreaterThanOrEqual(3);
      expect(c.mcqs.filter(m => !m.from).length).toBeGreaterThanOrEqual(5);
      expect(c.mcqs).toHaveLength(10);
      for (const m of c.mcqs) {
        expect(m.options).toHaveLength(4);
        expect(new Set(m.options).size).toBe(4);
        expect(m.correct).toBeGreaterThanOrEqual(0);
      }
      for (const w of c.worked) expect(w.answer).not.toBe("");
      expect(new Set(c.mcqs.map(m => m.id)).size).toBe(10);
    }
  });

  it("has Hindi for every line a reader sees, and no format marks left in the text", async () => {
    const book = await loadNotes("icse", "11", "commerce");
    const hi = book.hi!;
    const missing = book.chapters.flatMap(shown).filter(text => !hi[text] && /[a-z]{3}/i.test(text) && !/^[A-Z0-9 .,&()/+−×÷=^%:;·–-]+$/.test(text));
    expect(missing).toEqual([]);
    for (const text of [...book.chapters.flatMap(shown), ...Object.values(hi)]) expect(text).not.toMatch(/ \|\| | :: | ;; /);
    for (const value of Object.values(hi)) expect(value).toMatch(/[ऀ-ॿ]|^[^a-z]*$/);
  });

  it("keeps the other classes on the question packs", async () => {
    const book = await loadNotes("cbse", "12", "commerce");
    expect(book.hiComplete).toBeUndefined();
    expect(book.chapters.some(c => c.branch === "Banking")).toBe(false);
  });

  it.each([["accounts", "Accountancy"], ["business", "Business Studies"], ["banking", "Banking"], ["fmm", "Financial Markets Management"]] as const)("%s is a subject of its own with only %s chapters, in both languages", async (subject, branch) => {
    const book = await loadNotes("up", "11", subject);
    expect(book.chapters.length).toBeGreaterThanOrEqual(8);
    expect(book.chapters.every(c => c.branch === branch)).toBe(true);
    expect(book.hiComplete).toBe(true);
    for (const unit of book.units) expect(book.chapters.some(c => c.unit === unit)).toBe(true);
    expect(NOTES_SUBJECTS.find(s => s.id === subject)).toBeDefined();
  });

  it("offers Banking and FMM in Class 11, Accountancy and Business Studies in Classes 11 and 12", async () => {
    expect(["9", "10", "11", "12"].filter(c => offered("banking", c as "11"))).toEqual(["11"]);
    expect(["9", "10", "11", "12"].filter(c => offered("accounts", c as "11"))).toEqual(["11", "12"]);
    expect(offered("math", "9")).toBe(true);
    const accounts = await loadNotes("cbse", "12", "accounts"), business = await loadNotes("cbse", "12", "business");
    expect(accounts.chapters.length).toBeGreaterThan(0);
    expect(business.chapters.length).toBeGreaterThan(0);
    expect(accounts.chapters.every(c => inSubject("accounts", c.title))).toBe(true);
  });
});
