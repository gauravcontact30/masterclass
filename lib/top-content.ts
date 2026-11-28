import { getCleanTitle, getLearningCategory, type StreamVisitor } from "./live-visits";

/*
 * Overview → "Most visited learning content" (user request 2026-11-28): the ten learning pages the most real visitors
 * opened, Rank 1 to Rank 10. Counted from the same visitors as every other figure on the Overview (streamVisitors in
 * lib/live-visits.ts: crawlers, automated browsers, this site's own machines and anyone under a second already left
 * out, one person per account or linked device), so it can never disagree with them.
 *
 * Ranked by people, not page loads: one learner reloading a page ten times is one visitor. Ties go to more page views,
 * then more reading time, then the path, so the order is the same on every refresh.
 */
/** Pages that are not learning content: the home page, account, plans, legal and help pages, and dashboard chrome. */
const NOT_CONTENT = [
  /^\/$/, /^\/(about|contact|privacy|terms|refund-policy|site-map|reset-password|subscribe|checkout|pricing)(\/|$)/,
  /(^|\/)(sign-in|sign-up|plans|auth)(\/|$)/, /^\/portal\//, /^\/(learning|dashboard|exams|ielts\/dashboard)\/?$/,
  /^\/learning\/(settings|search|bookmark|notes|plans)(\/|$)/, /^\/tech-buzz\/write(\/|$)/, /^\/(dashboard\/)?super-admin(\/|$)/,
];
const normalise = (path: string) => (path.split(/[?#]/)[0].replace(/\/+$/, "") || "/").toLowerCase();
export const isLearningContent = (path: string) => { const p = normalise(path); return !NOT_CONTENT.some(rule => rule.test(p)); };

export type ContentReader = {
  key: string; email: string | null; signedIn: boolean; firstTime: boolean;
  city: string | null; country: string | null; device: string | null;
  views: number; readingMs: number; lastAt: number;
};
export type ContentRank = {
  rank: number; path: string; title: string; category: string;
  /** Distinct real visitors who opened the page in the window. */
  visitors: number; signedIn: number; guests: number; firstTime: number;
  /** Times the page was opened, and its on-screen time added up over every opening. */
  views: number; readingMs: number;
  /** Reading time per visitor; null when none was recorded (pages closed within seconds). */
  avgReadingMs: number | null;
  /** This page's visitors as a share of everyone who read any learning content in the window (0–1). */
  share: number;
  /** Everyone who read it, longest reading first. */
  readers: ContentReader[];
};
export type TopContent = {
  rows: ContentRank[];
  /** Real visitors in the window, and how many of them opened at least one learning page. */
  visitors: number; readers: number;
  /** Distinct learning pages opened in the window (the list shows the first ten). */
  pages: number;
};

type Tally = { path: string; titles: Map<string, number>; category: string; views: number; readingMs: number; readers: Map<string, ContentReader> };

/** The `limit` most visited learning pages between `from` and `to` (epoch ms), from the Overview's visitors. */
export function topLearningContent(visitors: StreamVisitor[], from: number, to = Infinity, limit = 10): TopContent {
  const pages = new Map<string, Tally>();
  const active = new Set<string>(), reading = new Set<string>();
  for (const visitor of visitors) {
    for (const visit of visitor.visits) for (const step of visit.steps) {
      if (step.at < from || step.at >= to) continue;
      active.add(visitor.key);
      if (!isLearningContent(step.path)) continue;
      reading.add(visitor.key);
      const path = normalise(step.path);
      let tally = pages.get(path);
      if (!tally) pages.set(path, tally = { path, titles: new Map(), category: getLearningCategory(path), views: 0, readingMs: 0, readers: new Map() });
      const title = getCleanTitle(step.title, path);
      tally.titles.set(title, (tally.titles.get(title) ?? 0) + 1);
      const ms = Math.max(0, step.ms ?? 0);
      tally.views += 1; tally.readingMs += ms;
      const place = visitor.current;
      const reader = tally.readers.get(visitor.key) ?? { key: visitor.key, email: visitor.email, signedIn: visitor.signedIn, firstTime: Boolean(visitor.first.new_visitor) && !visitor.signedIn,
        city: place.city ?? null, country: place.country ?? null, device: place.device ?? null, views: 0, readingMs: 0, lastAt: 0 };
      reader.views += 1; reader.readingMs += ms; reader.lastAt = Math.max(reader.lastAt, step.at);
      tally.readers.set(visitor.key, reader);
    }
  }
  const ranked = [...pages.values()].sort((a, b) => b.readers.size - a.readers.size || b.views - a.views || b.readingMs - a.readingMs || a.path.localeCompare(b.path));
  const rows = ranked.slice(0, limit).map((t, i): ContentRank => {
    const readers = [...t.readers.values()].sort((a, b) => b.readingMs - a.readingMs || b.lastAt - a.lastAt);
    const signedIn = readers.filter(r => r.signedIn).length;
    // The title the page showed most often (titles change with language and edits).
    const title = [...t.titles.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0][0];
    return { rank: i + 1, path: t.path, title, category: t.category, visitors: readers.length, signedIn, guests: readers.length - signedIn, firstTime: readers.filter(r => r.firstTime).length,
      views: t.views, readingMs: t.readingMs, avgReadingMs: t.readingMs > 0 ? t.readingMs / readers.length : null, share: reading.size ? readers.length / reading.size : 0, readers };
  });
  return { rows, visitors: active.size, readers: reading.size, pages: pages.size };
}
