import type { StudioExample } from "./types";

/*
 * One API in the landing API Studio's explorer (/api/landing/api-reference/[pkg]): the official card written from the
 * project's documentation ("official"), the hand-written reference ("reference"), or only its name and kind ("name").
 */
export type ExplorerEntry = {
  name: string; kind: string; status: string; origin: "official" | "reference" | "name";
  /** The package/module heading it is listed under (lib/api-modules.ts); kept for locked entries too. */
  module?: string;
  /** Where it is imported from and its fully qualified name (lib/api-paths.ts), for the info icon; kept for locked entries too. */
  path?: { from: string; full: string };
  summary?: string; explanation?: string; syntax?: string;
  parameters?: { name: string; type: string; description: string }[];
  returns?: string;
  /** `file`: the editor tab's name when the code is not the technology's own language (a YAML template, a shell command). */
  example?: { title: string; code: string; language: string; explanation: string; file?: string };
  /** What a reader typically changes in the example (lib/api-starter-examples.ts). */
  adjust?: string[];
  /** The Hard and Complex levels beside `example` (the Simple one), once written (lib/api-studio/example-levels.ts). */
  examples?: { hard: StudioExample; complex: StudioExample };
  useCases?: { title: string; scenario: string }[];
  keyPoints?: string[]; gotchas?: string[]; since?: string; related?: string[];
  source?: { title: string; host: string }; checkedAt?: string;
  /** Members only: a non-member receives the name, kind and status (lib/server/api-studio-access.ts). */
  locked?: boolean;
  /** Example levels written but withheld from a non-member: Hard and Complex (Simple is free). */
  lockedLevels?: ("hard" | "complex")[];
};
/** `member` false: only the free APIs are complete; `reason` says what unlocks the rest. */
export type ExplorerPayload = { id: string; name: string; entries: ExplorerEntry[]; member: boolean; reason: "signin_required" | "subscription_required" | null; free: number;
  /** Module headings in display order, and the technology's API_CATEGORIES id for the accordions' tint. */
  modules?: string[]; category?: string;
  /** Each heading's own module path, for its info icon. */
  headingPaths?: Record<string, string>;
  /** The language its import lines are written in (lib/api-paths.ts importLang). */
  lang?: string };

/** The editor language for an example's language label. */
export function studioLang(language: string | undefined): "ts" | "tsx" | "py" | "bash" | "json" | "http" {
  const l = (language ?? "").toLowerCase();
  if (/^(py|python)/.test(l)) return "py";
  if (/tsx|jsx/.test(l)) return "tsx";
  if (/^(sh|bash|shell|zsh|console)/.test(l)) return "bash";
  if (l === "json") return "json";
  if (l === "http") return "http";
  return "ts";
}
