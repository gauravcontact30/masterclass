import { DAY_MS, engagedDays, istDayStart } from "@/lib/engaged-days";
import type { StreamVisitor, VisitSummary } from "@/lib/live-visits";

// 2026-12-09 15:00 IST.
const NOW = Date.parse("2026-12-09T09:30:00Z");
const TODAY = istDayStart(NOW);

const visit = (start: number, readingMs: number, pages = 2): VisitSummary => ({
  sessionId: `s${start}`, start, end: start + readingMs + 5_000, stayMs: readingMs + 5_000, readingMs, awayMs: 5_000, open: false,
  views: pages, pages, steps: [{ path: "/learning/tech-notes", title: "Tech Notes", category: "Tech", at: start, ms: readingMs, open: false, clicks: [] }],
  clicks: 0, categories: [{ category: "Tech", ms: readingMs, pages }], entry: "/", exit: "/learning/tech-notes", source: "google.com", campaign: null, timing: "recorded",
});
const person = (key: string, visits: VisitSummary[], extra: Partial<StreamVisitor> = {}) => ({
  key, email: null, signedIn: false, visits,
  first: { new_visitor: true, created_at: "", event: "view", visitor_id: key, session_id: "x", path: "/" },
  last: { country: "IN", city: "Pune", device: "mobile", browser: "Chrome", os: "Android", created_at: "", event: "view", visitor_id: key, session_id: "x", path: "/" },
  current: { country: "IN", city: "Pune", device: "mobile", browser: "Chrome", os: "Android", created_at: "", event: "view", visitor_id: key, session_id: "x", path: "/" },
  ...extra,
}) as unknown as StreamVisitor;

test("each day counts only people with more than 20 seconds on screen that day", () => {
  const everyone = [
    person("a", [visit(TODAY + 3_600_000, 25_000)]),                              // today, 25 s: counts
    person("b", [visit(TODAY + 7_200_000, 20_000)]),                              // today, exactly 20 s: left out
    person("c", [visit(TODAY - DAY_MS + 3_600_000, 90_000), visit(TODAY + 60_000, 5_000)]), // yesterday counts, today 5 s doesn't
    person("d", [visit(TODAY - 2 * DAY_MS + 60_000, 12_000), visit(TODAY - 2 * DAY_MS + 600_000, 12_000)], { email: "d@x.dev", signedIn: true }), // 24 s over two visits
  ];
  const { days: [dby, yesterday, today], yesterdaySoFar } = engagedDays(everyone, NOW);
  expect(today.visitors.map(v => v.key)).toEqual(["a"]);
  expect(today.shortVisitors).toBe(2);
  expect(yesterday.people).toBe(1);
  expect(yesterday.visitors[0].readingMs).toBe(90_000);
  expect(dby.people).toBe(1);
  expect(dby.visitors[0]).toMatchObject({ who: "d@x.dev", signedIn: true, visits: 2, readingMs: 24_000 });
  // Yesterday up to 15:00 IST includes the 01:00 visit.
  expect(yesterdaySoFar.people).toBe(1);
  expect(today.partial).toBe(true);
  expect(yesterday.partial).toBe(false);
  expect(today.hours[1]).toBe(1);
  expect(today.peakHour).toEqual({ hour: 1, people: 1 });
  expect(today.bands.find(b => b.id === "glance")!.people).toBe(1);
});
