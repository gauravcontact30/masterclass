/** @jest-environment node */
import { AI_PLATFORMS, classifyPlatform, derivedRates, PLATFORMS, PLATFORM_METRICS, utmLink } from "@/lib/promotions";
import { classifyCrawler, crawlPath, crawlReport, isCountedCrawlPath, type CrawlRow } from "@/lib/ai-crawlers";

/* Promotional Tracking: Reddit, Discord, DEV, X and AI visibility for ChatGPT, Claude, Gemini and Perplexity (2026-12-12). */

describe("visits from the new platforms are attributed", () => {
  test.each([
    [{ utm_source: "chatgpt.com", referrer_host: null }, "chatgpt"],
    [{ utm_source: null, referrer_host: "chatgpt.com" }, "chatgpt"],
    [{ utm_source: null, referrer_host: "chat.openai.com" }, "chatgpt"],
    [{ utm_source: null, referrer_host: "claude.ai" }, "claude"],
    [{ utm_source: "claude.com", referrer_host: null }, "claude"],
    [{ utm_source: null, referrer_host: "gemini.google.com" }, "gemini"],
    [{ utm_source: null, referrer_host: "www.perplexity.ai" }, "perplexity"],
    [{ utm_source: null, referrer_host: "out.reddit.com" }, "reddit"],
    [{ utm_source: null, referrer_host: "old.reddit.com" }, "reddit"],
    [{ utm_source: "reddit", referrer_host: null }, "reddit"],
    [{ utm_source: null, referrer_host: "discord.com" }, "discord"],
    [{ utm_source: "discord", referrer_host: null }, "discord"],
    [{ utm_source: null, referrer_host: "dev.to" }, "devto"],
    [{ utm_source: "dev.to", referrer_host: null }, "devto"],
    [{ utm_source: null, referrer_host: "t.co" }, "x"],
  ] as const)("%o → %s", (visit, platform) => expect(classifyPlatform(visit)).toBe(platform));

  test("Gemini is never mistaken for Google Search, and Google Search still is", () => {
    expect(classifyPlatform({ utm_source: null, referrer_host: "gemini.google.com" })).toBe("gemini");
    expect(classifyPlatform({ utm_source: null, referrer_host: "www.google.com" })).toBe("google_search");
  });

  test("lookalike hosts and a bare 'dev' tag are not attributed", () => {
    expect(classifyPlatform({ utm_source: null, referrer_host: "notreddit.com" })).toBeNull();
    expect(classifyPlatform({ utm_source: null, referrer_host: "devto.example.com" })).toBeNull();
    expect(classifyPlatform({ utm_source: "dev", referrer_host: null })).toBeNull();
  });

  test("tracked links carry each platform's source and medium", () => {
    const params = (platform: Parameters<typeof utmLink>[1], format: Parameters<typeof utmLink>[2] = "post") => Object.fromEntries(new URL(utmLink("https://example.com/learn", platform, format, "Launch Week")).searchParams);
    expect(params("devto", "article")).toEqual({ utm_source: "devto", utm_medium: "blog", utm_campaign: "launch-week" });
    expect(params("reddit", "thread")).toMatchObject({ utm_source: "reddit", utm_medium: "community" });
    expect(params("discord", "server")).toMatchObject({ utm_source: "discord", utm_medium: "community" });
    expect(params("perplexity", "ai_answer")).toMatchObject({ utm_source: "perplexity", utm_medium: "ai" });
    // Every built link is attributed back to its own platform.
    for (const platform of PLATFORMS.filter(p => p !== "other" && p !== "google_search")) {
      const query = new URL(utmLink("https://example.com/", platform, "post", "c")).searchParams;
      expect(classifyPlatform({ utm_source: query.get("utm_source"), utm_medium: query.get("utm_medium"), referrer_host: null })).toBe(platform);
    }
  });

  test("AI visibility checks give mention and citation rates", () => {
    expect(AI_PLATFORMS.every(platform => PLATFORM_METRICS[platform].map(d => d.key).join() === "prompts_tested,mentions,citations")).toBe(true);
    expect(derivedRates("chatgpt", { prompts_tested: 20, mentions: 5, citations: 2 }, 0).map(r => [r.label, r.value])).toEqual([["Mention rate", 0.25], ["Citation rate", 0.1]]);
    expect(derivedRates("claude", {}, 0).map(r => r.value)).toEqual([null, null]);
  });
});

describe("AI crawlers and link previews", () => {
  test.each([
    ["Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; ChatGPT-User/1.0; +https://openai.com/bot", { platform: "chatgpt", agent: "ChatGPT-User", kind: "user" }],
    ["Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko); compatible; OAI-SearchBot/1.0; +https://openai.com/searchbot", { platform: "chatgpt", agent: "OAI-SearchBot", kind: "search" }],
    ["Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; GPTBot/1.2; +https://openai.com/gptbot)", { platform: "chatgpt", agent: "GPTBot", kind: "training" }],
    ["Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; ClaudeBot/1.0; +claudebot@anthropic.com)", { platform: "claude", agent: "ClaudeBot", kind: "training" }],
    ["Mozilla/5.0 (compatible; Claude-User/1.0; +Claude-User@anthropic.com)", { platform: "claude", agent: "Claude-User", kind: "user" }],
    ["Mozilla/5.0 (compatible; Claude-SearchBot/1.0)", { platform: "claude", agent: "Claude-SearchBot", kind: "search" }],
    ["Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; PerplexityBot/1.0; +https://perplexity.ai/perplexitybot)", { platform: "perplexity", agent: "PerplexityBot", kind: "search" }],
    ["Mozilla/5.0 AppleWebKit/537.36 (KHTML, like Gecko; compatible; Perplexity-User/1.0; +https://perplexity.ai/perplexity-user)", { platform: "perplexity", agent: "Perplexity-User", kind: "user" }],
    ["Mozilla/5.0 (compatible; Google-CloudVertexBot)", { platform: "gemini", agent: "Google-CloudVertexBot", kind: "search" }],
    ["Mozilla/5.0 (compatible; Discordbot/2.0; +https://discordapp.com)", { platform: "discord", agent: "Discordbot", kind: "preview" }],
    ["Mozilla/5.0 (compatible; redditbot/1.0; +http://www.reddit.com/feedback)", { platform: "reddit", agent: "redditbot", kind: "preview" }],
    ["Twitterbot/1.0", { platform: "x", agent: "Twitterbot", kind: "preview" }],
  ])("%s", (ua, expected) => expect(classifyCrawler(ua)).toEqual(expected));

  test("people, search engines and unknown bots are not counted", () => {
    expect(classifyCrawler("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36")).toBeNull();
    expect(classifyCrawler("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")).toBeNull();
    expect(classifyCrawler("")).toBeNull();
    expect(classifyCrawler(null)).toBeNull();
  });

  test("only pages are counted, by path without the query", () => {
    expect(isCountedCrawlPath("/learn/react")).toBe(true);
    expect(isCountedCrawlPath("/robots.txt")).toBe(true);
    expect(isCountedCrawlPath("/llms.txt")).toBe(true);
    for (const path of ["/_next/static/chunks/a.js", "/api/track", "/super-admin", "/images/hero.webp", "/logo.svg"]) expect(isCountedCrawlPath(path)).toBe(false);
    expect(crawlPath("/learn?x=1#top")).toBe("/learn");
    expect(crawlPath("/" + "a".repeat(400))).toHaveLength(300);
  });

  test("the report sums daily counters per platform, kind, agent and page", () => {
    const row = (day: string, platform: string, agent: string, kind: string, path: string, hits: number, last = `${day}T10:00:00Z`): CrawlRow => ({ day, platform, agent, kind, path, hits, last_seen: last });
    const report = crawlReport([
      row("2026-12-10", "chatgpt", "OAI-SearchBot", "search", "/learn", 4),
      row("2026-12-11", "chatgpt", "ChatGPT-User", "user", "/learn", 2, "2026-12-11T12:00:00Z"),
      row("2026-12-11", "chatgpt", "GPTBot", "training", "/compare", 10),
      row("2026-12-11", "claude", "ClaudeBot", "training", "/learn", 3),
      row("2026-12-11", "discord", "Discordbot", "preview", "/tech-buzz/post", 5),
      row("2026-12-11", "unknown", "Bot", "search", "/x", 99),
    ]);
    expect(report.totals).toEqual({ hits: 24, pages: 3, aiPages: 2, training: 13, search: 4, user: 2, preview: 5 });
    const chatgpt = report.platforms.find(p => p.platform === "chatgpt")!;
    expect(chatgpt).toMatchObject({ hits: 16, pages: 2, byKind: { search: 4, user: 2, training: 10, preview: 0 }, lastSeen: "2026-12-11T12:00:00Z" });
    expect(chatgpt.agents.map(a => a.agent)).toEqual(["GPTBot", "OAI-SearchBot", "ChatGPT-User"]);
    expect(report.topPages[0]).toEqual({ path: "/compare", hits: 10, platforms: ["chatgpt"] });
    expect(report.topPages.find(p => p.path === "/learn")).toEqual({ path: "/learn", hits: 9, platforms: ["chatgpt", "claude"] });
    expect(report.daily).toEqual([{ day: "2026-12-10", hits: 4 }, { day: "2026-12-11", hits: 20 }]);
    // Every tracked platform is listed, with zeros when nothing was seen.
    expect(report.platforms.map(p => p.platform)).toEqual(["chatgpt", "claude", "gemini", "perplexity", "reddit", "discord", "x"]);
    expect(report.platforms.find(p => p.platform === "gemini")).toMatchObject({ hits: 0, lastSeen: null });
  });
});
