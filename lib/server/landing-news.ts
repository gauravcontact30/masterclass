import "server-only";
import { after } from "next/server";
import { readStored, writeStored } from "./site-store";
import { NEWS_COVER_SCENES, NEWS_COVER_STYLE } from "@/lib/news-covers";
import {
  siAccenture, siAirbnb, siAnthropic, siApple, siAtlassian, siCisco, siClaude, siCloudflare, siDatabricks, siDeepmind, siGithub, siGoldmansachs,
  siGoogle, siGooglegemini, siHuggingface, siInfosys, siIntel, siLangchain, siMeta, siMistralai, siN8n, siNetflix, siNextdotjs, siNvidia, siPaypal,
  siPaytm, siPerplexity, siPhonepe, siRazorpay, siReact, siSamsung, siShopify, siSnowflake, siSpacex, siSpotify, siStripe, siSwiggy, siTata, siTesla,
  siUber, siVercel, siWipro, siX, siZoho, siZomato, type SimpleIcon,
} from "simple-icons";
import { providerConfigured, providerModel } from "./ai-providers";
import { NEWS_EXTRA, NEWS_PER_SLIDE, NEWS_REFRESH_DAYS, NEWS_SLIDES, QUESTIONS_PER_SLIDE, newsEdition, type InterviewAsk, type LandingNews, type NewsLogo, type NewsSlideData, type NewsSlideId, type NewsStory } from "@/lib/landing-news";
import { DEFAULT_LANDING_NEWS } from "@/lib/landing-news-fallback";

/*
 * Fills the landing page's "Fresh in tech" slides with each edition's stories. Stories are searched live through the
 * Vercel AI Gateway (its Perplexity Search tool, written up by the gateway's text model), or straight from Perplexity
 * (sonar) when the gateway is not configured or fails.
 * Every story must link to a page the search actually returned: an item whose URL is not among the search results
 * is dropped rather than shown with a link that may not exist.
 * The finished set is kept in Supabase Storage (lib/server/site-store.ts), shared by every server instance and surviving
 * deploys and restarts, so a visitor never waits for the searches. A new edition starts every NEWS_REFRESH_DAYS days
 * (newsEdition in lib/landing-news.ts); app/api/cron/news-refresh (refreshNews) rebuilds the set when one starts and
 * paints each slide a new cover from its lead story through the gateway; a slide whose new search comes back empty
 * keeps its previous stories and cover.
 */
const ENDPOINT = "https://api.perplexity.ai/chat/completions";
// One search with the learning notes takes ~10 s, several at once take longer.
const TIMEOUT_MS = 50_000;

/** Companies a story or interview report may name. A simple-icons mark where one exists, else a monogram. */
const BRANDS: Record<string, SimpleIcon | { hex: string }> = {
  Anthropic: siAnthropic, Claude: siClaude, OpenAI: { hex: "000000" }, Google: siGoogle, "Google DeepMind": siDeepmind, Gemini: siGooglegemini,
  Microsoft: { hex: "5E5E5E" }, Amazon: { hex: "FF9900" }, AWS: { hex: "FF9900" }, Meta: siMeta, Apple: siApple, Nvidia: siNvidia, Tesla: siTesla,
  SpaceX: siSpacex, xAI: siX, X: siX, LangChain: siLangchain, n8n: siN8n, Vercel: siVercel, "Next.js": siNextdotjs, React: siReact, Netflix: siNetflix,
  Uber: siUber, Airbnb: siAirbnb, Stripe: siStripe, Shopify: siShopify, Spotify: siSpotify, Cloudflare: siCloudflare, Databricks: siDatabricks,
  Snowflake: siSnowflake, GitHub: siGithub, "Hugging Face": siHuggingface, "Mistral AI": siMistralai, Perplexity: siPerplexity, Samsung: siSamsung,
  Intel: siIntel, Cisco: siCisco, Atlassian: siAtlassian, PayPal: siPaypal, "Goldman Sachs": siGoldmansachs, Flipkart: { hex: "2874F0" },
  Swiggy: siSwiggy, Zomato: siZomato, Paytm: siPaytm, PhonePe: siPhonepe, Razorpay: siRazorpay, Zoho: siZoho, Infosys: siInfosys, TCS: siTata,
  Wipro: siWipro, Accenture: siAccenture, LinkedIn: { hex: "0A66C2" }, Salesforce: { hex: "00A1E0" }, Oracle: { hex: "C74634" }, IBM: { hex: "1F70C1" },
  Adobe: { hex: "FA0F00" }, Walmart: { hex: "0071CE" }, "JPMorgan Chase": { hex: "005EB8" },
};
const BRAND_NAMES = Object.keys(BRANDS);
const ALIASES: Record<string, string> = { "amazon web services": "AWS", "google ai": "Google", "deepmind": "Google DeepMind", "tata consultancy services": "TCS", "jp morgan": "JPMorgan Chase", "jpmorgan": "JPMorgan Chase", "facebook": "Meta", "grok": "xAI", "openai inc": "OpenAI" };

export function brandLogo(name: string | null | undefined): NewsLogo | null {
  const clean = name?.trim();
  if (!clean || /^(other|none|unknown|n\/a)$/i.test(clean)) return null;
  const key = BRAND_NAMES.find(brand => brand.toLowerCase() === clean.toLowerCase()) ?? ALIASES[clean.toLowerCase()];
  if (!key) return { name: clean.slice(0, 40), hex: "73726C", path: null };
  const brand = BRANDS[key];
  return { name: key, hex: brand.hex, path: "path" in brand ? brand.path : null };
}

/** What each slide asks for. The questions slides ask for interview reports instead of news. */
const BRIEFS: Record<NewsSlideId, string> = {
  "ai-labs": "AI developer news from Anthropic (Claude, Claude Code), OpenAI, Google (Gemini, Google AI) and Microsoft (Copilot, Azure AI): model and tool launches, API changes and developer features. Cover at least three of these companies.",
  agentic: "Agentic AI: AI agents, the Model Context Protocol, LangChain, LangGraph, LangSmith and n8n releases, and agent frameworks or patterns that developers can use.",
  "system-design": "Software system design and architecture: engineering blog posts on scaling, databases, caching, distributed systems, notable outages and postmortems from well-known companies.",
  frontend: "Frontend web development: Next.js 16 releases and features, React 19 and later, Zustand, and TanStack (Query, Router, Start, Table) releases.",
  aws: "Amazon Web Services announcements for popular services such as Lambda, S3, EC2, DynamoDB, ECS, EKS, Bedrock, SageMaker, CloudFront and RDS.",
  musk: "Elon Musk's AI and space ventures: Grok (xAI, now SpaceX's AI division), Tesla's AI and autonomy work, Optimus, SpaceX launches, Starship and Starlink.",
  "amazon-ai": "Amazon and artificial intelligence: Alexa+, Alexa for Shopping (formerly Rufus), Amazon Nova models, Amazon Bedrock, Amazon's AI chips (Trainium) and its AI partnerships.",
  "questions-tech": "core software engineering topics: JavaScript, React, Node.js, system design, SQL and data structures",
  "questions-agentic": "agentic AI and LLM engineering: AI agents, RAG, tool calling, MCP, LangChain/LangGraph, evaluation and guardrails",
  trending: "The biggest technology stories of the last three weeks across AI, AWS, Google, Microsoft, Amazon, OpenAI, Anthropic, Meta, Nvidia and Apple.",
};

type SearchResult = { url: string; date?: string | null; title?: string };
type Reply = { content: string; results: SearchResult[] };

/*
 * Perplexity allows only a few requests at once on this account (a burst of ten gets 429 for most), and Study Buddy
 * shares that allowance. So the news searches queue two at a time, and a rate-limited one waits and tries again.
 */
const IN_FLIGHT = 2, RATE_RETRIES = 4;
let running = 0;
const waiting: (() => void)[] = [];
async function queued<T>(task: () => Promise<T>): Promise<T> {
  if (running >= IN_FLIGHT) await new Promise<void>(resolve => waiting.push(resolve));
  running++;
  try { return await task(); } finally { running--; waiting.shift()?.(); }
}
const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/** The gateway's own allowance is wider than Perplexity's: four slides are searched at once through it. */
const GATEWAY_IN_FLIGHT = 4;
let gatewayRunning = 0;
const gatewayWaiting: (() => void)[] = [];
async function gatewayQueued<T>(task: () => Promise<T>): Promise<T> {
  if (gatewayRunning >= GATEWAY_IN_FLIGHT) await new Promise<void>(resolve => gatewayWaiting.push(resolve));
  gatewayRunning++;
  try { return await task(); } finally { gatewayRunning--; gatewayWaiting.shift()?.(); }
}

/** The JSON object in a model's answer, with or without a code fence or words around it. */
export function jsonIn(text: string): string {
  const start = text.indexOf("{"), end = text.lastIndexOf("}");
  return start >= 0 && end > start ? text.slice(start, end + 1) : text;
}

/** Search results from the gateway's Perplexity Search tool, wherever a step reports them. */
export function gatewayResults(steps: { content: { type: string; output?: unknown }[] }[]): SearchResult[] {
  return steps.flatMap(step => step.content).flatMap(part => {
    if (part.type !== "tool-result") return [];
    const output = part.output as { results?: { url?: unknown; date?: unknown; title?: unknown }[] } | undefined;
    return Array.isArray(output?.results) ? output.results.flatMap(item => typeof item.url === "string"
      ? [{ url: item.url, date: typeof item.date === "string" ? item.date : null, title: typeof item.title === "string" ? item.title : undefined }] : []) : [];
  });
}

/**
 * One search through the AI Gateway: the text model runs the gateway's Perplexity Search (a few queries at most) and
 * answers in the JSON the prompt asks for. Null when the gateway is not configured.
 */
async function askGateway(system: string, prompt: string, schema: object, recency: "day" | "week" | "month" | "year"): Promise<Reply | null> {
  if (!providerConfigured("gateway")) return null;
  // Loaded here, not at the top: the AI SDK is only needed when a set is rebuilt.
  const { gateway, generateText, isStepCount } = await import("ai");
  const result = await gatewayQueued(() => generateText({
    model: gateway(process.env.NEWS_GATEWAY_MODEL || providerModel("gateway")),
    system: `${system} Search with the perplexity_search tool first (two or three focused queries), then answer with one JSON object only, no other text, matching this JSON schema: ${JSON.stringify(schema)}`,
    prompt,
    tools: { perplexity_search: gateway.tools.perplexitySearch({ maxResults: 20, maxTokensPerPage: 768, searchLanguageFilter: ["en"], searchRecencyFilter: recency }) },
    stopWhen: isStepCount(5),
    maxRetries: 1,
    abortSignal: AbortSignal.timeout(TIMEOUT_MS * 2),
  }));
  const results = gatewayResults(result.steps as never);
  if (!results.length) throw new Error("gateway search returned no results");
  return { content: jsonIn(result.text), results };
}

/** Through the AI Gateway when it is set up, else (or when it fails) straight from Perplexity. */
async function ask(system: string, prompt: string, schema: object, recency: "day" | "week" | "month" | "year"): Promise<Reply | null> {
  try {
    const reply = await askGateway(system, prompt, schema, recency);
    if (reply) return reply;
  } catch (error) { console.warn(`landing news gateway search failed, trying Perplexity: ${String(error).slice(0, 200)}`); }
  return askPerplexity(system, prompt, schema, recency);
}

async function askPerplexity(system: string, prompt: string, schema: object, recency: "day" | "week" | "month" | "year"): Promise<Reply | null> {
  const key = process.env.PERPLEXITY_API_KEY;
  if (!key) return null;
  for (let attempt = 0; ; attempt++) {
    const reply = await queued(() => request(key, system, prompt, schema, recency));
    if (reply !== "rate-limited") return reply;
    if (attempt >= RATE_RETRIES) throw new Error("Perplexity 429 after retries");
    await pause(1500 * 2 ** attempt);
  }
}

async function request(key: string, system: string, prompt: string, schema: object, recency: string): Promise<Reply | "rate-limited"> {
  const response = await fetch(ENDPOINT, {
    method: "POST",
    headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
    body: JSON.stringify({
      model: "sonar", search_recency_filter: recency, temperature: 0.1,
      messages: [{ role: "system", content: system }, { role: "user", content: prompt }],
      response_format: { type: "json_schema", json_schema: { schema } },
    }),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (response.status === 429) return "rate-limited";
  if (!response.ok) throw new Error(`Perplexity ${response.status}`);
  const body = await response.json() as { choices?: { message?: { content?: string } }[]; search_results?: SearchResult[]; citations?: string[] };
  const results = body.search_results ?? (body.citations ?? []).map(url => ({ url }));
  return { content: body.choices?.[0]?.message?.content ?? "", results };
}

/** Host and path without "www.", query, hash or trailing slash, so the same page matches however it is written. */
export function pageKey(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (!/^https?:$/.test(parsed.protocol)) return null;
    return `${parsed.hostname.replace(/^www\./, "")}${parsed.pathname.replace(/\/+$/, "")}`.toLowerCase();
  } catch { return null; }
}
/** A site's front page or its news/blog listing, not an article: the story would not be on it for long. */
export const isIndexPage = (key: string) => { const last = key.split("/").slice(1).at(-1) ?? ""; return !last || /^(news|blog|blogs|updates|press|newsroom|articles|latest|ai|technology|tech)$/.test(last); };
const hostOf = (url: string) => { try { return new URL(url).hostname.replace(/^www\./, ""); } catch { return ""; } };
const clip = (text: unknown, max: number) => { const value = String(text ?? "").replace(/\s*\[\d+\]/g, "").replace(/\s+/g, " ").trim(); return value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value; };
const isoDay = (text: unknown) => { const match = /^\d{4}-\d{2}-\d{2}/.exec(String(text ?? "")); return match && !Number.isNaN(Date.parse(match[0])) ? match[0] : null; };
function parse<T>(content: string): T | null {
  try { return JSON.parse(jsonIn(content).replace(/^```(?:json)?\s*|\s*```$/g, "")) as T; } catch { return null; }
}

const SYSTEM = "You are the news editor of a learning site for software engineers. Use only facts from your search results; never invent stories, dates, companies or links. Every URL must be copied exactly from a search result.";
const STORY_SCHEMA = { type: "object", properties: { items: { type: "array", items: { type: "object", properties: {
  title: { type: "string" }, summary: { type: "string" }, source: { type: "string" }, url: { type: "string" }, date: { type: "string" }, company: { type: "string" },
  points: { type: "array", items: { type: "string" } }, why: { type: "string" },
  concept: { type: "object", properties: { term: { type: "string" }, explain: { type: "string" } }, required: ["term", "explain"] },
}, required: ["title", "summary", "source", "url", "date", "company", "points", "why", "concept"] } } }, required: ["items"] };
type RawStory = { title?: string; summary?: string; source?: string; url?: string; date?: string; company?: string; points?: string[]; why?: string; concept?: { term?: string; explain?: string } };

/** Keeps only stories that link to a searched page, are recent enough and are not the same event twice. */
export function verifiedStories(items: RawStory[], results: SearchResult[], now: number, maxAgeDays: number): NewsStory[] {
  const searched = new Map(results.map(result => [pageKey(result.url), result] as const).filter(([key]) => key));
  const seen = new Set<string>(), titles = new Set<string>();
  const stories: NewsStory[] = [];
  for (const item of items) {
    const key = item.url ? pageKey(item.url) : null;
    const result = key ? searched.get(key) : undefined;
    if (!key || !result || seen.has(key) || isIndexPage(key)) continue;
    const date = isoDay(result.date) ?? isoDay(item.date);
    if (!date || now - Date.parse(date) > maxAgeDays * 86_400_000 || Date.parse(date) - now > 86_400_000) continue;
    const title = clip(item.title, 110), summary = clip(item.summary, 260);
    const gist = title.toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ").filter(word => word.length > 3).slice(0, 5).join(" ");
    if (!title || !summary || titles.has(gist)) continue;
    seen.add(key); titles.add(gist);
    const term = clip(item.concept?.term, 48), explain = clip(item.concept?.explain, 200);
    stories.push({
      title, summary, source: clip(item.source, 40) || hostOf(result.url), url: result.url, date, logo: brandLogo(item.company),
      points: (Array.isArray(item.points) ? item.points : []).map(point => clip(point, 140)).filter(Boolean).slice(0, 3),
      why: clip(item.why, 220) || null, concept: term && explain ? { term, explain } : null,
    });
  }
  return stories.sort((a, b) => b.date.localeCompare(a.date));
}

async function storiesFor(id: NewsSlideId, now: number): Promise<NewsStory[]> {
  // The first NEWS_PER_SLIDE are the slide's cards; the rest are listed under its cover as "More headlines".
  const prompt = (days: number) => `Find the ${NEWS_PER_SLIDE + NEWS_EXTRA + 2} most important, distinct news stories published in the last ${days} days about: ${BRIEFS[id]}
Today is ${new Date(now).toISOString().slice(0, 10)}. No two stories about the same event. For each give: title (a plain headline, at most 90 characters), summary (two short sentences, at most 220 characters: what happened and why it matters to developers), source (the publisher's name), url (copied exactly from your search results), date (publication date, YYYY-MM-DD), company (the main organisation, preferably one of: ${BRAND_NAMES.join(", ")}; otherwise its name, or "other"),
points (three short key facts from the article, each at most 110 characters), why (one sentence, at most 180 characters, on why it matters to software engineers and learners) and concept (one technical term from the story a learner should know: term at most 40 characters, explain is a plain one-sentence explanation of at most 180 characters).`;
  // One edition covers its NEWS_REFRESH_DAYS days; a thin fortnight widens to the month.
  const tries: [number, "day" | "week" | "month"][] = [[NEWS_REFRESH_DAYS, "month"], [30, "month"]];
  let best: NewsStory[] = [];
  for (const [days, recency] of tries) {
    const reply = await ask(SYSTEM, prompt(days), STORY_SCHEMA, recency);
    if (!reply) return [];
    const stories = verifiedStories(parse<{ items: RawStory[] }>(reply.content)?.items ?? [], reply.results, now, days + 2);
    if (stories.length > best.length) best = stories;
    // The wider search only runs when the fortnight was too thin to fill the slide at all.
    if (best.length >= 2) break;
  }
  return best.slice(0, NEWS_PER_SLIDE + NEWS_EXTRA);
}

const QUESTION_SCHEMA = { type: "object", properties: { items: { type: "array", items: { type: "object", properties: { question: { type: "string" }, answer: { type: "string" }, rating: { type: "integer" }, companies: { type: "array", items: { type: "string" } }, source: { type: "string" }, url: { type: "string" } }, required: ["question", "answer", "rating", "companies", "source", "url"] } } }, required: ["items"] };
type RawQuestion = { question?: string; answer?: string; rating?: number; companies?: string[]; source?: string; url?: string };

/** Companies are shown only when the report they came from is one of the searched pages. */
export function verifiedQuestions(items: RawQuestion[], results: SearchResult[]): InterviewAsk[] {
  const searched = new Map(results.map(result => [pageKey(result.url), result.url] as const).filter(([key]) => key));
  const seen = new Set<string>();
  const out: InterviewAsk[] = [];
  for (const item of items) {
    const question = clip(item.question, 160), answer = clip(item.answer, 280);
    const gist = question.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    if (!question || !answer || seen.has(gist)) continue;
    seen.add(gist);
    const url = item.url ? searched.get(pageKey(item.url) ?? "") ?? null : null;
    const companies = url ? [...new Map((item.companies ?? []).map(brandLogo).filter((logo): logo is NewsLogo => Boolean(logo)).map(logo => [logo.name, logo])).values()].slice(0, 3) : [];
    out.push({ question, answer, rating: Math.min(5, Math.max(1, Math.round(Number(item.rating) || 3))), companies, url, source: url ? clip(item.source, 40) || hostOf(url) : null });
  }
  return out.sort((a, b) => b.rating - a.rating).slice(0, QUESTIONS_PER_SLIDE + NEWS_EXTRA);
}

async function questionsFor(id: NewsSlideId): Promise<InterviewAsk[]> {
  const prompt = `Find the ${QUESTIONS_PER_SLIDE + NEWS_EXTRA + 2} interview questions about ${BRIEFS[id]} that candidates most often report being asked in recent technical interviews (2025 or 2026) at well-known companies, from interview reports such as Glassdoor, LeetCode Discuss, Blind, GeeksforGeeks interview experiences or engineering blogs.
For each give: question; answer (a correct answer in at most two short sentences, at most 240 characters); rating (1 to 5, how often candidates report it, 5 = very common); companies (one to three companies the source says asked it, preferably named as in: ${BRAND_NAMES.join(", ")}; an empty list if the source names none); source (the site's name) and url (copied exactly from your search results).`;
  const reply = await ask(SYSTEM, prompt, QUESTION_SCHEMA, "year");
  return reply ? verifiedQuestions(parse<{ items: RawQuestion[] }>(reply.content)?.items ?? [], reply.results) : [];
}

/** One slide, searched now: a timeout or a thin answer gets one more try before the slide is marked not fresh. */
async function searchSlide(id: NewsSlideId): Promise<NewsSlideData> {
  const kind = NEWS_SLIDES.find(slide => slide.id === id)!.kind;
  const now = Date.now();
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const slide: NewsSlideData = kind === "news" ? { id, kind, fresh: true, stories: await storiesFor(id, now) } : { id, kind, fresh: true, questions: await questionsFor(id) };
      if (slide.kind === "news" ? slide.stories.length >= 2 : slide.questions.length >= 3) return slide;
    } catch (error) {
      console.warn(`landing news "${id}" attempt ${attempt} failed: ${String(error).slice(0, 200)}`);
    }
  }
  const fallback = DEFAULT_LANDING_NEWS.slides.find(s => s.id === id);
  if (fallback) return fallback;
  return kind === "news" ? { id, kind, fresh: false, stories: [] } : { id, kind, fresh: false, questions: [] };
}

const STORE_KEY = "landing:news:v2";
/** Whether a set belongs to an edition before the one running at `now`, so it is due to be rebuilt. */
export const editionBehind = (builtAt: number, now: number) => newsEdition(builtAt).number < newsEdition(now).number;
/** How long into an edition the nightly cron has to rebuild before a visit starts the rebuild itself. */
const CRON_GRACE_MS = 6 * 3_600_000;
/** A rebuild started by a visit claims this long, across all instances, so a burst of visits pays for one set of searches. */
const CLAIM_KEY = "landing-news-rebuild", CLAIM_MS = 30 * 60_000;
type StoredNews = LandingNews & { builtAt: number };
let building: Promise<StoredNews> | null = null;

/** Searches every slide (two at a time, through the queue above) and stores the set; empty slides keep their old stories. */
function rebuild(previous: StoredNews | null): Promise<StoredNews> {
  building ??= (async () => {
    const searched = await Promise.all(NEWS_SLIDES.map(slide => searchSlide(slide.id)));
    // A new search starts without a cover (refreshNews paints one); an empty one keeps the old stories and cover.
    const slides = searched.map(slide => slide.fresh ? { ...slide, cover: null, thumb: null } : previous?.slides.find(old => old.id === slide.id) ?? slide);
    const fresh = searched.some(slide => slide.fresh);
    const set: StoredNews = { slides, updatedAt: fresh ? new Date().toISOString() : previous?.updatedAt ?? null, builtAt: fresh ? Date.now() : previous?.builtAt ?? 0 };
    if (fresh) { await writeStored(STORE_KEY, set); recent = null; }
    return set;
  })().finally(() => { building = null; });
  return building;
}

/** Rebuilds after the response, unless another instance claimed the work a moment ago. */
function rebuildLater(previous: StoredNews | null) {
  after(async () => {
    try {
      const claim = await readStored<{ at: number }>(CLAIM_KEY);
      if (claim && Date.now() - claim.at < CLAIM_MS) return;
      await writeStored(CLAIM_KEY, { at: Date.now() });
      await rebuild(previous);
    } catch (error) { console.warn(`landing news rebuild failed: ${String(error).slice(0, 200)}`); }
  });
}

/**
 * Every slide of the carousel, without ever waiting for a search: the stored set (refreshed in the background when
 * stale), or the built-in stories while the first set is being searched or Storage cannot answer.
 */
/** The stored set, kept 30 s per instance: the response is already reused for 10 min by the CDN, so this only spares
 *  each origin request a Storage download (80 KB). A failed read is not kept. */
let recent: { at: number; read: Promise<StoredNews | null> } | null = null;
const STORED_TTL_MS = 30_000;
function readRecent(): Promise<StoredNews | null> {
  const now = Date.now();
  if (!recent || now - recent.at > STORED_TTL_MS) {
    const read = readStored<StoredNews>(STORE_KEY);
    recent = { at: now, read };
    read.catch(() => { if (recent?.read === read) recent = null; });
  }
  return recent.read;
}

export async function landingNews(): Promise<LandingNews> {
  let stored: StoredNews | null;
  try { stored = await readRecent(); }
  catch (error) {
    console.warn(`landing news read failed: ${String(error).slice(0, 200)}`);
    return DEFAULT_LANDING_NEWS;
  }
  if (!stored?.slides?.length) {
    rebuildLater(null);
    return DEFAULT_LANDING_NEWS;
  }
  // The cron rebuilds when an edition starts; this only catches an edition the cron missed, or empty slides.
  const now = Date.now();
  if ((editionBehind(stored.builtAt, now) && now - newsEdition(now).start > CRON_GRACE_MS) || stored.slides.some(slide => !slide.fresh)) rebuildLater(stored);
  return { slides: stored.slides, updatedAt: stored.updatedAt };
}

/** A cover for one slide: its standing scene, steered toward the lead story (shown with objects, never words). */
function coverPrompt(slide: NewsSlideData) {
  const lead = slide.kind === "news" ? slide.stories[0] : null;
  const ask = slide.kind === "questions" ? slide.questions[0] : null;
  const hint = lead ? `Also hint at this period's lead story, "${lead.title}" (${lead.summary}), through objects and actions only.`
    : ask ? `Also hint at the most-asked question, "${ask.question}", through objects and actions only.` : "";
  return `${NEWS_COVER_SCENES[slide.id] ?? ""} ${hint} ${NEWS_COVER_STYLE}`;
}

/** The slide strip's small copy of a cover. */
async function thumbOf(webp: Buffer): Promise<Buffer> {
  const { default: sharp } = await import("sharp");
  return sharp(webp).resize({ width: 480, withoutEnlargement: true }).webp({ quality: 74 }).toBuffer();
}

/**
 * The nightly check (app/api/cron/news-refresh): rebuilds the stories when a new edition has started (or `force`),
 * then paints a new cover and its thumbnail through the AI Gateway for every slide that has none yet, within
 * `budgetMs` so the function never runs out of time; covers it does not reach are painted the next night. Returns
 * what it did.
 */
export async function refreshNews({ force = false, budgetMs = 200_000 }: { force?: boolean; budgetMs?: number } = {}) {
  const started = Date.now();
  let set = await readStored<StoredNews>(STORE_KEY);
  // The check runs nightly (00:00 IST); a set is due once a new edition has started.
  const due = force || !set?.slides?.length || editionBehind(set.builtAt, Date.now());
  if (due) set = await rebuild(set);
  if (!set?.slides?.length) return { rebuilt: due, edition: null, covers: 0, pending: 0 };
  const missing = set.slides.filter(slide => slide.fresh && (!slide.cover || !slide.thumb));
  // Loaded here, not at the top: the AI SDK and image tools are only needed on the refresh run.
  const { paint, store } = await import("./learning-study-pack");
  let covers = 0;
  // Three at a time, started 13 s apart: the gateway allows five pictures a minute on this team.
  const queue = [...missing];
  await Promise.all([0, 1, 2].map(async lane => {
    await new Promise(resolve => setTimeout(resolve, lane * 13_000));
    for (let slide = queue.shift(); slide; slide = queue.shift()) {
      if (Date.now() - started > budgetMs) return;
      try {
        // A cover painted before thumbnails existed only needs its thumbnail.
        const webp = slide.cover ? Buffer.from(await (await fetch(slide.cover, { signal: AbortSignal.timeout(30_000) })).arrayBuffer()) : await paint(coverPrompt(slide));
        if (!slide.cover) slide.cover = await store(`news/${set!.builtAt}/${slide.id}.webp`, webp);
        slide.thumb = await store(`news/${set!.builtAt}/${slide.id}-thumb.webp`, await thumbOf(webp));
        covers++;
      } catch (error) { console.warn(`news cover "${slide.id}" failed: ${String(error).slice(0, 200)}`); }
    }
  }));
  if (covers) { await writeStored(STORE_KEY, set); recent = null; }
  return { rebuilt: due, edition: newsEdition(set.builtAt).number, covers, pending: set.slides.filter(slide => slide.fresh && (!slide.cover || !slide.thumb)).length };
}
