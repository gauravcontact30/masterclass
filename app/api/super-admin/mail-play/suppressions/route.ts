import { z } from "zod";
import { api, jsonBody, sameOrigin } from "@/lib/server/http";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { rateLimit } from "@/lib/server/rate-limit";
import { addSuppressions, listSuppressions, removeSuppressions } from "@/lib/server/mail-play";
import { email } from "@/lib/server/mail-play-schemas";

/** Buddy - Mail Play suppression list (migration 0065): addresses that are never mailed, whether unsubscribed, bounced or blocked by an admin. */
export async function GET(request: Request) {
  return api(async () => {
    await requireSuperAdmin();
    const params = new URL(request.url).searchParams;
    return Response.json(await listSuppressions(params.get("q") ?? "", Math.max(0, Math.min(1000, Number(params.get("page")) || 0))), { headers: { "Cache-Control": "private, no-store" } });
  }, request);
}

export async function POST(request: Request) {
  return api(async () => {
    const admin = await requireSuperAdmin(); sameOrigin(request);
    await rateLimit(`mail-play:suppress:${admin.id}`, 30, 60);
    const input = z.object({ emails: z.array(email).min(1).max(5000), note: z.string().trim().max(300).nullable().default(null) }).parse(await jsonBody(request, 400_000));
    return Response.json({ added: await addSuppressions(input.emails, input.note) });
  }, request);
}

/** Remove addresses from the list, e.g. someone who asked to receive mail again. */
export async function DELETE(request: Request) {
  return api(async () => {
    const admin = await requireSuperAdmin(); sameOrigin(request);
    await rateLimit(`mail-play:suppress:${admin.id}`, 30, 60);
    const input = z.object({ emails: z.array(email).min(1).max(5000) }).parse(await jsonBody(request, 400_000));
    return Response.json({ removed: await removeSuppressions(input.emails) });
  }, request);
}
