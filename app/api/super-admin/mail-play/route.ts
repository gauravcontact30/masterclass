import { after } from "next/server";
import { z } from "zod";
import { api, HttpError, jsonBody, sameOrigin } from "@/lib/server/http";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { rateLimit } from "@/lib/server/rate-limit";
import { aiReady } from "@/lib/server/mail-play-ai";
import {
  deleteMessages, dispatchDue, getMessage, listMessages, mailConfig, patchMessages, requireMailer, saveMessage, scheduleMessage, sendNow, sendTest, validateForSend,
} from "@/lib/server/mail-play";
import { MAIL_FOLDERS } from "@/lib/mail-play";
import { messageSchema } from "@/lib/server/mail-play-schemas";

/*
 * Buddy - Mail Play (super admin → Growth): the mailbox. GET lists a folder (or one message with its deliveries),
 * POST saves a draft and optionally sends, schedules or test-sends it, PATCH stars/labels/moves messages and DELETE
 * removes messages from the trash for good. Sending runs after the response (up to 300 s) and the page polls it.
 */
export const maxDuration = 300;

export async function GET(request: Request) {
  return api(async () => {
    await requireSuperAdmin();
    const params = new URL(request.url).searchParams;
    const id = params.get("id");
    if (id) return Response.json(await getMessage(z.uuid().parse(id)), { headers: { "Cache-Control": "private, no-store" } });
    const folder = z.enum(MAIL_FOLDERS).catch("inbox").parse(params.get("folder"));
    const page = z.coerce.number().int().min(0).max(200).catch(0).parse(params.get("page"));
    // Opening the mailbox also sends anything scheduled that is due, so a missed cron run delays mail by minutes at most.
    if (mailConfig(false).configured) after(() => dispatchDue().catch(error => console.error("mail_play_dispatch_failed", error)));
    const list = await listMessages(folder, params.get("q") ?? "", page);
    return Response.json({ ...list, config: mailConfig(aiReady()) }, { headers: { "Cache-Control": "private, no-store" } });
  }, request);
}

const postSchema = z.object({
  action: z.enum(["draft", "send", "schedule", "test"]),
  message: messageSchema,
  scheduled_at: z.iso.datetime({ offset: true }).optional(),
});

export async function POST(request: Request) {
  return api(async () => {
    const admin = await requireSuperAdmin(); sameOrigin(request);
    const input = postSchema.parse(await jsonBody(request, 600_000));
    await rateLimit(`mail-play:${input.action}:${admin.id}`, input.action === "draft" ? 120 : 20, 60);
    if (input.action === "test") {
      requireMailer();
      if (!admin.email) throw new HttpError(400, "no_admin_email");
      const name = String(admin.user_metadata?.full_name ?? admin.user_metadata?.name ?? "").trim() || null;
      await sendTest({ ...input.message, reply_to: input.message.reply_to }, { email: admin.email, name });
      return Response.json({ ok: true, to: admin.email });
    }
    if (input.action !== "draft") { requireMailer(); validateForSend({ ...input.message, to_recipients: input.message.to_recipients.map(person => ({ email: person.email, name: person.name ?? null })) }); }
    const message = await saveMessage({ ...input.message, to_recipients: input.message.to_recipients.map(person => ({ email: person.email, name: person.name ?? null })) }, admin.id);
    if (input.action === "schedule") {
      if (!input.scheduled_at) throw new HttpError(400, "schedule_required");
      await scheduleMessage(message.id, input.scheduled_at);
      return Response.json({ message: { ...message, folder: "scheduled", scheduled_at: input.scheduled_at } });
    }
    if (input.action === "send") {
      after(() => sendNow(message.id).catch(error => console.error("mail_play_send_failed", error)));
      return Response.json({ message: { ...message, folder: "sending" } }, { status: 202 });
    }
    return Response.json({ message });
  }, request);
}

const patchSchema = z.object({
  ids: z.array(z.uuid()).min(1).max(100),
  patch: z.object({
    starred: z.boolean().optional(), important: z.boolean().optional(), labels: z.array(z.string().max(40)).max(12).optional(),
    move: z.enum(["trash", "restore", "draft"]).optional(), scheduled_at: z.iso.datetime({ offset: true }).nullable().optional(),
  }).strict(),
  /** Retry a failed message straight away. */
  retry: z.boolean().optional(),
});
export async function PATCH(request: Request) {
  return api(async () => {
    const admin = await requireSuperAdmin(); sameOrigin(request);
    await rateLimit(`mail-play:patch:${admin.id}`, 120, 60);
    const { ids, patch, retry } = patchSchema.parse(await jsonBody(request, 20_000));
    if (retry) { requireMailer(); after(() => Promise.all(ids.map(id => sendNow(id))).catch(error => console.error("mail_play_retry_failed", error))); return Response.json({ ok: true }, { status: 202 }); }
    await patchMessages(ids, patch);
    return Response.json({ ok: true });
  }, request);
}

export async function DELETE(request: Request) {
  return api(async () => {
    const admin = await requireSuperAdmin(); sameOrigin(request);
    await rateLimit(`mail-play:delete:${admin.id}`, 30, 60);
    const params = new URL(request.url).searchParams;
    const empty = params.get("empty") === "trash";
    const ids = (params.get("ids") ?? "").split(",").filter(Boolean);
    if (!empty && (!ids.length || ids.length > 100 || !ids.every(id => z.uuid().safeParse(id).success))) throw new HttpError(400, "invalid_request");
    return Response.json({ deleted: await deleteMessages(ids, empty) });
  }, request);
}
