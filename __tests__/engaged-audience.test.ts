/** @jest-environment node */
import { indexVisits, periodSummary, streamVisitors, type Presence, type StreamVisit } from "@/lib/live-visits";
import { engagedAudience, isQualifiedVisitor, QUALIFIED_ENGAGED_MS } from "@/lib/engaged-audience";

const NOW = Date.parse("2026-11-30T14:30:00+05:30");
const TODAY = Date.parse("2026-11-30T00:00:00+05:30");
const iso = (ms: number) => new Date(ms).toISOString();
let s = 0;
/** A visit: pages opened one after another, each read for the given seconds and closed with its leave beacon. */
function visit(visitor: string, start: number, reads: [path: string, seconds: number][], extra: Partial<StreamVisit> = {}): StreamVisit[] {
  const session = `s${s++}`, rows: StreamVisit[] = [];
  let t = start;
  for (const [path, seconds] of reads) {
    const base = { visitor_id: visitor, session_id: session, path, country: "IN", device: "Desktop", ...extra };
    rows.push({ ...base, created_at: iso(t), event: "page_view" }, { ...base, created_at: iso(t + seconds * 1000), event: "page_leave", duration_ms: seconds * 1000 });
    t += seconds * 1000 + 1000;
  }
  return rows;
}

describe("engaged visitors (more than a minute on screen)", () => {
  const rows = [
    ...visit("long", NOW - 3 * 3600_000, [["/learn", 120], ["/pricing", 60]], { new_visitor: true, referrer_host: "google.com" }),
    ...visit("exact-minute", NOW - 2 * 3600_000, [["/learn", 60]]),
    ...visit("short", NOW - 2 * 3600_000, [["/learn", 20]], { country: "US" }),
    // 40 s yesterday and 30 s today: 70 s in total, so engaged, and counted today.
    ...visit("split", NOW - 26 * 3600_000, [["/docs", 40]]),
    ...visit("split", NOW - 3600_000, [["/docs", 30]]),
    ...visit("deep", NOW - 5 * 3600_000, [["/docs", 900]], { user_id: "user-1", email: "learner@example.test" }),
  ];
  const all = streamVisitors(indexVisits(rows, []), NOW);
  const engaged = all.filter(isQualifiedVisitor);

  it("keeps only visitors with strictly more than one minute on screen", () => {
    expect(QUALIFIED_ENGAGED_MS).toBe(60_000);
    expect(all).toHaveLength(5);
    expect(engaged.map(v => v.key).sort()).toEqual(["user-1", "visitor:long", "visitor:split"].sort());
  });

  it("summarises today's engaged audience, and agrees with the page's own visitor count", () => {
    const summary = engagedAudience(all, TODAY, Infinity, []);
    expect(summary.realVisitors).toBe(5);
    expect(summary.engaged).toBe(3);
    expect(summary.shortVisits).toBe(2);
    expect(summary.engaged).toBe(periodSummary(engaged, TODAY, Infinity, []).people);
    expect(summary.deepReaders).toBe(1);
    expect(summary.signedIn).toBe(1);
    expect(summary.newVisitors).toBe(1);
    expect(summary.bands.map(b => b.people)).toEqual([1, 1, 1, 0]); // 70 s, exactly 3 min (upper bounds exclusive), 15 min
    expect(summary.leader).toMatchObject({ who: "learner@example.test", signedIn: true });
    expect(Math.round(summary.leader!.ms / 1000)).toBe(900);
    expect(summary.topSource).toEqual({ name: "Direct", people: 2 });
  });

  it("lets a visitor still reading join once their open page passes a minute", () => {
    const open: StreamVisit[] = [{ visitor_id: "reader", session_id: "live", path: "/learn", created_at: iso(NOW - 90_000), event: "page_view", device: "Desktop" }];
    const beat = (since: number): Presence[] => [{ session_id: "live", path: "/learn", started_at: iso(NOW - since), seen_at: iso(NOW - 5_000) }];
    const at45 = streamVisitors(indexVisits(open, beat(45_000)), NOW)[0];
    const at75 = streamVisitors(indexVisits(open, beat(75_000)), NOW)[0];
    expect(at45.live).toBe(true);
    expect(isQualifiedVisitor(at45)).toBe(false);
    expect(isQualifiedVisitor(at75)).toBe(true);
    expect(engagedAudience([at75], TODAY).liveNow).toBe(1);
  });
});
