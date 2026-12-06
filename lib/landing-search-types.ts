/** /api/landing/api-index: every API name in the reference, compact: each entry is [name, kind index, package index, status index]. */
export type LandingApiIndex = {
  packages: string[];
  kinds: string[];
  statuses: string[];
  entries: [string, number, number, number][];
};
