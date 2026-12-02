import { API_PACKAGES, API_STATUSES, API_TYPES } from "@/lib/api-docs";
import type { LandingApiIndex } from "@/lib/landing-search-types";

/*
 * The landing API Docs section's search (components/landing-api-search.tsx): every API name in the reference, with its
 * kind, technology and status, as [name, kind index, technology index, status index]. Names only, the same a visitor
 * sees as locked rows on the dashboard: no summaries, signatures or examples. It reads only bundled data, so Next
 * prerenders it at build time and the CDN serves one static file, fetched only as the section nears the screen.
 */
export async function GET() {
  const kinds = API_TYPES.map(type => type.k);
  const kindOf = (k: string) => { const at = kinds.indexOf(k); return at === -1 ? kinds.push(k) - 1 : at; };
  const statuses = API_STATUSES.map(status => status.id);
  const index: LandingApiIndex = {
    packages: API_PACKAGES.map(pkg => pkg.id),
    kinds,
    statuses,
    entries: API_PACKAGES.flatMap((pkg, p) => pkg.entries.map(entry => [entry.name, kindOf(entry.kind), p, Math.max(0, statuses.indexOf(entry.status))] as [string, number, number, number])),
  };
  return Response.json(index, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" } });
}
