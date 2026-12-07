import type { QuickItem } from "../quick-qa";
import { rng, shuffle } from "./generated/util";
import type { Item, Mcq } from "./types";

/*
 * Fact sheets for the Class 9, Class 11 and Commerce packs (2026-12-07). One line of hand-written text serves three
 * views at once: the Question Bank (a short answer), Quick Q&A and, when wrong options are given, Objective MCQs.
 *   # Chapter name            starts a chapter; "# Chapter name @i" limits it to boards (u = UP, c = CBSE, i = ICSE)
 *   Question | Answer                      Question Bank and Quick Q&A
 *   Question | Answer | wrong; wrong; wrong  also an MCQ, with the answer among the options
 *   Question | Answer | wrong; wrong; wrong | Why   the MCQ's explanation (otherwise the answer is repeated)
 * Option order is shuffled with a fixed seed, so ids and answers never change between visits.
 */
export type FactSet = { items: Omit<Item, "id">[]; mcqs: Omit<Mcq, "id">[]; quick: QuickItem[] };

export function facts(prefix: string, text: string): FactSet {
  const r = rng([...prefix].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 17));
  const out: FactSet = { items: [], mcqs: [], quick: [] };
  let ch = "General", b: string | undefined;
  for (const raw of text.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("//")) continue;
    if (line.startsWith("# ")) {
      const [name, tags] = line.slice(2).split(" @");
      ch = name.trim(); b = tags?.trim() || undefined;
      continue;
    }
    const [q, a, wrong, why] = line.split(" | ").map(part => part.trim());
    if (!q || !a) continue;
    out.quick.push({ id: `${prefix}-k${out.quick.length + 1}`, topic: ch, q, a });
    out.items.push({ kind: "bank", ch, q, a, marks: a.length > 90 ? 2 : 1, b });
    const wrongs = wrong ? [...new Set(wrong.split(";").map(w => w.trim()).filter(w => w && w !== a))] : [];
    if (wrongs.length >= 3) {
      const options = shuffle(r, [a, ...wrongs.slice(0, 3)]);
      out.mcqs.push({ ch, q, options, correct: options.indexOf(a), why: why || `Answer: ${a.replace(/\.$/, "")}.`, b });
    }
  }
  return out;
}
