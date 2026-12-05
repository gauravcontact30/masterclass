import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { INTERVIEW_TECHS, bankIds, loadInterviewBank, type InterviewTech } from "@/lib/interview-bank";
import type { QuestionSet } from "@/lib/interview-questions";
import { WORKFLOWS, type Workflow } from "@/lib/landing-workflows";
import { WORKFLOW_PREP } from "@/lib/workflow-prep";
import { loadMoreQuestions } from "@/lib/workflow-prep/questions";
import { API_PACKAGES, API_TYPES } from "@/lib/api-docs";
import { officialApiCard } from "@/lib/server/official-content";
import type { OfficialCard } from "@/lib/official-content/card";
import { API_DETAILS } from "@/lib/api-docs-details";
import { fieldGuide } from "@/lib/api-field-guides";

/** When the authored AWS and LangServe pages were written from the official documentation. */
const AUTHORED_CHECKED_AT = "2026-12-02";
import { ENGLISH_EXAM_VOCABULARY } from "@/lib/pro-learn/english-exam-vocabulary";
import { TECHNOLOGY_HANDBOOKS, type TechnologyHandbook } from "@/lib/pro-learn/technology-handbooks";

/**
 * The public learning library: the dashboard's interview banks, workflow blueprints, API reference, vocabulary
 * and technology handbooks, published as indexable pages. Every route here is prerendered from these catalogues,
 * so the page list, the sitemap and generateStaticParams all read the same functions.
 *
 * Question banks are code-split modules; their loaders are cached with `use cache` (lifetime `max`, tagged), so a
 * content release can refresh them with revalidateTag("interview-bank") or revalidateTag("workflow-questions").
 */

/** URL-safe slug: lower case, accents and symbols stripped, words joined by hyphens. */
export function slugify(value: string): string {
  return value.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\+/g, " plus ").replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").replace(/-{2,}/g, "-");
}

// ---------- Interview questions ----------
export const interviewTechs = (): InterviewTech[] => INTERVIEW_TECHS;
export const interviewTech = (id: string) => INTERVIEW_TECHS.find(tech => tech.id === id);

/** Every bank behind a technology (one per tab for split technologies), with its tab title when there is one. */
export async function interviewBanks(tech: InterviewTech): Promise<{ title: string; tagline: string; set: QuestionSet }[]> {
  "use cache";
  cacheLife("max");
  cacheTag("interview-bank", `interview-bank:${tech.id}`);
  return Promise.all(bankIds(tech).map(async (id, index) => {
    const tab = tech.tabs?.[index];
    return { title: tab?.title ?? tech.title, tagline: tab?.tagline ?? tech.tagline, set: await loadInterviewBank(id) };
  }));
}

// ---------- Workflow blueprints ----------
export const workflows = (): Workflow[] => WORKFLOWS;
export const workflow = (id: string) => WORKFLOWS.find(item => item.id === id);
export const workflowPrep = (id: string) => WORKFLOW_PREP[id];

/** A blueprint's full question set: the three-and-three that ship with its detail plus its longer bank. */
export async function workflowQuestions(id: string): Promise<QuestionSet> {
  "use cache";
  cacheLife("max");
  cacheTag("workflow-questions", `workflow-questions:${id}`);
  const base = WORKFLOW_PREP[id] ?? { subjective: [], objective: [] };
  const more = await loadMoreQuestions(id);
  return { subjective: [...base.subjective, ...more.subjective], objective: [...base.objective, ...more.objective] };
}

// ---------- API reference ----------
export const apiPackages = () => API_PACKAGES;
export const apiPackage = (id: string) => API_PACKAGES.find(pkg => pkg.id === id);
export const apiTypes = () => API_TYPES;

/** What a public entry page shows: the summary, syntax and related names (parameters and examples are for members). */
export type PublicApiCard = Pick<OfficialCard, "summary" | "syntax" | "since" | "related" | "sourceTitle" | "sourceUrl" | "checkedAt">;
export type ApiEntryPage = { name: string; kind: string; status: string; slug: string; card: PublicApiCard | null };
/**
 * The public card of an identifier: its verified official card, or, for a technology's free headline APIs (the field
 * guide's essentials, already readable on the landing page), the summary and syntax of its authored page. Authored
 * pages beyond those stay member-only (2026-12-02).
 */
function publicCard(pkgId: string, name: string): PublicApiCard | null {
  const official = officialApiCard(pkgId, name);
  // Only the public fields: the full card also carries the member-only parameters and examples, and every cached
  // entry list holds one per identifier (a package-wide list of whole cards broke the build, 2026-12-05).
  if (official) return { summary: official.summary, syntax: official.syntax, since: official.since, related: official.related, sourceTitle: official.sourceTitle, sourceUrl: official.sourceUrl, checkedAt: official.checkedAt };
  if (!fieldGuide(pkgId)?.essentials.some(e => e.name === name)) return null;
  const detail = API_DETAILS[`${pkgId}:${name}`];
  if (!detail) return null;
  return { summary: detail.description, syntax: detail.signature, since: "", related: detail.related, sourceTitle: detail.packageName ? `${detail.packageName} documentation` : "", sourceUrl: detail.source, checkedAt: AUTHORED_CHECKED_AT };
}
/**
 * A package's identifiers, each with a URL slug unique within the package and its verified official card when one
 * exists. Only identifiers with a card get their own page; the rest are listed on the package page. Cached for a
 * day and tagged, so regenerated content can be published with revalidateTag("api-reference").
 */
/** Each identifier's URL slug, unique within its package (the first keeps the plain slug, repeats get -2, -3, ...). */
const slugLists = new Map<string, { name: string; kind: string; status: string; slug: string }[]>();
function packageSlugs(packageId: string) {
  const pkg = apiPackage(packageId);
  if (!pkg) return [];
  let list = slugLists.get(pkg.id);
  if (!list) {
    const used = new Set<string>();
    list = pkg.entries.map(entry => {
      const base = slugify(entry.name) || "entry";
      let slug = base;
      for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;
      used.add(slug);
      return { ...entry, slug };
    });
    slugLists.set(pkg.id, list);
  }
  return list;
}

export async function apiPackageEntries(packageId: string): Promise<ApiEntryPage[]> {
  "use cache";
  cacheLife("days");
  cacheTag("api-reference", `api-reference:${packageId}`);
  return packageSlugs(packageId).map(entry => ({ ...entry, card: publicCard(packageId, entry.name) }));
}

/**
 * One identifier's page data. The entry pages use this, not apiPackageEntries: with Cache Components every `use cache`
 * result a page reads is serialized into the build output, and thousands of entry pages each holding a whole package's
 * list grew past the largest string Node can build ("RangeError: Invalid string length", 2026-12-05).
 */
export async function apiPackageEntry(packageId: string, slug: string): Promise<ApiEntryPage | null> {
  "use cache";
  cacheLife("days");
  cacheTag("api-reference", `api-reference:${packageId}`);
  const entry = packageSlugs(packageId).find(item => item.slug === slug);
  return entry ? { ...entry, card: publicCard(packageId, entry.name) } : null;
}

// ---------- Vocabulary ----------
export type VocabularyGroup = { slug: string; name: string; words: typeof ENGLISH_EXAM_VOCABULARY };
export function vocabularyGroups(): VocabularyGroup[] {
  const groups = new Map<string, VocabularyGroup>();
  for (const word of ENGLISH_EXAM_VOCABULARY) {
    const slug = slugify(word.category);
    const group = groups.get(slug) ?? { slug, name: word.category, words: [] };
    group.words.push(word);
    groups.set(slug, group);
  }
  return [...groups.values()];
}
export const vocabularyGroup = (slug: string) => vocabularyGroups().find(group => group.slug === slug);

// ---------- Technology handbooks ----------
/** The handbook's short name: its title before the em dash, e.g. "React 19+". */
export const handbookName = (handbook: TechnologyHandbook) => handbook.title.split(" — ")[0];
export const handbookSlug = (handbook: TechnologyHandbook) => slugify(handbook.title);
/** Handbooks with a unique slug and at least one topic; the vocabulary handbook has its own section. */
export function handbooks(): TechnologyHandbook[] {
  const seen = new Set<string>();
  return TECHNOLOGY_HANDBOOKS.filter(handbook => {
    const slug = handbookSlug(handbook);
    if (!handbook.topics.length || seen.has(slug) || handbook.topics.some(topic => "vocabulary" in topic && topic.vocabulary)) return false;
    seen.add(slug);
    return true;
  });
}
export const handbook = (slug: string) => handbooks().find(item => handbookSlug(item) === slug);
