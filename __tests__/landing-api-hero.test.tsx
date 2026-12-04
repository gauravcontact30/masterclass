/** @jest-environment jsdom */
/*
 * The landing API Docs header's code carousel (user request 2026-12-04): eight technologies, each with Simple, Hard and
 * Complex, advancing every five seconds unless paused.
 */
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { LandingApiHero } from "@/components/landing-api-hero";
import { publicShowcase, SHOWCASE, type ShowcaseSlide } from "@/lib/landing-api-showcase";

beforeAll(() => {
  window.matchMedia = jest.fn().mockReturnValue({ matches: false, addEventListener: jest.fn(), removeEventListener: jest.fn() }) as unknown as typeof window.matchMedia;
});

const hero = (showcase: ShowcaseSlide[] = SHOWCASE, member = true) => render(<LandingApiHero showcase={showcase} member={member} identifierCount={7620} technologyCount={91} logoOf={{}} facts={[{ label: "Technologies", value: 91, hint: "" }]} />);
const slide = () => screen.getByRole("group", { name: /of 8:/ }).getAttribute("aria-label");

test("covers the eight requested technologies, each at three levels", () => {
  expect(SHOWCASE.map(s => s.label)).toEqual(["Next.js 16+", "LangChain & LangSmith", "TanStack", "Zustand", "FastAPI", "Pydantic", "Pandas", "Playwright"]);
  for (const s of SHOWCASE) for (const level of ["simple", "hard", "complex"] as const) expect(s.levels[level].files.length).toBeGreaterThan(0);
});

test("advances every ten seconds, keeps the chosen level, and stops when paused", () => {
  jest.useFakeTimers();
  hero();
  expect(slide()).toBe("1 of 8: Next.js 16+");
  fireEvent.click(screen.getByRole("button", { name: "Complex" }));
  act(() => { jest.advanceTimersByTime(10000); });
  expect(slide()).toBe("2 of 8: LangChain & LangSmith");
  expect(screen.getByRole("button", { name: "Complex" }).getAttribute("aria-pressed")).toBe("true");
  expect(screen.getByText("agent.py")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Pause slideshow" }));
  act(() => { jest.advanceTimersByTime(30000); });
  expect(slide()).toBe("2 of 8: LangChain & LangSmith");
  fireEvent.click(within(screen.getByRole("list", { name: "Choose a technology" })).getByRole("button", { name: "Playwright" }));
  expect(slide()).toBe("8 of 8: Playwright");
  fireEvent.click(screen.getByRole("button", { name: "Next technology" }));
  expect(slide()).toBe("1 of 8: Next.js 16+");
  // The navigator: steps before the current one are done, the current one is marked.
  const steps = within(screen.getByRole("list", { name: "Choose a technology" })).getAllByRole("button");
  expect(steps).toHaveLength(8);
  expect(steps[0].getAttribute("aria-current")).toBe("step");
  fireEvent.click(steps[3]);
  expect(steps.slice(0, 3).map(b => b.dataset.state)).toEqual(["done", "done", "done"]);
  expect(steps[3].dataset.state).toBe("current");
  expect(steps[4].dataset.state).toBe("next");
  jest.useRealTimers();
});

test("each file tab opens its own file, and every file has code", () => {
  for (const s of SHOWCASE) for (const level of ["simple", "hard", "complex"] as const) for (const f of s.levels[level].files) expect(f.code.trim()).not.toBe("");
  hero();
  fireEvent.click(screen.getByRole("button", { name: "Complex" }));
  const tabs = screen.getByRole("tablist", { name: "Next.js 16+ complex files" });
  expect(within(tabs).getAllByRole("tab").map(t => t.textContent)).toEqual(["posts.ts", "page.tsx", "not-found.tsx"]);
  expect(screen.getByRole("tabpanel").textContent).toContain("use cache");
  fireEvent.click(within(tabs).getByRole("tab", { name: "not-found.tsx" }));
  expect(within(tabs).getByRole("tab", { name: "not-found.tsx" }).getAttribute("aria-selected")).toBe("true");
  expect(screen.getByRole("tabpanel").textContent).toContain("Post not found");
});

test("a non-member reads every technology's Simple example; Hard and Complex are locked and carry no code", () => {
  global.fetch = jest.fn() as unknown as typeof fetch;
  const open = publicShowcase();
  for (const s of open) {
    expect(s.levels.simple.files.every(f => f.code)).toBe(true);
    expect(s.lockedLevels).toEqual(["hard", "complex"]);
    for (const level of ["hard", "complex"] as const) for (const f of s.levels[level].files) expect(f.code).toBe("");
  }
  hero(open, false);
  expect(global.fetch).not.toHaveBeenCalled();
  fireEvent.click(within(screen.getByRole("list", { name: "Choose a technology" })).getByRole("button", { name: "TanStack" }));
  expect(screen.getByRole("tabpanel").textContent).toContain("useQuery");
  fireEvent.click(screen.getByRole("button", { name: "Hard" }));
  expect(screen.queryByRole("tabpanel")).toBeNull();
  expect(screen.getByText("The Hard TanStack example is for members")).toBeTruthy();
  expect(screen.getByRole("link", { name: /Subscribe to unlock/ }).getAttribute("href")).toBe("/subscribe");
});

test("a member's page fetches the locked levels and opens them", async () => {
  const levels = Object.fromEntries(SHOWCASE.map(s => [s.id, { hard: s.levels.hard, complex: s.levels.complex }]));
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ levels }) }) as unknown as typeof fetch;
  hero(publicShowcase(), true);
  await act(async () => { await Promise.resolve(); await Promise.resolve(); });
  expect(global.fetch).toHaveBeenCalledWith("/api/landing/api-showcase", expect.anything());
  fireEvent.click(screen.getByRole("button", { name: "Complex" }));
  expect(screen.getByRole("tabpanel").textContent).toContain("use cache");
});
