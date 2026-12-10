import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LandingApiDocs } from "@/components/landing-pro-sections";
import { apiKindMix, fieldGuideCard, landingProPreview } from "@/lib/landing-pro-preview";
import { ApiStudio } from "@/components/api-studio";
import { STUDIO_APIS } from "@/lib/api-studio";
import { studioContent } from "@/lib/api-studio/content";
import { freeExplorerNames, lockedEntry, studioFor } from "@/lib/server/api-studio-access";
import type { ExplorerEntry } from "@/lib/api-studio/explorer";
import { API_PACKAGES } from "@/lib/api-docs";
import { moduleIndex } from "@/lib/server/api-modules";

jest.mock("server-only", () => ({}));
jest.mock("@/lib/server/subscription-access", () => ({ studyBuddyAccess: jest.fn() }));
import { highlight } from "@/lib/api-studio/highlight";
import { FIELD_GUIDES } from "@/lib/api-field-guides";

// The landing API Docs sheet (components/landing-pro-sections.tsx): a header with install and source, the API anatomy
// bar, and four tabs of free field-guide detail. Parameters and examples stay on the member pages.
test("the kind mix is largest first and folds the tail into one entry", () => {
  const entries = [..."FFFFCCCHHIITKE@"].map(kind => ({ kind: kind === "@" ? "@" : kind }));
  expect(apiKindMix(entries, 3)).toEqual([{ k: "F", n: 4 }, { k: "C", n: 3 }, { k: "H", n: 2 }, { k: "+", n: 6 }]);
  expect(apiKindMix([{ kind: "F" }, { kind: "C" }], 5)).toEqual([{ k: "F", n: 1 }, { k: "C", n: 1 }]);
});

test("a field-guide technology shows its anatomy and opens How it works, Watch out and Topics", () => {
  const { api } = landingProPreview(0);
  const guide = api.guides[0];
  expect(guide.mentalModel?.length).toBeGreaterThan(0);
  render(<LandingApiDocs data={api} />);
  expect(screen.getByRole("img", { name: /: \d+/ })).toBeInTheDocument();
  expect(screen.getByText("This week's pick")).toBeInTheDocument();
  const tabs = screen.getByRole("tablist", { name: `${guide.name} guide` });
  expect(within(tabs).getByRole("tab", { name: /Start here/ })).toHaveAttribute("aria-selected", "true");
  expect(within(within(screen.getByRole("article", { name: "API Docs preview" })).getByRole("tabpanel")).getByText(guide.free[0].name, { selector: "code" })).toBeInTheDocument();

  fireEvent.click(within(tabs).getByRole("tab", { name: /How it works/ }));
  expect(within(screen.getByRole("article", { name: "API Docs preview" })).getByRole("tabpanel")).toHaveTextContent(guide.mentalModel![0]);
  fireEvent.keyDown(tabs, { key: "ArrowRight" });
  expect(within(tabs).getByRole("tab", { name: /Watch out/ })).toHaveAttribute("aria-selected", "true");
  expect(within(screen.getByRole("article", { name: "API Docs preview" })).getByRole("tabpanel")).toHaveTextContent(guide.pitfalls![0].split(/[,;]\s+(?:or else|or|otherwise)\s/i)[0]);
  fireEvent.keyDown(tabs, { key: "End" });
  expect(within(screen.getByRole("article", { name: "API Docs preview" })).getByRole("tabpanel")).toHaveTextContent(guide.topics![0]);
});

test("the redesigned tabs: steps with headlines, rules with what goes wrong, modules twelve to a page", () => {
  const { api } = landingProPreview(0);
  const base = api.guides[0];
  const guide = { ...base, mentalModel: ["It only orchestrates. Prompts stay your choice.", "One graph can mix fixed steps with steps the model decides."],
    pitfalls: ["Put side effects inside a task, or they run again on resume.", "Use profile max, or updateTag in a Server Action."],
    modules: Array.from({ length: 20 }, (_, i) => ({ name: `pkg.module_${i + 1}`, count: 20 - i })) };
  render(<LandingApiDocs data={{ ...api, guides: [guide] }} />);
  const tabs = screen.getByRole("tablist", { name: `${guide.name} guide` });
  const panel = () => within(screen.getByRole("article", { name: "API Docs preview" })).getByRole("tabpanel");

  fireEvent.click(within(tabs).getByRole("tab", { name: /How it works/ }));
  expect(within(panel()).getByText("It only orchestrates.", { selector: "b" })).toBeInTheDocument();
  expect(within(panel()).getByText("One graph can mix fixed steps with steps the model decides.")).toBeInTheDocument();

  fireEvent.click(within(tabs).getByRole("tab", { name: /Watch out/ }));
  expect(panel()).toHaveTextContent("Do this Put side effects inside a task.");
  expect(panel()).toHaveTextContent("Otherwise They run again on resume.");
  // "or" followed by an alternative is not a consequence: the line stays whole.
  expect(panel()).toHaveTextContent("Remember Use profile max, or updateTag in a Server Action.");

  fireEvent.click(within(tabs).getByRole("tab", { name: /Topics/ }));
  expect(within(panel()).getByText("pkg.module_1")).toBeInTheDocument();
  expect(within(panel()).queryByText("pkg.module_13")).toBeNull();
  expect(within(panel()).getByRole("status")).toHaveTextContent("1–12 of 20");
  fireEvent.click(within(panel()).getByRole("button", { name: `${guide.name} modules, page 2` }));
  expect(within(panel()).getByText("pkg.module_20")).toBeInTheDocument();
});

test("the page sends this week's guide in full and the rest by id, with the search suggestions", () => {
  const { api } = landingProPreview(0);
  expect(api.guides.map(g => g.id)).toEqual([api.featured[0]]);
  expect(new Set(api.featured).size).toBe(api.featured.length);
  expect(api.featured.length).toBeGreaterThan(10);
  expect(api.starters.length).toBeGreaterThan(0);
  for (const s of api.starters) expect(fieldGuideCard(s.tech)?.free.some(f => f.name === s.name)).toBe(true);
});

test("choosing another technology replaces the sheet instead of stacking headers", async () => {
  const { api } = landingProPreview(0);
  // /api/landing/api-guides: the other field guides in full (app/api/landing/api-guides/route.ts).
  const body = Object.fromEntries(api.featured.map(id => [id, fieldGuideCard(id)]));
  const fetchMock = jest.fn(async (url: string) => url.startsWith("/api/landing/api-guides?v=") ? { ok: true, json: async () => body } : { ok: false, status: 404, json: async () => ({}) });
  (globalThis as { fetch?: unknown }).fetch = fetchMock;
  render(<LandingApiDocs data={api} />);
  const sheet = () => screen.getByRole("article", { name: "API Docs preview" });
  const rail = screen.getByRole("group", { name: "Technologies" });
  // Technology rows (the accordion's category headers are buttons too, without aria-pressed).
  const buttons = within(rail).getAllByRole("button").filter(button => button.hasAttribute("aria-pressed"));
  for (const button of buttons.slice(1, 4)) {
    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-pressed", "true");
    await within(sheet()).findByRole("tablist");
    expect(sheet().querySelectorAll("[role=tablist]")).toHaveLength(1);
    expect(screen.getAllByRole("img", { name: /: \d+/ })).toHaveLength(1);
  }
  // One request covers every technology.
  expect(fetchMock.mock.calls.filter(([url]) => url.startsWith("/api/landing/api-guides?v="))).toHaveLength(1);
  delete (globalThis as { fetch?: unknown }).fetch;
});

test("the technology rail collapses to icons with tooltips and remembers the choice", () => {
  localStorage.removeItem("masterclass:api-guide-rail");
  const { api } = landingProPreview(0);
  const { unmount } = render(<LandingApiDocs data={api} member={false} />);
  const rail = screen.getByRole("group", { name: "Technologies" });
  const toggle = within(rail).getByRole("button", { name: "Collapse technology list" });
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(toggle);
  expect(within(rail).getByRole("button", { name: "Expand technology list" })).toHaveAttribute("aria-expanded", "false");
  expect(screen.getByRole("article", { name: "API Docs preview" })).toHaveAttribute("data-rail");
  // Every row and category head keeps an accessible name and a tooltip while only its icon shows.
  const iconOnly = within(rail).getAllByRole("button").filter(button => button.getAttribute("aria-controls") !== "api-docs-rail");
  expect(iconOnly.every(button => button.getAttribute("data-tip") && button.getAttribute("aria-label"))).toBe(true);
  expect(localStorage.getItem("masterclass:api-guide-rail")).toBe("1");
  unmount();
  render(<LandingApiDocs data={api} member={false} />);
  expect(screen.getByRole("button", { name: "Expand technology list" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Expand technology list" }));
  expect(localStorage.getItem("masterclass:api-guide-rail")).toBe("0");
});

test("Most popular lists its technologies in a category accordion, one group open at a time", () => {
  const { api } = landingProPreview(0);
  render(<LandingApiDocs data={api} member={false} />);
  const rail = screen.getByRole("group", { name: "Technologies" });
  // The rail's own collapse toggle also carries aria-expanded; the category heads are the rest.
  const heads = within(rail).getAllByRole("button").filter(button => button.hasAttribute("aria-expanded") && button.getAttribute("aria-controls") !== "api-docs-rail");
  expect(heads.length).toBeGreaterThan(1);
  const expanded = () => heads.filter(head => head.getAttribute("aria-expanded") === "true");
  expect(expanded()).toEqual([heads[0]]);
  // Only the open group's technologies are listed; together the groups hold every popular technology once.
  const hidden = (head: HTMLElement) => document.getElementById(head.getAttribute("aria-controls")!)!;
  expect(heads.slice(1).every(head => hidden(head).hidden)).toBe(true);
  const listed = heads.flatMap(head => Array.from(hidden(head).querySelectorAll("button")).map(row => row.textContent));
  expect(listed).toHaveLength(api.featured.filter(id => !id.startsWith("aws-")).length);
  fireEvent.click(heads[1]);
  expect(expanded()).toEqual([heads[1]]);
  expect(hidden(heads[0]).hidden).toBe(true);
  fireEvent.click(heads[1]);
  expect(expanded()).toEqual([]);
});

/* ---------- API Studio (user request 2026-12-02): syntax, parameters, return type, and Simple/Hard/Complex code */
test("every studio technology has a field guide, and its deep dives are complete", async () => {
  const guides = new Set(FIELD_GUIDES.map(g => g.id));
  for (const id of Object.keys(STUDIO_APIS)) expect(guides.has(id)).toBe(true);
  for (const [id, names] of Object.entries(STUDIO_APIS)) {
    const tech = await studioContent(id);
    expect(tech?.apis.map(a => a.name)).toEqual(names);
    for (const api of tech!.apis) {
      expect(api.syntax.length).toBeGreaterThan(20);
      expect(api.params.length).toBeGreaterThan(0);
      expect(api.returns.type).toBeTruthy();
      for (const level of ["simple", "hard", "complex"] as const) expect(api.examples[level].files.length).toBeGreaterThan(0);
      expect(api.examples.complex.files.length).toBeGreaterThan(1);
    }
  }
});

test("the highlighter colours keywords, strings, comments and calls, line by line", () => {
  const lines = highlight(["def go(x: int) -> str:", "    # note", '    return f"{x}"'].join("\n"), "py");
  expect(lines).toHaveLength(3);
  expect(lines[0].find(t => t.text === "def")?.kind).toBe("kw");
  expect(lines[0].find(t => t.text === "go")?.kind).toBe("fn");
  expect(lines[1].find(t => t.text.includes("# note"))?.kind).toBe("com");
  expect(lines[2].find(t => t.text === 'f"{x}"')?.kind).toBe("str");
  const tsx = highlight('<Button onClick={go}>"hi"</Button>', "tsx")[0];
  expect(tsx.find(t => t.text === "<Button")?.kind).toBe("tag");
  expect(tsx.find(t => t.text === "onClick")?.kind).toBe("attr");
});

/** Serves the studio routes as a member would get them, or as a visitor (first deep dive only). */
async function serveStudio(member: boolean) {
  const tech = (await studioContent("fastapi"))!;
  const entries: ExplorerEntry[] = [
    { name: "FastAPI", kind: "C", status: "s", origin: "official", summary: "Creates the app.", syntax: "app = FastAPI()", parameters: [], returns: "FastAPI", source: { title: "FastAPI docs", host: "fastapi.tiangolo.com" } },
    { name: "Security", kind: "F", status: "s", origin: "official", summary: "Secret detail." },
  ];
  (globalThis as { fetch: unknown }).fetch = jest.fn((url: string) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(url.includes("/api-studio/")
    ? { tech: studioFor(tech, member), member, reason: member ? null : "subscription_required" }
    : { id: "fastapi", name: "FastAPI", member, reason: member ? null : "subscription_required", free: 1, entries: member ? entries : [entries[0], lockedEntry(entries[1])] }) }));
}
afterEach(() => { delete (globalThis as { fetch?: unknown }).fetch; });

test("a visitor gets the first deep dive and a few APIs with their Simple example; the rest arrive as names only", async () => {
  const tech = (await studioContent("fastapi"))!;
  const open = studioFor(tech, false);
  // The free deep dive: everything but the Hard and Complex code, which keep only their titles.
  expect(open.apis[0]).toEqual({ ...tech.apis[0], lockedLevels: ["hard", "complex"], examples: {
    simple: tech.apis[0].examples.simple,
    hard: { title: tech.apis[0].examples.hard.title, summary: tech.apis[0].examples.hard.summary, files: [] },
    complex: { title: tech.apis[0].examples.complex.title, summary: tech.apis[0].examples.complex.summary, files: [] } } });
  expect(studioFor(tech, true).apis[0]).toEqual(tech.apis[0]);
  expect(open.apis[1]).toMatchObject({ name: "Depends", locked: true, syntax: "", params: [] });
  expect(open.apis[1].examples.complex.files).toHaveLength(0);
  expect(studioFor(tech, true).apis[1]).toEqual(tech.apis[1]);
  // One free API per package/module accordion (user request 2026-12-09), the field guide's headline API where it has one.
  const react = API_PACKAGES.find(pkg => pkg.id === "react")!;
  const free = freeExplorerNames(react);
  expect(free.size).toBe(moduleIndex(react).sections.length);
  expect(free.has("useState")).toBe(true);
  const entries: ExplorerEntry[] = Array.from({ length: 9 }, (_, i) => ({ name: `api${i}`, kind: "F", status: "s", origin: "official", summary: "x" }));
  expect(lockedEntry(entries[8])).toEqual({ name: "api8", kind: "F", status: "s", origin: "name", locked: true });
});

test("locked APIs show a subscribe panel instead of their content", async () => {
  await serveStudio(false);
  render(<ApiStudio id="fastapi" name="FastAPI" />);
  expect(await screen.findByText("Complete syntax")).toBeInTheDocument();
  fireEvent.click(within(screen.getByRole("group", { name: "FastAPI APIs" })).getByRole("button", { name: /Depends/ }));
  expect(screen.getByRole("link", { name: "Subscribe to unlock every API" })).toHaveAttribute("href", "/subscribe");
  // One sidebar lists the deep dives and every API, locked and unlocked.
  expect(await screen.findByText("free to read")).toBeInTheDocument();
  expect(screen.getByRole("complementary", { name: "FastAPI API list" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /^Security/ }));
  expect(screen.getByLabelText("Security (locked)")).toBeInTheDocument();
  expect(screen.queryByText("Secret detail.")).toBeNull();
});

test("the studio shows syntax, parameters and return type, and opens the complex project file by file", async () => {
  await serveStudio(true);
  render(<ApiStudio id="fastapi" name="FastAPI" />);
  expect(await screen.findByText("Complete syntax")).toBeInTheDocument();
  // Core features first, then mandatory and optional parameters as separate lists (user request 2026-12-03).
  expect(within(screen.getByRole("region", { name: "Core features" })).getAllByRole("listitem").length).toBeGreaterThanOrEqual(4);
  expect(screen.getByRole("region", { name: "Mandatory parameters" })).toBeInTheDocument();
  expect(within(screen.getAllByRole("list", { name: /^(Mandatory|Optional) parameters$/ })[0]).getAllByRole("listitem").length).toBeGreaterThan(0);
  expect(screen.getByText("Returns", { selector: "h4" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /Complex/ }));
  const files = screen.getByRole("navigation", { name: "Project files" });
  fireEvent.click(within(files).getByRole("button", { name: /main\.py/ }));
  expect(screen.getByLabelText("app/main.py source")).toHaveTextContent("include_router");
  // Each file has its own output panel: the run output for the file the command starts, what a module provides otherwise.
  expect(screen.getByText("Run output")).toBeInTheDocument();
  expect(screen.getByText("$")).toBeInTheDocument();
  fireEvent.click(within(files).getByRole("button", { name: /schemas\.py/ }));
  expect(screen.getByText("Module")).toBeInTheDocument();
  expect(screen.getByText("class Product")).toBeInTheDocument();
  fireEvent.click(within(screen.getByRole("group", { name: "FastAPI APIs" })).getByRole("button", { name: /^Depends/ }));
  expect((await screen.findAllByText(/Declares a dependency/)).length).toBeGreaterThan(0);
});

/* ---------- API Docs search (user request 2026-12-02): suggestions, clear, icon filters */
import { scoreApi, searchApis, NO_API_FILTERS } from "@/lib/landing-api-search";
import { LandingApiSearch } from "@/components/landing-api-search";
import type { LandingApiIndex } from "@/lib/landing-search-types";

const API_INDEX: LandingApiIndex = {
  packages: ["react", "fastapi"], kinds: ["F", "H", "C"], statuses: ["s", "p", "x", "d"],
  entries: [["useState", 1, 0, 0], ["useEffect", 1, 0, 0], ["createRoot", 0, 0, 0], ["Depends", 0, 1, 0], ["FastAPI", 2, 1, 0], ["useFormState", 1, 0, 3]],
};
const API_TECHS = { react: { name: "React", category: "frontend" }, fastapi: { name: "FastAPI", category: "backend" } };

test("smart match ranks exact, prefix, word start, contains, then letters in order", () => {
  expect(scoreApi("useState", "React", "usestate")).toBeGreaterThan(scoreApi("useState", "React", "use"));
  expect(scoreApi("useState", "React", "use")).toBeGreaterThan(scoreApi("useState", "React", "state"));
  expect(scoreApi("useState", "React", "state")).toBeGreaterThan(scoreApi("useState", "React", "seSt"));
  expect(scoreApi("useState", "React", "usst")).toBeGreaterThan(0);
  expect(scoreApi("useState", "React", "state", "prefix")).toBe(0);
  expect(scoreApi("useState", "React", "usestate", "exact")).toBe(100);
  expect(scoreApi("useState", "React", "react state")).toBeGreaterThan(0);
});

test("filters narrow by type, status and category", () => {
  const hooks = searchApis(API_INDEX, API_TECHS, "", { ...NO_API_FILTERS, kinds: ["H"] });
  expect(hooks.hits.map(hit => hit.name)).toEqual(["useState", "useEffect", "useFormState"]);
  expect(searchApis(API_INDEX, API_TECHS, "state", { ...NO_API_FILTERS, statuses: ["d"] }).hits.map(hit => hit.name)).toEqual(["useFormState"]);
  expect(searchApis(API_INDEX, API_TECHS, "", { ...NO_API_FILTERS, categories: ["backend"] }).techs).toBe(1);
  expect(searchApis(API_INDEX, API_TECHS, "", NO_API_FILTERS).hits).toHaveLength(0);
});

test("the search suggests APIs as you type, opens one with Enter, and clears", async () => {
  (globalThis as { fetch: unknown }).fetch = jest.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(API_INDEX) }));
  const technologies = [{ id: "react", name: "React", logo: null, icon: "⚛", count: 4, category: "frontend" }, { id: "fastapi", name: "FastAPI", logo: null, icon: "⚡", count: 2, category: "backend" }];
  const onPickApi = jest.fn();
  render(<LandingApiSearch technologies={technologies} categories={[{ id: "frontend", label: "Frontend" }, { id: "backend", label: "Backend" }]} types={[{ k: "F", label: "Function", c: "#0FA678" }, { k: "H", label: "Hook", c: "#8B5CF6" }, { k: "C", label: "Class", c: "#6366F1" }]}
    total={6} suggestions={[]} onPickTech={jest.fn()} onPickApi={onPickApi} />);
  const user = userEvent.setup({ pointerEventsCheck: 0 });
  const typeMenu = await screen.findByRole("button", { name: "Filter by API type: all types" });
  const box = screen.getByRole("combobox", { name: "Search APIs" });
  fireEvent.focus(box);
  fireEvent.change(box, { target: { value: "dep" } });
  expect(await screen.findByRole("option", { name: /Depends/ })).toHaveAttribute("aria-selected", "true");
  fireEvent.keyDown(box, { key: "Enter" });
  expect(onPickApi).toHaveBeenCalledWith("fastapi", "Depends", "F");
  fireEvent.click(screen.getByRole("button", { name: "Clear API search" }));
  expect(box).toHaveValue("");
  // Every API type sits in one shadcn dropdown, each with its icon and count; ticking one filters at once.
  await user.click(typeMenu);
  const menu = await screen.findByRole("menu");
  expect(within(menu).getAllByRole("menuitemcheckbox").map(item => [item.textContent, Boolean(item.querySelector("svg"))])).toEqual([["Hook3", true], ["Function2", true], ["Class1", true]]);
  await user.click(within(menu).getByRole("menuitemcheckbox", { name: /Hook/ }));
  expect(within(menu).getByRole("menuitemcheckbox", { name: /Hook/ })).toHaveAttribute("aria-checked", "true");
  await user.keyboard("{Escape}");
  expect(screen.getByRole("button", { name: "Filter by API type: Hook" })).toBeInTheDocument();
  const results = () => within(screen.getByRole("region", { name: "Matching APIs" })).getAllByRole("listitem");
  expect(results()).toHaveLength(3);
  fireEvent.click(screen.getByRole("button", { name: /^Filters/ }));
  const panel = screen.getByRole("region", { name: "Refine APIs" });
  fireEvent.click(within(panel).getByRole("tab", { name: /Status/ }));
  fireEvent.click(within(panel).getByRole("button", { name: /Stable/ }));
  expect(within(panel).getByRole("button", { name: /Stable/ })).toHaveAttribute("aria-pressed", "true");
  expect(results()).toHaveLength(2);
  // The status shows as a removable token in the field, and the panel stays open for the next click.
  expect(within(screen.getByRole("list", { name: "Applied filters" })).getByText("Stable")).toBeInTheDocument();
  expect(screen.getByRole("region", { name: "Refine APIs" })).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: /^useState, Hook in React/ }));
  expect(onPickApi).toHaveBeenLastCalledWith("react", "useState", "H");
  // Backspace in the empty field removes the last token: the status first, then the type.
  fireEvent.keyDown(box, { key: "Backspace" });
  expect(within(screen.getByRole("list", { name: "Applied filters" })).queryByText("Stable")).toBeNull();
  expect(results()).toHaveLength(3);
  fireEvent.keyDown(box, { key: "Backspace" });
  expect(screen.queryByRole("list", { name: "Applied filters" })).toBeNull();
});
