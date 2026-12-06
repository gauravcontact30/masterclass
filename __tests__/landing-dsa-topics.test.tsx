import { fireEvent, render, screen, within } from "@testing-library/react";
import { LandingDsaTopics } from "@/components/landing-dsa-topics";
import { LandingApiDocs } from "@/components/landing-pro-sections";
import { DSA_GROUPS, DSA_LANGUAGES, DSA_TOPICS } from "@/lib/dsa-topics";
import { highlightDsa } from "@/lib/dsa-highlight";
import { fieldGuideCard, landingProPreview } from "@/lib/landing-pro-preview";

jest.mock("server-only", () => ({}));
jest.mock("@/lib/server/subscription-access", () => ({ studyBuddyAccess: jest.fn() }));

// The DSA field guide's C++ · Java · Python tab (user request 2026-12-06). Every program was compiled and run: C++17
// with GCC, Java 21 and Python 3; their printed output matches the comments in lib/dsa-topics.ts.
describe("DSA topics data", () => {
  test("covers the requested roadmap, in its five groups", () => {
    expect(DSA_TOPICS.map(topic => topic.title)).toEqual([
      "Complexity Analysis", "Basic Mathematics", "Bit Manipulation",
      "Arrays & Strings", "Linked Lists", "Stacks & Queues", "Hashing",
      "Searching & Sorting", "Two Pointers & Sliding Window", "Recursion & Backtracking", "Greedy Algorithms",
      "Trees", "Heaps & Priority Queues", "Graphs", "Advanced Trees",
      "Dynamic Programming (DP)",
    ]);
    for (const group of DSA_GROUPS) expect(DSA_TOPICS.some(topic => topic.group === group)).toBe(true);
    expect(new Set(DSA_TOPICS.map(topic => topic.id)).size).toBe(DSA_TOPICS.length);
  });

  test("every topic has points, costs and the same programs in C++, Java and Python", () => {
    for (const topic of DSA_TOPICS) {
      expect(topic.points.length).toBeGreaterThanOrEqual(4);
      expect(topic.costs.length).toBeGreaterThanOrEqual(3);
      const titles = topic.code.cpp.map(snippet => snippet.title);
      for (const { id } of DSA_LANGUAGES) {
        expect(topic.apis[id].length).toBeGreaterThan(0);
        expect(topic.code[id].map(snippet => snippet.title)).toEqual(titles);
      }
      for (const { code } of topic.code.cpp) expect(code).toMatch(/int main\(\)/);
      for (const { code } of topic.code.java) expect(code).toMatch(/public class \w+[\s\S]*public static void main\(String\[\] args\)/);
      for (const { code } of topic.code.python) expect(code).toMatch(/print\(/);
    }
  });

  test("the highlighter keeps every character of every program", () => {
    for (const topic of DSA_TOPICS) for (const { id } of DSA_LANGUAGES) for (const { code } of topic.code[id]) {
      expect(highlightDsa(code, id).map(line => line.map(token => token.text).join("")).join("\n")).toBe(code);
    }
    const [line] = highlightDsa(`int n = 42; // count`, "cpp");
    expect(line).toEqual(expect.arrayContaining([{ kind: "kw", text: "int" }, { kind: "num", text: "42" }, { kind: "com", text: "// count" }]));
    expect(highlightDsa(`#include <bits/stdc++.h>`, "cpp")[0][0].kind).toBe("pre");
    expect(highlightDsa(`def go(i):`, "python")[0]).toEqual(expect.arrayContaining([{ kind: "kw", text: "def" }, { kind: "fn", text: "go" }]));
  });
});

describe("DSA topics tab", () => {
  const program = () => screen.getByRole("tabpanel", { name: /C\+\+|Java|Python/ });
  const files = () => screen.getByRole("tablist", { name: "Files" });

  test("shows a topic's points, costs and code, and switches language with the tabs and arrow keys", () => {
    render(<LandingDsaTopics />);
    expect(screen.getByRole("heading", { level: 3, name: "Complexity Analysis" })).toBeInTheDocument();
    expect(screen.getByRole("table")).toHaveTextContent("O(log n)");
    const langs = screen.getByRole("tablist", { name: "Programming language" });
    expect(within(langs).getByRole("tab", { name: "C++" })).toHaveAttribute("aria-selected", "true");
    expect(program()).toHaveTextContent("unordered_set<int> seen;");

    fireEvent.click(within(langs).getByRole("tab", { name: "Java" }));
    expect(program()).toHaveTextContent("Set<Integer> seen = new HashSet<>();");
    fireEvent.keyDown(langs, { key: "ArrowRight" });
    expect(within(langs).getByRole("tab", { name: "Python" })).toHaveAttribute("aria-selected", "true");
    expect(program()).toHaveTextContent("def pair_sum_hash(a, target):");
    fireEvent.keyDown(langs, { key: "Home" });
    expect(within(langs).getByRole("tab", { name: "C++" })).toHaveAttribute("aria-selected", "true");
  });

  test("moves between topics with the list, the picker and Next, keeping the language", () => {
    render(<LandingDsaTopics />);
    fireEvent.click(screen.getByRole("tab", { name: "Python" }));
    fireEvent.click(within(screen.getByRole("navigation", { name: "DSA topics" })).getByRole("button", { name: "Graphs" }));
    expect(screen.getByRole("heading", { level: 3, name: "Graphs" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Graphs" })).toHaveAttribute("aria-current", "true");
    expect(within(files()).getAllByRole("tab").map(tab => tab.textContent)).toEqual(["graph_traversal.py", "shortest_paths.py"]);
    expect(program()).not.toHaveTextContent("def dijkstra(g, src):");
    fireEvent.click(within(files()).getByRole("tab", { name: "shortest_paths.py" }));
    expect(program()).toHaveTextContent("def dijkstra(g, src):");

    fireEvent.change(screen.getByRole("combobox", { name: "Topic" }), { target: { value: "dp" } });
    expect(screen.getByRole("heading", { level: 3, name: "Dynamic Programming (DP)" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /^Next/ })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Previous Advanced Trees/ }));
    expect(screen.getByText("Topic 15 of 16", { exact: false })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Next Dynamic Programming/ }));
    expect(program()).toHaveTextContent("@cache");
  });

  test("shows the code in an editor with a file per tab and an explorer of all three languages", () => {
    render(<LandingDsaTopics />);
    expect(screen.getByRole("region", { name: "C++ code editor" })).toBeInTheDocument();
    expect(within(files()).getByRole("tab", { name: "complexity.cpp" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel", { name: "complexity.cpp" })).toHaveTextContent("unordered_set<int> seen;");
    const explorer = screen.getByRole("navigation", { name: "Project files" });
    fireEvent.click(within(explorer).getByRole("button", { name: "Complexity.java" }));
    expect(screen.getByRole("tab", { name: "Java" })).toHaveAttribute("aria-selected", "true");
    expect(within(files()).getByRole("tab", { name: "Complexity.java" })).toHaveAttribute("aria-selected", "true");
    expect(within(explorer).getByRole("button", { name: "Complexity.java" })).toHaveAttribute("aria-current", "true");
    expect(screen.getByText("Java 17+")).toBeInTheDocument();
  });

  test("copies a program as written", async () => {
    const writeText = jest.fn(() => Promise.resolve());
    Object.assign(navigator, { clipboard: { writeText } });
    render(<LandingDsaTopics />);
    fireEvent.click(screen.getByRole("button", { name: /Copy the C\+\+ program/ }));
    expect(writeText).toHaveBeenCalledWith(DSA_TOPICS[0].code.cpp[0].code);
    expect(await screen.findByRole("button", { name: "Copied" })).toBeInTheDocument();
  });

  test("the DSA field guide opens on it, and other technologies do not have it", async () => {
    (globalThis as { fetch?: unknown }).fetch = jest.fn(async () => ({ ok: false, status: 404, json: async () => ({}) }));
    const { api } = landingProPreview(0);
    const dsa = fieldGuideCard("dsa")!;
    expect(dsa.install).toMatch(/C\+\+ STL, Java/);
    render(<LandingApiDocs data={{ ...api, guides: [dsa], featured: ["dsa", ...api.featured.filter(id => id !== "dsa")] }} />);
    const tabs = screen.getByRole("tablist", { name: "DSA guide" });
    expect(within(tabs).getByRole("tab", { name: /C\+\+ · Java · Python/ })).toHaveAttribute("aria-selected", "true");
    expect(await screen.findByRole("heading", { level: 3, name: "Complexity Analysis" })).toBeInTheDocument();
    fireEvent.click(within(tabs).getByRole("tab", { name: /Start here/ }));
    expect(screen.queryByRole("heading", { level: 3, name: "Complexity Analysis" })).not.toBeInTheDocument();
  });

  test("other field guides keep Start here first", () => {
    const { api } = landingProPreview(0);
    if (api.guides[0].id === "dsa") return;
    render(<LandingApiDocs data={api} />);
    expect(screen.queryByRole("tab", { name: /C\+\+ · Java · Python/ })).not.toBeInTheDocument();
  });
});
