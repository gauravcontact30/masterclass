import { HUB_ANSWERS } from "@/lib/page-answers";
import { HUB_ANSWERS_HI } from "@/lib/page-answers-hi";

const DEVANAGARI = /[ऀ-ॿ]/;

test("every hub with Hindi answers has one Hindi pair per English question, in Devanagari", () => {
  for (const [path, hindi] of Object.entries(HUB_ANSWERS_HI)) {
    const english = HUB_ANSWERS[path as keyof typeof HUB_ANSWERS].faqs;
    expect([path, hindi?.length]).toEqual([path, english.length]);
    for (const [question, answer] of hindi ?? []) {
      expect(question).toMatch(DEVANAGARI);
      expect(answer).toMatch(DEVANAGARI);
    }
  }
});

test("every hub page that shows answers has its Hindi", () => {
  const shown = ["/about", "/api-reference", "/compare", "/courses", "/interview-questions", "/learn", "/library", "/vocabulary", "/workflows"];
  expect(shown.filter(path => !(path in HUB_ANSWERS_HI))).toEqual([]);
});
