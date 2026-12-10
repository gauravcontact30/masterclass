import { TECHNOLOGIES } from "@/lib/tech-notes/meta";
import { loadTechBook } from "@/lib/tech-notes/notes";
import { walkthroughsFor } from "@/lib/tech-notes/walkthroughs";
import { authoredProjectTechIds, walkProjects, WALK_LEVELS } from "@/lib/tech-notes/walk-projects";

/* The interview walkthrough as Simple, Hard and Complex projects in the IDE (user request 2026-12-10). */
const SUPPORT = /(?:^|\/)(?:readme\.md|notes\.md|\.env\.example|requirements\.txt|package\.json|pyproject\.toml|pom\.xml|cargo\.toml|dockerfile)$/i;

test.each(TECHNOLOGIES.map(tech => [tech.id, tech.name] as const))("%s: three complete, valid projects", async (id, name) => {
  const { topics } = await loadTechBook(id);
  for (const walk of walkthroughsFor(id)) {
    const projects = walkProjects(id, name, walk, topics);
    expect(projects.map(p => p.level)).toEqual(WALK_LEVELS.map(l => l.id));
    const sourceCounts = projects.map(p => p.files.filter(f => !SUPPORT.test(f.path)).length);
    for (const project of projects) {
      const paths = project.files.map(f => f.path);
      expect(new Set(paths).size).toBe(paths.length);
      expect(paths).toContain(project.entry);
      expect(paths.some(path => /readme\.md$/i.test(path))).toBe(true);
      for (const file of project.files) {
        expect(file.path).toMatch(/^\/[\w./-]+$/);
        expect(file.path.length).toBeLessThanOrEqual(160);
        expect(file.code.length).toBeLessThanOrEqual(6000);
        expect(file.note.length).toBeLessThanOrEqual(200);
        expect(file.code.trim()).not.toBe("");
      }
      // Code may name example.com or localhost; the prose around it carries no links.
      expect(`${project.title} ${project.summary}`).not.toMatch(/https?:\/\//);
      expect(project.summary.length).toBeGreaterThan(20);
    }
    expect(sourceCounts[0]).toBeGreaterThanOrEqual(1);
    expect(sourceCounts[1]).toBeGreaterThanOrEqual(sourceCounts[0]);
    expect(sourceCounts[2]).toBeGreaterThanOrEqual(sourceCounts[0]);
  }
});

test("the walkthrough file opens first in derived Simple projects", async () => {
  const id = TECHNOLOGIES.find(tech => !authoredProjectTechIds().includes(tech.id))!.id;
  const walk = walkthroughsFor(id)[0];
  const [simple] = walkProjects(id, "X", walk, (await loadTechBook(id)).topics);
  expect(simple.entry.endsWith(`/${walk.file}`)).toBe(true);
  expect(simple.files.find(f => f.path === simple.entry)!.code).toBe(walk.lines.map(([code]) => code).join("\n"));
});

test("LangChain projects are authored and grow from a chain to a deployable service", async () => {
  const walk = walkthroughsFor("langchain")[0];
  const [simple, hard, complex] = walkProjects("langchain", "LangChain", walk, (await loadTechBook("langchain")).topics);
  expect([simple, hard, complex].every(p => p.authored)).toBe(true);
  expect(simple.files.find(f => f.path === "/app/chain.py")!.code).toContain("PROMPT | model | StrOutputParser()");
  expect(hard.files.map(f => f.path)).toEqual(expect.arrayContaining(["/app/rag_chain.py", "/app/ingest.py", "/tests/test_rag_chain.py", "/data/handbook.md"]));
  expect(complex.files.map(f => f.path)).toEqual(expect.arrayContaining(["/app/agent.py", "/app/server.py", "/tests/test_server.py", "/Dockerfile", "/.env.example"]));
  expect(complex.files.find(f => f.path === "/app/agent.py")!.code).toContain("HumanInTheLoopMiddleware");
  // Python escapes survive the raw strings.
  expect(complex.files.find(f => f.path === "/app/server.py")!.code).toContain('f"event: {event}\\ndata:');
});
