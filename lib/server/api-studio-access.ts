import "server-only";
import type { ApiPackage } from "@/lib/api-docs";
import type { ExplorerEntry } from "@/lib/api-studio/explorer";
import type { StudioApi, StudioTech } from "@/lib/api-studio/types";
import { studyBuddyAccess } from "./subscription-access";
import { freeApiNames } from "./api-previews";

/*
 * What a visitor may read in the landing API Studio (user request 2026-12-02: "make only few API details free ... and
 * the rest locked until buying subscription"). Members (a signed-in account on a paid plan, or a super admin: the same
 * rule as Study Buddy) get everything. Everyone else gets one API in full per package/module accordion (user request
 * 2026-12-09; lib/server/api-previews.ts freeApiNames) and the first deep dive; every other API arrives as its name and kind only, so locked content
 * never reaches the browser.
 */
export type StudioViewer = { member: boolean; reason: "signin_required" | "subscription_required" | null };
export async function studioViewer(): Promise<StudioViewer> {
  try {
    const access = await studyBuddyAccess();
    return access.access ? { member: true, reason: null } : { member: false, reason: access.reason };
  } catch {
    return { member: false, reason: "signin_required" };
  }
}

/** The names a non-member can open in full: one per accordion, the same everywhere API Docs lists them. */
export const freeExplorerNames = (pkg: ApiPackage): Set<string> => freeApiNames(pkg);

/** A locked explorer entry: its name, kind and status, nothing else. */
export const lockedEntry = ({ name, kind, status, module, path }: ExplorerEntry): ExplorerEntry => ({ name, kind, status, ...(module ? { module } : {}), ...(path ? { path } : {}), origin: "name", locked: true });

/** How many deep dives a non-member can open per technology. */
export const FREE_DEEP_DIVES = 1;
/** A locked deep dive: its name, kind and one-line summary, with no syntax, parameters or examples. */
export const lockedApi = (api: StudioApi): StudioApi => ({
  name: api.name, kind: api.kind, summary: api.summary, syntax: "", syntaxLang: api.syntaxLang, params: [], returns: { type: "", description: "" }, locked: true,
  examples: { simple: { title: "", summary: "", files: [] }, hard: { title: "", summary: "", files: [] }, complex: { title: "", summary: "", files: [] } },
});
/**
 * What a non-member reads of an API's examples (user rule 2026-12-04: "only one code example in Simple tab must be
 * unlocked ... and rest must be locked"): the Simple level in full; Hard and Complex keep their titles, so the page
 * says what they hold, but no files.
 */
export const LOCKED_LEVELS = ["hard", "complex"] as const;
export const simpleOnly = (api: StudioApi): StudioApi => ({
  ...api, lockedLevels: [...LOCKED_LEVELS],
  examples: { simple: api.examples.simple, hard: { title: api.examples.hard.title, summary: api.examples.hard.summary, files: [] }, complex: { title: api.examples.complex.title, summary: api.examples.complex.summary, files: [] } },
});
export const studioFor = (tech: StudioTech, member: boolean): StudioTech =>
  member ? tech : { ...tech, apis: tech.apis.map((api, i) => (i < FREE_DEEP_DIVES ? simpleOnly(api) : lockedApi(api))) };
/** A free explorer entry for a non-member: its Simple example only; Hard and Complex, when written, are locked. */
export const explorerSimpleOnly = ({ examples, ...entry }: ExplorerEntry): ExplorerEntry =>
  examples ? { ...entry, lockedLevels: [...LOCKED_LEVELS] } : entry;
