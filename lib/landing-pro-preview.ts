import { API_CATEGORIES, API_PACKAGES, API_TYPES } from "./api-docs";
import type { DocParam } from "./api-signature";
import { brandAssetFor } from "./media";
import { CHECKED_AT, EXTRA_GUIDE_IDS, FIELD_GUIDES, fieldGuide } from "./api-field-guides";
import { pickDaily, rotateDaily, takeDaily } from "./daily-rotation";
import { TECHY_PUZZLES } from "./techy-additional-examples";
import { POLYGLOT, type PolyglotConcept } from "./landing-polyglot";
import { TECHY_TOPICS, TECHY_VOCABULARY } from "./techy-content";
import { publicShowcase, type ShowcaseSlide } from "./landing-api-showcase";
import { apiModuleMap, apiPreview, apiWatchOuts } from "./server/api-previews";
import { API_STARTERS } from "./api-starter-examples";
import { API_DETAILS } from "./api-docs-details";

export type LandingTechyTopic = { id: string; title: string; category: string; summary: string; feature: string; question: string; answer: string; questionNumber: number; questionCount: number };
export type LandingPuzzle = { title: string; code: string; output: string; explanation: string };
/** One technology in the landing API Docs section: the free API of each accordion to read, then disabled names of the rest. */
export type LandingApiGuide = {
  id: string; name: string; logo: string; tagline: string; version?: string; install?: string; count: number;
  /** One free API per package/module accordion (user request 2026-12-09); `module` is the accordion's heading. */
  free: { name: string; kind: string; summary: string; signature: string; module?: string; docParams?: DocParam[]; example?: { file: string; code: string; adjust: string[] } }[];
  locked: { name: string; kind: string }[];
  /** Free field-guide detail (lib/api-field-guides.ts): the idea, how to think about it, and the mistakes its docs warn about. */
  idea?: string; mentalModel?: string[]; pitfalls?: string[]; source?: string; checked?: string;
  /** What the technology's API library covers, and its APIs counted by kind (largest first, the tail folded into "+"). */
  topics?: string[]; kinds?: ApiKindCount[];
  /** "Watch out" from the official docs: the first gotcha of each free API's verified card (user request 2026-12-09). */
  watch?: { api: string; text: string }[];
  /** "Topics": the reference's package/module accordions with their API counts. */
  modules?: { name: string; count: number }[];
};
/** `ex`: up to three API names of that kind, so the anatomy shows real examples (user request 2026-12-10). */
export type ApiKindCount = { k: string; n: number; ex?: string[] };
/** /api/landing/api-guides, per technology: a full field guide (id, name and logo included), or the short preview of one without. */
export type LandingApiGuideEntry = Pick<LandingApiGuide, "tagline" | "count" | "free" | "locked" | "topics" | "kinds" | "watch" | "modules"> & Partial<LandingApiGuide>;

/** A technology's APIs counted by kind, largest first; past `top` kinds the rest are folded into one "+" entry. */
export function apiKindMix(entries: readonly { kind: string; name?: string }[], top = 5): ApiKindCount[] {
  const counts = new Map<string, number>(); const examples = new Map<string, string[]>();
  for (const { kind, name } of entries) {
    counts.set(kind, (counts.get(kind) ?? 0) + 1);
    const list = examples.get(kind) ?? []; if (name && list.length < 3) { list.push(name); examples.set(kind, list); }
  }
  const sorted = [...counts].map(([k, n]) => ({ k, n, ...(examples.get(k)?.length ? { ex: examples.get(k) } : {}) })).sort((a, b) => b.n - a.n);
  if (sorted.length <= top + 1) return sorted;
  return [...sorted.slice(0, top), { k: "+", n: sorted.slice(top).reduce((sum, item) => sum + item.n, 0) }];
}
/** Every technology, for choosing one. Technologies without a field guide load their entries on demand (/api/landing/api-guides). */
export type LandingApiTech = { id: string; name: string; logo: string | null; icon: string; count: number; category: string };
export type LandingProPreview = {
  techy: { topics: LandingTechyTopic[]; questionCount: number; vocabularyCount: number; puzzleCount: number; puzzles: LandingPuzzle[]; polyglot: PolyglotConcept };
  /** `guides` holds the guides sent in full (this week's pick); `featured` lists every field-guide technology, in order. */
  /** `guidesVersion` changes whenever the free cards' content does; the rail's fetch carries it, so no cache serves stale cards. */
  api: { guidesVersion: string; guides: LandingApiGuide[]; featured: string[]; starters: { name: string; tech: string }[]; technologies: LandingApiTech[]; categories: { id: string; label: string }[]; identifierCount: number; technologyCount: number; types: { k: string; label: string; c: string }[]; showcase: ShowcaseSlide[] };
};

/** The technologies with a field guide, in the order the section lists them: the core guides rotate weekly and come
 * first (this week's pick leads), the AWS services follow. Only those with an API library. */
export function featuredGuideIds(day = 0): string[] {
  const core = FIELD_GUIDES.filter(g => !g.id.startsWith("aws-") && !EXTRA_GUIDE_IDS.has(g.id)), aws = FIELD_GUIDES.filter(g => g.id.startsWith("aws-"));
  return [...rotateDaily(core, day), ...aws].filter(guide => API_PACKAGES.some(pkg => pkg.id === guide.id)).map(guide => guide.id);
}

let version: string | undefined;
/**
 * A short fingerprint of what /api/landing/api-guides returns (user request 2026-12-10: fixed cards still showed "Its
 * page is being written."). That response is cached for an hour in browsers and a week at the CDN, so the landing page
 * asks for it under this version: new content gets a new URL, and every cache fetches it fresh. FNV-1a over the
 * catalog's size, the hand-written references and the worked examples; computed once per server.
 */
export function guidesVersion(): string {
  if (version) return version;
  let hash = 0x811c9dc5;
  const text = `${API_PACKAGES.reduce((n, pkg) => n + pkg.entries.length, 0)}|${Object.keys(API_DETAILS).length}|${JSON.stringify(API_STARTERS)}`;
  for (let i = 0; i < text.length; i++) { hash ^= text.charCodeAt(i); hash = Math.imul(hash, 0x01000193); }
  return (version = (hash >>> 0).toString(36));
}

/** The free API of each accordion, as the landing sheet lists them: a one-line usage, never a whole page. */
export const landingFree = (pkg: (typeof API_PACKAGES)[number]): LandingApiGuide["free"] =>
  apiPreview(pkg).map(({ name, kind, summary, signature, module, docParams, example }) => ({ name, kind, summary, signature: signature.trim(), ...(module ? { module } : {}), ...(docParams ? { docParams } : {}), ...(example ? { example } : {}) }));

/** One field guide as the landing API Docs section shows it; `day` turns over the sample of locked names. */
export function fieldGuideCard(id: string, day = 0): LandingApiGuide | undefined {
  const guide = fieldGuide(id), pkg = API_PACKAGES.find(item => item.id === id);
  if (!guide || !pkg) return undefined;
  const free = landingFree(pkg);
  const open = new Set(free.map(item => item.name));
  return {
    id: guide.id, name: guide.name, logo: guide.logo, tagline: guide.tagline, version: guide.version, install: guide.install, count: pkg.entries.length,
    idea: guide.idea, mentalModel: guide.mentalModel, pitfalls: guide.pitfalls, source: guide.source, checked: CHECKED_AT,
    topics: pkg.topics, kinds: apiKindMix(pkg.entries), watch: apiWatchOuts(pkg), modules: apiModuleMap(pkg),
    free,
    locked: takeDaily(pkg.entries.filter(entry => !open.has(entry.name)), day, 8).map(({ name, kind }) => ({ name, kind })),
  };
}

/**
 * Server-only summary of the dashboard Techy and API Docs libraries. The full
 * catalogs are large, so the landing page receives only counts and samples.
 *
 * `day` (the IST week number) turns the preview over: the topic and technology shown first, each topic's feature and
 * interview question, each technology's locked names and the week's code puzzles. The default, 0, keeps the full ledger
 * stable. API Docs sends short descriptions only: in-depth pages are for subscribers, and the site does not link out.
 */
export function landingProPreview(day = 0): LandingProPreview {
  return {
    techy: {
      topics: rotateDaily(TECHY_TOPICS, day).map(topic => {
        const index = topic.questions.length ? day % topic.questions.length : 0;
        return { id: topic.id, title: topic.title, category: topic.category, summary: topic.summary, feature: topic.features.length ? pickDaily(topic.features, day) : "", question: topic.questions[index]?.question ?? "", answer: topic.questions[index]?.answer ?? "", questionNumber: index + 1, questionCount: topic.questions.length };
      }),
      questionCount: TECHY_TOPICS.reduce((sum, topic) => sum + topic.questions.length, 0),
      vocabularyCount: TECHY_VOCABULARY.length,
      puzzleCount: TECHY_PUZZLES.length,
      polyglot: pickDaily(POLYGLOT, day),
      puzzles: takeDaily(TECHY_PUZZLES, day, TECHY_PUZZLES.length).map(({ title, code, output, explanation }) => ({ title, code, output, explanation })),
    },
    api: {
      guidesVersion: guidesVersion(),
      // Only this week's pick is sent in full (all 33 field guides were ~94 KB of the home page's RSC payload, ~30 KB
      // gzipped, 2026-12-04); the others arrive from /api/landing/api-guides when a visitor reaches for the rail.
      guides: featuredGuideIds(day).slice(0, 1).flatMap(id => fieldGuideCard(id, day) ?? []),
      featured: featuredGuideIds(day),
      // The search box's suggestions: the first free API of the first six core guides.
      starters: featuredGuideIds(day).filter(id => !id.startsWith("aws-")).slice(0, 6).flatMap(id => { const name = fieldGuideCard(id, day)?.free[0]?.name; return name ? [{ name, tech: id }] : []; }),
      technologies: API_CATEGORIES.flatMap(category => category.packages.flatMap(id => {
        const pkg = API_PACKAGES.find(item => item.id === id);
        return pkg ? [{ id, name: pkg.name, logo: fieldGuide(id)?.logo || brandAssetFor(pkg.name)?.src || null, icon: pkg.icon, count: pkg.entries.length, category: category.id }] : [];
      })),
      categories: API_CATEGORIES.map(({ id, label }) => ({ id, label })),
      identifierCount: API_PACKAGES.reduce((sum, pkg) => sum + pkg.entries.length, 0),
      technologyCount: API_PACKAGES.length,
      types: API_TYPES,
      // The header's code carousel: the free technologies in full, the rest without code.
      showcase: publicShowcase(),
    },
  };
}
