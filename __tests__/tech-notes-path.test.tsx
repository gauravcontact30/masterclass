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
    expect(path!.outcomes.length).toBeGreaterThanOrEqual(4);
    expect(path!.projects).toHaveLength(3);
    expect(path!.cheats.length).toBeGreaterThanOrEqual(5);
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
