import { getCleanTitle, getLearningCategory, isEngagedVisitor, sourceName, type StreamVisitor } from "./live-visits";
import { engagedTime, QUALIFIED_ENGAGED_MS } from "./engaged-audience";
import { isLearningContent } from "./top-content";

/*
 * Overview → live tracking, brief visitors, engaging content, routes and countries (user request 2026-12-02).
 *
 * Everything here is counted from the Overview's own visitor stream (lib/live-visits.ts streamVisitors over the
 * Supabase site_visits and site_presence rows): crawlers, automated browsers, the site's own machines and visitors under
 * one second are already gone, and one person is one signed-in account or one linked device. Time is the stream's
 * measured on-screen time (leave beacons plus the heartbeat of a page still open), never an estimate.
 *
 * A visitor is "in" a period when one of their pages was opened in it (the rule periodSummary and engagedAudience use),
 * and the page counts below only take pages opened in the period.
 */

/** Brief visitors: more than 10 seconds and at most one minute on screen. Above a minute is the engaged audience. */
export const BRIEF_MIN_MS = 10_000;
export const BRIEF_MAX_MS = QUALIFIED_ENGAGED_MS;
export const BRIEF_BANDS = [
  { id: "10-20", label: "10–20 s", maxMs: 20_000 },
  { id: "20-30", label: "20–30 s", maxMs: 30_000 },
  { id: "30-45", label: "30–45 s", maxMs: 45_000 },
  { id: "45-60", label: "45–60 s", maxMs: BRIEF_MAX_MS + 1 },
] as const;

export const isBriefVisitor = (v: Pick<StreamVisitor, "engagedMs" | "page">) => { const ms = engagedTime(v); return ms > BRIEF_MIN_MS && ms <= BRIEF_MAX_MS; };
/** Engagement tier of a visitor by total on-screen time. */
export type Tier = "engaged" | "brief" | "glance";
export const tierOf = (v: Pick<StreamVisitor, "engagedMs" | "page">): Tier => { const ms = engagedTime(v); return ms > BRIEF_MAX_MS ? "engaged" : ms > BRIEF_MIN_MS ? "brief" : "glance"; };

const normalise = (path: string) => (path.split(/[?#]/)[0].replace(/\/+$/, "") || "/").toLowerCase();
const median = (values: number[]) => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b), mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};
const topOf = (map: Map<string, number>) => [...map].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0] ?? null;
/** The steps of a visitor's visits opened in [from, to), with the visit they belong to. */
function stepsIn(v: StreamVisitor, from: number, to: number) {
  return v.visits.flatMap(visit => visit.steps.filter(step => step.at >= from && step.at < to).map(step => ({ step, visit })));
}
const activeIn = (v: StreamVisitor, from: number, to: number) => v.visits.some(visit => visit.steps.some(step => step.at >= from && step.at < to));
export const visitorName = (v: Pick<StreamVisitor, "email" | "key">) => v.email ?? `Visitor ${v.key.replace(/^(visitor|device):/, "").slice(0, 8)}`;

/* ---------- Live tracking: everyone on the site now, with what they are reading and the trail that led there ---------- */
export type LiveTrace = {
  key: string; who: string; signedIn: boolean; firstTime: boolean; tier: Tier; privateWindow: boolean;
  country: string | null; city: string | null; device: string | null; browser: string | null; os: string | null; source: string;
  path: string; title: string; category: string;
  /** On the open page, and over every visit on record. */
  pageMs: number; totalMs: number;
  /** Pages of the current visit, oldest first (the last one is the page open now). */
  trail: { path: string; title: string; ms: number | null }[];
  arrivedAt: number;
};
export type LiveTracking = { people: LiveTrace[]; engaged: number; brief: number; glance: number; signedIn: number; countries: number; pages: { path: string; title: string; people: number }[] };

export function liveTracking(all: StreamVisitor[], ownHosts: string[] = []): LiveTracking {
  const people = all.filter(v => v.live && isEngagedVisitor(v)).map((v): LiveTrace => {
    const visit = v.visit;
    return {
      key: v.key, who: visitorName(v), signedIn: v.signedIn, firstTime: Boolean(v.first.new_visitor) && !v.signedIn, tier: tierOf(v), privateWindow: Boolean(v.privateWindow),
      country: v.current.country ?? v.first.country ?? null, city: v.current.city ?? v.first.city ?? null,
      device: v.current.device ?? null, browser: v.current.browser ?? null, os: v.current.os ?? null, source: sourceName(visit.source, ownHosts),
      path: v.current.path, title: getCleanTitle(v.current.title, v.current.path), category: getLearningCategory(v.current.path),
      pageMs: v.page?.ms ?? 0, totalMs: engagedTime(v),
      trail: visit.steps.map(step => ({ path: step.path, title: step.title, ms: step.ms })),
      arrivedAt: visit.start,
    };
  }).sort((a, b) => b.totalMs - a.totalMs || a.key.localeCompare(b.key));
  const pages = new Map<string, { path: string; title: string; people: number }>();
  for (const p of people) { const key = normalise(p.path); const entry = pages.get(key) ?? { path: key, title: p.title, people: 0 }; entry.people++; pages.set(key, entry); }
  return {
    people,
    engaged: people.filter(p => p.tier === "engaged").length, brief: people.filter(p => p.tier === "brief").length, glance: people.filter(p => p.tier === "glance").length,
    signedIn: people.filter(p => p.signedIn).length,
    countries: new Set(people.map(p => p.country).filter(Boolean)).size,
    pages: [...pages.values()].sort((a, b) => b.people - a.people || a.path.localeCompare(b.path)).slice(0, 5),
  };
}

/* ---------- Brief visitors: more than 10 seconds, at most a minute ---------- */
export type BriefVisitor = {
  key: string; who: string; signedIn: boolean; firstTime: boolean; live: boolean; privateWindow: boolean; ms: number;
  country: string | null; city: string | null; device: string | null; browser: string | null; os: string | null; source: string;
  entry: { path: string; title: string }; pages: { path: string; title: string }[]; views: number; arrivedAt: number; lastAt: number;
};
export type BriefAudience = {
  people: BriefVisitor[];
  /** Real visitors active in the period, and of them more than a minute (engaged) and 10 s or less (glances). */
  realVisitors: number; engaged: number; glances: number;
  live: number; signedIn: number; firstTime: number;
  avgMs: number | null; medianMs: number | null;
  bands: { id: string; label: string; people: number }[];
  topEntry: { path: string; title: string; people: number } | null;
  topCountry: { code: string; people: number } | null;
  topSource: { name: string; people: number } | null;
};

export function briefAudience(all: StreamVisitor[], from: number, to = Infinity, ownHosts: string[] = []): BriefAudience {
  const active = all.filter(v => isEngagedVisitor(v) && activeIn(v, from, to));
  const brief = active.filter(isBriefVisitor);
  const entries = new Map<string, { path: string; title: string; people: number }>(), countries = new Map<string, number>(), sources = new Map<string, number>();
  const bands = BRIEF_BANDS.map(band => ({ id: band.id, label: band.label, people: 0 }));
  const people = brief.map((v): BriefVisitor => {
    const steps = stepsIn(v, from, to);
    const first = steps[0], ms = engagedTime(v);
    bands[BRIEF_BANDS.findIndex(band => ms < band.maxMs)].people++;
    const entry = first ? { path: normalise(first.step.path), title: first.step.title } : { path: normalise(v.first.path), title: getCleanTitle(v.first.title, v.first.path) };
    const e = entries.get(entry.path) ?? { ...entry, people: 0 }; e.people++; entries.set(entry.path, e);
    const country = v.current.country ?? v.first.country ?? null;
    if (country) countries.set(country, (countries.get(country) ?? 0) + 1);
    const source = sourceName(first?.visit.source ?? v.source, ownHosts);
    sources.set(source, (sources.get(source) ?? 0) + 1);
    const seen = new Map<string, { path: string; title: string }>();
    for (const { step } of steps) if (!seen.has(normalise(step.path))) seen.set(normalise(step.path), { path: normalise(step.path), title: step.title });
    return {
      key: v.key, who: visitorName(v), signedIn: v.signedIn, firstTime: Boolean(v.first.new_visitor) && !v.signedIn, live: v.live, privateWindow: Boolean(v.privateWindow), ms,
      country, city: v.current.city ?? v.first.city ?? null, device: v.current.device ?? null, browser: v.current.browser ?? null, os: v.current.os ?? null, source,
      entry, pages: [...seen.values()], views: steps.length, arrivedAt: first?.step.at ?? Date.parse(v.first.created_at), lastAt: v.lastAt,
    };
  }).sort((a, b) => Number(b.live) - Number(a.live) || b.lastAt - a.lastAt || a.key.localeCompare(b.key));
  const times = people.map(p => p.ms);
  const entry = [...entries.values()].sort((a, b) => b.people - a.people || a.path.localeCompare(b.path))[0] ?? null;
  const country = topOf(countries), source = topOf(sources);
  return {
    people, realVisitors: active.length,
    engaged: active.filter(v => engagedTime(v) > BRIEF_MAX_MS).length,
    glances: active.filter(v => engagedTime(v) <= BRIEF_MIN_MS).length,
    live: people.filter(p => p.live).length, signedIn: people.filter(p => p.signedIn).length, firstTime: people.filter(p => p.firstTime).length,
    avgMs: times.length ? times.reduce((sum, ms) => sum + ms, 0) / times.length : null, medianMs: median(times),
    bands, topEntry: entry,
    topCountry: country ? { code: country[0], people: country[1] } : null,
    topSource: source ? { name: source[0], people: source[1] } : null,
  };
}

/* ---------- Pages: learning content by engagement, and every route by traffic ---------- */
export type PageStat = {
  path: string; title: string; category: string; learning: boolean;
  /** Distinct visitors who opened it, page views, and their on-screen time on it added up. */
  visitors: number; views: number; readingMs: number;
  /** Reading time per visitor, and per timed view; null when no view was timed. */
  avgPerVisitorMs: number | null; avgPerViewMs: number | null;
  /** Visitors who opened it in more than one visit. */
  returning: number;
  /** Visits that started (entries) or ended (exits) on it. */
  entries: number; exits: number;
  /** Of its visitors: more than a minute on screen in total, and signed in. */
  engagedVisitors: number; signedIn: number;
};
type Tally = { path: string; titles: Map<string, number>; views: number; readingMs: number; timedViews: number; visitors: Map<string, Set<string>>; entries: number; exits: number; engaged: Set<string>; signed: Set<string> };

/** Every page opened in [from, to) by real visitors with more than `minMs` on screen in total (0: everyone). */
export function pageStats(all: StreamVisitor[], from: number, to = Infinity, minMs = 0): { pages: PageStat[]; visitors: number; views: number; readingMs: number } {
  const tallies = new Map<string, Tally>();
  const counted = new Set<string>();
  let views = 0, readingMs = 0;
  for (const v of all) {
    if (!isEngagedVisitor(v) || engagedTime(v) <= minMs) continue;
    const engaged = engagedTime(v) > BRIEF_MAX_MS;
    for (const visit of v.visits) {
      const inPeriod = visit.steps.filter(step => step.at >= from && step.at < to);
      if (!inPeriod.length) continue;
      counted.add(v.key);
      for (const step of inPeriod) {
        const path = normalise(step.path);
        let tally = tallies.get(path);
        if (!tally) { tally = { path, titles: new Map(), views: 0, readingMs: 0, timedViews: 0, visitors: new Map(), entries: 0, exits: 0, engaged: new Set(), signed: new Set() }; tallies.set(path, tally); }
        tally.titles.set(step.title, (tally.titles.get(step.title) ?? 0) + 1);
        tally.views++; views++;
        if (step.ms != null) { tally.readingMs += step.ms; tally.timedViews++; readingMs += step.ms; }
        const sessions = tally.visitors.get(v.key) ?? new Set<string>(); sessions.add(visit.sessionId); tally.visitors.set(v.key, sessions);
        if (engaged) tally.engaged.add(v.key);
        if (v.signedIn) tally.signed.add(v.key);
      }
      if (inPeriod[0] === visit.steps[0]) tallies.get(normalise(visit.steps[0].path))!.entries++;
      const last = visit.steps.at(-1);
      if (last && !visit.open && inPeriod.includes(last)) tallies.get(normalise(last.path))!.exits++;
    }
  }
  const pages = [...tallies.values()].map((t): PageStat => {
    const title = [...t.titles].sort((a, b) => b[1] - a[1])[0]?.[0] ?? t.path;
    return {
      path: t.path, title, category: getLearningCategory(t.path), learning: isLearningContent(t.path),
      visitors: t.visitors.size, views: t.views, readingMs: t.readingMs,
      avgPerVisitorMs: t.timedViews ? t.readingMs / t.visitors.size : null, avgPerViewMs: t.timedViews ? t.readingMs / t.timedViews : null,
      returning: [...t.visitors.values()].filter(sessions => sessions.size > 1).length,
      entries: t.entries, exits: t.exits, engagedVisitors: t.engaged.size, signedIn: t.signed.size,
    };
  });
  return { pages, visitors: counted.size, views, readingMs };
}

/** Learning pages ranked by attention: total on-screen time, then readers, then views. */
export function engagingContent(all: StreamVisitor[], from: number, to = Infinity, limit = 10) {
  const { pages } = pageStats(all, from, to, BRIEF_MIN_MS);
  const learning = pages.filter(p => p.learning && p.readingMs > 0);
  const total = learning.reduce((sum, p) => sum + p.readingMs, 0);
  const rows = learning.sort((a, b) => b.readingMs - a.readingMs || b.visitors - a.visitors || b.views - a.views || a.path.localeCompare(b.path)).slice(0, limit)
    .map((p, i) => ({ ...p, rank: i + 1, shareOfTime: total ? p.readingMs / total : 0 }));
  const categories = new Map<string, number>();
  for (const p of learning) categories.set(p.category, (categories.get(p.category) ?? 0) + p.readingMs);
  return { rows, pages: learning.length, totalMs: total, categories: [...categories].map(([category, ms]) => ({ category, ms })).sort((a, b) => b.ms - a.ms).slice(0, 6) };
}

/** The first path segment, as a route group: "/learning/react/hooks" → "/learning". */
export const routeGroup = (path: string) => { const p = normalise(path); return p === "/" ? "/" : `/${p.split("/")[1]}`; };

/** Every page ranked by traffic (views, then visitors), and the same traffic by route group. */
export function routeTraffic(all: StreamVisitor[], from: number, to = Infinity, limit = 15) {
  const { pages, views, visitors } = pageStats(all, from, to);
  const ranked = [...pages].sort((a, b) => b.views - a.views || b.visitors - a.visitors || a.path.localeCompare(b.path));
  const groups = new Map<string, { group: string; views: number; pages: number; readingMs: number; learning: number }>();
  for (const p of pages) {
    const key = routeGroup(p.path), g = groups.get(key) ?? { group: key, views: 0, pages: 0, readingMs: 0, learning: 0 };
    g.views += p.views; g.pages++; g.readingMs += p.readingMs; if (p.learning) g.learning++;
    groups.set(key, g);
  }
  return {
    rows: ranked.slice(0, limit).map((p, i) => ({ ...p, rank: i + 1, share: views ? p.views / views : 0 })),
    groups: [...groups.values()].sort((a, b) => b.views - a.views || a.group.localeCompare(b.group)).map(g => ({ ...g, share: views ? g.views / views : 0 })),
    pages: pages.length, views, visitors,
    learningViews: pages.filter(p => p.learning).reduce((sum, p) => sum + p.views, 0),
  };
}

/* ---------- Countries, ranked by the people who came from each ---------- */
export type CountryRank = {
  rank: number; code: string; visitors: number; views: number; readingMs: number; engaged: number; signedIn: number; live: number;
  avgPerVisitorMs: number | null; share: number; topCity: string | null; cities: number;
};
export function countryRanking(all: StreamVisitor[], from: number, to = Infinity) {
  const countries = new Map<string, { visitors: number; views: number; readingMs: number; engaged: number; signedIn: number; live: number; cities: Map<string, number> }>();
  let visitors = 0, unknown = 0;
  for (const v of all) {
    if (!isEngagedVisitor(v)) continue;
    const steps = stepsIn(v, from, to);
    if (!steps.length) continue;
    visitors++;
    const code = v.current.country ?? v.first.country ?? null;
    if (!code) { unknown++; continue; }
    const c = countries.get(code) ?? { visitors: 0, views: 0, readingMs: 0, engaged: 0, signedIn: 0, live: 0, cities: new Map<string, number>() };
    c.visitors++; c.views += steps.length; c.readingMs += steps.reduce((sum, { step }) => sum + (step.ms ?? 0), 0);
    if (engagedTime(v) > BRIEF_MAX_MS) c.engaged++;
    if (v.signedIn) c.signedIn++;
    if (v.live) c.live++;
    const city = v.current.city ?? v.first.city;
    if (city) c.cities.set(city, (c.cities.get(city) ?? 0) + 1);
    countries.set(code, c);
  }
  const rows: CountryRank[] = [...countries].map(([code, c]) => ({
    rank: 0, code, visitors: c.visitors, views: c.views, readingMs: c.readingMs, engaged: c.engaged, signedIn: c.signedIn, live: c.live,
    avgPerVisitorMs: c.visitors ? c.readingMs / c.visitors : null, share: visitors ? c.visitors / visitors : 0,
    topCity: topOf(c.cities)?.[0] ?? null, cities: c.cities.size,
  })).sort((a, b) => b.visitors - a.visitors || b.readingMs - a.readingMs || a.code.localeCompare(b.code)).map((row, i) => ({ ...row, rank: i + 1 }));
  return { rows, visitors, unknown, countries: rows.length };
}
