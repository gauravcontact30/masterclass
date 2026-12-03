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
import { OFFICIAL_CONTENT_DIR } from "./official-content";

const files = new Map<string, { mtime: number; examples: Map<string, ApiExamples> }>();

function load(path: string): Map<string, ApiExamples> | undefined {
  let mtime: number;
  try { mtime = statSync(path).mtimeMs; } catch { return undefined; }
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
