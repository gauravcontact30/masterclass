import type { LandingApiIndex } from "./landing-search-types";

/** Smart ranks names (exact, prefix, word start, contains, every word, typo-tolerant letters in order); the others are strict. */
export type ApiMatchMode = "smart" | "prefix" | "exact";
export type ApiSearchFilters = { kinds: string[]; statuses: string[]; categories: string[]; mode: ApiMatchMode };
export type ApiHit = { name: string; kind: string; status: string; tech: string; score: number };
export type ApiSearchResult = { hits: ApiHit[]; searched: number; techs: number; ms: number };
export type ApiTechMeta = { name: string; category: string };

export const NO_API_FILTERS: ApiSearchFilters = { kinds: [], statuses: [], categories: [], mode: "smart" };

/** A match starting a word: the name's start, after a separator (`Math.max`, `put_object`), or a camelCase hump (`useState`). */
function wordStart(name: string, at: number) {
  if (at === 0) return true;
  const before = name[at - 1], here = name[at];
  return !/[a-z0-9]/i.test(before) || (/[A-Z]/.test(here) && /[a-z0-9]/.test(before));
}

/** The query's letters appear in the name in order (`usst` finds `useState`). */
function inOrder(query: string, name: string) {
  let at = 0;
  for (const char of name) if (char === query[at] && ++at === query.length) return true;
  return false;
}

/** How well `name` (in technology `techName`) matches `query`; 0 is no match. An empty query matches everything. */
export function scoreApi(name: string, techName: string, query: string, mode: ApiMatchMode = "smart"): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const n = name.toLowerCase();
  if (mode === "exact") return n === q ? 100 : 0;
  if (mode === "prefix") return n.startsWith(q) ? 80 : 0;
  if (n === q) return 100;
  if (n.startsWith(q)) return 80;
  for (let at = n.indexOf(q, 1); at > 0; at = n.indexOf(q, at + 1)) if (wordStart(name, at)) return 65;
  if (n.includes(q)) return 50;
  const words = q.split(/\s+/).filter(Boolean);
  if (words.length > 1) {
    const haystack = `${n} ${techName.toLowerCase()}`;
    if (words.every(word => haystack.includes(word))) return 35 + words.filter(word => n.includes(word)).length;
  }
  const compact = q.replace(/\s+/g, "");
  return compact.length >= 3 && inOrder(compact, n) ? 15 : 0;
}

/** Every API that passes the filters and matches the query, best first, timed in this browser. */
export function searchApis(index: LandingApiIndex, techs: Record<string, ApiTechMeta>, query: string, filters: ApiSearchFilters): ApiSearchResult {
  const started = performance.now();
  const hits: ApiHit[] = [];
  const matchedTechs = new Set<number>();
  let searched = 0;
  const active = query.trim() !== "" || filters.kinds.length > 0 || filters.statuses.length > 0 || filters.categories.length > 0;
  if (active) for (const [name, k, p, s] of index.entries) {
    const kind = index.kinds[k], status = index.statuses[s], id = index.packages[p], tech = techs[id];
    if (filters.kinds.length && !filters.kinds.includes(kind)) continue;
    if (filters.statuses.length && !filters.statuses.includes(status)) continue;
    if (filters.categories.length && !(tech && filters.categories.includes(tech.category))) continue;
    searched++;
    const score = scoreApi(name, tech?.name ?? id, query, filters.mode);
    if (!score) continue;
    hits.push({ name, kind, status, tech: id, score });
    matchedTechs.add(p);
  }
  hits.sort((a, b) => b.score - a.score || a.name.length - b.name.length || a.name.localeCompare(b.name));
  return { hits, searched, techs: matchedTechs.size, ms: performance.now() - started };
}

/** The parts of `text` matching the query's words, for highlighting: [plain, match, plain, …]. */
export function matchParts(text: string, query: string): string[] {
  const words = query.trim().split(/\s+/).filter(Boolean);
  if (!words.length) return [text];
  const pattern = new RegExp(`(${words.map(word => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return text.split(pattern);
}
