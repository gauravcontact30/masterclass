import { forYouScore, HERO_CANDIDATES, keepHeroSummaries, newestOf } from "@/lib/tech-buzz-public";

const card = (i: number, extra: Partial<{ likes: number; featured: boolean; publishedAt: string }> = {}) => ({
  id: String(i), claps: 0, reposts: 0, likes: 0, reactions: 0, commentsCount: 0, rating: { average: 0, count: 0 },
  publishedAt: "2026-11-01T00:00:00Z", featured: false, summary: [`point ${i}`], ...extra,
});

test("only the best For you stories keep their key takeaways", () => {
  const cards = Array.from({ length: 20 }, (_, i) => card(i, { likes: i }));
  const kept = keepHeroSummaries(cards);
  expect(kept.filter(item => item.summary.length)).toHaveLength(HERO_CANDIDATES);
  // The default hero (the top For you score) always keeps them.
  const newest = newestOf(cards);
  const top = [...kept].sort((a, b) => forYouScore(b, newest) - forYouScore(a, newest))[0];
  expect(top.summary).toEqual(["point 19"]);
  expect(kept.find(item => item.id === "0")?.summary).toEqual([]);
});

test("the editor's pick and fresh stories count, as in the feed", () => {
  const cards = [card(1, { likes: 50 }), card(2, { featured: true }), card(3, { publishedAt: "2026-12-07T00:00:00Z" })];
  const newest = newestOf(cards);
  expect(forYouScore(cards[1], newest)).toBeGreaterThan(forYouScore(cards[0], newest));
  expect(forYouScore(cards[2], newest)).toBeGreaterThan(forYouScore(cards[0], newest));
  expect(keepHeroSummaries(cards).every(item => item.summary.length)).toBe(true);
});
