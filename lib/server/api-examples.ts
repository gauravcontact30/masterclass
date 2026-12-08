import "server-only";
/**
 * Reads the Hard and Complex examples written by scripts/generate-api-examples.ts
 * (content/official/api-examples/<package>.json, lib/api-studio/example-levels.ts).
 * Read from disk on first use and re-read when the file changes, like the official
 * cards, so a run in progress shows up without a restart; a missing or malformed
 * file, or entry, just means the API has its Simple example only.
 */
import { readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { apiExamplesSchema, type ApiExamples } from "@/lib/api-studio/example-levels";
import { officialSlug } from "@/lib/official-content/card";
import { OFFICIAL_CONTENT_DIR, officialApiCard } from "./official-content";
import { studioLang } from "@/lib/api-studio/explorer";
import type { ExampleLevel, StudioExample, StudioLang } from "@/lib/api-studio/types";

const files = new Map<string, { mtime: number; examples: Map<string, ApiExamples> }>();

/** A deployed server's files never change: after the first read (or a miss) each is answered from memory, with no
 *  file-system check per entry (an API reference package page asked hundreds of times per request). */
const settled = process.env.NODE_ENV === "production";
const absent = new Set<string>();

function load(path: string): Map<string, ApiExamples> | undefined {
  if (settled) { const known = files.get(path); if (known) return known.examples; if (absent.has(path)) return undefined; }
  let mtime: number;
  try { mtime = statSync(path).mtimeMs; } catch { if (settled) absent.add(path); return undefined; }
  const cached = files.get(path);
  if (cached?.mtime === mtime) return cached.examples;
  const examples = new Map<string, ApiExamples>();
  try {
    const raw = JSON.parse(readFileSync(path, "utf8")) as Record<string, unknown>;
    for (const [key, value] of Object.entries(raw)) {
      const parsed = apiExamplesSchema.safeParse(value);
      if (parsed.success) examples.set(key, parsed.data);
    }
  } catch {}
  files.set(path, { mtime, examples });
  return examples;
}

export const apiExamples = (packageId: string, name: string) =>
  load(join(OFFICIAL_CONTENT_DIR, "api-examples", `${officialSlug(packageId)}.json`))?.get(name);

/** The file name of a one-file Simple example in the editor. */
export const exampleFileName = (lang: StudioLang) => `example.${lang === "py" ? "py" : lang === "bash" ? "sh" : lang}`;

/**
 * Simple, Hard and Complex for one API, as the learning API Docs page shows them (user request 2026-12-04): Simple is
 * the official card's example, else the page's own code; Hard and Complex come from content/official/api-examples.
 */
export function apiExampleLevels(packageId: string, name: string, fallback?: { code: string; language: string; title?: string }): Partial<Record<ExampleLevel, StudioExample>> {
  const card = officialApiCard(packageId, name);
  const simple = card?.example.code?.trim()
    ? { title: card.example.title, summary: card.example.explanation, code: card.example.code, language: card.example.language }
    : fallback?.code.trim() ? { title: fallback.title ?? `${name} in use`, summary: "", code: fallback.code, language: fallback.language } : undefined;
  if (!simple) return {};
  const levels = apiExamples(packageId, name);
  const lang = studioLang(simple.language);
  return { simple: { title: simple.title, summary: simple.summary, files: [{ path: exampleFileName(lang), lang, code: simple.code }] }, hard: levels?.hard, complex: levels?.complex };
}
