/** @jest-environment node */
import { distinctLines, landingDaily } from "@/lib/server/landing-daily";
import rawPool from "@/content/landing/daily-pool.json";
import type { DailyPool } from "@/lib/landing-daily-types";
import { cardNote } from "@/components/landing-ai-pulse";

// "AI & agentic pulse" cards (lib/server/landing-daily.ts): each card shows only points, use cases and industry
// problems that are its own (user rule 2026-12-01), never a line another card repeats.
const pool = distinctLines(rawPool as unknown as DailyPool);
const cards = pool.groups.flatMap(group => group.cards);
const lines = (card: (typeof cards)[number]) => [...card.points, ...card.useCases, ...card.industries.map(entry => entry.problem)];

test("no point, use case or industry problem appears on more than one card", () => {
  const owners = new Map<string, Set<string>>();
  for (const card of cards) for (const line of lines(card)) {
    const key = line.trim().toLowerCase().replace(/\s+/g, " ");
    owners.set(key, (owners.get(key) ?? new Set()).add(card.id));
  }
  expect([...owners].filter(([, ids]) => ids.size > 1).map(([line]) => line)).toEqual([]);
});

test("every topic card keeps three key points of its own, AWS services included", () => {
  expect(cards.filter(card => !card.compare && card.points.length < 3).map(card => card.id)).toEqual([]);
  const s3 = cards.find(card => card.title === "Amazon S3")!;
  expect(s3.points.join(" ")).toMatch(/bucket/i);
});

test("this week's cards on the landing page carry no shared lines either", () => {
  const { pulse } = landingDaily(Date.parse("2026-12-01T06:00:00Z"));
  const all = pulse.flatMap(card => [...card.points, ...card.useCases, ...card.industries.map(entry => entry.problem)].map(line => line.trim().toLowerCase()));
  expect(new Set(all).size).toBe(all.length);
});

test("every card on this week's landing preview ends on its own note, never the same line", () => {
  const { pulse } = landingDaily(Date.parse("2026-12-01T06:00:00Z"));
  const notes = pulse.map(card => cardNote(card, en => en));
  expect(new Set(notes).size).toBe(notes.length);
  expect(notes.every(note => note.length > 30)).toBe(true);
});

test("a line shared by two cards is dropped from both", () => {
  const base = { tag: "T", category: "C", definition: "d", source: { label: "s", href: "https://example.com" }, image: null };
  const shared = distinctLines({ builtAt: "", words: [], groups: [{ tag: "T", cards: [
    { ...base, id: "a", title: "A", points: ["own a", "Shared"], useCases: ["use a"], industries: [{ industry: "X", problem: "same problem" }] },
    { ...base, id: "b", title: "B", points: ["own b", " shared "], useCases: ["use b"], industries: [{ industry: "Y", problem: "same problem" }] },
  ] }] } as unknown as DailyPool);
  expect(shared.groups[0].cards.map(card => [card.points, card.useCases, card.industries.length])).toEqual([[["own a"], ["use a"], 0], [["own b"], ["use b"], 0]]);
});
