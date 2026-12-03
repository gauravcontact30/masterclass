import type { StreamVisitor } from "./live-visits";
import { timeLeaders, type TimeLeader } from "./time-on-site";

/*
 * Super admin → Overview → Live command centre: visitors by how long they stayed today (user request 2026-12-03).
 * Four sections, each a condition on a visitor's time on the site since 00:00 IST:
 *   1–5 minutes, 5–15 minutes, 15 minutes or more and < 1 minute.
 * The bands do not overlap (user request 2026-12-03): each visitor is in exactly one, 1–5 min means ≥ 1 min and < 5 min,
 * 5–15 min means ≥ 5 min and < 15 min, so the four counts add up to today's visitors. Time is the visitor stream's own measurement (lib/live-visits.ts, read
 * from site_visits and site_presence in Supabase), through timeLeaders (lib/time-on-site.ts), so every figure matches
 * the visitor cards and the time leaderboard:
 *  - time on site (the condition): time the site's pages were visible on screen today, over every visit, each page's
 *    leave beacons plus the running clock of a page still open; a hidden tab or a second window is not counted twice;
 *  - visit length (shown beside it): arrival to the last activity, hidden-tab time included.
 * Crawlers, automated browsers and loads under a second are not visitors here, as everywhere on the Overview.
 */
export type StayCondition = "1m" | "5m" | "15m" | "under1m";
export const STAY_CONDITIONS: { id: StayCondition; label: string; short: string; test: (ms: number) => boolean; tone: "mint" | "sky" | "lavender" | "peach" }[] = [
  { id: "1m", label: "Visitors who stayed 1 to 5 minutes", short: "1–5 min", test: ms => ms >= 60_000 && ms < 300_000, tone: "mint" },
  { id: "5m", label: "Visitors who stayed 5 to 15 minutes", short: "5–15 min", test: ms => ms >= 300_000 && ms < 900_000, tone: "sky" },
  { id: "15m", label: "Visitors who stayed 15 minutes or more", short: "15+ min", test: ms => ms >= 900_000, tone: "lavender" },
  { id: "under1m", label: "Visitors who stayed under 1 minute", short: "< 1 min", test: ms => ms < 60_000, tone: "peach" },
];

/** One visitor today, with everything the section shows about them. */
export type StayRow = TimeLeader & {
  email: string | null; browser: string | null; os: string | null; region: string | null;
  entry: string; exit: string | null; currentPage: string; privateWindow: boolean;
};
export type StaySection = {
  id: StayCondition; label: string; short: string; tone: (typeof STAY_CONDITIONS)[number]["tone"];
  rows: StayRow[];
  /** Share of today's visitors, 0–100 with one decimal; null with no visitors. */
  share: number | null;
  avgOnScreenMs: number | null; avgStayMs: number | null; totalOnScreenMs: number;
  live: number; signedIn: number; newVisitors: number; views: number;
};
export type StaySummary = { visitors: number; sections: StaySection[] };

export function staySections(everyone: StreamVisitor[], from: number, ownHosts: readonly string[] = []): StaySummary {
  const byKey = new Map(everyone.map(v => [v.key, v]));
  const rows: StayRow[] = timeLeaders(everyone, from, Infinity, ownHosts).map(leader => {
    const v = byKey.get(leader.key)!;
    const today = v.visits.filter(visit => visit.steps.some(step => step.at >= from));
    const first = today[0], last = today.at(-1);
    return { ...leader, email: v.email, browser: v.current.browser ?? null, os: v.current.os ?? null, region: v.current.region ?? v.first.region ?? null,
      entry: first?.entry ?? v.first.path, exit: last && !last.open ? last.exit : null, currentPage: v.current.path, privateWindow: Boolean(v.privateWindow) };
  });
  const sections = STAY_CONDITIONS.map(({ id, label, short, test, tone }): StaySection => {
    const mine = rows.filter(row => test(row.onScreenMs));
    const totalOnScreenMs = mine.reduce((sum, row) => sum + row.onScreenMs, 0);
    return { id, label, short, tone, rows: mine,
      share: rows.length ? Math.round((mine.length / rows.length) * 1000) / 10 : null,
      avgOnScreenMs: mine.length ? totalOnScreenMs / mine.length : null,
      avgStayMs: mine.length ? mine.reduce((sum, row) => sum + row.stayMs, 0) / mine.length : null,
      totalOnScreenMs,
      live: mine.filter(row => row.live).length, signedIn: mine.filter(row => row.signedIn).length,
      newVisitors: mine.filter(row => row.group === "new").length, views: mine.reduce((sum, row) => sum + row.views, 0) };
  });
  return { visitors: rows.length, sections };
}
