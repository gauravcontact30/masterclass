import { api } from "@/lib/server/http";
import { HttpError } from "@/lib/server/http-error";
import { requireStudyBuddyAccess } from "@/lib/server/subscription-access";
import { testPrepWeek } from "@/lib/server/test-prep";
import { openWeek } from "@/lib/server/test-prep-viewer";
import { PREP_CATEGORIES, type PrepCategory } from "@/lib/test-prep";

/**
 * GET ?week=<n>&category=<tech|board|govt> → one week's sets in full, every question with its options and answer.
 * Members only (a paid plan or a super admin, the Study Buddy rule): 401 signed out, 402 on the free plan. Everyone
 * else reads /api/landing/test-prep, where only the first PREP_FREE questions of each set are open.
 */
export async function GET(request: Request) {
  return api(async () => {
    await requireStudyBuddyAccess();
    const params = new URL(request.url).searchParams;
    const week = openWeek.parse(params.get("week"));
    const category = params.get("category") as PrepCategory | null;
    if (category && !PREP_CATEGORIES.some(item => item.id === category)) throw new HttpError(400, "unknown_category");
    return Response.json(await testPrepWeek(week, category ?? undefined), { headers: { "Cache-Control": "private, no-store" } });
  }, request);
}
