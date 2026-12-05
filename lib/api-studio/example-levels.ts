import { z } from "zod";

/*
 * The Hard and Complex examples of every API in the landing API Studio's catalog (user request 2026-12-03: "each Code
 * example section for each different API: Simple, Hard and Complex, with the same UI/UX as the Next.js 16 API").
 * Simple is the API's existing example, written from its official page (content/official/api). Hard and Complex are
 * written by scripts/generate-api-examples.ts from that verified card, checked here, and stored per package in
 * content/official/api-examples/<package>.json, which lib/server/api-examples.ts reads at request time.
 *  - Hard: one or two files using the API with its options, error handling and an edge case.
 *  - Complex: a small real project of 2–5 files in which the API does real work.
 * Each carries the command that runs it and what it prints, shown in the editor's output panels.
 */
const LANGS = ["ts", "tsx", "py", "bash", "json", "http"] as const;
const file = z.object({
  path: z.string().trim().min(1).max(120),
  lang: z.enum(LANGS),
  code: z.string().min(1).max(12_000),
});
const level = z.object({
  title: z.string().trim().min(1).transform(value => value.slice(0, 120)),
  summary: z.string().trim().min(1).transform(value => value.slice(0, 400)),
  files: z.array(file).min(1).max(5),
  run: z.string().trim().max(200).optional(),
  output: z.string().max(2000).optional(),
});
export const apiExamplesSchema = z.object({ hard: level, complex: level, checkedAt: z.string() });
export type ApiExamples = z.infer<typeof apiExamplesSchema>;
/** What the model returns, before checkExamples and the date. */
export const apiExamplesDraftSchema = apiExamplesSchema.omit({ checkedAt: true });
export type ApiExamplesDraft = z.infer<typeof apiExamplesDraftSchema>;

/**
 * The word of an API name that its code must contain: "page.getByRole" → "getByRole", "@app.get" → "get", "next build"
 * → "build", "ndarray.argmax" → "argmax". The last word, as a method is called on an instance (`arr.argmax()`), not on
 * its class; the longest word picked "ndarray" and rejected good NumPy examples (2026-12-05). Under three letters, the
 * longest word instead.
 */
export function apiWord(name: string): string {
  const words = name.replace(/[{}()<>[\]"'`@]/g, " ").split(/[\s./:-]+/).filter(word => /\w/.test(word));
  const last = words.at(-1);
  if (last && last.length >= 3) return last;
  return [...words].sort((a, b) => b.length - a.length)[0] ?? name;
}

/**
 * Whether a draft is fit to publish: each level uses the API itself, has no duplicate paths, Hard is one file, and
 * Complex is a real project of at least two files. Returns the reason it is not, or null.
 */
export function checkExamples(name: string, draft: ApiExamplesDraft): string | null {
  const word = apiWord(name).toLowerCase();
  for (const id of ["hard", "complex"] as const) {
    const example = draft[id];
    const paths = example.files.map(f => f.path);
    if (new Set(paths).size !== paths.length) return `${id}: duplicate file paths`;
    if (!example.files.some(f => f.code.toLowerCase().includes(word))) return `${id}: does not use ${name}`;
    if (example.files.some(f => /\.\.\.\s*(rest of|more|etc)|TODO|your code here/i.test(f.code))) return `${id}: unfinished code`;
  }
  if (draft.complex.files.length < 2) return "complex: fewer than two files";
  if (draft.hard.files.length > 2) return "hard: more than two files";
  return null;
}

