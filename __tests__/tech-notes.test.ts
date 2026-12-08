import { TECH_CATEGORIES, TECHNOLOGIES } from "@/lib/tech-notes/meta";
import { loadTechBook, lockTechBook, techProfile } from "@/lib/tech-notes/notes";
import { VOCAB } from "@/lib/tech-notes/vocab";

/** Tech Notes (user request 2026-12-08): every listed technology has well-formed notes, and locking sends titles only. */
describe("Tech Notes content", () => {
  test("covers the 42 requested technologies, each in a known category", () => {
    expect(TECHNOLOGIES).toHaveLength(42);
    expect(new Set(TECHNOLOGIES.map(t => t.id)).size).toBe(42);
    const categories = new Set(TECH_CATEGORIES.map(c => c.id));
    for (const tech of TECHNOLOGIES) expect(categories.has(tech.category)).toBe(true);
  });

  test.each(TECHNOLOGIES.map(t => [t.id]))("%s has valid topics", async id => {
    const book = await loadTechBook(id as never);
    expect(book.topics.length).toBeGreaterThanOrEqual(5);
    expect(new Set(book.topics.map(t => t.id)).size).toBe(book.topics.length);
    for (const topic of book.topics) {
      expect(topic.ideas.length).toBeGreaterThan(0);
      expect(topic.keys.length).toBeGreaterThan(0);
      expect(topic.interview.length).toBeGreaterThan(0);
      expect([3, 4, 5]).toContain(topic.stars);
      expect(["most", "often", "sometimes"]).toContain(topic.asked);
      for (const m of topic.mcqs) {
        expect(m.options.length).toBeGreaterThanOrEqual(2);
        expect(m.correct).toBeGreaterThanOrEqual(0);
        expect(m.correct).toBeLessThan(m.options.length);
        expect(m.why.length).toBeGreaterThan(0);
      }
    }
  });

  test("every technology has quiz questions and a most-asked topic", async () => {
    for (const tech of TECHNOLOGIES) {
      const book = await loadTechBook(tech.id);
      expect(book.topics.some(t => t.mcqs.length > 0)).toBe(true);
      expect(book.topics.some(t => t.asked === "most" || t.stars >= 4)).toBe(true);
    }
  });

  // Expansion targets, raised category by category: big technologies 50+, small libraries capped at their real surface.
  const TARGETS: Partial<Record<(typeof TECHNOLOGIES)[number]["id"], number>> = {
    langchain: 50, langgraph: 50, langfuse: 50, langflow: 20, langserve: 12,
    javascript: 50, typescript: 50, python: 50, rust: 50,
  };
  test.each(Object.entries(TARGETS))("%s meets its topic target with unique titles", async (tech, min) => {
    const book = await loadTechBook(tech as (typeof TECHNOLOGIES)[number]["id"]);
    expect(book.topics.length).toBeGreaterThanOrEqual(min!);
    const titles = book.topics.map(t => t.title.toLowerCase());
    expect(new Set(titles).size).toBe(titles.length);
  });

  test("TanStack is split into its libraries", async () => {
    const book = await loadTechBook("tanstack");
    expect(book.branches).toEqual(expect.arrayContaining(["Query", "Router", "Start", "Table", "Form", "Virtual"]));
  });

  test("locking keeps the first topic and strips the rest", async () => {
    const locked = lockTechBook(await loadTechBook("react"));
    expect(locked.free).toBe(locked.topics[0].id);
    expect(locked.topics[0].locked).toBeUndefined();
    for (const topic of locked.topics.slice(1)) {
      expect(topic.locked).toBe(true);
      expect([topic.ideas, topic.keys, topic.code, topic.interview, topic.mcqs, topic.vocab].every(list => list.length === 0)).toBe(true);
    }
    // Only the free topic's words are sent.
    expect(locked.words.map(w => w.id).sort()).toEqual([...locked.topics[0].vocab].sort());
  });

  // User request 2026-12-08: everything in-app, no official-docs links or other external redirects.
  test.each(TECHNOLOGIES.map(t => [t.id]))("%s has an in-app profile with real use cases and no external links", id => {
    const profile = techProfile(id as never);
    expect(profile.overview.length).toBeGreaterThan(80);
    expect(profile.features.length).toBeGreaterThanOrEqual(5);
    expect(profile.takeaways.length).toBeGreaterThanOrEqual(4);
    expect(profile.cases.length).toBeGreaterThanOrEqual(2);
    for (const c of profile.cases) { expect(["public", "pattern"]).toContain(c.kind); expect(c.steps.length).toBeGreaterThanOrEqual(5); expect(c.stack.length).toBeGreaterThan(0); }
    expect(JSON.stringify(profile)).not.toMatch(/https?:\/\//);
    expect(Object.keys(TECHNOLOGIES.find(t => t.id === id)!)).not.toContain("docs");
  });

  test("the vocabulary bank is complete in English and Hindi, and every topic gets five distinct words", async () => {
    expect(VOCAB.length).toBeGreaterThanOrEqual(40);
    expect(new Set(VOCAB.map(w => w.id)).size).toBe(VOCAB.length);
    for (const w of VOCAB) {
      expect(w.examples).toHaveLength(2);
      expect(w.synonyms.length).toBeGreaterThan(0);
      expect(w.antonyms.length).toBeGreaterThan(0);
      expect(w.idioms).toHaveLength(2);
      expect(w.hi.idioms).toHaveLength(2);
      expect([w.hi.word, w.hi.meaning, w.hi.example].every(x => /[\u0900-\u097F]/.test(x))).toBe(true);
    }
    const book = await loadTechBook("nextjs");
    const ids = new Set(book.words.map(w => w.id));
    for (const topic of book.topics) { expect(new Set(topic.vocab).size).toBe(5); for (const id of topic.vocab) expect(ids.has(id)).toBe(true); }
    expect(new Set(book.topics.map(t => t.vocab.join())).size).toBeGreaterThan(1);
  });
});
