import "server-only";
/**
 * Module headings for every API Docs technology (lib/api-modules.ts holds the rules): the agentic frameworks keep
 * their hand-placed sections, JavaScript its built-in groups, and every other technology reads each API's verified
 * card for the official page it came from. Computed once per technology and cached; a card file that changes on
 * disk (a generation run in progress) only matters on the next server start, which is fine for headings.
 *
 * Beside each heading and API, where it is imported from (lib/api-paths.ts), for the info icons.
 */
import { API_PACKAGES, javascriptGroup, type ApiPackage } from "@/lib/api-docs";
import { agenticSection, agenticSections } from "@/lib/api-docs-agentic";
import { API_DETAILS } from "@/lib/api-docs-details";
import { apiModule, groupModules, isKindHeading, type CompactModules, type ModuleIndex } from "@/lib/api-modules";
import { apiPath, headingPath, importLang, isModulePath, type ApiPath, type ImportLang } from "@/lib/api-paths";
import AGENTIC_SOURCES from "@/content/official/agentic-reference.json";
import PYTHON_SOURCES from "@/content/official/python-reference.json";
import MORE_SOURCES from "@/content/official/more-reference.json";
import { apiExamples } from "./api-examples";
import { officialApiCard } from "./official-content";

/** A ModuleIndex with paths: `paths[name]` for an API, `headingPaths[heading]` for a heading's own module. */
export type ModuleIndexWithPaths = ModuleIndex & { paths: Record<string, ApiPath>; headingPaths: Record<string, string>; lang: ImportLang };
/**
 * Where each reference-listed API is defined (scripts/import-agentic-reference.mjs, scripts/import-python-reference.mjs,
 * scripts/import-more-reference.ts); `heading`, where given, is the section it is listed under (DSA's data structures).
 */
type Source = { module: string; url: string; heading?: string };
const SOURCES: Record<string, Record<string, Source>> = {};
for (const file of [PYTHON_SOURCES, AGENTIC_SOURCES, MORE_SOURCES] as Record<string, Record<string, Source>>[])
  for (const [id, names] of Object.entries(file)) SOURCES[id] = { ...SOURCES[id], ...names };
/** Technologies listed whole from their official reference: room for every submodule's heading. */
const WIDE = new Set(["numpy", "pydantic", "python", "pandas", "playwright", "tanstack", "nestjs", "nextjs", "dsa"]);
/** The import line a technology's own docs open with, for names written through its alias (np.ma.masked_where). */
const HOUSE_IMPORT: Record<string, string> = { numpy: "import numpy as np\n" };

const cache = new Map<string, ModuleIndexWithPaths>();
/** Technologies whose example labels do not say their language plainly. */
const LANG_OF: Record<string, ImportLang> = { go: "go", rust: "rust" };

function headings(pkg: ApiPackage): ModuleIndex {
  const agentic = agenticSections(pkg.id);
  if (agentic) {
    const of = Object.fromEntries(pkg.entries.map(entry => [entry.name, agenticSection(pkg.id, entry.name, entry.kind)]));
    return { sections: [...new Set([...agentic, ...Object.values(of)])].filter(section => Object.values(of).includes(section)), of };
  }
  if (pkg.id === "javascript") {
    const of = Object.fromEntries(pkg.entries.map(entry => [entry.name, javascriptGroup(entry.name)]));
    return { sections: [...new Set(Object.values(of))], of };
  }
  return groupModules(pkg.entries.map(entry => ({ ...entry, module: SOURCES[pkg.id]?.[entry.name]?.heading ?? apiModule(pkg.id, entry.name, entry.kind, officialApiCard(pkg.id, entry.name)?.sourceUrl ?? SOURCES[pkg.id]?.[entry.name]?.url ?? "") })), WIDE.has(pkg.id) ? 24 : 14);
}

export function moduleIndex(pkg: ApiPackage): ModuleIndexWithPaths {
  const cached = cache.get(pkg.id); if (cached) return cached;
  const index = headings(pkg);
  const paths: Record<string, ApiPath> = {};
  // The technology's own language first (its examples' majority), so a Python framework's path never comes from a JS sample.
  const langs = new Map<ImportLang, number>();
  for (const { name } of pkg.entries) {
    const lang = importLang(officialApiCard(pkg.id, name)?.example.language || API_DETAILS[`${pkg.id}:${name}`]?.language);
    if (lang !== "other") langs.set(lang, (langs.get(lang) ?? 0) + 1);
  }
  const lang: ImportLang = LANG_OF[pkg.id] ?? [...langs].sort((a, b) => b[1] - a[1])[0]?.[0] ?? "other";
  const FILE_LANG: Record<string, ImportLang> = { py: "py", ts: "js", tsx: "js", js: "js", jsx: "js", mjs: "js", rs: "rust", go: "go" };
  for (const { name } of pkg.entries) {
    const detail = API_DETAILS[`${pkg.id}:${name}`];
    const card = officialApiCard(pkg.id, name);
    const levels = apiExamples(pkg.id, name);
    const same = (sampleLang: ImportLang) => lang === "other" || sampleLang === "other" || sampleLang === lang;
    const code = [
      ...(card?.example.code && same(importLang(card.example.language)) ? [card.example.code] : []),
      ...(detail?.code && same(importLang(detail.language)) ? [detail.code] : []),
      ...(levels ? [...levels.hard.files, ...levels.complex.files].filter(file => same(FILE_LANG[file.path.split(".").pop() ?? ""] ?? "other")).map(file => file.code) : []),
      ...(HOUSE_IMPORT[pkg.id] ? [HOUSE_IMPORT[pkg.id]] : []),
    ];
    const path = apiPath(name, { reference: detail?.packageName && isModulePath(detail.packageName) ? detail.packageName : SOURCES[pkg.id]?.[name]?.module ?? detail?.packageName, code, module: index.of[name] });
    if (path) paths[name] = path;
  }
  const headingPaths: Record<string, string> = {};
  for (const section of index.sections) {
    const path = headingPath(section, pkg.entries.filter(entry => index.of[entry.name] === section).map(entry => paths[entry.name]), isKindHeading(section) || section.startsWith("More "));
    if (path) headingPaths[section] = path;
  }
  const full = { ...index, paths, headingPaths, lang };
  cache.set(pkg.id, full);
  return full;
}

/**
 * Every technology's headings, for the Learning API Docs index, compact (the page already has the catalog): `from`
 * lists each import source once and `pathAt[i]` points the i-th entry at it, with `full[i]` only where the qualified
 * name is not simply source + name. Headings and paths name modules only, never content, so non-members get them too.
 */
export const moduleIndexes = (): Record<string, CompactModules> => Object.fromEntries(API_PACKAGES.map(pkg => {
  const { sections, of, paths, headingPaths, lang } = moduleIndex(pkg);
  const from = [...new Set(Object.values(paths).map(path => path.from))];
  const full: Record<number, string> = {};
  const pathAt = pkg.entries.map((entry, at) => {
    const path = paths[entry.name]; if (!path) return -1;
    if (path.full !== `${path.from}${path.from.includes("::") ? "::" : "."}${entry.name}`) full[at] = path.full;
    return from.indexOf(path.from);
  });
  return [pkg.id, { sections, at: pkg.entries.map(entry => sections.indexOf(of[entry.name])), headingPaths: sections.map(section => headingPaths[section] ?? ""), from, pathAt, full, lang }];
}));
