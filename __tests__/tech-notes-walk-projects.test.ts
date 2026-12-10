import { TECHNOLOGIES } from "@/lib/tech-notes/meta";
import { loadTechBook } from "@/lib/tech-notes/notes";
import { walkthroughsFor } from "@/lib/tech-notes/walkthroughs";
import { authoredProjectTechIds, walkProjects, WALK_LEVELS, type WalkExample } from "@/lib/tech-notes/walk-projects";

/* The interview walkthrough as Simple, Hard and Complex projects in the IDE, several examples each (2026-12-10). */
const SUPPORT = /(?:^|\/)(?:readme\.md|notes\.md|\.env\.example|requirements\.txt|package\.json|pyproject\.toml|pom\.xml|cargo\.toml|dockerfile)$/i;
const sourceCount = (example: WalkExample) => example.files.filter(f => !SUPPORT.test(f.path)).length;

function expectValid(example: WalkExample) {
  const paths = example.files.map(f => f.path);
  expect(new Set(paths).size).toBe(paths.length);
  expect(paths).toContain(example.entry);
  expect(paths.some(path => /readme\.md$/i.test(path))).toBe(true);
  for (const file of example.files) {
    expect(file.path).toMatch(/^\/[\w./-]+$/);
    expect(file.path.length).toBeLessThanOrEqual(160);
    expect(file.code.length).toBeLessThanOrEqual(6000);
    expect(file.note.length).toBeLessThanOrEqual(200);
    expect(file.code.trim()).not.toBe("");
  }
  // Code may name example.com or localhost; the prose around it carries no links.
  expect(`${example.title} ${example.summary}`).not.toMatch(/https?:\/\//);
  expect(example.summary.length).toBeGreaterThan(20);
  expect(sourceCount(example)).toBeGreaterThanOrEqual(1);
}

test.each(TECHNOLOGIES.map(tech => [tech.id, tech.name] as const))("%s: three levels of complete, valid examples", async (id, name) => {
  const { topics } = await loadTechBook(id);
  for (const walk of walkthroughsFor(id)) {
    const projects = walkProjects(id, name, walk, topics);
    expect(projects.map(p => p.level)).toEqual(WALK_LEVELS.map(l => l.id));
    for (const { examples } of projects) {
      expect(examples.length).toBeGreaterThanOrEqual(1);
      expect(new Set(examples.map(e => e.title)).size).toBe(examples.length);
      examples.forEach(expectValid);
    }
    const [simple, hard, complex] = projects.map(p => sourceCount(p.examples[0]));
    expect(hard).toBeGreaterThanOrEqual(simple);
    expect(complex).toBeGreaterThanOrEqual(simple);
  }
});

test("technologies with five or more coded topics offer several examples at every level", async () => {
  const thin: string[] = [];
  for (const tech of TECHNOLOGIES) {
    const { topics } = await loadTechBook(tech.id);
    if (topics.filter(topic => topic.code.length && !topic.locked).length < 5) continue;
    const projects = walkProjects(tech.id, tech.name, walkthroughsFor(tech.id)[0], topics);
    if (!projects.every(p => p.examples.length > 1)) thin.push(tech.id);
    const singles = projects.flatMap(p => p.examples.slice(1).map(e => e.title));
    expect(new Set(singles).size).toBe(singles.length);
  }
  expect(thin).toEqual([]);
});

test("the walkthrough file opens first in derived Simple projects", async () => {
  const id = TECHNOLOGIES.find(tech => !authoredProjectTechIds().includes(tech.id))!.id;
  const walk = walkthroughsFor(id)[0];
  const [{ examples: [simple] }] = walkProjects(id, "X", walk, (await loadTechBook(id)).topics);
  expect(simple.entry.endsWith(`/${walk.file}`)).toBe(true);
  expect(simple.files.find(f => f.path === simple.entry)!.code).toBe(walk.lines.map(([code]) => code).join("\n"));
});

test("LangChain has three authored examples per level, growing from a chain to deployable services", async () => {
  const walk = walkthroughsFor("langchain")[0];
  const [simple, hard, complex] = walkProjects("langchain", "LangChain", walk, (await loadTechBook("langchain")).topics);
  for (const level of [simple, hard, complex]) {
    expect(level.examples).toHaveLength(3);
    expect(level.examples.every(e => e.authored && e.files.some(f => f.path.startsWith("/tests/")))).toBe(true);
  }
  const has = (example: WalkExample, path: string, text: string) => expect(example.files.find(f => f.path === path)!.code).toContain(text);
  has(simple.examples[0], "/app/chain.py", "PROMPT | model | StrOutputParser()");
  has(simple.examples[1], "/app/extract.py", "PydanticOutputParser");
  has(simple.examples[2], "/app/resilient.py", ".with_fallbacks([backup])");
  has(hard.examples[0], "/app/rag_chain.py", "RunnablePassthrough.assign(answer=answer)");
  has(hard.examples[1], "/app/router.py", "RunnableLambda(pick)");
  has(hard.examples[2], "/app/loop.py", "reply.tool_calls");
  has(complex.examples[0], "/app/agent.py", "HumanInTheLoopMiddleware");
  has(complex.examples[1], "/app/agents.py", "def ask_researcher");
  has(complex.examples[2], "/app/middleware.py", "@wrap_tool_call");
  // Python escapes survive the raw strings.
  has(complex.examples[0], "/app/server.py", 'f"event: {event}\\ndata:');
});
