/** @jest-environment jsdom */
/*
 * The landing API Docs header's code carousel (user request 2026-12-04): eight technologies, each with Simple, Hard and
 * Complex, advancing every five seconds unless paused.
 */
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { LandingApiHero } from "@/components/landing-api-hero";
import { SHOWCASE } from "@/lib/landing-api-showcase";

beforeAll(() => {
  window.matchMedia = jest.fn().mockReturnValue({ matches: false, addEventListener: jest.fn(), removeEventListener: jest.fn() }) as unknown as typeof window.matchMedia;
});

const hero = () => render(<LandingApiHero identifierCount={7620} technologyCount={91} logoOf={{}} facts={[{ label: "Technologies", value: 91, hint: "" }]} />);
const slide = () => screen.getByRole("group", { name: /of 8:/ }).getAttribute("aria-label");

test("covers the eight requested technologies, each at three levels", () => {
  expect(SHOWCASE.map(s => s.label)).toEqual(["Next.js 16+", "LangChain & LangSmith", "TanStack", "Zustand", "FastAPI", "Pydantic", "Pandas", "Playwright"]);
  for (const s of SHOWCASE) for (const level of ["simple", "hard", "complex"] as const) expect(s.levels[level].code.trim()).not.toBe("");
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
