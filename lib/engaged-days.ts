import { sourceName, type StreamVisitor, type VisitSummary } from "./live-visits";

/*
 * Overview → "Engaged visitors: today, yesterday and the day before" (user request 2026-12-09). Each of the three IST
 * calendar days is counted on its own: a person counts for a day when their pages were on screen for MORE than 20
 * seconds in total across the visits they began that day. The people come from the Live visitor stream
 * (lib/live-visits.ts: site_visits and site_presence in Supabase), with crawlers, automated browsers and the site's own
 * machines already removed, one person per signed-in account or linked device. Time on screen is each visit's merged
 * visible time (VisitSummary.readingMs), so two tabs never count twice and a hidden tab never counts.
 *
 * Today is still running, so it is also compared with yesterday *up to the same time of day*.
 */
export const DAY_ENGAGED_MS = 20_000;
export const DAY_MS = 86_400_000;
const IST_MS = 19_800_000;
/** 00:00 IST of the day holding ms. */
export const istDayStart = (ms: number) => Math.floor((ms + IST_MS) / DAY_MS) * DAY_MS - IST_MS;
/** The IST clock hour (0–23) of ms. */
export const istHourOf = (ms: number) => new Date(ms + IST_MS).getUTCHours();

/** Time-on-screen bands over the qualifying range. Upper bounds are exclusive. */
export const DAY_BANDS = [
  { id: "glance", label: "20 s – 1 min", maxMs: 60_000 },
  { id: "short", label: "1 – 5 min", maxMs: 300_000 },
  { id: "focused", label: "5 – 15 min", maxMs: 900_000 },
  { id: "deep", label: "15 min +", maxMs: Infinity },
] as const;

export type DayVisitor = {
  key: string; who: string; email: string | null; signedIn: boolean;
  /** First visit on record began this day. */
  isNew: boolean;
  country: string | null; city: string | null; device: string | null; browser: string | null; os: string | null;
  source: string; entry: string; exit: string | null;
  visits: number; views: number; readingMs: number;
  arrived: number; left: number; live: boolean;
  /** The page they spent longest on this day. */
  topPage: { title: string; path: string; ms: number } | null;
  categories: string[];
  band: (typeof DAY_BANDS)[number]["id"];
};

type Ranked = { name: string; people: number };
export type DayReport = {
  id: "dby" | "yesterday" | "today"; label: string; start: number; end: number; partial: boolean;
  visitors: DayVisitor[];
  /** Real visitors seen that day who stayed 20 seconds or less: left out of every figure. */
  shortVisitors: number;
  people: number; signedIn: number; newVisitors: number; returning: number; live: number;
  visits: number; views: number; readingMs: number;
  avgReadingMs: number | null; medianReadingMs: number | null; viewsPerVisitor: number | null;
  /** Share of visits that opened a single page. */
  bounceRate: number | null;
  /** People who began a visit in each IST hour (a person can appear in several hours). */
  hours: number[];
  peakHour: { hour: number; people: number } | null;
  bands: { id: DayVisitor["band"]; label: string; people: number }[];
  devices: Ranked[]; countries: Ranked[]; sources: Ranked[];
  pages: { title: string; path: string; people: number; ms: number }[];
};

const median = (values: number[]) => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b), mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};
const rank = (values: (string | null | undefined)[], top = 6): Ranked[] => {
  const counts = new Map<string, number>();
  for (const value of values) { const name = value || "Unknown"; counts.set(name, (counts.get(name) ?? 0) + 1); }
  return [...counts].map(([name, people]) => ({ name, people })).sort((a, b) => b.people - a.people || a.name.localeCompare(b.name)).slice(0, top);
};

/** One visitor's part of a day: the visits they began in [start, end), or null when they don't qualify. */
function dayVisitor(v: StreamVisitor, start: number, end: number, ownHosts: string[]): { row: DayVisitor; visits: VisitSummary[] } | { row: null; seen: boolean } {
  const visits = v.visits.filter(visit => visit.start >= start && visit.start < end);
  const readingMs = visits.reduce((sum, visit) => sum + visit.readingMs, 0);
  if (!visits.length) return { row: null, seen: false };
  if (readingMs <= DAY_ENGAGED_MS) return { row: null, seen: true };
  const pageMs = new Map<string, { title: string; path: string; ms: number }>();
  for (const step of visits.flatMap(visit => visit.steps)) {
    const page = pageMs.get(step.path) ?? { title: step.title, path: step.path, ms: 0 };
    page.ms += step.ms ?? 0;
    pageMs.set(step.path, page);
  }
  const first = visits[0], last = visits.at(-1)!;
  const firstEver = Math.min(...v.visits.map(visit => visit.start));
  const where = v.current ?? v.last;
  const band = DAY_BANDS.find(b => readingMs < b.maxMs)?.id ?? "deep";
  return {
    visits,
    row: {
      key: v.key, email: v.email, signedIn: v.signedIn,
      who: v.email ?? `Guest ${v.key.replace(/[^a-z0-9]/gi, "").slice(-6).toUpperCase()}`,
      // First seen this day, and the first page view on record was flagged as a brand-new browser.
      isNew: firstEver >= start && v.first.new_visitor !== false,
      country: where.country ?? null, city: where.city ?? null, device: where.device ?? null, browser: where.browser ?? null, os: where.os ?? null,
      source: sourceName(first.source, ownHosts), entry: first.entry, exit: last.exit,
      visits: visits.length, views: visits.reduce((sum, visit) => sum + visit.views, 0), readingMs,
      arrived: first.start, left: Math.max(...visits.map(visit => visit.end)), live: visits.some(visit => visit.open),
      topPage: [...pageMs.values()].sort((a, b) => b.ms - a.ms)[0] ?? null,
      categories: [...new Set(visits.flatMap(visit => visit.categories.map(c => c.category)))].slice(0, 4),
      band,
    },
  };
}

export function dayReport(everyone: StreamVisitor[], id: DayReport["id"], label: string, start: number, end: number, now: number, ownHosts: string[] = []): DayReport {
  const rows: DayVisitor[] = [];
  const allVisits: VisitSummary[] = [];
  const pagePeople = new Map<string, { title: string; path: string; people: Set<string>; ms: number }>();
  const hours = Array.from({ length: 24 }, () => new Set<string>());
  let shortVisitors = 0;
  for (const v of everyone) {
    const result = dayVisitor(v, start, Math.min(end, now + 1), ownHosts);
    if (!result.row) { if (result.seen) shortVisitors++; continue; }
    rows.push(result.row);
    allVisits.push(...result.visits);
    for (const visit of result.visits) {
      hours[istHourOf(visit.start)].add(v.key);
      for (const step of visit.steps) {
        const page = pagePeople.get(step.path) ?? { title: step.title, path: step.path, people: new Set<string>(), ms: 0 };
        page.people.add(v.key); page.ms += step.ms ?? 0;
        pagePeople.set(step.path, page);
      }
    }
  }
  rows.sort((a, b) => b.readingMs - a.readingMs || b.views - a.views);
  const people = rows.length, readingMs = rows.reduce((sum, r) => sum + r.readingMs, 0), views = rows.reduce((sum, r) => sum + r.views, 0);
  const hourCounts = hours.map(set => set.size);
  const peak = hourCounts.reduce((best, count, hour) => count > best.people ? { hour, people: count } : best, { hour: -1, people: 0 });
  return {
    id, label, start, end, partial: now < end,
    visitors: rows, shortVisitors,
    people, signedIn: rows.filter(r => r.signedIn).length, newVisitors: rows.filter(r => r.isNew).length, returning: rows.filter(r => !r.isNew).length,
    live: rows.filter(r => r.live).length,
    visits: allVisits.length, views, readingMs,
    avgReadingMs: people ? readingMs / people : null, medianReadingMs: median(rows.map(r => r.readingMs)),
    viewsPerVisitor: people ? Math.round((views / people) * 10) / 10 : null,
    bounceRate: allVisits.length ? allVisits.filter(visit => visit.pages <= 1).length / allVisits.length : null,
    hours: hourCounts, peakHour: peak.hour >= 0 ? peak : null,
    bands: DAY_BANDS.map(b => ({ id: b.id, label: b.label, people: rows.filter(r => r.band === b.id).length })),
    devices: rank(rows.map(r => r.device)), countries: rank(rows.map(r => r.country)), sources: rank(rows.map(r => r.source)),
    pages: [...pagePeople.values()].map(p => ({ title: p.title, path: p.path, people: p.people.size, ms: p.ms })).sort((a, b) => b.people - a.people || b.ms - a.ms).slice(0, 5),
  };
}

export type EngagedDays = { days: [DayReport, DayReport, DayReport]; yesterdaySoFar: DayReport };

/** The day before yesterday, yesterday and today (so far), plus yesterday cut at the same time of day as now. */
export function engagedDays(everyone: StreamVisitor[], now: number, ownHosts: string[] = []): EngagedDays {
  const today = istDayStart(now);
  const days: [DayReport, DayReport, DayReport] = [
    dayReport(everyone, "dby", "Day before yesterday", today - 2 * DAY_MS, today - DAY_MS, now, ownHosts),
    dayReport(everyone, "yesterday", "Yesterday", today - DAY_MS, today, now, ownHosts),
    dayReport(everyone, "today", "Today", today, today + DAY_MS, now, ownHosts),
  ];
  return { days, yesterdaySoFar: dayReport(everyone, "yesterday", "Yesterday until now", today - DAY_MS, now - DAY_MS, now, ownHosts) };
}

/** Percentage change from `before` to `now`; null when there's no baseline. */
export const change = (now: number | null, before: number | null) => now == null || before == null || before === 0 ? null : Math.round(((now - before) / before) * 1000) / 10;
