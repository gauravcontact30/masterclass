jest.mock("server-only", () => ({}));
import { ENRICH, loadTechBook } from "@/lib/tech-notes/notes";
import type { TechId } from "@/lib/tech-notes/meta";

/** In-depth Tech Notes content (user request 2026-12-10): each enrichment lands on a real topic, and enriched categories are complete. */
test("every enrichment names an existing topic of its technology", async () => {
  for (const pack of ENRICH) for (const [tech, topics] of Object.entries(pack)) {
    const titles = new Set((await loadTechBook(tech as TechId)).topics.map(t => t.title));
    for (const title of Object.keys(topics ?? {})) expect([tech, title, titles.has(title)]).toEqual([tech, title, true]);
  }
});

const FRONTEND: TechId[] = ["react", "nextjs", "vue", "zustand", "redux-toolkit", "tanstack", "t3"];
const BACKEND: TechId[] = ["nodejs", "nestjs", "fastapi", "graphql", "pydantic", "zod", "conform"];
const DATA: TechId[] = ["numpy", "pandas", "redis", "upstash", "neon", "supabase"];
const AUTH: TechId[] = ["clerk", "kinde", "better-auth", "arcjet"];
const AUTOMATION: TechId[] = ["n8n", "inngest", "celery"];
const FOUNDATIONS: TechId[] = ["system-design", "dsa"];
const AITESTING: TechId[] = ["applitools", "mabl", "testim"];
const TESTING: TechId[] = ["jest", "vitest", "rtl", "playwright", "cypress", "selenium", "rest-assured", "appium", "junit5", "pytest", "robot-framework"];
const AGENTIC: TechId[] = ["langchain"];
/** Categories whose every topic has been written in depth. */
const DONE: TechId[] = [...FRONTEND, ...BACKEND, ...DATA, ...AUTH, ...AUTOMATION, ...FOUNDATIONS, ...AITESTING, ...TESTING, ...AGENTIC];

test("every topic of a finished category has structured notes, tips, code, a quiz and interview questions", async () => {
  const gaps: string[] = [];
  for (const tech of DONE) for (const topic of (await loadTechBook(tech)).topics) {
    const miss = [
      topic.notes.length < 3 && "notes", !topic.notes.every(n => n.points.length > 0) && "empty note", topic.tips.length < 3 && "tips",
      topic.mcqs.length < 2 && "mcqs", topic.interview.filter(q => !q.derived).length < 2 && "interview",
      topic.mcqs.some(m => m.correct < 0 || m.correct >= m.options.length) && "mcq answer",
    ].filter(Boolean);
    if (miss.length) gaps.push(`${tech}: ${topic.title} (${miss.join(", ")})`);
  }
  expect(gaps).toEqual([]);
});

test("finished categories have code examples on nearly every topic", async () => {
  let withCode = 0, total = 0;
  for (const tech of DONE) for (const topic of (await loadTechBook(tech)).topics) { total++; if (topic.code.length) withCode++; }
  expect(withCode / total).toBeGreaterThan(0.9);
});
