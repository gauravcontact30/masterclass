import "server-only";
import { after } from "next/server";
import { db } from "./db";
import { VISIT_RETENTION_DAYS } from "@/lib/visit-retention";
import { MIN_VISIT_MS } from "@/lib/visit-engagement";

/*
 * Visitors who spent under 10 seconds on the site are not tracked or traced (user rule 2026-12-12, which raised the
 * 0-second rule of 2026-10-27; lib/visit-engagement.ts): no Super Admin page may count, list or trace them. New ones are
 * never recorded (the visit gate in lib/early-track.ts holds every beacon until the tab has been visible that long), but
 * rows recorded before the rule, and any browser that ran without the gate, still exist. This deletes them at the
 * source, so the Overview, User activities, live stream, promotions, users and exports all agree without each query
 * filtering on its own.
 *
 * A session is finished once it has been idle for SESSION_IDLE_MS (the tracker's 30-minute session cookie). A finished
 * session is removed when its total visible time is under MIN_VISIT_MS: the larger of its leave beacons added up and
 * its presence heartbeats' spans added up, across all its pages. Sessions still open are left alone, because their
 * time on page only arrives when the visitor leaves.
 */
const SESSION_IDLE_MS = 30 * 60_000;
const PAGE = 1000;
/** Super Admin requests trigger a sweep at most this often per server instance; the nightly job runs one too. */
const SWEEP_EVERY_MS = 2 * 60_000;

type VisitRow = { session_id: string | null; event: string; duration_ms: number | null; created_at: string };
type PresenceRow = { session_id: string; started_at: string; seen_at: string };

// Before migrations 0023/0034 the tables do not exist: nothing to sweep.
const missing = (code?: string) => code === "42P01" || code === "PGRST205" || code === "42703" || code === "PGRST204";

async function readAll<T>(table: string, columns: string, since: string, timeColumn: string): Promise<T[] | null> {
  const rows: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db().from(table).select(columns).gte(timeColumn, since).order(timeColumn, { ascending: true }).range(from, from + PAGE - 1);
    if (error) { if (missing(error.code)) return rows; console.error("zero_engagement_read_failed", table, error.code); return null; }
    rows.push(...((data ?? []) as T[]));
    if (!data || data.length < PAGE) return rows;
  }
}

/** Deletes every finished session with under MIN_VISIT_MS of visible time. Returns how many sessions were removed. */
export async function pruneZeroEngagement(now = Date.now()): Promise<{ ok: boolean; sessions: number }> {
  const since = new Date(now - (VISIT_RETENTION_DAYS + 1) * 86_400_000).toISOString();
  const [visits, presence] = await Promise.all([
    readAll<VisitRow>("site_visits", "session_id,event,duration_ms,created_at", since, "created_at"),
    readAll<PresenceRow>("site_presence", "session_id,started_at,seen_at", since, "seen_at"),
  ]);
  if (!visits || !presence) return { ok: false, sessions: 0 };

  // Per session: visible time from leave beacons and from heartbeats, each summed over its pages, and its last signal.
  const sessions = new Map<string, { left: number; seen: number; last: number }>();
  const touch = (id: string, at: number, left: number, seen: number) => {
    const entry = sessions.get(id) ?? { left: 0, seen: 0, last: 0 };
    entry.left += left; entry.seen += seen; entry.last = Math.max(entry.last, at);
    sessions.set(id, entry);
  };
  for (const row of visits) if (row.session_id) touch(row.session_id, Date.parse(row.created_at), row.event === "page_leave" ? Math.max(0, row.duration_ms ?? 0) : 0, 0);
  for (const row of presence) touch(row.session_id, Date.parse(row.seen_at), 0, Math.max(0, Date.parse(row.seen_at) - Date.parse(row.started_at)));

  const doomed = [...sessions].filter(([, entry]) => Math.max(entry.left, entry.seen) < MIN_VISIT_MS && now - entry.last > SESSION_IDLE_MS).map(([id]) => id);
  for (let index = 0; index < doomed.length; index += 100) {
    const chunk = doomed.slice(index, index + 100);
    const [visitDelete, presenceDelete] = await Promise.all([
      db().from("site_visits").delete().in("session_id", chunk),
      db().from("site_presence").delete().in("session_id", chunk),
    ]);
    if (visitDelete.error && !missing(visitDelete.error.code)) { console.error("zero_engagement_delete_failed", visitDelete.error.code); return { ok: false, sessions: index }; }
    if (presenceDelete.error && !missing(presenceDelete.error.code)) console.error("zero_engagement_presence_delete_failed", presenceDelete.error.code);
  }
  return { ok: true, sessions: doomed.length };
}

let lastSweep = 0;
let sweeping: Promise<unknown> | null = null;

/**
 * Starts a sweep at most every SWEEP_EVERY_MS, after the response has gone out; never delays or fails the request.
 * It used to be awaited: it pages through every visit and heartbeat in the retention window (tens of round trips to the
 * database), so every couple of minutes an Overview poll, and every admin request queued behind it, stalled for
 * seconds. Nothing on screen depends on it finishing first: the visitor stream drops visitors under MIN_VISIT_MS itself
 * (lib/live-visits.ts streamVisitors), and the next read sees the rows gone.
 */
export function sweepZeroEngagement() {
  if (sweeping || Date.now() - lastSweep < SWEEP_EVERY_MS) return;
  lastSweep = Date.now();
  const run = () => {
    sweeping = pruneZeroEngagement().catch(error => console.error("zero_engagement_sweep_failed", String(error).slice(0, 200))).finally(() => { sweeping = null; });
    return sweeping;
  };
  try { after(run); } catch { void run(); /* outside a request (scripts, tests) */ }
}
