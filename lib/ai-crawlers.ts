import type { Platform } from "./promotions";

/*
 * AI visibility and link-share signals from the requests themselves (user request 2026-12-12, Promotional Tracking).
 * The proxy (proxy.ts) counts every request from these agents per day, platform, agent and page in Supabase
 * (table ai_crawler_daily, function record_ai_crawl, migration 0068); /api/super-admin/promotions reports them.
 *
 * Kinds, as each vendor documents its agents:
 *  - training: a crawler that collects pages for model training (GPTBot, ClaudeBot);
 *  - search: a crawler that indexes pages so the engine can cite them in answers (OAI-SearchBot, Claude-SearchBot, PerplexityBot);
 *  - user: a fetch made live because a person asked the assistant about the page (ChatGPT-User, Claude-User, Perplexity-User);
 *  - preview: a link preview, fetched when someone posts the URL in a message or post (Discordbot, redditbot, Twitterbot).
 *    A preview is a share, not a visit: nobody has clicked yet.
 * Gemini mostly reads pages through Googlebot, which cannot be told apart from Google Search's crawling, so its count
 * covers only Google's AI-specific agents and understates how often Gemini reads the site. DEV (dev.to) fetches no
 * preview of its own.
 */
export type CrawlKind = "training" | "search" | "user" | "preview";
export const CRAWL_KINDS: readonly CrawlKind[] = ["search", "user", "training", "preview"];
export const CRAWL_KIND_LABEL: Record<CrawlKind, string> = { search: "Search indexing", user: "Fetched for a user", training: "Training crawl", preview: "Link previews (shares)" };
export type CrawlPlatform = Extract<Platform, "chatgpt" | "claude" | "gemini" | "perplexity" | "discord" | "reddit" | "x">;
export type CrawlAgent = { platform: CrawlPlatform; agent: string; kind: CrawlKind };

/** Most specific first: "ChatGPT-User" must not match a looser rule, and user agents carry several product tokens. */
const AGENTS: { pattern: RegExp; platform: CrawlPlatform; agent: string; kind: CrawlKind }[] = [
  { pattern: /ChatGPT-User/i, platform: "chatgpt", agent: "ChatGPT-User", kind: "user" },
  { pattern: /OAI-SearchBot/i, platform: "chatgpt", agent: "OAI-SearchBot", kind: "search" },
  { pattern: /GPTBot/i, platform: "chatgpt", agent: "GPTBot", kind: "training" },
  { pattern: /Claude-User/i, platform: "claude", agent: "Claude-User", kind: "user" },
  { pattern: /Claude-SearchBot/i, platform: "claude", agent: "Claude-SearchBot", kind: "search" },
  { pattern: /Claude-Web/i, platform: "claude", agent: "Claude-Web", kind: "user" },
  { pattern: /ClaudeBot/i, platform: "claude", agent: "ClaudeBot", kind: "training" },
  { pattern: /anthropic-ai/i, platform: "claude", agent: "anthropic-ai", kind: "training" },
  { pattern: /Perplexity-User/i, platform: "perplexity", agent: "Perplexity-User", kind: "user" },
  { pattern: /PerplexityBot/i, platform: "perplexity", agent: "PerplexityBot", kind: "search" },
  { pattern: /Google-CloudVertexBot/i, platform: "gemini", agent: "Google-CloudVertexBot", kind: "search" },
  { pattern: /Gemini-Deep-Research/i, platform: "gemini", agent: "Gemini-Deep-Research", kind: "user" },
  { pattern: /Discordbot/i, platform: "discord", agent: "Discordbot", kind: "preview" },
  { pattern: /redditbot/i, platform: "reddit", agent: "redditbot", kind: "preview" },
  { pattern: /Twitterbot/i, platform: "x", agent: "Twitterbot", kind: "preview" },
];

/** The AI agent or link-preview bot behind a user agent; null for people and every other crawler. */
export function classifyCrawler(userAgent: string | null | undefined): CrawlAgent | null {
  if (!userAgent) return null;
  for (const { pattern, platform, agent, kind } of AGENTS) if (pattern.test(userAgent)) return { platform, agent, kind };
  return null;
}

/** The page a crawl is counted against: the path only, no query string, at most 300 characters. */
export const crawlPath = (pathname: string) => (pathname.split(/[?#]/)[0] || "/").slice(0, 300);

/** Requests that say nothing about the site's pages: build assets, images, the API and the admin console. */
export const isCountedCrawlPath = (pathname: string) =>
  !/^\/(?:_next|api|super-admin|images|fonts|favicon)(?:\/|$)/.test(pathname) && !/\.(?:js|css|map|png|jpe?g|gif|webp|avif|svg|ico|woff2?|ttf|mp4|webm)$/i.test(pathname);

export type CrawlRow = { day: string; platform: string; agent: string; kind: string; path: string; hits: number; last_seen: string };
export type CrawlPlatformStats = { platform: CrawlPlatform; hits: number; pages: number; byKind: Record<CrawlKind, number>; agents: { agent: string; kind: CrawlKind; hits: number }[]; lastSeen: string | null };
export type CrawlReport = {
  /** False before migration 0068: the table is missing and nothing is counted yet. */
  available: boolean;
  /** `pages`: distinct pages any agent requested; `aiPages`: those an AI agent (not a link preview) requested. */
  totals: { hits: number; pages: number; aiPages: number } & Record<CrawlKind, number>;
  platforms: CrawlPlatformStats[];
  topPages: { path: string; hits: number; platforms: CrawlPlatform[] }[];
  daily: { day: string; hits: number }[];
};

const PLATFORM_ORDER: CrawlPlatform[] = ["chatgpt", "claude", "gemini", "perplexity", "reddit", "discord", "x"];
const asKind = (kind: string): CrawlKind => (CRAWL_KINDS as readonly string[]).includes(kind) ? kind as CrawlKind : "training";
const zeroKinds = (): Record<CrawlKind, number> => ({ training: 0, search: 0, user: 0, preview: 0 });

/** Daily counter rows summed for the report: per platform (by kind and agent), the most-read pages and a daily series. */
export function crawlReport(rows: CrawlRow[], available = true): CrawlReport {
  const platforms = new Map<CrawlPlatform, { hits: number; pages: Set<string>; byKind: Record<CrawlKind, number>; agents: Map<string, { agent: string; kind: CrawlKind; hits: number }>; lastSeen: string | null }>();
  const pages = new Map<string, { hits: number; platforms: Set<CrawlPlatform> }>(), days = new Map<string, number>(), allPages = new Set<string>(), aiPages = new Set<string>();
  const totals = { hits: 0, pages: 0, aiPages: 0, ...zeroKinds() };
  for (const row of rows) {
    if (!(PLATFORM_ORDER as string[]).includes(row.platform)) continue;
    const platform = row.platform as CrawlPlatform, kind = asKind(row.kind), hits = Math.max(0, Number(row.hits) || 0);
    const entry = platforms.get(platform) ?? { hits: 0, pages: new Set(), byKind: zeroKinds(), agents: new Map(), lastSeen: null };
    entry.hits += hits; entry.pages.add(row.path); entry.byKind[kind] += hits;
    const agent = entry.agents.get(row.agent) ?? { agent: row.agent, kind, hits: 0 }; agent.hits += hits; entry.agents.set(row.agent, agent);
    if (!entry.lastSeen || row.last_seen > entry.lastSeen) entry.lastSeen = row.last_seen;
    platforms.set(platform, entry);
    const page = pages.get(row.path) ?? { hits: 0, platforms: new Set() }; page.hits += hits; page.platforms.add(platform); pages.set(row.path, page);
    days.set(row.day, (days.get(row.day) ?? 0) + hits);
    allPages.add(row.path); if (kind !== "preview") aiPages.add(row.path);
    totals.hits += hits; totals[kind] += hits;
  }
  totals.pages = allPages.size; totals.aiPages = aiPages.size;
  return {
    available, totals,
    platforms: PLATFORM_ORDER.map(platform => {
      const entry = platforms.get(platform);
      return { platform, hits: entry?.hits ?? 0, pages: entry?.pages.size ?? 0, byKind: entry?.byKind ?? zeroKinds(), lastSeen: entry?.lastSeen ?? null,
        agents: [...(entry?.agents.values() ?? [])].sort((a, b) => b.hits - a.hits || a.agent.localeCompare(b.agent)) };
    }),
    topPages: [...pages].map(([path, page]) => ({ path, hits: page.hits, platforms: PLATFORM_ORDER.filter(p => page.platforms.has(p)) })).sort((a, b) => b.hits - a.hits || a.path.localeCompare(b.path)).slice(0, 25),
    daily: [...days].map(([day, hits]) => ({ day, hits })).sort((a, b) => a.day.localeCompare(b.day)),
  };
}
