import { API_PACKAGES } from "@/lib/api-docs";
import { fieldGuide } from "@/lib/api-field-guides";
import { apiKindMix, fieldGuideCard, landingFree, type LandingApiGuideEntry } from "@/lib/landing-pro-preview";
import { apiModuleMap, apiWatchOuts } from "@/lib/server/api-previews";

/*
 * The landing API Docs section's technologies beyond this week's pick: the free field guides in full, and for the
 * rest the free API of each accordion and locked names only, the same public preview a non-member sees in the dashboard.
 * Prerendered at build time and fetched only when a visitor reaches for the technology rail, so it costs the first
 * load nothing.
 */
export async function GET() {
  const guides: Record<string, LandingApiGuideEntry> = {};
  for (const pkg of API_PACKAGES) {
    // The field guides too, since the home page sends only this week's pick in full (lib/landing-pro-preview.ts).
    // Prerendered, so the sample of locked names is the build week's; the page's own pick follows the live week.
    if (fieldGuide(pkg.id)) { const card = fieldGuideCard(pkg.id); if (card) guides[pkg.id] = card; continue; }
    const free = landingFree(pkg);
    const open = new Set(free.map(item => item.name));
    guides[pkg.id] = {
      tagline: pkg.description.charAt(0).toUpperCase() + pkg.description.slice(1), count: pkg.entries.length, topics: pkg.topics, kinds: apiKindMix(pkg.entries), watch: apiWatchOuts(pkg), modules: apiModuleMap(pkg),
      // The complete syntax (user request 2026-12-09: "contents should be display completely"), not a 110-character line.
      free,
      locked: pkg.entries.filter(entry => !open.has(entry.name)).slice(0, 8).map(({ name, kind }) => ({ name, kind })),
    };
  }
  return Response.json(guides, { headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" } });
}
