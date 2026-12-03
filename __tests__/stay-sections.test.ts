/** @jest-environment node */
import { indexVisits, streamVisitors, type Presence, type StreamVisit } from "@/lib/live-visits";
import { staySections } from "@/lib/stay-sections";

const NOW = Date.parse("2026-12-03T14:30:00+05:30");
const FROM = Date.parse("2026-12-03T00:00:00+05:30");
const iso = (ms: number) => new Date(ms).toISOString();
let s = 0;
/** One visit: pages opened one after another, each on screen for the given seconds and closed with its leave beacon. */
function visit(visitor: string, start: number, reads: [path: string, seconds: number][], extra: Partial<StreamVisit> = {}): StreamVisit[] {
  const session = `s${s++}`, rows: StreamVisit[] = [];
  let t = start;
  for (const [path, seconds] of reads) {
    const base = { visitor_id: visitor, session_id: session, path, country: "IN", city: "Pune", device: "Desktop", browser: "Chrome", os: "Windows", ...extra };
    rows.push({ ...base, created_at: iso(t), event: "page_view" }, { ...base, created_at: iso(t + seconds * 1000), event: "page_leave", duration_ms: seconds * 1000 });
    t += seconds * 1000 + 1000;
  }
  return rows;
}
const ids = (section: { rows: { key: string }[] }) => section.rows.map(row => row.key.replace("visitor:", "")).sort();

describe("visitors by time on the site today", () => {
  const rows = [
    ...visit("v59s", NOW - 5 * 3600_000, [["/", 59]]),
    ...visit("v1min", NOW - 4 * 3600_000, [["/learn", 60]], { new_visitor: true }),
    // Two visits today adding up to exactly 5 minutes.
    ...visit("v5min", NOW - 3 * 3600_000, [["/docs", 120]]),
    ...visit("v5min", NOW - 2 * 3600_000, [["/docs", 100], ["/pricing", 80]]),
    ...visit("v15min", NOW - 90 * 60_000, [["/streams", 900]]),
    // Yesterday only: not a visitor today.
    ...visit("yesterday", FROM - 3600_000, [["/", 1200]]),
  ];
  const report = staySections(streamVisitors(indexVisits(rows, []), NOW), FROM);
  const [from1to5, from5to15, atLeast15, under1] = report.sections;

  it("counts only today's visitors, each by their time on screen to the second", () => {
    expect(report.visitors).toBe(4);
    expect(Math.round(from5to15.rows.find(row => row.key === "visitor:v5min")!.onScreenMs / 1000)).toBe(300);
  });

  it("puts each visitor in exactly one band, applied exactly at its boundaries", () => {
    expect(ids(under1)).toEqual(["v59s"]);
    expect(ids(from1to5)).toEqual(["v1min"]);
    expect(ids(from5to15)).toEqual(["v5min"]);
    expect(ids(atLeast15)).toEqual(["v15min"]);
    // The bands do not overlap: together they are everyone, once.
    const all = report.sections.flatMap(section => section.rows.map(row => row.key));
    expect(all.length).toBe(report.visitors);
    expect(new Set(all).size).toBe(report.visitors);
  });

  it("gives each band its share, averages and the visitors' details", () => {
    expect(report.sections.map(section => section.share)).toEqual([25, 25, 25, 25]);
    expect(Math.round(from5to15.avgOnScreenMs! / 1000)).toBe(300);
    expect(Math.round(atLeast15.avgOnScreenMs! / 1000)).toBe(900);
    expect(from5to15.rows.find(row => row.key === "visitor:v5min")).toMatchObject({ visits: 2, views: 3, city: "Pune", browser: "Chrome", os: "Windows", entry: "/docs", exit: "/pricing", topPage: "/docs" });
    expect(from1to5.newVisitors).toBe(1);
    expect(from5to15.newVisitors).toBe(0);
  });

  it("times a page still open from its heartbeat, so a visitor moves up while they read", () => {
    const start = NOW - 6 * 60_000;
    const open = [{ visitor_id: "reader", session_id: "live1", path: "/streams", created_at: iso(start), event: "page_view", country: "IN", device: "Mobile" } as StreamVisit];
    const presence: Presence[] = [{ session_id: "live1", path: "/streams", started_at: iso(start), seen_at: iso(NOW - 20_000) }];
    const live = staySections(streamVisitors(indexVisits(open, presence), NOW), FROM);
    const row = live.sections[1].rows[0];
    expect(row).toMatchObject({ key: "visitor:reader", live: true });
    expect(Math.round(row.onScreenMs / 1000)).toBe(360);
    expect(live.sections[2].rows).toEqual([]);
  });
});
