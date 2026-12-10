import "server-only";
/**
 * What the API Docs pages may send to the browser (user request 2026-12-09: "only 1 API must be unlocked in each
 * accordion for free and rest must be locked"). Non-members get one API per package/module accordion
 * (freeApiNames, the same headings everywhere: lib/server/api-modules.ts) and the names of the rest; parameters,
 * examples and practice are only ever read for members and for those free APIs. The client components receive these
 * as props, so lib/api-docs-details.ts and lib/api-docs-agentic.ts stay out of the bundle.
 */
import { API_PACKAGES, type ApiEntry, type ApiPackage } from "@/lib/api-docs";
import { agenticSection, agenticSections, AGENTIC_PACKAGE_IDS } from "@/lib/api-docs-agentic";
import { API_DETAILS } from "@/lib/api-docs-details";
import { FIELD_GUIDES, fieldGuide } from "@/lib/api-field-guides";
import { shortDefinition } from "@/lib/notes-study";
import { officialApiCard } from "./official-content";
import type { DocParam } from "@/lib/api-signature";
import { moduleIndex } from "./api-modules";
import { apiStarter, type ApiStarter } from "@/lib/api-starter-examples";

/** A free API as a non-member sees it; `module` is the accordion it opens in. */
export type ApiPreview = ApiEntry & { summary: string; signature: string; module?: string; /** The documented parameters, in order: name, type and what each is for, from the official docs. */ docParams?: DocParam[];
  /** A short worked example and what to adjust, for an API with no signature of its own (lib/api-starter-examples.ts). */ example?: Omit<ApiStarter, "summary"> };
export type ApiGuideCard = { id: string; name: string; logo: string; tagline: string; version?: string; count: number };
export type AgenticIndex = Record<string, { sections: string[]; of: Record<string, string> }>;
export type ApiMapRow = ApiEntry & { summary: string; module: string; path?: { from: string; full: string }; /** Open to everyone: the free API of its accordion. */ free?: boolean };

const plain = (text: string) => text.replace(/`/g, "");

/** The stored one-line description of an identifier, if its page has been written. */
export function storedSummary(pkg: ApiPackage, name: string) {
  const text = API_DETAILS[`${pkg.id}:${name}`]?.description ?? officialApiCard(pkg.id, name)?.summary ?? "";
  return text ? shortDefinition(plain(text), 150) : "";
}

/** Whether an identifier's page has been written (a verified official card or the hand-written reference). */
const isWritten = (pkg: ApiPackage, name: string) => Boolean(API_DETAILS[`${pkg.id}:${name}`] || officialApiCard(pkg.id, name));

/**
 * Whether an API's official card is about that API: its summary, syntax, example or source names it. About 3% of the
 * generated cards describe a neighbour instead (react:ReactNode holds prerenderToNodeStream's card), so those are never
 * picked as an accordion's free API or quoted in "Watch out". Names that are prose (concepts, "use client") always pass.
 */
export function cardMatches(pkg: ApiPackage, name: string): boolean {
  const card = officialApiCard(pkg.id, name);
  if (!card || /\s/.test(name)) return true;
  const core = name.replace(/\(.*$/, "").split(/[.:/]/).filter(Boolean).pop() ?? name;
  return core.length < 3 || `${card.summary} ${card.syntax} ${card.example.code} ${card.sourceUrl}`.toLowerCase().includes(core.toLowerCase());
}

const freeCache = new Map<string, Set<string>>();
/**
 * The one API a non-member can open in each accordion of a technology: the field guide's headline API when the
 * accordion holds one, else its first written stable API, else its first written one, else its first API. Every
 * other API is locked until a subscription. Cached per technology (the catalog and the cards are fixed per build).
 */
export function freeApiNames(pkg: ApiPackage): Set<string> {
  const cached = freeCache.get(pkg.id);
  if (cached) return cached;
  const modules = moduleIndex(pkg);
  const headline = fieldGuide(pkg.id)?.essentials.map(item => item.name) ?? [];
  const groups = new Map<string, ApiEntry[]>();
  for (const entry of pkg.entries) { const heading = modules.of[entry.name] ?? "More APIs"; groups.set(heading, [...(groups.get(heading) ?? []), entry]); }
  const free = new Set<string>();
  for (const items of groups.values()) {
    const pick = headline.map(name => items.find(entry => entry.name === name)).find(Boolean)
      ?? items.find(entry => entry.status === "s" && isWritten(pkg, entry.name) && cardMatches(pkg, entry.name))
      ?? items.find(entry => isWritten(pkg, entry.name) && cardMatches(pkg, entry.name))
      ?? items.find(entry => isWritten(pkg, entry.name))
      ?? items[0];
    if (pick) free.add(pick.name);
  }
  freeCache.set(pkg.id, free);
  return free;
}

/** A technology's free APIs, one per accordion in the accordions' order, each with its short description and usage line. */
/** A parameter description as the card's point-wise list shows it: its first sentence, at most 140 characters. */
const noteLine = (text: string) => {
  const flat = plain(text).replace(/\s+/g, " ").trim();
  const first = /^.{20,140}?(?<!\b(?:e\.g|i\.e|etc|vs|approx))[.!?](?=\s+[A-Z(`]|$)/.exec(flat)?.[0] ?? flat;
  return first.length > 140 ? `${first.slice(0, 139).trimEnd()}…` : first;
};
/**
 * What each parameter of a free API is for (user request 2026-12-09: "syntax explanation pointwise for each different
 * parameter"): the hand-written reference's list, else the official card's when the card is about this API.
 */
export function docParams(pkg: ApiPackage, name: string): DocParam[] | undefined {
  const written = API_DETAILS[`${pkg.id}:${name}`]?.parameters;
  const list = written?.length ? written : cardMatches(pkg, name) ? officialApiCard(pkg.id, name)?.parameters ?? [] : [];
  const params = list.filter(item => item.name && item.description).map(item => ({ name: item.name.trim(), ...(item.type?.trim() ? { type: item.type.trim() } : {}), note: noteLine(item.description) }));
  return params.length ? params : undefined;
}

export function apiPreview(pkg: ApiPackage): ApiPreview[] {
  const free = freeApiNames(pkg), guide = fieldGuide(pkg.id), modules = moduleIndex(pkg);
  const order = (entry: ApiEntry) => modules.sections.indexOf(modules.of[entry.name] ?? "More APIs");
  return pkg.entries.filter(entry => free.has(entry.name)).sort((a, b) => order(a) - order(b)).map(entry => {
    const item = guide?.essentials.find(essential => essential.name === entry.name);
    const documented = docParams(pkg, entry.name);
    const signature = item?.signature ?? (API_DETAILS[`${pkg.id}:${entry.name}`]?.signature || officialApiCard(pkg.id, entry.name)?.syntax.split("\n")[0] || "");
    // A card with no signature would be nearly empty: give it a worked example and what to adjust (user request 2026-12-10).
    const starter = signature.trim() ? undefined : apiStarter(pkg.id, entry.name);
    return { ...entry, module: modules.of[entry.name] ?? "More APIs", summary: item?.summary || storedSummary(pkg, entry.name) || starter?.summary || "", ...(documented ? { docParams: documented } : {}),
      signature, ...(starter ? { example: { file: starter.file, code: starter.code, adjust: starter.adjust } } : {}) };
  });
}

/** Whether a non-member may open this API's page. */
export const isFreeApi = (pkg: ApiPackage, name: string) => freeApiNames(pkg).has(name);

export const apiPreviews = () => Object.fromEntries(API_PACKAGES.map(pkg => [pkg.id, apiPreview(pkg)]));

export const apiGuideCards = (): ApiGuideCard[] => FIELD_GUIDES.flatMap(({ id, name, logo, tagline, version }) => {
  const pkg = API_PACKAGES.find(item => item.id === id);
  return pkg ? [{ id, name, logo, tagline, version, count: pkg.entries.length }] : [];
});

/** Members' one-liners for the reference rows. */
export const apiRowSummaries = () => Object.fromEntries(Object.entries(API_DETAILS).map(([key, detail]) => [key, shortDefinition(plain(detail.description), 150)]));

/** Section headings for the agentic frameworks, by entry, without their page content. */
export function agenticIndex(): AgenticIndex {
  return Object.fromEntries(AGENTIC_PACKAGE_IDS.flatMap(id => {
    const pkg = API_PACKAGES.find(item => item.id === id);
    const sections = agenticSections(id);
    if (!pkg || !sections) return [];
    const of = Object.fromEntries(pkg.entries.map(entry => [entry.name, agenticSection(id, entry.name, entry.kind)]));
    // The page lists sections from this array, so an entry filed under a section missing from it would never appear.
    return [[id, { sections: [...new Set([...sections, ...Object.values(of)])], of }]];
  }));
}

/** Every identifier for a technology page, under its accordion. Locked rows carry the name only: no summary reaches a non-member. */
export function apiMapRows(pkg: ApiPackage, member: boolean): ApiMapRow[] {
  const free = new Map(apiPreview(pkg).map(item => [item.name, item.summary]));
  const modules = moduleIndex(pkg);
  return pkg.entries.map(entry => ({ ...entry, module: modules.of[entry.name] ?? "More APIs", ...(modules.paths[entry.name] ? { path: modules.paths[entry.name] } : {}),
    ...(free.has(entry.name) ? { free: true } : {}), summary: free.get(entry.name) ?? (member ? storedSummary(pkg, entry.name) : "") }));
}

/**
 * The "Watch out" tab beyond the field guide's pitfalls (user request 2026-12-09: "the best to the point learning
 * contents" for every technology): the first gotcha of each free API's verified official card, one per API, so the
 * warnings come from the official docs and name the API they apply to.
 */
export function apiWatchOuts(pkg: ApiPackage, max = 5): { api: string; text: string }[] {
  const rows: { api: string; text: string }[] = [];
  for (const item of apiPreview(pkg)) {
    if (rows.length >= max) break;
    if (!cardMatches(pkg, item.name)) continue;
    const text = officialApiCard(pkg.id, item.name)?.gotchas.find(line => line.trim().length > 20);
    if (text) rows.push({ api: item.name, text: plain(text).trim() });
  }
  return rows;
}

/** The "Topics" tab's map of the reference: each package/module accordion with how many APIs it holds, in order. */
export function apiModuleMap(pkg: ApiPackage): { name: string; count: number }[] {
  const modules = moduleIndex(pkg), counts = new Map<string, number>();
  for (const entry of pkg.entries) { const heading = modules.of[entry.name] ?? "More APIs"; counts.set(heading, (counts.get(heading) ?? 0) + 1); }
  return modules.sections.filter(name => counts.has(name)).map(name => ({ name, count: counts.get(name)! }));
}
