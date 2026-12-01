import { z } from "zod";
import { api, HttpError, jsonBody, readerId, sameOrigin, userId } from "@/lib/server/http";
import { deleteAttempts, getAttempt, listAttempts, missedItems, requestPortal, saveAttempt } from "@/lib/server/quiz-store";
import { attemptSchema, dashboardSchema } from "@/lib/quiz-progress";

/**
 * Quiz attempts of the caller's portal account (supabase/migrations/0059_quiz_progress.sql, lib/server/quiz-store.ts):
 * GET ?dashboard=ielts&page=0     → one page (10) of attempts, newest first, with best, average and count
 * GET ?dashboard=ielts&id=<uuid>  → one attempt with every answer, for review
 * GET ?dashboard=ielts-vocab&missed=1 → question ids got wrong or skipped lately and not answered right since
 * POST { attempt }                → saves a submitted attempt
 * DELETE { dashboard, id? }       → deletes one attempt, or every attempt of that quiz
 */
const uuid = z.string().uuid();

export async function GET(request: Request) {
  return api(async () => {
    const owner = await readerId(); const portal = await requestPortal();
    const params = new URL(request.url).searchParams;
    const dashboard = dashboardSchema.parse(params.get("dashboard"));
    const headers = { "Cache-Control": "private, no-store" };
    if (params.get("id")) {
      const attempt = await getAttempt(owner, portal, uuid.parse(params.get("id")));
      if (!attempt || attempt.dashboard !== dashboard) throw new HttpError(404, "not_found");
      return Response.json({ attempt }, { headers });
    }
    if (params.get("missed")) return Response.json({ items: await missedItems(owner, portal, dashboard) }, { headers });
    const page = z.coerce.number().int().min(0).max(1000).parse(params.get("page") ?? 0);
    return Response.json(await listAttempts(owner, portal, dashboard, page), { headers });
  }, request);
}

export async function POST(request: Request) {
  return api(async () => {
    sameOrigin(request);
    const owner = await userId(); const portal = await requestPortal();
    const attempt = attemptSchema.parse(await jsonBody(request, 400000));
    return Response.json(await saveAttempt(owner, portal, attempt));
  }, request);
}

export async function DELETE(request: Request) {
  return api(async () => {
    sameOrigin(request);
    const owner = await userId(); const portal = await requestPortal();
    const { dashboard, id } = z.object({ dashboard: dashboardSchema, id: uuid.optional() }).strict().parse(await jsonBody(request, 500));
    await deleteAttempts(owner, portal, dashboard, id);
    return Response.json({ deleted: true });
  }, request);
}
