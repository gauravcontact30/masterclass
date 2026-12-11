import "server-only";
import { TECH_IDS, techInfo, type TechBook, type TechCategoryId, type TechId, type TechProfile, type TechTopic } from "./meta";
import type { ContentPack, TopicSrc } from "./source";
import OUTLINE_A from "./content/outline-a";
import OUTLINE_B from "./content/outline-b";
import MORE_AGENTIC from "./content/more-agentic";
import MORE_LANGUAGES_A from "./content/more-languages-a";
import MORE_LANGUAGES_B from "./content/more-languages-b";
import MORE_QA from "./content/more-qa";
import MORE_AGENTS_JOBS from "./content/more-agents-jobs";
import JS_TUTORIAL_A from "./content/js-tutorial-a";
import JS_TUTORIAL_B from "./content/js-tutorial-b";

/** The 50+ expansion (user request 2026-12-08), category by category. */
const MORE: ContentPack[] = [MORE_AGENTIC, MORE_LANGUAGES_A, MORE_LANGUAGES_B, MORE_QA, MORE_AGENTS_JOBS, JS_TUTORIAL_A, JS_TUTORIAL_B];
import PROFILES_A from "./profiles/a";
import PROFILES_B from "./profiles/b";
import PROFILES_C from "./profiles/c";
import PROFILES_D from "./profiles/d";
import PATHS_A from "./paths/a";
import PATHS_B from "./paths/b";
import PATHS_C from "./paths/c";
import PATHS_D from "./paths/d";
import EXTRA_A from "./paths/extra-a";
import EXTRA_B from "./paths/extra-b";
import EXTRA_C from "./paths/extra-c";
import EXTRA_D from "./paths/extra-d";
import { withExtra } from "./paths/source";
import { enrich, type EnrichPack } from "./enrich/source";
import ENRICH_FRONTEND from "./enrich/frontend";
import ENRICH_BACKEND from "./enrich/backend";
import ENRICH_DATA from "./enrich/data";
import ENRICH_AUTH from "./enrich/auth";
import ENRICH_AUTOMATION from "./enrich/automation";
import ENRICH_FOUNDATIONS from "./enrich/foundations";
import ENRICH_AITESTING from "./enrich/aitesting";
import ENRICH_TESTING from "./enrich/testing";
import ENRICH_AGENTIC from "./enrich/agentic";
import { VOCAB, vocabFor } from "./vocab";
import { prepFor } from "./prep";
import { industryCases } from "./industry-cases";
import { techObjective, techQuestions } from "./interview-bank";
import { MORE_TAKEAWAYS } from "./interview-bank-more";
import { examplesFor } from "./code-examples";
import { essentialsFor } from "./essentials";

const PROFILES = { ...PROFILES_A, ...PROFILES_B, ...PROFILES_C, ...PROFILES_D };
/** Each technology's learning path (prerequisites, outcomes, projects, cheat sheet), user request 2026-12-10. */
const BASE_PATHS = { ...PATHS_A, ...PATHS_B, ...PATHS_C, ...PATHS_D };
/** …with more milestones, outcomes, projects and cheats for every technology (user request 2026-12-11). */
const EXTRAS = { ...EXTRA_A, ...EXTRA_B, ...EXTRA_C, ...EXTRA_D };
const PATHS = Object.fromEntries(Object.entries(BASE_PATHS).map(([tech, path]) => [tech, path && withExtra(path, EXTRAS[tech as TechId])])) as typeof BASE_PATHS;
/** In-depth study material by topic title (user request 2026-12-10), one pack per category as it is written. */
export const ENRICH: EnrichPack[] = [ENRICH_FRONTEND, ENRICH_BACKEND, ENRICH_DATA, ENRICH_AUTH, ENRICH_AUTOMATION, ENRICH_FOUNDATIONS, ENRICH_AITESTING, ENRICH_TESTING, ENRICH_AGENTIC];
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
  testing: () => import("./content/testing"), aitesting: () => import("./content/aitesting"), automation: () => import("./content/automation"), foundations: () => import("./content/foundations"),
};

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

/**
 * Structured study notes (user request 2026-12-09): the authored headings when a topic has them, otherwise the same
 * outline built from what every topic carries: what it is, how it works, pitfalls and a quick recap.
 */
function studyNotes(src: TopicSrc, keys: [string, string, TechTopic["stars"]?][]): TechTopic["notes"] {
  if (src.n?.length) return src.n.map(([h, points]) => ({ h, points }));
  const [first, ...rest] = src.i;
  return [
    { h: "What it is", points: first ? [first] : [] },
    { h: "How it works", points: rest },
    { h: "Pitfalls and good practice", points: src.tip ?? [] },
    { h: "Quick recap", points: keys.slice(0, 3).map(([q, a]) => `${q} ${a}`) },
  ].filter(section => section.points.length);
}

const sameQuestion = (x: string) => x.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/**
 * Interview questions (more of them, user request 2026-12-09): the authored ones, then each fact worth remembering and
 * each MCQ asked as an open question with its full answer, without repeating a question already in the list.
 */
function interviewFor(id: string, src: TopicSrc, keys: [string, string, TechTopic["stars"]?][]): TechTopic["interview"] {
  // Star ratings (user request 2026-12-11): an authored rating, else the topic's; a fact keeps its own; an MCQ the topic's.
  const topicStars = src.s ?? 4;
  const rows: TechTopic["interview"] = src.q.map(([q, a, level, stars], n) => ({ id: `${id}-q${n + 1}`, q, a, level: level ?? "mid", stars: stars ?? topicStars }));
  const seen = new Set(rows.map(row => sameQuestion(row.q)));
  const add = (q: string, a: string, level: TechTopic["interview"][number]["level"], stars: TechTopic["stars"]) => {
    if (seen.has(sameQuestion(q))) return;
    seen.add(sameQuestion(q));
    rows.push({ id: `${id}-d${rows.length + 1}`, q, a, level, derived: true, stars });
  };
  for (const [q, a, stars] of keys) add(q, a, (stars ?? 4) >= 5 ? "mid" : "basic", stars ?? topicStars);
  for (const [q, options, correct, why, stars] of src.m ?? []) {
    const ask = /[?…:]$/.test(q.trim()) ? q.trim() : `${q.trim()}?`;
    add(ask, `${options[correct]}. ${why}`, "basic", stars ?? topicStars);
  }
  return rows;
}

export function buildTopic(src: TopicSrc, index: number, techIndex = 0): TechTopic {
  const id = `${String(index + 1).padStart(2, "0")}-${slug(src.t)}`;
  const keys = src.k ?? src.q.map(([q, a]) => [q, a, src.s ?? 4] as [string, string, TechTopic["stars"]]);
  const words = [...src.i, ...keys.flat(), ...(src.tip ?? []), ...src.q.flat(), ...(src.c ?? []).map(c => c[2])].join(" ").split(/\s+/).length;
  return {
    id, title: src.t, unit: src.u, branch: src.b ?? null, stars: src.s ?? 4, asked: src.a ?? ((src.s ?? 4) >= 5 ? "most" : (src.s ?? 4) === 4 ? "often" : "sometimes"), minutes: Math.max(3, Math.round(words / 160)),
    ideas: src.i,
    keys: keys.map(([q, a, stars]) => ({ q, a, stars: stars ?? 4 })).sort((a, b) => b.stars - a.stars),
    tips: src.tip ?? [],
    notes: studyNotes(src, keys),
    code: (src.c ?? []).map(([title, lang, code]) => ({ title, lang, src: code.replace(/^\n|\n\s*$/g, "") })),
    interview: interviewFor(id, src, keys),
    mcqs: (src.m ?? []).map(([q, options, correct, why, stars], n) => ({ id: `${id}-m${n + 1}`, q, options, correct, why, stars: stars ?? src.s ?? 4 })),
    vocab: vocabFor(techIndex, index),
  };
}

export async function loadTechBook(tech: TechId): Promise<TechBook> {
  const pack = (await PACKS[techInfo(tech).category]()).default;
  // The in-depth topics first, then the rest of the syllabus; units keep the order they first appear in.
  const extra = Object.assign({}, ...ENRICH.map(e => e[tech] ?? {})) as Record<string, Parameters<typeof enrich>[1]>;
  const all = [...(pack[tech] ?? []), ...(OUTLINE_A[tech] ?? []), ...(OUTLINE_B[tech] ?? []), ...MORE.flatMap(more => more[tech] ?? [])].map(src => enrich(src, extra[src.t]));
  const unitOrder = [...new Set(all.map(t => t.u))];
  const topics = all.map((src, n) => ({ src, n })).sort((x, y) => unitOrder.indexOf(x.src.u) - unitOrder.indexOf(y.src.u) || x.n - y.n).map(({ src }, index) => buildTopic(src, index, TECH_IDS.indexOf(tech)));
  const units = [...new Set(topics.map(t => t.unit))];
  const branches = [...new Set(topics.map(t => t.branch).filter((b): b is string => !!b))];
  const used = new Set(topics.flatMap(t => t.vocab));
  const rank = { most: 3, often: 2, sometimes: 1 } as const;
  const focus = [...topics].sort((x, y) => y.stars - x.stars || rank[y.asked] - rank[x.asked]).slice(0, 6).map(t => t.title);
  const profile = techProfile(tech);
  // Named public cases first, then the industry patterns (banks, railways, the share market, universities, film…).
  const cases = [...profile.cases, ...industryCases(techInfo(tech)).filter(c => !profile.cases.some(x => x.title === c.title))];
  const info = techInfo(tech);
  const fill = (text: string) => text.replace(/\bT\b/g, info.name);
  const essentials = essentialsFor(tech);
  const takeaways = [...new Set([...profile.takeaways, ...essentials.takeaways, ...(MORE_TAKEAWAYS[info.category] ?? []).map(fill)])];
  return { tech, topics, units, branches, profile: { ...profile, takeaways, cases, prep: prepFor(info, focus, profile.prep), path: PATHS[tech] }, words: [...VOCAB.filter(w => used.has(w.id)), ...VOCAB.filter(w => !used.has(w.id))], questions: techQuestions(info), objective: techObjective(info), examples: examplesFor(tech), essentials };
}

export function lockTechBook(book: TechBook): TechBook & { free: string | null } {
  const free = book.topics[0]?.id ?? null;
  const topics = book.topics.map(topic => topic.id === free ? topic : { ...topic, ideas: [], keys: [], tips: [], notes: [], code: [], interview: [], mcqs: [], vocab: [], locked: true });
  const used = new Set(topics.flatMap(t => t.vocab));
  // Without a membership, a preview of the technology's question bank.
  return { ...book, free, topics, words: book.words.filter(w => used.has(w.id)), questions: book.questions.slice(0, 5), objective: book.objective?.slice(0, 3), examples: book.examples?.slice(0, 1) };
}
