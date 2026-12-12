/** @jest-environment node */
import { indexVisits, streamVisitors, type StreamVisit } from "@/lib/live-visits";
import { briefAudience, countryRanking, engagingContent, isBriefVisitor, routeGroup, routeTraffic, tierOf } from "@/lib/audience-insights";

/* Overview → brief visitors, engaging content, routes and countries (user request 2026-12-02), from the real stream pipeline. */
const NOW = Date.parse("2026-12-02T14:30:00+05:30");
const TODAY = Date.parse("2026-12-02T00:00:00+05:30");
const iso = (ms: number) => new Date(ms).toISOString();
let s = 0;
function visit(visitor: string, start: number, reads: [path: string, seconds: number][], extra: Partial<StreamVisit> = {}): StreamVisit[] {
  const session = `s${s++}`, rows: StreamVisit[] = [];
  let t = start;
  for (const [path, seconds] of reads) {
    const base = { visitor_id: visitor, session_id: session, path, country: "IN", city: "Pune", device: "Desktop", ...extra };
    rows.push({ ...base, created_at: iso(t), event: "page_view" }, { ...base, created_at: iso(t + seconds * 1000), event: "page_leave", duration_ms: seconds * 1000 });
    t += seconds * 1000 + 1000;
  }
  return rows;
}

const rows = [
  ...visit("glance", NOW - 3600_000, [["/", 5]], { country: "US", city: "Austin" }),
  ...visit("brief-a", NOW - 3600_000, [["/", 8], ["/learning/react/hooks", 12]], { new_visitor: true }),
  ...visit("brief-b", NOW - 2 * 3600_000, [["/tech-buzz", 45]], { country: "US", city: "Austin" }),
  ...visit("edge-minute", NOW - 2 * 3600_000, [["/learning/react/hooks", 60]]),
  ...visit("engaged", NOW - 3 * 3600_000, [["/learning/react/hooks", 300], ["/learning/python/basics", 120]]),
  ...visit("engaged", NOW - 1800_000, [["/learning/react/hooks", 60]]),
  ...visit("old", NOW - 30 * 3600_000, [["/learning/python/basics", 30]], { country: "GB", city: "London" }),
];
const all = streamVisitors(indexVisits(rows, []), NOW);
const byKey = (key: string) => all.find(v => v.key === `visitor:${key}`)!;

test("a visitor under 10 seconds is not tracked or traced anywhere (user rule 2026-12-12)", () => {
  expect(byKey("glance")).toBeUndefined();
  expect(all.some(v => v.first.path === "/" && v.current.country === "US")).toBe(false);
});

test("brief means 10 seconds to a minute", () => {
  expect(isBriefVisitor(byKey("brief-a"))).toBe(true);
  expect(isBriefVisitor(byKey("edge-minute"))).toBe(true);
  expect(tierOf(byKey("engaged"))).toBe("engaged");
  expect(tierOf(byKey("brief-b"))).toBe("brief");
});

test("today's brief audience: people, bands, the funnel and where they started", () => {
  const brief = briefAudience(all, TODAY, Infinity);
  expect(brief.people.map(p => p.key).sort()).toEqual(["visitor:brief-a", "visitor:brief-b", "visitor:edge-minute"]);
  expect(brief.realVisitors).toBe(4);
  expect(brief.engaged).toBe(1);
  expect(brief.bands.find(b => b.id === "20-30")?.people).toBe(1);
  expect(brief.bands.find(b => b.id === "45-60")?.people).toBe(2);
  expect(brief.firstTime).toBe(1);
  expect(brief.topCountry).toEqual({ code: "IN", people: 2 });
  expect(brief.people.find(p => p.key === "visitor:brief-a")?.pages.map(p => p.path)).toEqual(["/", "/learning/react/hooks"]);
});

test("engaging content ranks learning pages by reading time, and counts readers who came back", () => {
  const content = engagingContent(all, TODAY);
  expect(content.rows[0]).toMatchObject({ path: "/learning/react/hooks", rank: 1, visitors: 3, readingMs: (12 + 60 + 300 + 60) * 1000, returning: 1 });
  expect(content.rows[1].path).toBe("/learning/python/basics");
  // The glance (5 s) is never tracked; the landing page and the Tech Buzz feed are not learning content.
  expect(content.rows.map(r => r.path)).not.toContain("/");
});

test("routes rank every page by views, with entries, exits and route groups", () => {
  const routes = routeTraffic(all, TODAY);
  expect(routes.rows[0]).toMatchObject({ path: "/learning/react/hooks", views: 4, visitors: 3 });
  // Only brief-a's landing view: the 5-second glance at "/" is not tracked.
  expect(routes.rows.find(r => r.path === "/")).toMatchObject({ views: 1, visitors: 1, entries: 1 });
  expect(routes.groups[0]).toMatchObject({ group: "/learning", views: 5 });
  expect(routeGroup("/learning/react/hooks")).toBe("/learning");
  expect(routeGroup("/")).toBe("/");
});

test("countries rank by people in the period", () => {
  const today = countryRanking(all, TODAY);
  // The 5-second glance from Austin is not tracked: brief-b is the one US visitor.
  expect(today.rows.map(r => [r.code, r.visitors])).toEqual([["IN", 3], ["US", 1]]);
  expect(today.rows[1]).toMatchObject({ topCity: "Austin", engaged: 0 });
  expect(countryRanking(all, NOW - 3 * 86_400_000).rows.map(r => r.code)).toEqual(["IN", "US", "GB"]);
});
