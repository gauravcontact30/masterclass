import type { StudioExample } from "./types";

/*
 * One API in the landing API Studio's explorer (/api/landing/api-reference/[pkg]): the official card written from the
 * project's documentation ("official"), the hand-written reference ("reference"), or only its name and kind ("name").
 */
export type ExplorerEntry = {
  name: string; kind: string; status: string; origin: "official" | "reference" | "name";
  summary?: string; explanation?: string; syntax?: string;
  parameters?: { name: string; type: string; description: string }[];
  returns?: string;
  example?: { title: string; code: string; language: string; explanation: string };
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
export type ExplorerPayload = { id: string; name: string; entries: ExplorerEntry[]; member: boolean; reason: "signin_required" | "subscription_required" | null; free: number };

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
