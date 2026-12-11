import { fireEvent, render, screen, within } from "@testing-library/react";
import { TechNotesPath } from "@/components/tech-notes-path";
import { LanguageProvider } from "@/components/language-provider";
import { TECHNOLOGIES, type TechTopic } from "@/lib/tech-notes/meta";
import { loadTechBook } from "@/lib/tech-notes/notes";

jest.mock("server-only", () => ({}));

/** Tech Notes learning paths (user request 2026-12-10): every technology has one, and the panel leads to the right topic. */
test("every technology has a complete learning path in its book", async () => {
  for (const tech of TECHNOLOGIES) {
    const path = (await loadTechBook(tech.id)).profile.path;
    expect(path).toBeDefined();
    expect(path!.prereq.length).toBeGreaterThanOrEqual(3);
    // With the extra content of 2026-12-11: six graded projects, more outcomes and cheats, and roadmap milestones.
    expect(path!.outcomes.length).toBeGreaterThanOrEqual(8);
    expect(path!.projects).toHaveLength(6);
    expect(new Set(path!.projects.map(([title]) => title)).size).toBe(6);
    expect(path!.cheats.length).toBeGreaterThanOrEqual(9);
    expect(path!.milestones).toHaveLength(4);
    // Learning stays on this site: no outside links anywhere in the path.
    expect(JSON.stringify(path)).not.toMatch(/https?:\/\/(?!localhost)/);
  }
});

const topic = (id: string, unit: string, stars: 3 | 4 | 5 = 4): TechTopic => ({ id, title: `Topic ${id}`, unit, branch: null, stars, minutes: 10, asked: "often", ideas: [], keys: [], tips: [], notes: [], code: [], interview: [], mcqs: [], vocab: [] });

test("the roadmap groups topics into modules and opens the next topic to study", () => {
  const topics = [topic("a", "Basics", 5), topic("b", "Basics"), topic("c", "Core"), topic("d", "Advanced")];
  const onOpen = jest.fn();
  render(<LanguageProvider><TechNotesPath techName="Demo" units={["Basics", "Core", "Advanced"]} topics={topics} isDone={id => id === "a"} onOpen={onOpen}
    path={{ lang: "text", prereq: ["p1", "p2", "p3"], outcomes: ["o1", "o2", "o3", "o4"], projects: [["Starter app", "s"], ["Builder app", "b"], ["Pro app", "p"]], cheats: [["run()", "Runs it"]] }} /></LanguageProvider>);

  expect(screen.getByRole("heading", { name: "Learn Demo, step by step" })).toBeInTheDocument();
  const modules = screen.getByRole("tabpanel");
  expect(within(modules).getByRole("heading", { name: "Basics" })).toBeInTheDocument();
  expect(within(modules).getByText("1 essential")).toBeInTheDocument();
  // "a" is done, so the first module continues at "b", and "Continue" in the banner goes there too.
  fireEvent.click(within(modules).getByRole("button", { name: /Continue Basics/ }));
  expect(onOpen).toHaveBeenLastCalledWith("b");
  fireEvent.click(screen.getAllByRole("button", { name: /^Continue/ })[0]);
  expect(onOpen).toHaveBeenLastCalledWith("b");

  fireEvent.click(screen.getByRole("tab", { name: "Projects" }));
  expect(screen.getByRole("heading", { name: "Pro app" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("tab", { name: "Cheat sheet" }));
  expect(screen.getByText("Runs it")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("tab", { name: "Outcomes" }));
  expect(screen.getByText("o4")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Hide" }));
  expect(screen.queryByRole("tablist")).toBeNull();
});

test("every tab pages through its items, and the roadmap ends with practice milestones", () => {
  // An earlier test pressed Hide, which this browser remembers.
  localStorage.clear();
  const units = Array.from({ length: 5 }, (_, i) => `Unit ${i + 1}`);
  const topics = units.map((unit, i) => topic(String(i), unit));
  render(<LanguageProvider><TechNotesPath techName="Demo" units={units} topics={topics} isDone={() => false} onOpen={jest.fn()}
    path={{ lang: "text", prereq: ["p1"], outcomes: Array.from({ length: 8 }, (_, i) => `outcome ${i + 1}`),
      projects: Array.from({ length: 6 }, (_, i) => [`Project ${i + 1}`, "brief"] as [string, string]),
      cheats: Array.from({ length: 7 }, (_, i) => [`call${i}()`, `does ${i}`] as [string, string]),
      milestones: [["Milestone A", "a"], ["Milestone B", "b"], ["Milestone C", "c"]] }} /></LanguageProvider>);

  // 5 modules + 3 milestones = 8 cards, four per page: one row on each of two pages.
  expect(screen.getByText("1–4 of 8")).toBeInTheDocument();
  expect(screen.getAllByRole("listitem").filter(li => li.querySelector("h3"))).toHaveLength(4);
  expect(screen.queryByRole("heading", { name: "Milestone B" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Next page" }));
  expect(screen.getByRole("heading", { name: "Milestone B" })).toBeInTheDocument();
  expect(screen.getByText("5–8 of 8")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("tab", { name: "Projects" }));
  expect(screen.getByRole("heading", { name: "Project 4" })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Project 5" })).toBeNull();
  fireEvent.click(screen.getByRole("button", { name: "Page 2" }));
  expect(screen.getByRole("heading", { name: "Project 6" })).toBeInTheDocument();

  fireEvent.click(screen.getByRole("tab", { name: "Outcomes" }));
  expect(screen.getByText("1–4 of 8")).toBeInTheDocument();
  expect(screen.queryByText("outcome 5")).toBeNull();
  fireEvent.click(screen.getByRole("tab", { name: "Cheat sheet" }));
  expect(screen.getByText("1–4 of 7")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Next page" }));
  expect(screen.getByText("does 6")).toBeInTheDocument();
  expect(screen.queryByText("does 3")).toBeNull();
});
