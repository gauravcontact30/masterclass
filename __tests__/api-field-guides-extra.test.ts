import { API_PACKAGES } from "@/lib/api-docs";
import { EXTRA_FIELD_GUIDES, FIELD_GUIDES, fieldGuide } from "@/lib/api-field-guides";
import { featuredGuideIds, fieldGuideCard } from "@/lib/landing-pro-preview";
import { moduleIndex } from "@/lib/server/api-modules";

/* More API detail for every technology (user request 2026-12-09): each API Docs technology now has a field guide. */
test("every API Docs technology has a field guide", () => {
  expect(API_PACKAGES.filter(pkg => !fieldGuide(pkg.id)).map(pkg => pkg.id)).toEqual([]);
  expect(new Set(FIELD_GUIDES.map(g => g.id)).size).toBe(FIELD_GUIDES.length);
});

test.each(EXTRA_FIELD_GUIDES.map(g => [g.id, g] as const))("%s: five essentials from its own API library, with model and pitfalls", (_id, guide) => {
  const names = new Set(API_PACKAGES.find(pkg => pkg.id === guide.id)!.entries.map(entry => entry.name));
  expect(guide.essentials).toHaveLength(5);
  expect(guide.essentials.filter(item => !names.has(item.name)).map(item => item.name)).toEqual([]);
  for (const item of guide.essentials) { expect(item.summary.length).toBeGreaterThan(10); expect(item.signature.length).toBeGreaterThan(3); }
  expect(guide.mentalModel.length).toBeGreaterThanOrEqual(3);
  expect(guide.pitfalls.length).toBeGreaterThanOrEqual(3);
  expect(JSON.stringify(guide)).not.toMatch(/https?:\/\//);
  // One free API per module accordion (user request 2026-12-09), not the five essentials.
  expect(fieldGuideCard(guide.id)?.free).toHaveLength(moduleIndex(API_PACKAGES.find(pkg => pkg.id === guide.id)!).sections.length);
});

test("the landing rail's Most popular keeps the core guides", () => {
  expect(featuredGuideIds(0).some(id => EXTRA_FIELD_GUIDES.some(g => g.id === id))).toBe(false);
});
