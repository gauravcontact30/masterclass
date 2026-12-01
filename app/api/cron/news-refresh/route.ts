import { refreshNews } from "@/lib/server/landing-news";
import { cronAuthorized } from "@/lib/server/visit-retention";

// Ten searches and up to ten pictures; covers past the time budget are painted on the next night's run.
export const maxDuration = 300;

/*
 * The "Fresh in tech" refresh (vercel.json, nightly at 00:00 IST). A new edition starts every 14 days from
 * 1 December 2026 (newsEdition in lib/landing-news.ts): the first night of one searches all ten slides again through
 * the AI Gateway and paints each a new cover; the other nights only paint covers an earlier run did not reach, and
 * otherwise return at once. `?force=1` rebuilds now. Needs the cron secret.
 */
export async function GET(request: Request) {
  if (!cronAuthorized(request)) return new Response(null, { status: 401 });
  const result = await refreshNews({ force: new URL(request.url).searchParams.get("force") === "1", budgetMs: 220_000 });
  return Response.json(result, { headers: { "Cache-Control": "no-store" } });
}
