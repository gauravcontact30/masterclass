/** @jest-environment node */
// Visitors under 10 seconds are not tracked or traced (user rule 2026-12-12): the sweep deletes finished sessions whose
// total visible time, across all their pages, is under MIN_VISIT_MS (lib/server/zero-engagement.ts).
jest.mock("server-only", () => ({}));
jest.mock("next/server", () => ({ after: (run: () => unknown) => run() }));

const NOW = Date.parse("2026-12-12T12:00:00Z");
const iso = (minutesAgo: number, plusMs = 0) => new Date(NOW - minutesAgo * 60_000 + plusMs).toISOString();
type Row = Record<string, unknown>;
const tables: Record<string, Row[]> = { site_visits: [], site_presence: [] };
const deleted: Record<string, string[]> = { site_visits: [], site_presence: [] };

jest.mock("@/lib/server/db", () => ({
  db: () => ({
    from: (table: string) => ({
      select: () => ({ gte: () => ({ order: () => ({ range: async (from: number, to: number) => ({ data: tables[table].slice(from, to + 1), error: null }) }) }) }),
      delete: () => ({ in: async (_column: string, ids: string[]) => { deleted[table].push(...ids); return { error: null }; } }),
    }),
  }),
}));

import { pruneZeroEngagement } from "@/lib/server/zero-engagement";

const leave = (session: string, minutesAgo: number, ms: number): Row => ({ session_id: session, event: "page_leave", duration_ms: ms, created_at: iso(minutesAgo) });
const view = (session: string, minutesAgo: number): Row => ({ session_id: session, event: "page_view", duration_ms: null, created_at: iso(minutesAgo) });

test("finished sessions under 10 seconds in total are deleted; 10 seconds across pages is kept; open sessions wait", async () => {
  tables.site_visits = [
    // 4 s + 4 s on two pages: 8 s in total, finished an hour ago.
    view("short", 60), leave("short", 60, 4_000), view("short", 59), leave("short", 59, 4_000),
    // 6 s + 5 s: no page reached 10 s, but the visit did.
    view("split", 60), leave("split", 60, 6_000), view("split", 59), leave("split", 59, 5_000),
    // 3 s, but its last beacon was 5 minutes ago: still open, its time may yet arrive.
    view("open", 5), leave("open", 5, 3_000),
  ];
  // A heartbeat-only session: its presence span is 12 s.
  tables.site_presence = [{ session_id: "beat", started_at: iso(60), seen_at: iso(60, 12_000) }];
  tables.site_visits.push(view("beat", 60));

  const result = await pruneZeroEngagement(NOW);
  expect(result).toEqual({ ok: true, sessions: 1 });
  expect(deleted.site_visits).toEqual(["short"]);
  expect(deleted.site_presence).toEqual(["short"]);
});
