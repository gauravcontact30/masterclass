import { api, jsonBody, sameOrigin } from "@/lib/server/http";
import { coachSchema, limitCoach, requireIeltsMember, streamCoach } from "@/lib/server/english-coach";

// A long coaching reply can stream for a minute on a slow provider.
export const maxDuration = 120;

/**
 * POST /api/english/coach { messages, profile, weakSpots } → the English coach's reply as streamed plain text
 * (lib/server/english-coach.ts). IELTS Achievers members only, rate limited per account.
 */
export async function POST(request: Request) {
  return api(async () => {
    sameOrigin(request);
    const accountId = await requireIeltsMember();
    const input = coachSchema.parse(await jsonBody(request, 300000));
    await limitCoach(accountId);
    return new Response(streamCoach(input, request.signal), { headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" } });
  }, request);
}
