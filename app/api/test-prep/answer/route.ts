import { z } from "zod";
import { api, clientIp, jsonBody, sameOrigin } from "@/lib/server/http";
import { HttpError } from "@/lib/server/http-error";
import { rateLimit } from "@/lib/server/rate-limit";
import { requireStudyBuddyAccess } from "@/lib/server/subscription-access";
import { PREP_FREE } from "@/lib/test-prep";
import { databaseConfigured } from "@/lib/server/config";
import { prepQuestion } from "@/lib/server/test-prep";
import { saveAnswer, tally, tallies } from "@/lib/server/test-prep-store";
import { openWeek, prepViewer, trackId } from "@/lib/server/test-prep-viewer";

/**
 * POST { week, track, question, chosen } → { correct, answer, saved, tallies }
 * Checks the answer against the published set on the server, keeps it for a signed-in learner (the first answer
 * stands) and counts the pick in the tallies: a signed-in learner's first answer only, a guest's within a per-address
 * limit. Returns the question's tallies, for the "how others answered" bars.
 */
export async function POST(request: Request) {
  return api(async () => {
    sameOrigin(request);
    const body = z.object({ week: openWeek, track: trackId, question: z.string().min(1).max(80), chosen: z.number().int().min(0).max(9) }).strict()
      .parse(await jsonBody(request, 500));
    // Who is answering is read while the question loads (errors still surface in the order below).
    const viewer = prepViewer(true);
    viewer.catch(() => undefined);
    const found = await prepQuestion(body.week, body.track, body.question);
    if (!found || body.chosen >= found.item.options.length) throw new HttpError(404, "not_found");
    // Past the free questions the answer is members' content: 401 signed out, 402 on the free plan.
    if (found.index >= PREP_FREE) await requireStudyBuddyAccess();
    const { item } = found;
    const correct = body.chosen === item.correct;
    const account = await viewer;
    let saved = false, counted = false;
    if (account) {
      saved = await saveAnswer(account, body.week, body.track, body.question, body.chosen, correct);
      counted = saved;
    } else if (databaseConfigured()) {
      // A guest's picks count too, a few dozen per address every ten minutes, so the bars cannot be flooded.
      try { await rateLimit(`test-prep:${clientIp(request)}`, 40, 600); counted = true; } catch (error) { if (!(error instanceof HttpError)) throw error; }
    }
    if (counted) await tally(body.week, body.track, body.question, body.chosen);
    const all = await tallies(body.week, body.track);
    return Response.json({ correct, answer: item.correct, saved, tallies: all[body.question] ?? [] }, { headers: { "Cache-Control": "no-store" } });
  }, request);
}
