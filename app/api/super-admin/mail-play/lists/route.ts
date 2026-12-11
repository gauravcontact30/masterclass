import { z } from "zod";
import { api, HttpError, jsonBody, sameOrigin } from "@/lib/server/http";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { rateLimit } from "@/lib/server/rate-limit";
import { addMembers, deleteList, listLists, listMembers, recipientsOfLists, removeMembers, saveList } from "@/lib/server/mail-play";
import { email, listSchema, membersSchema } from "@/lib/server/mail-play-schemas";

/**
 * Buddy - Mail Play contact lists (migration 0065).
 * GET                       every list with its member count
 * GET ?id=…&q=…&page=…      one page of a list's members
 * GET ?recipients=id,id     the members of these lists, without suppressed addresses, ready to address a message
 * POST {name,…}             create or rename a list;  POST {id, people | text} add members (text: paste or CSV)
 * DELETE ?id=…              delete a list;  DELETE {id, emails} remove members
 */
const NO_STORE = { "Cache-Control": "private, no-store" };

export async function GET(request: Request) {
  return api(async () => {
    await requireSuperAdmin();
    const params = new URL(request.url).searchParams;
    const recipients = params.get("recipients");
    if (recipients !== null) {
      const ids = recipients.split(",").filter(Boolean);
      if (!ids.length || !ids.every(id => z.uuid().safeParse(id).success)) throw new HttpError(400, "invalid_request");
      return Response.json(await recipientsOfLists(ids), { headers: NO_STORE });
    }
    const id = params.get("id");
    if (id) {
      if (!z.uuid().safeParse(id).success) throw new HttpError(400, "invalid_request");
      return Response.json(await listMembers(id, params.get("q") ?? "", Math.max(0, Math.min(1000, Number(params.get("page")) || 0))), { headers: NO_STORE });
    }
    return Response.json({ lists: await listLists() }, { headers: NO_STORE });
  }, request);
}

export async function POST(request: Request) {
  return api(async () => {
    const admin = await requireSuperAdmin(); sameOrigin(request);
    await rateLimit(`mail-play:lists:${admin.id}`, 60, 60);
    const body = await jsonBody(request, 2_500_000) as Record<string, unknown>;
    if ("people" in body || "text" in body) {
      const input = membersSchema.parse(body);
      return Response.json(await addMembers(input.id, input.text ?? input.people ?? []));
    }
    const input = listSchema.parse(body);
    return Response.json({ list: await saveList(input, admin.id) }, { status: input.id ? 200 : 201 });
  }, request);
}

export async function DELETE(request: Request) {
  return api(async () => {
    const admin = await requireSuperAdmin(); sameOrigin(request);
    await rateLimit(`mail-play:lists:${admin.id}`, 60, 60);
    const id = new URL(request.url).searchParams.get("id");
    if (id) {
      if (!z.uuid().safeParse(id).success) throw new HttpError(400, "invalid_request");
      await deleteList(id);
      return Response.json({ ok: true });
    }
    const input = z.object({ id: z.uuid(), emails: z.array(email).min(1).max(5000) }).parse(await jsonBody(request, 400_000));
    return Response.json({ removed: await removeMembers(input.id, input.emails) });
  }, request);
}
