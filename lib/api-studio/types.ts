/*
 * API Studio (user request 2026-12-02): the landing API Docs section's in-depth view of a technology's headline APIs.
 * For each API: the complete syntax, every parameter with its type, the return type, and three real examples (Simple,
 * Hard, Complex), the Complex one a small project shown file by file in a light, Xcode-style editor.
 * Facts follow each project's official documentation (LangChain-family signatures checked against the Docs by
 * LangChain reference, Next.js against the docs bundled with next 16). Content lives in ./ai.ts, ./web.ts and
 * ./python.ts, loaded on demand (./index.ts), so the landing page ships none of it until a visitor opens the studio.
 */
export type StudioLang = "ts" | "tsx" | "py" | "bash" | "json" | "http";
export type StudioFile = { path: string; lang: StudioLang; code: string };
export type StudioExample = {
  title: string; summary: string; files: StudioFile[];
  /** The command that runs it, and what it prints. */
  run?: string; output?: string;
};
export type StudioParam = { name: string; type: string; required: boolean; default?: string; description: string };
export type StudioApi = {
  name: string;
  /** function, class, hook, decorator, method, directive, endpoint, ... */
  kind: string;
  summary: string;
  /** Its core features, pointwise (./features.ts, merged in by ./content.ts). */
  features?: string[];
  importLine?: string;
  /** The complete signature, as the library declares it. */
  syntax: string; syntaxLang: StudioLang;
  params: StudioParam[];
  returns: { type: string; description: string };
  throws?: string[];
  notes?: string[];
  examples: { simple: StudioExample; hard: StudioExample; complex: StudioExample };
  /** Members only: sent to a non-member as its name, kind and summary (lib/server/api-studio-access.ts). */
  locked?: boolean;
  /** Levels a non-member sees only as a lock: their titles, no files (user rule 2026-12-04: Simple is free). */
  lockedLevels?: ExampleLevel[];
};
export type StudioTech = { id: string; apis: StudioApi[] };
export type ExampleLevel = keyof StudioApi["examples"];
