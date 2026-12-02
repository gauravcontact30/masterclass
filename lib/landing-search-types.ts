/** /api/landing/search-index: the dashboard Search page's handbook topics, compact: each topic is [name, category index, handbook index]. */
export type LandingSearchIndex = {
  handbooks: { title: string; logo: string | null; topics: number }[];
  categories: string[];
  topics: [string, number, number][];
};

/** /api/landing/api-index: every API name in the reference, compact: each entry is [name, kind index, package index, status index]. */
export type LandingApiIndex = {
  packages: string[];
  kinds: string[];
  statuses: string[];
  entries: [string, number, number, number][];
};
