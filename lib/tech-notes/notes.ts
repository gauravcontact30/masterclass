import "server-only";
import { TECH_IDS, techInfo, type TechBook, type TechCategoryId, type TechId, type TechProfile, type TechTopic } from "./meta";
import type { ContentPack, TopicSrc } from "./source";
import OUTLINE_A from "./content/outline-a";
import OUTLINE_B from "./content/outline-b";
import MORE_AGENTIC from "./content/more-agentic";
import MORE_LANGUAGES_A from "./content/more-languages-a";
import MORE_LANGUAGES_B from "./content/more-languages-b";

/** The 50+ expansion (user request 2026-12-08), category by category. */
const MORE: ContentPack[] = [MORE_AGENTIC, MORE_LANGUAGES_A, MORE_LANGUAGES_B];
import PROFILES_A from "./profiles/a";
import PROFILES_B from "./profiles/b";
import PROFILES_C from "./profiles/c";
import { VOCAB, vocabFor } from "./vocab";

const PROFILES = { ...PROFILES_A, ...PROFILES_B, ...PROFILES_C };
export const techProfile = (tech: TechId): TechProfile => PROFILES[tech] ?? { overview: "", features: [], takeaways: [], cases: [] };

/*
 * Builds a technology's notes (lib/tech-notes/content, one module per category, loaded on demand) and locks them for
 * accounts without a membership: the first topic whole, the rest as titles only, so locked notes are never sent.
 * Each book also carries its technology's profile (overview, features, takeaways, use cases) and the vocabulary words
 * its open topics use.
 */
const PACKS: Record<TechCategoryId, () => Promise<{ default: ContentPack }>> = {
  agentic: () => import("./content/agentic"), languages: () => import("./content/languages"), frontend: () => import("./content/frontend"),
  backend: () => import("./content/backend"), data: () => import("./content/data"), auth: () => import("./content/auth"),
  testing: () => import("./content/testing"), automation: () => import("./content/automation"), foundations: () => import("./content/foundations"),
};

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

export function buildTopic(src: TopicSrc, index: number, techIndex = 0): TechTopic {
  const id = `${String(index + 1).padStart(2, "0")}-${slug(src.t)}`;
  const keys = src.k ?? src.q.map(([q, a]) => [q, a, src.s ?? 4] as [string, string, TechTopic["stars"]]);
  const words = [...src.i, ...keys.flat(), ...(src.tip ?? []), ...src.q.flat(), ...(src.c ?? []).map(c => c[2])].join(" ").split(/\s+/).length;
  return {
    id, title: src.t, unit: src.u, branch: src.b ?? null, stars: src.s ?? 4, asked: src.a ?? ((src.s ?? 4) >= 5 ? "most" : (src.s ?? 4) === 4 ? "often" : "sometimes"), minutes: Math.max(3, Math.round(words / 160)),
    ideas: src.i,
    keys: keys.map(([q, a, stars]) => ({ q, a, stars: stars ?? 4 })).sort((a, b) => b.stars - a.stars),
    tips: src.tip ?? [],
    code: (src.c ?? []).map(([title, lang, code]) => ({ title, lang, src: code.replace(/^\n|\n\s*$/g, "") })),
    interview: src.q.map(([q, a, level], n) => ({ id: `${id}-q${n + 1}`, q, a, level: level ?? "mid" })),
    mcqs: (src.m ?? []).map(([q, options, correct, why], n) => ({ id: `${id}-m${n + 1}`, q, options, correct, why })),
    vocab: vocabFor(techIndex, index),
  };
}

export async function loadTechBook(tech: TechId): Promise<TechBook> {
  const pack = (await PACKS[techInfo(tech).category]()).default;
  // The in-depth topics first, then the rest of the syllabus; units keep the order they first appear in.
  const all = [...(pack[tech] ?? []), ...(OUTLINE_A[tech] ?? []), ...(OUTLINE_B[tech] ?? []), ...MORE.flatMap(more => more[tech] ?? [])];
  const unitOrder = [...new Set(all.map(t => t.u))];
  const topics = all.map((src, n) => ({ src, n })).sort((x, y) => unitOrder.indexOf(x.src.u) - unitOrder.indexOf(y.src.u) || x.n - y.n).map(({ src }, index) => buildTopic(src, index, TECH_IDS.indexOf(tech)));
  const units = [...new Set(topics.map(t => t.unit))];
  const branches = [...new Set(topics.map(t => t.branch).filter((b): b is string => !!b))];
  const used = new Set(topics.flatMap(t => t.vocab));
  return { tech, topics, units, branches, profile: techProfile(tech), words: VOCAB.filter(w => used.has(w.id)) };
}

export function lockTechBook(book: TechBook): TechBook & { free: string | null } {
  const free = book.topics[0]?.id ?? null;
  const topics = book.topics.map(topic => topic.id === free ? topic : { ...topic, ideas: [], keys: [], tips: [], code: [], interview: [], mcqs: [], vocab: [], locked: true });
  const used = new Set(topics.flatMap(t => t.vocab));
  return { ...book, free, topics, words: book.words.filter(w => used.has(w.id)) };
}
