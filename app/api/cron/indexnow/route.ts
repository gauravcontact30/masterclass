import sitemap from "@/app/sitemap";
import { siteUrl } from "@/lib/seo";
import { submitIndexNow } from "@/lib/server/indexnow";
import { listPublishedTechBuzzSummaries } from "@/lib/server/tech-buzz-storage";
import { cronAuthorized } from "@/lib/server/visit-retention";

export const maxDuration = 60;

/*
 * Daily IndexNow submission (vercel.json, 05:45 IST, after the 05:00 Tech Buzz stories go live): the stories published
 * in the last two days and the pages that list them. `?all=1` submits every URL in the main sitemap once, for example
 * after setting INDEXNOW_KEY for the first time or after a large content release. Needs the cron secret.
 */
export async function GET(request: Request) {
  if (!cronAuthorized(request)) return new Response(null, { status: 401 });
  const all = new URL(request.url).searchParams.get("all") === "1";
  const origin = siteUrl();
  let urls: string[];
  if (all) urls = (await sitemap()).map(entry => entry.url);
  else {
    const since = Date.now() - 2 * 24 * 60 * 60 * 1000;
    const fresh = (await listPublishedTechBuzzSummaries()).filter(story => new Date(story.publishedAt).getTime() >= since);
    urls = fresh.length ? [...fresh.map(story => new URL(`/tech-buzz/${story.slug}`, origin).href), ...["/", "/tech-buzz", "/library"].map(path => new URL(path, origin).href)] : [];
  }
  if (!urls.length) return Response.json({ ok: true, submitted: 0 }, { headers: { "Cache-Control": "no-store" } });
  try {
    const result = await submitIndexNow(urls);
    return Response.json(result, { status: result.ok || result.reason ? 200 : 502, headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("indexnow_failed", String(error).slice(0, 300));
    return Response.json({ ok: false, submitted: 0 }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
