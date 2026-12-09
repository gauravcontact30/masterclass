import catalog from "./api-docs-catalog.json";
import { AWS_CATEGORIES, AWS_PACKAGES } from "./api-docs-aws";
import { QA_PACKAGES, QA_PLACEMENT } from "./api-docs-qa";
import { AGENTIC_REFERENCE, LANGSERVE_PACKAGE } from "./api-docs-agentic";
import { LANGFUSE_PACKAGE } from "./api-docs-langfuse";
import PYTHON_REFERENCE from "./api-docs-python-reference.json";
import MORE_REFERENCE from "./api-docs-more-reference.json";
import { MORE_AUTHORED_ROWS } from "./api-docs-more-details";

export type ApiEntry = { name: string; kind: string; status: string };
export type ApiPackage = { id: string; name: string; icon: string; description: string; docs: string; accent: string; topics: string[]; entries: ApiEntry[] };
/** The imported catalog, then the AWS technologies (lib/api-docs-aws.ts), which the import script does not own. */
/** An agentic framework's authored rows, then the rest of its official reference (lib/api-docs-agentic.ts). */
/** Likewise NumPy and Pydantic, from their official inventories (scripts/import-python-reference.mjs), and twelve more
 * technologies from their official sources (scripts/import-more-reference.ts), and the members authored with their pages in
 * lib/api-docs-more-details.ts (2026-12-07): a technology listed by several joins them. */
const REFERENCE_ROWS: Partial<Record<string, ApiEntry[]>> = {};
for (const source of [PYTHON_REFERENCE, AGENTIC_REFERENCE, MORE_REFERENCE, MORE_AUTHORED_ROWS] as Partial<Record<string, ApiEntry[]>>[])
  for (const [id, rows] of Object.entries(source)) if (rows?.length) REFERENCE_ROWS[id] = [...(REFERENCE_ROWS[id] ?? []), ...rows];
/**
 * DSA: the built-ins used for data structures and algorithms in Python and JavaScript (user request 2026-12-05). It has
 * no catalog rows of its own; every entry comes from scripts/import-more-reference.ts, grouped by data structure.
 */
const DSA_PACKAGE: ApiPackage = {
  id: "dsa", name: "DSA", icon: "🧮", accent: "#0B8A7E", docs: "https://docs.python.org/3/library/collections.html",
  description: "data structures and algorithms with the built-ins of Python and JavaScript",
  topics: ["Arrays and lists", "Hash maps and sets", "Stacks and queues", "Heaps", "Binary search", "Iteration and combinatorics", "Graphs"],
  entries: [],
};
/** Catalog code P is a property everywhere but Angular, whose one "pipe" (AsyncPipe) is a class. */
const withKinds = (pkg: ApiPackage): ApiPackage => pkg.id === "angular" ? { ...pkg, entries: pkg.entries.map(entry => entry.kind === "P" ? { ...entry, kind: "C" } : entry) } : pkg;
const withReference = (pkg: ApiPackage): ApiPackage => {
  const rows = REFERENCE_ROWS[pkg.id]; if (!rows?.length) return pkg;
  const known = new Set(pkg.entries.map(entry => entry.name));
  return { ...pkg, entries: [...pkg.entries, ...rows.filter(row => !known.has(row.name)).map(({ name, kind, status }) => ({ name, kind, status }))] };
};
export const API_PACKAGES: ApiPackage[] = [...catalog.packages.map(withKinds).map(withReference), withReference(LANGSERVE_PACKAGE), withReference(LANGFUSE_PACKAGE), withReference(DSA_PACKAGE), ...AWS_PACKAGES.map(({ category: _category, ...pkg }) => pkg), ...QA_PACKAGES.map(({ category: _category, ...pkg }) => pkg)];
export const API_TYPES = catalog.types.map(type => type.k === "P" ? { ...type, label: "Property" } : type);
export const API_STATUSES = [{ id: "s", label: "Stable" }, { id: "p", label: "Developer Preview" }, { id: "x", label: "Experimental" }, { id: "d", label: "Deprecated" }];

// Entry objects are stable catalog data; reuse normalized text across the three filter passes.
const searchText = new WeakMap<ApiEntry, string>();
function entrySearchText(pkg: ApiPackage, entry: ApiEntry) {
  let text = searchText.get(entry);
  if (text === undefined) {
    text = `${pkg.name} ${entry.name}`.toLowerCase();
    searchText.set(entry, text);
  }
  return text;
}

export function filterApiPackages(query: string, packageId: string, kinds: string[], statuses: string[]) {
  const normalized = query.trim().toLowerCase();
  return API_PACKAGES.filter(pkg => packageId === "all" || pkg.id === packageId).map(pkg => ({ ...pkg, entries: pkg.entries.filter(entry =>
    (!kinds.length || kinds.includes(entry.kind)) && statuses.includes(entry.status) && (!normalized || entrySearchText(pkg, entry).includes(normalized)),
  ) })).filter(pkg => pkg.entries.length);
}

export function javascriptGroup(name: string) {
  if (name.startsWith("Math.")) return "Math methods";
  if (name.startsWith("Object.")) return "Object methods";
  if (name.startsWith("Promise") || ["AbortController", "fetch", "queueMicrotask"].includes(name)) return "Promise & async";
  if (["map", "filter", "reduce", "reduceRight", "forEach", "find", "findIndex", "findLast", "findLastIndex", "some", "every", "flat", "flatMap", "includes", "slice", "splice", "concat", "join", "sort", "toSorted", "reverse", "toReversed", "toSpliced", "indexOf", "push", "pop", "shift", "unshift", "at", "with", "entries", "keys", "values"].includes(name)) return "Array methods";
  if (["split", "replace", "replaceAll", "trim", "trimStart", "trimEnd", "padStart", "padEnd", "startsWith", "endsWith", "repeat", "match", "matchAll", "substring", "charAt", "toUpperCase", "toLowerCase"].includes(name)) return "String methods";
  return "Core objects & utilities";
}

/**
 * Reading order for the reference index. Every package belongs to exactly one
 * category; anything added to the catalog later lands in "More technologies"
 * until it is placed here.
 */
export const API_CATEGORIES: { id: string; label: string; packages: string[] }[] = [
  { id: "agentic", label: "Agentic AI frameworks", packages: ["deepagents", "langchain", "langgraph", "integrations", "langsmith", "langserve", "langflow", "langfuse", ...QA_PLACEMENT.agentic] },
  { id: "ai", label: "AI, ML & data science", packages: ["ai", "aitools", "agents", "numpy", "pandas", "polars", "scipy", "sklearn", "tensorflow", "pytorch", "keras", "seaborn", "plotly"] },
  { id: "languages", label: "Languages & runtimes", packages: ["javascript", "python", "typescript", "dsa", "go", "rust", "node", "jspuzzles"] },
  { id: "frontend", label: "Frontend & state", packages: ["react", "nextjs", "vue", "angular", "flutter", "tanstack", "redux", "zustand", "t3"] },
  { id: "backend", label: "Backend, APIs & validation", packages: ["express", "fastapi", "nestjs", "graphql", "requests", "httpx", "scrapy", "pydantic", "zod", "conform", ...QA_PLACEMENT.backend] },
  { id: "auth", label: "Auth & security", packages: ["authjs", "clerk", "kinde", "betterauth", "arcjet"] },
  { id: "data", label: "Databases & storage", packages: ["postgresql", "redis", "supabase", "prisma", "drizzle", "neon", "upstash"] },
  { id: "testing", label: "Testing & QA automation", packages: ["jest", "vitest", "rtl", "playwright", "cypress", ...QA_PLACEMENT.testing] },
  // 2026-12-09: AI-powered test automation (lib/api-docs-qa.ts).
  { id: "aitesting", label: "AI-powered test automation", packages: QA_PLACEMENT.aitesting },
  { id: "platform", label: "Tools, cloud & architecture", packages: ["git", "docker", "linux", "kubernetes", "devops", "n8n", "inngest", "systemdesign"] },
  ...AWS_CATEGORIES,
];

const PACKAGE_CATEGORY = new Map(API_CATEGORIES.flatMap(category => category.packages.map(id => [id, category.id] as const)));
/** The API_CATEGORIES id a technology is listed under ("more" when it is not placed yet). */
export const apiCategoryOf = (packageId: string) => PACKAGE_CATEGORY.get(packageId) ?? "more";

/** Group packages under their category, keeping category order and dropping empty ones. */
export function groupByCategory<T extends { id: string }>(packages: T[]) {
  const buckets = new Map<string, T[]>();
  for (const pkg of packages) {
    const id = PACKAGE_CATEGORY.get(pkg.id) ?? "more";
    buckets.set(id, [...(buckets.get(id) ?? []), pkg]);
  }
  const ordered = [...API_CATEGORIES, { id: "more", label: "More technologies", packages: [] }];
  return ordered
    .filter(category => buckets.has(category.id))
    .map(category => {
      const rank = (id: string) => { const index = category.packages.indexOf(id); return index === -1 ? Number.MAX_SAFE_INTEGER : index; };
      return { id: category.id, label: category.label, packages: buckets.get(category.id)!.sort((a, b) => rank(a.id) - rank(b.id)) };
    });
}
