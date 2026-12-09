import type { MetadataRoute } from "next";
import { isIndexable, siteUrl } from "@/lib/seo";

/** Never crawled by anyone: API endpoints and the sign-in callback. */
const PRIVATE = ["/api/", "/auth/"];
/**
 * AI answer engines and AI search assistants, named one by one (GEO, 2026-12-06). A crawler that finds a group for its
 * own name reads only that group, so each repeats the private paths. Naming them says plainly that the site welcomes
 * them, and keeps them allowed if the "*" group is ever narrowed. Google-Extended and Applebot-Extended are not crawlers:
 * they are the switches for Gemini and Apple Intelligence answers using pages Googlebot and Applebot already fetch.
 */
const AI_AGENTS = [
  "GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User",
  "Google-Extended", "Applebot-Extended", "Bingbot", "DuckAssistBot", "meta-externalagent", "Amazonbot", "MistralAI-User", "cohere-ai",
  // Added 2026-12-09: Common Crawl (the open corpus most language models learn from), Apple's and Google's other
  // fetchers, and the You.com and Phind answer engines.
  "CCBot", "Applebot", "GoogleOther", "meta-externalfetcher", "YouBot", "PhindBot",
];

export default function robots(): MetadataRoute.Robots {
  if (!isIndexable()) return { rules: { userAgent: "*", disallow: "/" } };
  // Leave noindex pages crawlable so search engines can read their directives.
  // The API reference (~3,000 short pages) has its own sitemap, so Search Console reports its indexing apart from the rest.
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: PRIVATE }, { userAgent: AI_AGENTS, allow: "/", disallow: PRIVATE }],
    sitemap: ["/sitemap.xml", "/api-reference/sitemap.xml"].map(path => new URL(path, siteUrl()).href),
  };
}
