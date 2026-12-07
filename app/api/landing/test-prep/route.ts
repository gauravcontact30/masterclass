import { istWeek } from "@/lib/ist-week";
import { PREP_CATEGORIES, PREP_FIRST_WEEK, publicPrepWeek, type PrepCategory } from "@/lib/test-prep";
import { testPrepWeek } from "@/lib/server/test-prep";

/*
 * One week's "Test your preparation" sets for the landing page (components/landing-test-prep.tsx): this week's exam
 * categories, fetched when a visitor opens one, and any past week for the history. ?week= is the content-week number
 * (lib/ist-week.ts) and ?category= one of tech, board or govt. Weeks after the current one are not served.
 * Cached for everyone, so it carries the free questions only (publicPrepWeek); members read /api/test-prep/sets.
 */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const week = Number(params.get("week"));
  const category = params.get("category") as PrepCategory | null;
  const current = istWeek();
  if (!Number.isInteger(week) || week < PREP_FIRST_WEEK || week > current) return Response.json({ error: "No set for that week." }, { status: 404 });
  if (category && !PREP_CATEGORIES.some(item => item.id === category)) return Response.json({ error: "Unknown category." }, { status: 400 });
  const set = publicPrepWeek(await testPrepWeek(week, category ?? undefined));
  // A past week's set is fixed; the current week's is cached until well before Monday's turnover.
  const cache = week < current ? "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800" : "public, max-age=600, s-maxage=1800";
  return Response.json(set, { headers: { "Cache-Control": cache } });
}
