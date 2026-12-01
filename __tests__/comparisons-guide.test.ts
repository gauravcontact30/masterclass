import { COMPARISONS } from "@/lib/comparisons";
import { COMPARISON_GUIDES } from "@/lib/comparisons-guide";

// The "How to choose" notes under each Tech Topics slide (components/landing-comparisons.tsx): every comparison has
// them, with one "choose when" point per compared technology, three mix-ups and a one-line answer.
test.each(COMPARISONS.map(item => [item.id, item] as const))("%s has a complete how-to-choose guide", (_, item) => {
  const guide = COMPARISON_GUIDES[item.id];
  expect(guide).toBeDefined();
  expect(guide.choose).toHaveLength(item.techs.length);
  expect(guide.mixups).toHaveLength(3);
  for (const line of [...guide.choose, ...guide.mixups, guide.answer]) expect(line.trim().length).toBeGreaterThan(20);
});

test("no guide is left over for a comparison that no longer exists", () => {
  const ids = new Set(COMPARISONS.map(item => item.id));
  expect(Object.keys(COMPARISON_GUIDES).filter(id => !ids.has(id))).toEqual([]);
});
