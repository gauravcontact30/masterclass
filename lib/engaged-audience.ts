import { isEngagedVisitor, sourceName, type StreamVisitor } from "./live-visits";

/*
 * The Overview and User activities pages show engaged visitors only (user request 2026-11-30): people who have spent
 * MORE than one minute with the site on screen. "On screen" is the Live visitor stream's own measured time
 * (lib/live-visits.ts): each page's leave beacons plus the heartbeat of a page still open, with the visible stretches of
 * a visit merged so two tabs never count twice. Nothing is estimated from page counts or visit length (a hidden tab
 * does not count). The time is the person's total over every visit on record (VISIT_RETENTION_DAYS), so a visitor who
 * qualifies is one person on every panel and every day they appear. A visitor still on the site joins the moment their
 * open page's clock passes one minute.
 *
 * Crawlers, automated browsers and the site's own machines are already gone before this rule runs; the rule only
 * narrows the remaining real visitors. Live learners and the other console pages keep the one-second rule.
 */
export const QUALIFIED_ENGAGED_MS = 60_000;

/** Total measured on-screen time for this visitor, the open page's running clock included. */
export const engagedTime = (v: Pick<StreamVisitor, "engagedMs" | "page">) => Math.max(v.engagedMs, v.page?.ms ?? 0);

/** More than one minute on screen: the only visitors the Overview and User activities count, list or chart. */
export function isQualifiedVisitor(v: Pick<StreamVisitor, "engagedMs" | "page">): boolean {
  return engagedTime(v) > QUALIFIED_ENGAGED_MS;
}

/** Depth bands over the qualified range, by total on-screen time. Upper bounds are exclusive. */
export const DEPTH_BANDS = [
  { id: "light", label: "1–3 min", maxMs: 180_000 },
  { id: "focused", label: "3–10 min", maxMs: 600_000 },
  { id: "deep", label: "10–30 min", maxMs: 1_800_000 },
  { id: "devoted", label: "30 min +", maxMs: Infinity },
] as const;
export type DepthBand = (typeof DEPTH_BANDS)[number]["id"];
/** From this much on-screen time a visitor is a "deep reader" in the funnel. */
export const DEEP_READER_MS = 600_000;

export type EngagedAudience = {
  /** Real visitors active in the period (bots and visitors under a second already excluded). */
  realVisitors: number;
  /** Of those, more than one minute on screen: the people every figure on the page counts. */
  engaged: number;
  /** Real visitors active in the period who stayed one minute or less: left out of the page. */
  shortVisits: number;
  deepReaders: number;
  signedIn: number;
  newVisitors: number;
  liveNow: number;
  liveSignedIn: number;
  totalEngagedMs: number;
  avgEngagedMs: number | null;
  medianEngagedMs: number | null;
  bands: { id: DepthBand; label: string; people: number }[];
  topCountry: { code: string; people: number } | null;
  topSource: { name: string; people: number } | null;
  /** The engaged visitor with the most time on screen. */
  leader: { who: string; ms: number; signedIn: boolean } | null;
};

const median = (values: number[]) => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b), mid = sorted.length >> 1;
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};
const top = (map: Map<string, number>) => [...map].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0] ?? null;

/**
 * The engaged-audience summary for [from, to): `all` is every real visitor (the stream's list with the one-second rule
 * only). A visitor is in the period when one of their page views was opened in it, the same rule periodSummary uses,
 * so `engaged` always equals the "Visitors" figure the page's other panels show for the same period.
 */
export function engagedAudience(all: StreamVisitor[], from: number, to = Infinity, ownHosts: string[] = []): EngagedAudience {
  const inPeriod = (ms: number) => ms >= from && ms < to;
  const active = all.filter(v => isEngagedVisitor(v) && v.visits.some(visit => visit.steps.some(step => inPeriod(step.at))));
  const engaged = active.filter(isQualifiedVisitor);
  const times = engaged.map(engagedTime);
  const countries = new Map<string, number>(), sources = new Map<string, number>();
  const bands = DEPTH_BANDS.map(band => ({ id: band.id, label: band.label, people: 0 }));
  for (const v of engaged) {
    const ms = engagedTime(v);
    bands[DEPTH_BANDS.findIndex(band => ms < band.maxMs)].people++;
    const country = v.current.country ?? v.first.country;
    if (country) countries.set(country, (countries.get(country) ?? 0) + 1);
    // The source of their first visit in the period: one source per person.
    const visit = v.visits.find(x => x.steps.some(step => inPeriod(step.at)));
    const source = sourceName(visit?.source ?? null, ownHosts);
    sources.set(source, (sources.get(source) ?? 0) + 1);
  }
  const leader = engaged.reduce<StreamVisitor | null>((best, v) => !best || engagedTime(v) > engagedTime(best) ? v : best, null);
  const country = top(countries), source = top(sources);
  const total = times.reduce((sum, ms) => sum + ms, 0);
  return {
    realVisitors: active.length,
    engaged: engaged.length,
    shortVisits: active.length - engaged.length,
    deepReaders: times.filter(ms => ms >= DEEP_READER_MS).length,
    signedIn: engaged.filter(v => v.signedIn).length,
    newVisitors: engaged.filter(v => !v.signedIn && v.first.new_visitor && inPeriod(Date.parse(v.first.created_at))).length,
    liveNow: engaged.filter(v => v.live).length,
    liveSignedIn: engaged.filter(v => v.live && v.signedIn).length,
    totalEngagedMs: total,
    avgEngagedMs: times.length ? total / times.length : null,
    medianEngagedMs: median(times),
    bands,
    topCountry: country ? { code: country[0], people: country[1] } : null,
    topSource: source ? { name: source[0], people: source[1] } : null,
    leader: leader ? { who: leader.email ?? `Visitor ${leader.key.replace(/^(visitor|device):/, "").slice(0, 8)}`, ms: engagedTime(leader), signedIn: leader.signedIn } : null,
  };
}
