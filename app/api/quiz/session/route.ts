import { z } from "zod";
import { api, jsonBody, readerId, sameOrigin, userId } from "@/lib/server/http";
import { deleteSession, getSession, putSession, requestPortal } from "@/lib/server/quiz-store";
import { dashboardSchema, sessionSchema } from "@/lib/quiz-progress";

/**
 * The quiz the caller is in the middle of (supabase/migrations/0059_quiz_progress.sql), saved as they answer so a
 * reload or another device resumes it. GET ?dashboard=… → { session } · PUT { dashboard, session } · DELETE { dashboard }.
 */
export async function GET(request: Request) {
  return api(async () => {
    const owner = await readerId(); const portal = await requestPortal();
    const dashboard = dashboardSchema.parse(new URL(request.url).searchParams.get("dashboard"));
    return Response.json(await getSession(owner, portal, dashboard), { headers: { "Cache-Control": "private, no-store" } });
  }, request);
}
export async function PUT(request: Request) {
  return api(async () => {
    sameOrigin(request);
    const owner = await userId(); const portal = await requestPortal();
    const { dashboard, session } = z.object({ dashboard: dashboardSchema, session: sessionSchema }).strict().parse(await jsonBody(request, 200000));
    return Response.json({ stored: await putSession(owner, portal, dashboard, session) });
  }, request);
}
export async function DELETE(request: Request) {
  return api(async () => {
    sameOrigin(request);
    const owner = await userId(); const portal = await requestPortal();
    const { dashboard } = z.object({ dashboard: dashboardSchema }).strict().parse(await jsonBody(request, 200));
    await deleteSession(owner, portal, dashboard);
    return Response.json({ deleted: true });
  }, request);
}
