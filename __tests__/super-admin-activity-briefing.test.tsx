import { act, render, screen } from "@testing-library/react";
import { Freshness, change, signals } from "@/components/super-admin-activity-briefing";
import type { PeriodSummary } from "@/lib/live-visits";
import type { VisitRow } from "@/lib/visitor-report";

// The top of the super admin's User activities page (components/super-admin-activity-briefing.tsx).
const summary = (over: Partial<PeriodSummary>): PeriodSummary => ({
  people: 0, signedIn: 0, newVisitors: 0, sessions: 0, views: 0, returning: 0, bounceRate: null, avgStayMs: null, readingPerPersonMs: null,
  pagesPerSession: null, hours: [], hourPeople: [], pages: [], sources: [], countries: [], devices: [], browsers: [], systems: [], daily: [], ...over,
});
const visit = (open: boolean) => ({ key: String(Math.random()), open } as VisitRow);

test("change is the percentage against the previous period, or nothing to compare", () => {
  expect(change(120, 100)).toBe(20);
  expect(change(80, 100)).toBe(-20);
  expect(change(5, 0)).toBeNull();
  expect(change(5, null)).toBeNull();
});

test("signals put a drop in visitors and a high bounce rate first, and count visits in progress", () => {
  const list = signals({
    sum: summary({ people: 60, sessions: 80, bounceRate: 72 }), prev: summary({ people: 100 }),
    visits: [visit(true), visit(true), visit(false)], groups: { newPeople: 40, newSignedUp: 2 },
  });
  expect(list[0]).toMatchObject({ tone: "warn", text: expect.stringContaining("down 40%") });
  expect(list[1].text).toMatch(/72% of visits opened only one page/);
  expect(list.some(item => /2 visits are still in progress/.test(item.text))).toBe(true);
  expect(list.length).toBeLessThanOrEqual(4);
});

test("a quiet, healthy window says so", () => {
  expect(signals({ sum: summary({ people: 3, sessions: 3, bounceRate: 50 }), prev: null, visits: [], groups: { newPeople: 0, newSignedUp: 0 } }))
    .toEqual([{ tone: "info", text: "Nothing unusual in this window." }]);
});

test("the freshness label ticks between reads and counts down to the next refresh", () => {
  jest.useFakeTimers({ now: 1_000_000 });
  try {
    render(<Freshness at={1_000_000 - 4_000} refreshMs={15_000} />);
    expect(screen.getByText(/updated 4 s ago/)).toBeInTheDocument();
    expect(screen.getByText(/next refresh in 11 s/)).toBeInTheDocument();
    act(() => { jest.advanceTimersByTime(3_000); });
    expect(screen.getByText(/updated 7 s ago/)).toBeInTheDocument();
  } finally { jest.useRealTimers(); }
});
