import { cardExtras } from "@/components/landing-ai-pulse";
import type { PulseCard } from "@/lib/landing-daily-types";

// "More to know" in each AI & agentic pulse card (components/landing-ai-pulse.tsx) fills the room an equal-height card
// has left with what the card holds but does not already show.
const card = {
  id: "c", tag: "Agentic AI", title: "Tool calling", category: "Agents", definition: "d", tone: "peach", image: null,
  points: ["p1", "p2", "p3", "p4"], useCases: ["u1", "u2", "u3"],
  industries: [{ industry: "Retail", problem: "r" }, { industry: "Banking", problem: "b" }, { industry: "Health", problem: "h" }],
  source: { label: "Docs", href: "https://example.com" },
} as PulseCard;
const en = (english: string) => english;

test("the landing preview fills with the points it does not show, then every use case and industry problem", () => {
  expect(cardExtras(card, true, en).map(item => item.text)).toEqual(["p3", "p4", "u1", "u2", "u3", "r", "b", "h"]);
  expect(cardExtras(card, true, en)[0].kind).toBe("Key point");
  expect(cardExtras(card, true, en).at(-1)!.kind).toBe("Health");
});

test("the full card fills only with what it does not already show", () => {
  expect(cardExtras(card, false, en).map(item => item.text)).toEqual(["p4", "u3", "h"]);
});

test("a comparison card shows no key points or use cases itself, so all of them can fill it", () => {
  const compare = { ...card, compare: [{}, {}] } as unknown as PulseCard;
  expect(cardExtras(compare, false, en).map(item => item.text)).toEqual(["p1", "p2", "p3", "p4", "u1", "u2", "u3", "h"]);
});
