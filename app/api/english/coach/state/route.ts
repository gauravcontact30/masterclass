import { api, jsonBody, sameOrigin } from "@/lib/server/http";
import { requireIeltsMember } from "@/lib/server/english-coach";
import { getCoachState, putCoachState } from "@/lib/server/quiz-store";
import { coachStateSchema } from "@/lib/quiz-progress";

/**
 * The IELTS English coach's saved state (supabase/migrations/0059_quiz_progress.sql): the learner's profile, recurring
 * weak spots and latest chat, so the coach picks up where they left off on any device. IELTS Achievers members only.
 * GET → { state, stored } · PUT { profile, weakSpots, messages } → { stored }
 */
export async function GET(request: Request) {
  return api(async () => Response.json(await getCoachState(await requireIeltsMember()), { headers: { "Cache-Control": "private, no-store" } }), request);
}
export async function PUT(request: Request) {
  return api(async () => {
    sameOrigin(request);
    const owner = await requireIeltsMember();
    return Response.json({ stored: await putCoachState(owner, coachStateSchema.parse(await jsonBody(request, 400000))) });
  }, request);
}
