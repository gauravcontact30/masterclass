import { API_PACKAGES, apiCategoryOf } from "@/lib/api-docs";
import { moduleIndex } from "@/lib/server/api-modules";
import { API_DETAILS } from "@/lib/api-docs-details";
import { officialApiCard } from "@/lib/server/official-content";
import { apiExamples } from "@/lib/server/api-examples";
import { apiStarter } from "@/lib/api-starter-examples";
import type { ExplorerEntry, ExplorerPayload } from "@/lib/api-studio/explorer";
import { explorerSimpleOnly, freeExplorerNames, lockedEntry, studioViewer } from "@/lib/server/api-studio-access";

/*
 * Every API of one technology for the landing API Studio's explorer (user request 2026-12-02: "almost all API details
 * ... from its respective official website"): the verified official card written from the project's own documentation
 * (content/official/api, scripts/generate-official-content.ts), or the hand-written reference (lib/api-docs-details.ts)
 * where there is no card yet; names without either are listed with their kind only. Fetched only when a visitor opens
 * the explorer. Sources are named, not linked: the site does not link out.
 * Members get every API; anyone else gets one API per accordion with its Simple example (Hard and Complex locked) and the rest as names only (lib/server/api-studio-access.ts),
 * so the response depends on the session and is never shared between visitors.
 */

const host = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };

/** One API as the explorer shows it: its official card, else the hand-written reference, else its name and kind. */
function entryOf(pkgId: string, pkgName: string, name: string, kind: string, status: string): ExplorerEntry {
  const card = officialApiCard(pkgId, name);
  if (card) return { name, kind, status, origin: "official", summary: card.summary, explanation: card.explanation, syntax: card.syntax, parameters: card.parameters, returns: card.returns,
    example: card.example.code ? { title: card.example.title, code: card.example.code, language: card.example.language, explanation: card.example.explanation } : undefined,
    useCases: card.useCases, keyPoints: card.keyPoints, gotchas: card.gotchas, since: card.since, related: card.related,
    source: { title: card.sourceTitle, host: host(card.sourceUrl) }, checkedAt: card.checkedAt };
  const detail = API_DETAILS[`${pkgId}:${name}`];
  if (detail) return { name, kind, status, origin: "reference", summary: detail.description, explanation: "", syntax: detail.signature, parameters: detail.parameters, returns: detail.returns,
    example: detail.code ? { title: `${name} in use`, code: detail.code, language: detail.language, explanation: "" } : undefined,
    useCases: detail.useCases.map(title => ({ title, scenario: "" })), keyPoints: detail.notes, gotchas: [], since: "", related: detail.related,
    source: { title: `${pkgName} documentation`, host: host(detail.source) } };
  // No card or reference yet, but a worked example (user request 2026-12-10: no API may stop at "being written").
  const starter = apiStarter(pkgId, name);
  const ext = starter?.file.split(".").pop()?.toLowerCase() ?? "";
  if (starter) return { name, kind, status, origin: "reference", summary: starter.summary, explanation: "",
    example: { title: `${name} in use`, code: starter.code, language: ext === "py" ? "python" : ext === "sh" ? "bash" : ext === "tsx" ? "tsx" : ext === "json" ? "json" : "ts", explanation: "", file: starter.file },
    adjust: starter.adjust, useCases: [], keyPoints: [], gotchas: [], since: "", related: [], source: { title: `${pkgName} documentation`, host: "" } };
  return { name, kind, status, origin: "name" };
}

export async function GET(_request: Request, { params }: { params: Promise<{ pkg: string }> }) {
  const { pkg: id } = await params;
  const pkg = API_PACKAGES.find(item => item.id === id);
  if (!pkg) return Response.json({ error: "not_found" }, { status: 404 });
  const modules = moduleIndex(pkg);
  const entries: ExplorerEntry[] = pkg.entries.map(({ name, kind, status }) => {
    const entry = { ...entryOf(pkg.id, pkg.name, name, kind, status), module: modules.of[name], ...(modules.paths[name] ? { path: modules.paths[name] } : {}) };
    // Hard and Complex beside the Simple example, once scripts/generate-api-examples.ts has written them.
    const levels = entry.example ? apiExamples(pkg.id, name) : undefined;
    return levels ? { ...entry, examples: { hard: levels.hard, complex: levels.complex } } : entry;
  });
  const viewer = await studioViewer();
  const free = freeExplorerNames(pkg);
  const body: ExplorerPayload = { id: pkg.id, name: pkg.name, member: viewer.member, reason: viewer.reason, free: free.size, modules: modules.sections, headingPaths: modules.headingPaths, lang: modules.lang, category: apiCategoryOf(pkg.id),
    entries: viewer.member ? entries : entries.map(entry => free.has(entry.name) ? explorerSimpleOnly(entry) : lockedEntry(entry)) };
  return Response.json(body, { headers: { "Cache-Control": "private, no-store", Vary: "Cookie" } });
}
