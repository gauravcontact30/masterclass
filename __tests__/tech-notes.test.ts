import { TECH_CATEGORIES, TECHNOLOGIES } from "@/lib/tech-notes/meta";
import { loadTechBook, lockTechBook, techProfile } from "@/lib/tech-notes/notes";
import { VOCAB } from "@/lib/tech-notes/vocab";

/** Tech Notes (user request 2026-12-08): every listed technology has well-formed notes, and locking sends titles only. */
describe("Tech Notes content", () => {
  test("covers the 55 requested technologies, each in a known category", () => {
    // 42 (2026-12-08) plus the Test & automation tools (2026-12-09).
    expect(TECHNOLOGIES).toHaveLength(55);
    expect(new Set(TECHNOLOGIES.map(t => t.id)).size).toBe(55);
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

  test.each(TECHNOLOGIES.map(t => [t.id]))("%s has a step by step interview prep guide", async id => {
    const { prep } = (await loadTechBook(id as never)).profile;
    expect(prep!.steps.length).toBeGreaterThanOrEqual(6);
    expect(prep!.companies.length).toBeGreaterThanOrEqual(3);
    expect(prep!.focus.length).toBeGreaterThanOrEqual(5);
  });

  test("the Test & automation tools are in (user request 2026-12-09)", async () => {
    for (const id of ["selenium", "rest-assured", "appium", "junit5", "pytest", "robot-framework", "celery", "crewai", "autogen", "browser-use", "applitools", "mabl", "testim"] as const)
      expect((await loadTechBook(id)).topics.length).toBeGreaterThanOrEqual(10);
    const playwright = await loadTechBook("playwright");
    expect(playwright.units).toEqual(expect.arrayContaining(["Playwright for Java", "React & Next.js testing"]));
  });

  test("the vocabulary bank is complete in English and Hindi, and every topic gets twenty distinct words (twelve workplace, eight exam)", async () => {
    expect(VOCAB.length).toBeGreaterThanOrEqual(90);
    expect(VOCAB.filter(w => w.kind === "exam").length).toBeGreaterThanOrEqual(40);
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
    for (const topic of book.topics) { expect(new Set(topic.vocab).size).toBe(20);
      expect(topic.vocab.filter(id => VOCAB.find(w => w.id === id)?.kind === "exam")).toHaveLength(8); for (const id of topic.vocab) expect(ids.has(id)).toBe(true); }
    expect(new Set(book.topics.map(t => t.vocab.join())).size).toBeGreaterThan(1);
  });
});

describe("structured notes, the IDE codebase and more interview questions (2026-12-09)", () => {
  test("the JavaScript tutorial track covers the language and the browser, each topic fully authored", async () => {
    const { loadTechBook } = await import("@/lib/tech-notes/notes");
    const book = await loadTechBook("javascript");
    const tutorial = book.topics.filter(t => t.unit.startsWith("Tutorial: "));
    expect(tutorial.length).toBeGreaterThanOrEqual(55);
    expect(new Set(tutorial.map(t => t.unit)).size).toBeGreaterThanOrEqual(10);
    for (const topic of tutorial) {
      expect(topic.notes.length).toBeGreaterThanOrEqual(2);
      expect(topic.code.length).toBeGreaterThan(0);
      expect(topic.interview.filter(q => !q.derived).length).toBeGreaterThanOrEqual(3);
      expect(topic.mcqs.length).toBeGreaterThan(0);
    }
    expect(new Set(book.topics.map(t => t.title)).size).toBe(book.topics.length);
  });

  test("every topic has study notes and derived questions never repeat an authored one", async () => {
    const { loadTechBook } = await import("@/lib/tech-notes/notes");
    const { TECHNOLOGIES } = await import("@/lib/tech-notes/meta");
    let authored = 0, total = 0;
    for (const tech of TECHNOLOGIES) {
      const book = await loadTechBook(tech.id);
      for (const topic of book.topics) {
        expect(topic.notes.length).toBeGreaterThan(0);
        const asked = topic.interview.map(q => q.q.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim());
        expect(new Set(asked).size).toBe(asked.length);
        expect(new Set(topic.interview.map(q => q.id)).size).toBe(topic.interview.length);
        authored += topic.interview.filter(q => !q.derived).length; total += topic.interview.length;
      }
    }
    expect(total).toBeGreaterThan(authored * 1.3);
  });

  test("the Code section opens as a project: source files by language, a manifest and a README", async () => {
    const { topicCodebase } = await import("@/lib/tech-notes/codebase");
    const { loadTechBook } = await import("@/lib/tech-notes/notes");
    const js = (await loadTechBook("javascript")).topics.find(t => t.title === "async and await")!;
    const { files, entry } = topicCodebase("JavaScript", js);
    expect(entry).toMatch(/^\/src\/.+\.js$/);
    expect(files.map(f => f.path)).toEqual(expect.arrayContaining([entry, "/package.json", "/README.md"]));
    expect(JSON.parse(files.find(f => f.path === "/package.json")!.code).scripts.start).toContain("node");
    const java = (await loadTechBook("selenium")).topics.find(t => t.code.some(c => c.lang === "java"));
    if (java) expect(topicCodebase("Selenium", java).files.some(f => f.path === "/pom.xml")).toBe(true);
    // A concept topic without code opens on its README (enrichment gave every LangChain topic code, so build one).
    const concept = { ...(await loadTechBook("langchain")).topics[0], code: [] };
    expect(topicCodebase("LangChain", concept)).toMatchObject({ entry: "/README.md" });
    for (const file of files) { expect(file.path).toMatch(/^\/[\w./-]+$/); expect(file.code.length).toBeLessThanOrEqual(6000); }
  });

  test("locking strips the study notes", async () => {
    const { loadTechBook, lockTechBook } = await import("@/lib/tech-notes/notes");
    const locked = lockTechBook(await loadTechBook("javascript"));
    expect(locked.topics.filter(t => t.locked).every(t => t.notes.length === 0)).toBe(true);
  });
});

describe("interview bank, industry use cases and the richer prep guide (2026-12-09)", () => {
  test("every technology offers 50+ interview questions with answers, the bank previewed when locked", async () => {
    const { loadTechBook, lockTechBook } = await import("@/lib/tech-notes/notes");
    const { TECHNOLOGIES } = await import("@/lib/tech-notes/meta");
    for (const tech of TECHNOLOGIES) {
      const book = await loadTechBook(tech.id);
      const total = book.questions.length + book.topics.reduce((n, t) => n + t.interview.length, 0);
      expect(total).toBeGreaterThanOrEqual(50);
      expect(book.questions.every(q => q.q && q.a && !/\bT\b/.test(q.q + q.a))).toBe(true);
      expect(new Set(book.questions.map(q => q.id)).size).toBe(book.questions.length);
      expect(lockTechBook(book).questions.length).toBeLessThanOrEqual(5);
    }
  });

  test("use cases span industries, are labelled as patterns and carry end-to-end steps", async () => {
    const { loadTechBook } = await import("@/lib/tech-notes/notes");
    const { TECHNOLOGIES } = await import("@/lib/tech-notes/meta");
    for (const tech of TECHNOLOGIES) {
      const { profile } = await loadTechBook(tech.id);
      const industries = profile.cases.filter(c => c.industry);
      expect(industries.length).toBeGreaterThanOrEqual(8);
      expect(industries.every(c => c.kind === "pattern" && c.steps.length >= 5 && !/\bT\b/.test(c.summary + c.steps.join(" ")))).toBe(true);
      expect(new Set(industries.map(c => c.industry)).size).toBeGreaterThanOrEqual(7);
    }
  });

  test("each prep step says when, what to do, what to study and what you end with", async () => {
    const { loadTechBook } = await import("@/lib/tech-notes/notes");
    const { profile } = await loadTechBook("langchain");
    for (const step of profile.prep!.steps) {
      expect(step.when).toBeTruthy();
      expect(step.tasks!.length).toBeGreaterThanOrEqual(3);
      expect(step.learn!.length).toBeGreaterThan(0);
      expect(step.outcome).toBeTruthy();
    }
  });
});
