import "server-only";
import { createHmac } from "node:crypto";
import { db } from "./db";
import { equalSecret } from "./secrets";

/*
 * Buddy - Mail Play tracking and unsubscribe (migration 0065). Every individually sent email carries signed links:
 * /mail/o (a 1×1 open pixel), /mail/c (a click redirect) and /mail/u (unsubscribe). They live outside /api so the bot
 * shield there does not refuse mail providers' image proxies and one-click unsubscribe requests; the HMAC signature is
 * what stops anyone forging an event or redirecting through the site. The key is MAIL_SIGNING_SECRET, else one derived
 * from the service-role key, which never leaves the server.
 */

const key = () => process.env.MAIL_SIGNING_SECRET?.trim() || createHmac("sha256", process.env.SUPABASE_SERVICE_ROLE_KEY ?? "mail-play-dev").update("mail-play-signing").digest("hex");
const b64 = (text: string) => Buffer.from(text, "utf8").toString("base64url");
const unb64 = (text: string) => Buffer.from(text, "base64url").toString("utf8");
const sign = (payload: string) => createHmac("sha256", key()).update(payload).digest("base64url").slice(0, 32);

/** A token naming one recipient of one message (and, for clicks, the destination). */
export function mailToken(messageId: string, email: string, url?: string) {
  const payload = b64(JSON.stringify(url ? [messageId, email, url] : [messageId, email]));
  return `${payload}.${sign(payload)}`;
}

export function readToken(token: string | null): { messageId: string; email: string; url?: string } | null {
  if (!token || token.length > 4000) return null;
  const [payload, signature] = token.split(".");
  if (!payload || !signature || !equalSecret(signature, sign(payload))) return null;
  try {
    const [messageId, email, url] = JSON.parse(unb64(payload)) as string[];
    if (!/^[0-9a-f-]{36}$/.test(messageId) || typeof email !== "string" || !email.includes("@")) return null;
    if (url !== undefined && !/^https?:\/\//.test(url)) return null;
    return { messageId, email, url };
  } catch { return null; }
}

export const unsubscribeUrl = (origin: string, messageId: string, email: string) => `${origin}/mail/u?t=${mailToken(messageId, email)}`;

export const pixelUrl = (origin: string, messageId: string, email: string) => `${origin}/mail/o?t=${mailToken(messageId, email)}`;

/** Route every http(s) link of a rendered email through the signed /mail/c redirect, except the site's own /mail/ links. */
export function trackLinks(html: string, origin: string, messageId: string, email: string) {
  return html.replace(/href="(https?:\/\/[^"]+)"/g, (whole, url: string) => {
    const real = url.replace(/&amp;/g, "&");
    if (real.startsWith(`${origin}/mail/`)) return whole;
    return `href="${origin}/mail/c?t=${mailToken(messageId, email, real)}"`;
  });
}

/** Record an event. Opens are de-duplicated per recipient per hour, so mail-client prefetching does not inflate them. */
export async function recordMailEvent(messageId: string, email: string, kind: "open" | "click" | "unsubscribe", url?: string) {
  if (kind === "open") {
    const { count } = await db().from("mail_events").select("id", { count: "exact", head: true })
      .eq("message_id", messageId).eq("email", email).eq("kind", "open").gte("created_at", new Date(Date.now() - 3600_000).toISOString());
    if (count) return;
  }
  const { error } = await db().from("mail_events").insert({ message_id: messageId, email: email.toLowerCase(), kind, url: url?.slice(0, 2000) ?? null });
  // A message deleted forever takes its events with it; nothing to record then.
  if (error && !/foreign key/i.test(error.message)) console.error(JSON.stringify({ event: "mail_event_failed", kind, reason: error.message.slice(0, 160) }));
}

export async function suppress(email: string, reason: "unsubscribed" | "bounced" | "complained" | "manual", messageId?: string | null, note?: string | null) {
  const { error } = await db().from("mail_suppressions").upsert({ email: email.trim().toLowerCase(), reason, message_id: messageId ?? null, note: note ?? null }, { onConflict: "email", ignoreDuplicates: reason === "manual" });
  if (error) throw new Error(error.message);
}
