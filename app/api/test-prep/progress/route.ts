import { z } from "zod";
import { api, jsonBody, sameOrigin } from "@/lib/server/http";
import { clearAnswers, prepProgress } from "@/lib/server/test-prep-store";
import { openWeek, prepViewer, trackId } from "@/lib/server/test-prep-viewer";
import { PREP_FIRST_WEEK } from "@/lib/test-prep";

/**
 * Test your preparation progress of the signed-in learner (supabase/migrations/0061_test_prep.sql):
 * GET ?week=<n>&weeks=<n,n,...> → { signedIn, stored, answers (that week's, by track), scores (per week) }
 *     A guest gets { signedIn: false } and the section reads this browser's own answers instead.
 * DELETE { week, track }        → clears that set's answers, for Try again.
 */
export async function GET(request: Request) {
  return api(async () => {
    const headers = { "Cache-Control": "private, no-store" };
    const account = await prepViewer();
    if (!account) return Response.json({ signedIn: false, stored: false, answers: {}, scores: {} }, { headers });
    const params = new URL(request.url).searchParams;
    const week = openWeek.parse(params.get("week"));
    const weeks = (params.get("weeks") ?? "").split(",").filter(Boolean).slice(0, 60).map(Number).filter(at => Number.isInteger(at) && at >= PREP_FIRST_WEEK && at <= week);
    return Response.json(await prepProgress(account, week, weeks), { headers });
  }, request);
}

export async function DELETE(request: Request) {
  return api(async () => {
    sameOrigin(request);
    const account = await prepViewer(true);
    const { week, track } = z.object({ week: openWeek, track: trackId }).strict().parse(await jsonBody(request, 300));
    if (account) await clearAnswers(account, week, track);
    return Response.json({ cleared: true });
  }, request);
}
