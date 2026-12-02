import { api, readerId } from "@/lib/server/http";
import { requestPortal, standing } from "@/lib/server/quiz-store";
import { standingQuerySchema } from "@/lib/quiz-progress";

/**
 * Where a Test Quiz score stands among every learner who took the same test (supabase/migrations/0060_quiz_standing.sql):
 * GET ?dashboard=exams&source=entrance:neet&mode=mock&percent=72 → { standing: { candidates, rank, percentile, ... } | null }
 * Null until the migration runs; the page then shows the learner's own score board only.
 */
export async function GET(request: Request) {
  return api(async () => {
    const owner = await readerId(); const portal = await requestPortal();
    const query = standingQuerySchema.parse(Object.fromEntries(new URL(request.url).searchParams));
    return Response.json({ standing: await standing(owner, portal, query.dashboard, query.source, query.mode, query.percent) }, { headers: { "Cache-Control": "private, no-store" } });
  }, request);
}
