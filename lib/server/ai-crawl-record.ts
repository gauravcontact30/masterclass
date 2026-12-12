import type { NextFetchEvent, NextRequest } from "next/server";
import { classifyCrawler, crawlPath, isCountedCrawlPath } from "@/lib/ai-crawlers";

/**
 * Counts a request from an AI crawler or link-preview bot in Supabase (ai_crawler_daily via record_ai_crawl,
 * migration 0068), for Promotional Tracking's AI visibility. Called by proxy.ts for every matched request; people and
 * other bots return at once. Never awaited: the write runs after the response through event.waitUntil, so a crawler's
 * page is never slowed down, and a failure (or the function missing before the migration) is dropped quietly.
 *
 * One plain PostgREST call rather than the supabase-js client: the proxy runs on every request and needs nothing else.
 * Agents are identified by user agent, which a client can imitate; the counts are a visibility signal, not an audit.
 */
export function recordAiCrawl(request: NextRequest, event: NextFetchEvent): void {
  if (request.method !== "GET" && request.method !== "HEAD") return;
  const agent = classifyCrawler(request.headers.get("user-agent"));
  if (!agent) return;
  const { pathname } = request.nextUrl;
  if (!isCountedCrawlPath(pathname)) return;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return;
  const write = fetch(`${url}/rest/v1/rpc/record_ai_crawl`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=minimal" },
    body: JSON.stringify({ p_platform: agent.platform, p_agent: agent.agent, p_kind: agent.kind, p_path: crawlPath(pathname) }),
    signal: AbortSignal.timeout(3000),
  }).then(response => {
    // 404: migration 0068 is not applied yet (no function to call).
    if (!response.ok && response.status !== 404) console.error("ai_crawl_record_failed", response.status);
  }).catch(() => { /* network: the count is lost, the page is not */ });
  event.waitUntil(write);
}
