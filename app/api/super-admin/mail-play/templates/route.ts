import { z } from "zod";
import { api, HttpError, jsonBody, sameOrigin } from "@/lib/server/http";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { rateLimit } from "@/lib/server/rate-limit";
import { deleteTemplate, listTemplates, saveTemplate } from "@/lib/server/mail-play";
import { templateSchema } from "@/lib/server/mail-play-schemas";

/** Buddy - Mail Play templates: the saved ones from mail_templates (the starters live in lib/mail-play.ts). */
export async function GET(request: Request) {
  return api(async () => {
    await requireSuperAdmin();
    return Response.json({ templates: await listTemplates() }, { headers: { "Cache-Control": "private, no-store" } });
  }, request);
}

export async function POST(request: Request) {
  return api(async () => {
    const admin = await requireSuperAdmin(); sameOrigin(request);
    await rateLimit(`mail-play:template:${admin.id}`, 60, 60);
    const input = templateSchema.parse(await jsonBody(request, 400_000));
    return Response.json({ template: await saveTemplate(input, admin.id) }, { status: input.id && !input.id.startsWith("starter-") ? 200 : 201 });
  }, request);
}

export async function DELETE(request: Request) {
  return api(async () => {
    const admin = await requireSuperAdmin(); sameOrigin(request);
    await rateLimit(`mail-play:template:${admin.id}`, 60, 60);
    const id = new URL(request.url).searchParams.get("id") ?? "";
    if (!z.uuid().safeParse(id).success) throw new HttpError(400, "invalid_request");
    await deleteTemplate(id);
    return Response.json({ ok: true });
  }, request);
}
