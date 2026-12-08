import "server-only";
import { isIndexable, siteUrl } from "@/lib/seo";

/*
 * IndexNow (indexnow.org, 2026-12-08): tells Bing, Yandex, Seznam, Naver and Yep the moment a page is new or changed,
 * instead of waiting for their next crawl. Bing's index feeds Copilot, ChatGPT search and DuckDuckGo, so this is the
 * fastest way for a new Tech Buzz story to reach those answer engines. Google does not use IndexNow; it reads the sitemap.
 * Needs INDEXNOW_KEY (8–128 letters, digits or dashes); /indexnow.txt serves it so the engines can verify the site.
 */
export function indexNowKey(): string | null {
  const key = process.env.INDEXNOW_KEY?.trim();
  return key && /^[A-Za-z0-9-]{8,128}$/.test(key) ? key : null;
}

/** The engines take at most 10,000 URLs a request; all must be on this site's host. */
const BATCH = 10_000;

export async function submitIndexNow(urls: readonly string[]): Promise<{ ok: boolean; submitted: number; status?: number; reason?: string }> {
  const key = indexNowKey();
  if (!key) return { ok: false, submitted: 0, reason: "no_key" };
  if (!isIndexable()) return { ok: false, submitted: 0, reason: "not_indexable" };
  const origin = siteUrl();
  const own = [...new Set(urls)].filter(url => { try { return new URL(url).host === origin.host; } catch { return false; } });
  let submitted = 0;
  for (let at = 0; at < own.length; at += BATCH) {
    const urlList = own.slice(at, at + BATCH);
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({ host: origin.host, key, keyLocation: new URL("/indexnow.txt", origin).href, urlList }),
      signal: AbortSignal.timeout(20_000),
    });
    // 200 and 202 both mean accepted (202: the key is still being verified).
    if (response.status !== 200 && response.status !== 202) return { ok: false, submitted, status: response.status };
    submitted += urlList.length;
  }
  return { ok: true, submitted };
}
