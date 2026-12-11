import "server-only";
import type { User } from "@supabase/supabase-js";
import { db } from "./db";
import { HttpError } from "./http";
import { adminError } from "./admin-rpc";
import { allAuthUsers } from "./admin-users";
import { trackedUsers } from "./tracking-exclusions";
import { siteName, siteUrl } from "@/lib/seo";
import { entitlementTier } from "@/lib/domain";
import { pixelUrl, suppress, trackLinks, unsubscribeUrl } from "./mail-play-tracking";
import {
  LIST_COLORS, MAX_RECIPIENTS, MAX_RECIPIENTS_WITH_FILES, htmlToText, isEmail, istDate, mergeRecipients, parseRecipients, personalize, renderEmail, sanitizeMailHtml,
  type AudienceDay, type AudiencePerson, type AudiencePortal, type AudienceQuery, type AudienceReport, type Engagement, type MailAttachment, type MailConfig, type MailDelivery,
  type MailFolder, type MailInsights, type MailList as ContactList, type MailListMember, type MailMessage, type MailSuppression, type MailTemplate, type Recipient,
} from "@/lib/mail-play";

/*
 * Buddy - Mail Play on the server: messages and templates in Supabase (migration 0064), files and artwork in the public
 * "mail-play" Storage bucket (mail clients must be able to load them), the sign-up / sign-in audience from Supabase
 * Auth, and delivery through Resend's REST API (RESEND_API_KEY, MAIL_FROM). Migration 0065 adds contact lists, the
 * suppression (unsubscribe) list and open/click tracking; until it is applied the mailbox keeps working without them.
 */

const BUCKET = "mail-play";
const RESEND = "https://api.resend.com";
const set = (value?: string) => Boolean(value && value.trim() && !value.includes("xxx"));

export function mailConfig(aiReady: boolean): MailConfig {
  return {
    configured: set(process.env.RESEND_API_KEY) && set(process.env.MAIL_FROM),
    from: process.env.MAIL_FROM?.trim() || null, replyTo: process.env.MAIL_REPLY_TO?.trim() || null,
    ai: aiReady, maxRecipients: MAX_RECIPIENTS, maxWithFiles: MAX_RECIPIENTS_WITH_FILES,
  };
}
export const brand = () => siteName;
export const site = () => siteUrl().origin;

/* ---------------------------------------------------------------- storage */

let bucketReady = false;
async function ensureBucket() {
  if (bucketReady) return;
  const storage = db().storage;
  const { data } = await storage.getBucket(BUCKET);
  if (!data) {
    const { error } = await storage.createBucket(BUCKET, { public: true, fileSizeLimit: "10MB" });
    if (error && !/already exists/i.test(error.message)) throw new Error(error.message);
  }
  bucketReady = true;
}

const safeName = (name: string) => name.normalize("NFKD").replace(/[^\w.-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(-90) || "file";

/** Store a file in the public bucket and describe it as an attachment. */
export async function storeFile(bytes: Buffer, name: string, type: string, folder: "art" | "files", generated = false): Promise<MailAttachment> {
  await ensureBucket();
  const id = crypto.randomUUID();
  const path = `${folder}/${istDate()}/${id}-${safeName(name)}`;
  const { error } = await db().storage.from(BUCKET).upload(path, bytes, { contentType: type || "application/octet-stream", cacheControl: "31536000", upsert: false });
  if (error) throw new Error(error.message);
  const url = db().storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
  return { id, name, url, path, size: bytes.length, type: type || "application/octet-stream", ...(generated ? { generated } : {}) };
}

/* ---------------------------------------------------------------- messages */

const BASE_COLUMNS = "id,folder,previous_folder,subject,preheader,body_html,from_name,reply_to,to_recipients,cc,bcc,art,attachments,labels,audience,send_mode,starred,important,template_id,scheduled_at,sent_at,recipient_count,sent_count,failed_count,last_error,created_at,updated_at";
/** Whether migration 0065 (tracking, lists, suppressions) is applied; learnt from the first query that needs it. */
let engagementReady: boolean | null = null;
const lacks0065 = (error: { code?: string; message: string } | null) => !!error && (error.code === "42703" || error.code === "PGRST204" || error.code === "42P01" || error.code === "PGRST205" || error.code === "PGRST202" || /column .*(track|list_ids)|could not find the (function|table)/i.test(error.message));
const columns = () => engagementReady === false ? BASE_COLUMNS : `${BASE_COLUMNS},track,list_ids`;
const withDefaults = <T extends object>(row: T) => ({ track: true, list_ids: [], ...row }) as unknown as MailMessage;

/** Run a query that reads the 0065 columns, once more without them if the migration is missing. */
async function readMessages<T>(run: (cols: string) => PromiseLike<{ data: T; error: { code?: string; message: string } | null; count?: number | null }>) {
  let result = await run(columns());
  if (result.error && engagementReady !== false && lacks0065(result.error)) { engagementReady = false; result = await run(columns()); }
  else if (!result.error && engagementReady === null) engagementReady = true;
  return result;
}

/** Unique openers, clickers and unsubscribes per message; nothing (not an error) before migration 0065. */
async function engagementOf(ids: string[]): Promise<Map<string, Engagement>> {
  const map = new Map<string, Engagement>();
  if (!ids.length || engagementReady === false) return map;
  const { data, error } = await db().rpc("admin_mail_engagement", { p_ids: ids });
  if (error) { if (lacks0065(error)) engagementReady = false; return map; }
  for (const row of (data ?? []) as { message_id: string; opens: number; clicks: number; unsubscribes: number }[]) {
    map.set(row.message_id, { opens: Number(row.opens), clicks: Number(row.clicks), unsubscribes: Number(row.unsubscribes) });
  }
  return map;
}

export type MailList = { messages: (Omit<MailMessage, "body_html"> & { snippet: string })[]; counts: Record<MailFolder, number>; total: number };

const PAGE_SIZE = 50;
export async function listMessages(folder: MailFolder, search: string, page: number): Promise<MailList> {
  const term = search.trim().replace(/[%,()*\\]/g, " ").slice(0, 80);
  const { data, error, count } = await readMessages(cols => {
    let query = db().from("mail_messages").select(cols, { count: "exact" });
    if (folder === "inbox") query = query.neq("folder", "trash");
    else if (folder === "starred") query = query.eq("starred", true).neq("folder", "trash");
    else if (folder === "important") query = query.eq("important", true).neq("folder", "trash");
    else if (folder === "sent") query = query.in("folder", ["sent", "sending"]);
    else query = query.eq("folder", folder);
    if (term) query = query.or(`subject.ilike.%${term}%,body_html.ilike.%${term}%,recipients_text.ilike.%${term}%`);
    return query.order("updated_at", { ascending: false }).range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);
  });
  if (error) adminError(error);
  const rows = ((data ?? []) as unknown as MailMessage[]).map(withDefaults);
  const engagement = await engagementOf(rows.filter(row => row.sent_at).map(row => row.id));
  const messages = rows.map(row => {
    const { body_html, ...rest } = row;
    return { ...rest, engagement: engagement.get(row.id), snippet: htmlToText(body_html).replace(/\s+/g, " ").slice(0, 160) };
  });
  return { messages, counts: await folderCounts(), total: count ?? messages.length };
}

async function folderCounts(): Promise<Record<MailFolder, number>> {
  const base = () => db().from("mail_messages").select("id", { count: "exact", head: true });
  const results = await Promise.all([
    base().neq("folder", "trash"), base().eq("starred", true).neq("folder", "trash"), base().eq("important", true).neq("folder", "trash"),
    base().eq("folder", "scheduled"), base().in("folder", ["sent", "sending"]), base().eq("folder", "draft"),
    base().eq("folder", "failed"), base().eq("folder", "trash"),
  ]);
  for (const result of results) if (result.error) adminError(result.error);
  const [inbox, starred, important, scheduled, sent, draft, failed, trash] = results.map(result => result.count ?? 0);
  return { inbox, starred, important, scheduled, sent, draft, failed, trash };
}

export async function getMessage(id: string): Promise<{ message: MailMessage; deliveries: MailDelivery[] }> {
  const [message, deliveries] = await Promise.all([
    readMessages(cols => db().from("mail_messages").select(cols).eq("id", id).maybeSingle()),
    db().from("mail_deliveries").select("id,email,name,status,provider_id,error,created_at").eq("message_id", id).order("created_at").limit(MAX_RECIPIENTS + 50),
  ]);
  if (message.error) adminError(message.error);
  if (!message.data) throw new HttpError(404, "not_found");
  const mail = withDefaults(message.data as object);
  const rows = (deliveries.data ?? []) as MailDelivery[];
  if (mail.sent_at && engagementReady !== false) {
    const [engagement, events] = await Promise.all([
      engagementOf([id]),
      db().from("mail_events").select("email,kind").eq("message_id", id).limit(20_000),
    ]);
    mail.engagement = engagement.get(id) ?? { opens: 0, clicks: 0, unsubscribes: 0 };
    const seen = new Map<string, Set<string>>();
    for (const event of (events.data ?? []) as { email: string; kind: string }[]) seen.set(event.email, (seen.get(event.email) ?? new Set()).add(event.kind));
    for (const row of rows) { const kinds = seen.get(row.email.toLowerCase()); if (kinds) Object.assign(row, { opened: kinds.has("open"), clicked: kinds.has("click"), unsubscribed: kinds.has("unsubscribe") }); }
  }
  return { message: mail, deliveries: rows };
}

export type MessageInput = {
  id?: string; subject: string; preheader: string; body_html: string; from_name: string; reply_to: string | null;
  to_recipients: Recipient[]; cc: string[]; bcc: string[]; art: MailMessage["art"]; attachments: MailAttachment[];
  labels: string[]; audience: AudienceQuery | null; send_mode: MailMessage["send_mode"]; template_id: string | null;
  starred?: boolean; important?: boolean; track?: boolean; list_ids?: string[];
};

/** Create or update a message that has not been sent. A sent message is a record and is never rewritten. */
export async function saveMessage(input: MessageInput, actor: string): Promise<MailMessage> {
  const to = mergeRecipients(input.to_recipients);
  const row = {
    subject: input.subject, preheader: input.preheader, body_html: sanitizeMailHtml(input.body_html), from_name: input.from_name,
    reply_to: input.reply_to && isEmail(input.reply_to) ? input.reply_to.trim() : null,
    to_recipients: to, cc: input.cc.filter(isEmail), bcc: input.bcc.filter(isEmail), art: input.art, attachments: input.attachments,
    labels: [...new Set(input.labels.map(label => label.trim()).filter(Boolean))].slice(0, 12), audience: input.audience,
    send_mode: input.send_mode, template_id: input.template_id?.startsWith("starter-") ? null : input.template_id,
    recipient_count: to.length, updated_at: new Date().toISOString(),
    ...(input.starred !== undefined ? { starred: input.starred } : {}), ...(input.important !== undefined ? { important: input.important } : {}),
  };
  const extra = { ...(input.track !== undefined ? { track: input.track } : {}), ...(input.list_ids ? { list_ids: [...new Set(input.list_ids)].slice(0, 20) } : {}) };
  const write = (cols: string) => {
    // Before migration 0065 the tracking columns do not exist, so they are left out of the row as well.
    const values = cols === BASE_COLUMNS ? row : { ...row, ...extra };
    return input.id
      ? db().from("mail_messages").update(values).eq("id", input.id).in("folder", ["draft", "scheduled", "failed"]).select(cols).maybeSingle()
      : db().from("mail_messages").insert({ ...values, folder: "draft", created_by: actor }).select(cols).single();
  };
  const { data, error } = await readMessages(write);
  if (error) adminError(error);
  if (!data) throw new HttpError(409, "message_locked");
  return withDefaults(data as object);
}

export type MessagePatch = { starred?: boolean; important?: boolean; labels?: string[]; move?: "trash" | "restore" | "draft"; scheduled_at?: string | null };

export async function patchMessages(ids: string[], patch: MessagePatch) {
  const now = new Date().toISOString();
  const simple: Record<string, unknown> = { updated_at: now };
  if (patch.starred !== undefined) simple.starred = patch.starred;
  if (patch.important !== undefined) simple.important = patch.important;
  if (patch.labels) simple.labels = [...new Set(patch.labels.map(label => label.trim()).filter(Boolean))].slice(0, 12);
  if (Object.keys(simple).length > 1) { const { error } = await db().from("mail_messages").update(simple).in("id", ids); if (error) adminError(error); }
  if (patch.move === "trash") {
    const { data, error } = await db().from("mail_messages").select("id,folder").in("id", ids).neq("folder", "trash").neq("folder", "sending");
    if (error) adminError(error);
    // previous_folder differs per row, so each is its own update; a page holds at most 50.
    await Promise.all((data ?? []).map(row => db().from("mail_messages").update({ folder: "trash", previous_folder: row.folder, updated_at: now }).eq("id", row.id)));
  }
  if (patch.move === "restore") {
    const { data, error } = await db().from("mail_messages").select("id,previous_folder").in("id", ids).eq("folder", "trash");
    if (error) adminError(error);
    // A scheduled message restored after its time is due at once; that is what the admin asked for by restoring it.
    await Promise.all((data ?? []).map(row => db().from("mail_messages").update({ folder: row.previous_folder ?? "draft", previous_folder: null, updated_at: now }).eq("id", row.id)));
  }
  // "Cancel schedule" and "Edit again" (a failed send) both return the message to drafts.
  if (patch.move === "draft") { const { error } = await db().from("mail_messages").update({ folder: "draft", scheduled_at: null, updated_at: now }).in("id", ids).in("folder", ["scheduled", "failed"]); if (error) adminError(error); }
  if (patch.scheduled_at !== undefined && patch.move === undefined) {
    const { error } = await db().from("mail_messages").update({ scheduled_at: patch.scheduled_at, updated_at: now }).in("id", ids).eq("folder", "scheduled");
    if (error) adminError(error);
  }
}

/** Delete forever: only from the trash, so one click elsewhere can never lose a message. */
export async function deleteMessages(ids: string[], emptyTrash = false) {
  let query = db().from("mail_messages").delete({ count: "exact" }).eq("folder", "trash");
  if (!emptyTrash) query = query.in("id", ids);
  const { error, count } = await query;
  if (error) adminError(error);
  return count ?? 0;
}

/* ---------------------------------------------------------------- templates */

const TEMPLATE_COLUMNS = "id,name,category,subject,preheader,body_html,art,created_at,updated_at";
export async function listTemplates(): Promise<MailTemplate[]> {
  const { data, error } = await db().from("mail_templates").select(TEMPLATE_COLUMNS).order("updated_at", { ascending: false }).limit(200);
  if (error) adminError(error);
  return (data ?? []) as MailTemplate[];
}
export type TemplateInput = Pick<MailTemplate, "name" | "category" | "subject" | "preheader" | "body_html" | "art"> & { id?: string };
export async function saveTemplate(input: TemplateInput, actor: string): Promise<MailTemplate> {
  const row = { name: input.name, category: input.category, subject: input.subject, preheader: input.preheader, body_html: sanitizeMailHtml(input.body_html), art: input.art, updated_at: new Date().toISOString() };
  const result = input.id && !input.id.startsWith("starter-")
    ? await db().from("mail_templates").update(row).eq("id", input.id).select(TEMPLATE_COLUMNS).maybeSingle()
    : await db().from("mail_templates").insert({ ...row, created_by: actor }).select(TEMPLATE_COLUMNS).single();
  if (result.error) adminError(result.error);
  if (!result.data) throw new HttpError(404, "not_found");
  return result.data as MailTemplate;
}
export async function deleteTemplate(id: string) {
  const { error, count } = await db().from("mail_templates").delete({ count: "exact" }).eq("id", id);
  if (error) adminError(error);
  if (!count) throw new HttpError(404, "not_found");
}

/* ---------------------------------------------------------------- audience */

const DAY = 86_400_000;
/** 00:00 IST on a YYYY-MM-DD date. */
const istStart = (date: string) => new Date(`${date}T00:00:00+05:30`);
const nameOf = (user: User) => String(user.user_metadata?.full_name ?? user.user_metadata?.name ?? "").trim() || null;
const phoneOf = (user: User) => { const value = user.phone || user.user_metadata?.phone || user.user_metadata?.mobile; return value ? String(value) : null; };

/**
 * Who signed up and/or signed in on each India day between `from` and `to` (inclusive, at most 92 days). Sign-ups come
 * from each account's creation time; sign-ins from the Auth audit log, which records every sign-in. Without migration
 * 0064 (or with audit logging off) sign-ins fall back to each account's latest sign-in, and the report says so.
 */
/** Which portal_accounts portals make up each audience portal (as on the Students page). */
const PORTAL_SOURCES: Record<Exclude<AudiencePortal, "all">, string[]> = { tech: ["tech"], boards: ["boards", "exams"], competitive: ["competitive", "exams"], ielts: ["ielts"] };
const PORTAL_LABEL: Record<string, string> = { tech: "tech", exams: "exams", boards: "boards", competitive: "competitive", ielts: "ielts" };
const chunk = <T,>(list: T[], size = 300) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, i * size + size));

/** Every portal account of these users, and whether any of each user's accounts has an active membership. */
async function accountsFor(userIds: string[]) {
  const portals = new Map<string, Set<string>>(), accounts = new Map<string, string[]>(), members = new Set<string>();
  for (const part of chunk(userIds)) {
    const { data, error } = await db().from("portal_accounts").select("auth_user_id,portal,account_id").in("auth_user_id", part);
    if (error) break;
    for (const row of (data ?? []) as { auth_user_id: string; portal: string; account_id: string }[]) {
      portals.set(row.auth_user_id, (portals.get(row.auth_user_id) ?? new Set()).add(PORTAL_LABEL[row.portal] ?? row.portal));
      accounts.set(row.auth_user_id, [...(accounts.get(row.auth_user_id) ?? []), row.account_id]);
    }
  }
  const owner = new Map<string, string>();
  for (const [user, ids] of accounts) for (const id of ids) owner.set(id, user);
  // A user without portal accounts yet still has a profile under their own id.
  for (const user of userIds) if (!accounts.has(user)) owner.set(user, user);
  for (const part of chunk([...owner.keys()])) {
    const { data } = await db().from("subscriptions").select("user_id,tier,status,current_period_end,grace_until").in("user_id", part);
    for (const row of (data ?? []) as (NonNullable<Parameters<typeof entitlementTier>[0]> & { user_id: string })[]) {
      const user = owner.get(String(row.user_id));
      if (user && entitlementTier(row) !== "free") members.add(user);
    }
  }
  return { portals, members };
}

/** The suppressed addresses among these, lower-cased; empty before migration 0065. */
export async function suppressedAmong(emails: string[]): Promise<Set<string>> {
  const found = new Set<string>();
  for (const part of chunk([...new Set(emails.map(email => email.toLowerCase()))])) {
    const { data, error } = await db().from("mail_suppressions").select("email").in("email", part);
    if (error) return found;
    for (const row of data ?? []) found.add(String(row.email));
  }
  return found;
}

export async function audience(query: AudienceQuery): Promise<AudienceReport> {
  const since = istStart(query.from), until = new Date(istStart(query.to).getTime() + DAY);
  if (Number.isNaN(since.getTime()) || Number.isNaN(until.getTime()) || until <= since) throw new HttpError(400, "invalid_range");
  if (until.getTime() - since.getTime() > 92 * DAY) throw new HttpError(400, "range_too_long");
  // Today's sign-ups and sign-ins are an audience: the super admin's own account is not part of it (2026-12-11).
  const users = trackedUsers(await allAuthUsers()).filter(user => user.email);
  const byId = new Map(users.map(user => [user.id, user]));
  const within = (value?: string | null) => !!value && Date.parse(value) >= since.getTime() && Date.parse(value) < until.getTime();

  // user id → { days, signins }
  const signins = new Map<string, { days: Set<string>; count: number }>();
  let signinSource: AudienceReport["signinSource"] = "audit";
  if (query.kind !== "signup") {
    const { data, error } = await db().rpc("admin_mail_signins", { p_since: since.toISOString(), p_until: until.toISOString() });
    if (error) {
      signinSource = "latest";
      for (const user of users) if (within(user.last_sign_in_at)) signins.set(user.id, { days: new Set([istDate(user.last_sign_in_at!)]), count: 1 });
    } else {
      for (const row of (data ?? []) as { user_id: string; day: string; signins: number }[]) {
        if (!byId.has(row.user_id)) continue;
        const entry = signins.get(row.user_id) ?? { days: new Set<string>(), count: 0 };
        entry.days.add(String(row.day).slice(0, 10)); entry.count += Number(row.signins);
        signins.set(row.user_id, entry);
      }
      // A sign-in the audit log missed (logging turned on recently) still counts through last_sign_in_at.
      for (const user of users) if (within(user.last_sign_in_at) && !signins.has(user.id)) signins.set(user.id, { days: new Set([istDate(user.last_sign_in_at!)]), count: 1 });
    }
  }

  const people: AudiencePerson[] = [];
  for (const user of users) {
    const signedUp = query.kind !== "signin" && within(user.created_at);
    const login = query.kind !== "signup" ? signins.get(user.id) : undefined;
    if (!signedUp && !login) continue;
    const days = new Set(login?.days ?? []);
    if (signedUp) days.add(istDate(user.created_at));
    people.push({
      id: user.id, email: user.email!.toLowerCase(), name: nameOf(user), phone: phoneOf(user),
      signedUpAt: user.created_at, lastSignInAt: user.last_sign_in_at ?? null, signins: login?.count ?? 0,
      signedUp, signedIn: !!login, days: [...days].sort().reverse(), portals: [], member: false, suppressed: false,
    });
  }
  const [{ portals, members }, suppressed] = await Promise.all([accountsFor(people.map(person => person.id)), suppressedAmong(people.map(person => person.email))]);
  for (const person of people) {
    person.portals = [...(portals.get(person.id) ?? [])].sort();
    person.member = members.has(person.id);
    person.suppressed = suppressed.has(person.email);
  }
  const portal = query.portal && query.portal !== "all" ? PORTAL_SOURCES[query.portal] : null;
  const plan = query.plan ?? "all";
  for (let i = people.length - 1; i >= 0; i--) {
    const person = people[i];
    if ((portal && !person.portals.some(name => portal.includes(name))) || (plan === "members" && !person.member) || (plan === "free" && person.member)) people.splice(i, 1);
  }
  people.sort((a, b) => (b.days[0] ?? "").localeCompare(a.days[0] ?? "") || (b.lastSignInAt ?? b.signedUpAt).localeCompare(a.lastSignInAt ?? a.signedUpAt));

  const days: AudienceDay[] = [];
  for (let t = until.getTime() - DAY; t >= since.getTime(); t -= DAY) {
    const date = istDate(t);
    const today = people.filter(person => person.days.includes(date));
    days.push({
      date, people: today.length,
      signups: today.filter(person => person.signedUp && istDate(person.signedUpAt) === date).length,
      signins: today.filter(person => person.signedIn && signins.get(person.id)?.days.has(date)).length,
    });
  }
  return { query, days, people, signinSource, generatedAt: new Date().toISOString() };
}

/* ---------------------------------------------------------------- sending */

type Outgoing = { from: string; to: string[]; cc?: string[]; bcc?: string[]; reply_to?: string; subject: string; html: string; text: string; attachments?: { filename: string; path: string }[]; headers?: Record<string, string>; tags?: { name: string; value: string }[] };
type Result = { email: string; name: string | null; status: "sent" | "failed" | "suppressed"; provider_id: string | null; error: string | null };

const pause = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

/** POST to Resend, waiting out a 429 (its default limit is a few requests a second) up to four times. */
async function resend<T>(path: string, body: unknown, idempotencyKey: string): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    const response = await fetch(`${RESEND}${path}`, {
      method: "POST", body: JSON.stringify(body), signal: AbortSignal.timeout(30_000),
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
    });
    if (response.status === 429 && attempt < 4) { await pause(Math.min(8000, Number(response.headers.get("retry-after")) * 1000 || 1200 * (attempt + 1))); continue; }
    const json = await response.json().catch(() => ({})) as { message?: string; name?: string };
    if (!response.ok) throw new Error((json.message || json.name || `Resend returned ${response.status}`).slice(0, 300));
    return json as T;
  }
}

function fromLine(fromName: string) {
  const configured = process.env.MAIL_FROM!.trim();
  if (!fromName.trim()) return configured;
  const address = configured.match(/<([^>]+)>/)?.[1] ?? configured;
  return `${fromName.replace(/["<>\r\n]/g, "").trim()} <${address}>`;
}

/**
 * The email one recipient receives (or everyone, for a "together" message, with `recipient` null). With `tracking`, the
 * links go through the signed click redirect, an open pixel is added and the footer gets a one-click unsubscribe link.
 */
export function buildEmail(message: Pick<MailMessage, "subject" | "preheader" | "body_html" | "art">, recipient: Recipient | null, tracking?: { messageId: string; track: boolean }) {
  const url = site();
  const person = recipient && tracking ? recipient.email.toLowerCase() : null;
  let html = renderEmail({
    subject: personalize(message.subject, recipient, url, false), preheader: personalize(message.preheader, recipient, url, false), body_html: personalize(message.body_html, recipient, url),
    art: message.art, brand: brand(), siteUrl: url,
    unsubscribeUrl: person ? unsubscribeUrl(url, tracking!.messageId, person) : undefined,
    pixelUrl: person && tracking!.track ? pixelUrl(url, tracking!.messageId, person) : undefined,
  });
  if (person && tracking!.track) html = trackLinks(html, url, tracking!.messageId, person);
  const text = htmlToText(html.replace(/<div style="display:none[\s\S]*?<\/div>/, "").replace(/<img [^>]*\/mail\/o\?[^>]*>/, ""));
  return { subject: personalize(message.subject, recipient, url, false).replace(/[\r\n]+/g, " ").trim() || "(no subject)", html, text };
}

function filesOf(message: Pick<MailMessage, "attachments" | "art">) {
  const files = message.attachments.map(file => ({ filename: file.name, path: file.url }));
  for (const art of message.art) if (art.attach) files.push({ filename: `${art.spec.kind}-${art.spec.theme}.png`, path: art.url });
  return files;
}

async function deliver(message: MailMessage): Promise<Result[]> {
  const files = filesOf(message);
  const from = fromLine(message.from_name);
  const replyTo = message.reply_to || process.env.MAIL_REPLY_TO?.trim() || undefined;
  const mailto = replyTo ? `<mailto:${replyTo}?subject=unsubscribe>` : null;
  const headers: Record<string, string> = mailto ? { "List-Unsubscribe": mailto } : {};
  const tags = [{ name: "source", value: "mail_play" }, { name: "message", value: message.id.replace(/-/g, "") }];
  const results: Result[] = [];

  // Nobody who unsubscribed (or bounced, or was blocked by an admin) is ever mailed again.
  const blocked = engagementReady === false ? new Set<string>() : await suppressedAmong([...message.to_recipients.map(person => person.email), ...message.cc, ...message.bcc]);
  if (blocked.size) {
    for (const person of message.to_recipients) if (blocked.has(person.email.toLowerCase())) results.push({ email: person.email, name: person.name ?? null, status: "suppressed", provider_id: null, error: null });
    message = { ...message, to_recipients: message.to_recipients.filter(person => !blocked.has(person.email.toLowerCase())), cc: message.cc.filter(email => !blocked.has(email.toLowerCase())), bcc: message.bcc.filter(email => !blocked.has(email.toLowerCase())) };
    if (!message.to_recipients.length) return results;
  }
  // Individual mail gets per-recipient tracking and a one-click (RFC 8058) unsubscribe; after migration 0065 only.
  const tracked = engagementReady !== false;

  if (message.send_mode === "together") {
    const email = buildEmail(message, message.to_recipients.length === 1 ? message.to_recipients[0] : null);
    const to = message.to_recipients.map(person => person.email);
    try {
      const sent = await resend<{ id: string }>("/emails", { from, to, cc: message.cc, bcc: message.bcc, reply_to: replyTo, ...email, attachments: files.length ? files : undefined, headers, tags } satisfies Outgoing, `mail-play-${message.id}`);
      for (const person of message.to_recipients) results.push({ email: person.email, name: person.name ?? null, status: "sent", provider_id: sent.id, error: null });
    } catch (error) {
      for (const person of message.to_recipients) results.push({ email: person.email, name: person.name ?? null, status: "failed", provider_id: null, error: error instanceof Error ? error.message : "send_failed" });
    }
    return results;
  }

  const one = (person: Recipient): Outgoing => {
    if (!tracked) return { from, to: [person.email], reply_to: replyTo, ...buildEmail(message, person), headers, tags };
    const link = `<${unsubscribeUrl(site(), message.id, person.email.toLowerCase())}>`;
    return {
      from, to: [person.email], reply_to: replyTo, ...buildEmail(message, person, { messageId: message.id, track: message.track !== false }), tags,
      headers: { "List-Unsubscribe": mailto ? `${link}, ${mailto}` : link, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
    };
  };
  if (files.length) {
    // One request per person (the batch endpoint takes no attachments), spaced to stay inside Resend's rate limit.
    for (const person of message.to_recipients) {
      try {
        const sent = await resend<{ id: string }>("/emails", { ...one(person), attachments: files }, `mail-play-${message.id}-${person.email}`);
        results.push({ email: person.email, name: person.name ?? null, status: "sent", provider_id: sent.id, error: null });
      } catch (error) {
        results.push({ email: person.email, name: person.name ?? null, status: "failed", provider_id: null, error: error instanceof Error ? error.message : "send_failed" });
      }
      await pause(260);
    }
    return results;
  }
  for (let i = 0; i < message.to_recipients.length; i += 100) {
    const chunk = message.to_recipients.slice(i, i + 100);
    try {
      const sent = await resend<{ data: { id: string }[] }>("/emails/batch", chunk.map(one), `mail-play-${message.id}-${i}`);
      chunk.forEach((person, index) => results.push({ email: person.email, name: person.name ?? null, status: "sent", provider_id: sent.data?.[index]?.id ?? null, error: null }));
    } catch (error) {
      for (const person of chunk) results.push({ email: person.email, name: person.name ?? null, status: "failed", provider_id: null, error: error instanceof Error ? error.message : "send_failed" });
    }
    await pause(600);
  }
  return results;
}

export function validateForSend(message: Pick<MailMessage, "to_recipients" | "subject" | "body_html" | "attachments" | "art" | "send_mode">) {
  if (!message.to_recipients.length) throw new HttpError(400, "no_recipients");
  if (message.to_recipients.length > MAX_RECIPIENTS) throw new HttpError(400, "too_many_recipients");
  if (message.send_mode === "together" && message.to_recipients.length > 50) throw new HttpError(400, "too_many_together");
  const withFiles = message.attachments.length > 0 || message.art.some(art => art.attach);
  if (withFiles && message.send_mode === "individual" && message.to_recipients.length > MAX_RECIPIENTS_WITH_FILES) throw new HttpError(400, "too_many_with_files");
  if (!message.subject.trim()) throw new HttpError(400, "subject_required");
  if (!htmlToText(message.body_html).trim() && !message.art.length) throw new HttpError(400, "body_required");
}

export function requireMailer() {
  if (!mailConfig(false).configured) throw new HttpError(503, "mail_not_configured");
}

/**
 * Claim a draft/scheduled/failed message for sending (folder → "sending" in one conditional update, so two clicks or
 * the cron and a click can never send it twice), deliver it and file it as sent or failed with a row per recipient.
 */
export async function sendNow(id: string): Promise<void> {
  const { data, error } = await readMessages(cols => db().from("mail_messages").update({ folder: "sending", last_error: null, updated_at: new Date().toISOString() })
    .eq("id", id).in("folder", ["draft", "scheduled", "failed"]).select(cols).maybeSingle());
  if (error) adminError(error);
  if (!data) return;
  const message = withDefaults(data as object);
  let results: Result[] = [];
  try { results = await deliver(message); }
  catch (failure) { results = message.to_recipients.map(person => ({ email: person.email, name: person.name ?? null, status: "failed", provider_id: null, error: failure instanceof Error ? failure.message : "send_failed" })); }
  for (let i = 0; i < results.length; i += 500) {
    const { error: insertError } = await db().from("mail_deliveries").insert(results.slice(i, i + 500).map(result => ({ ...result, message_id: id })));
    if (insertError) console.error(JSON.stringify({ event: "mail_play_delivery_log_failed", message: id, reason: insertError.message.slice(0, 160) }));
  }
  const sent = results.filter(result => result.status === "sent").length, failed = results.filter(result => result.status === "failed").length;
  const lastError = results.find(result => result.error)?.error ?? null;
  await db().from("mail_messages").update({
    folder: sent || !failed ? "sent" : "failed", sent_at: sent ? new Date().toISOString() : null, sent_count: sent, failed_count: failed,
    last_error: lastError ?? (!sent && !failed ? "every recipient is suppressed" : null), updated_at: new Date().toISOString(),
  }).eq("id", id);
}

export async function scheduleMessage(id: string, at: string) {
  if (Date.parse(at) < Date.now() - 60_000) throw new HttpError(400, "schedule_in_past");
  const { data, error } = await db().from("mail_messages").update({ folder: "scheduled", scheduled_at: at, updated_at: new Date().toISOString() })
    .eq("id", id).in("folder", ["draft", "failed", "scheduled"]).select("id").maybeSingle();
  if (error) adminError(error);
  if (!data) throw new HttpError(409, "message_locked");
}

/** Send every scheduled message that is due. Called by the cron route and whenever Mail Play opens. */
export async function dispatchDue(limit = 5) {
  const { data, error } = await db().from("mail_messages").select("id").eq("folder", "scheduled").lte("scheduled_at", new Date().toISOString()).order("scheduled_at").limit(limit);
  if (error) return 0;
  for (const row of data ?? []) await sendNow(row.id);
  return data?.length ?? 0;
}

/** A single test copy to the admin, personalised as them. It is not recorded as a delivery. */
export async function sendTest(message: Pick<MailMessage, "subject" | "preheader" | "body_html" | "art" | "attachments" | "from_name" | "reply_to">, to: Recipient) {
  const files = filesOf(message);
  const email = buildEmail(message, to);
  await resend("/emails", { from: fromLine(message.from_name), to: [to.email], reply_to: message.reply_to || process.env.MAIL_REPLY_TO?.trim() || undefined, ...email, subject: `[Test] ${email.subject}`, attachments: files.length ? files : undefined, tags: [{ name: "source", value: "mail_play_test" }] } satisfies Outgoing, `mail-play-test-${crypto.randomUUID()}`);
}

/* ---------------------------------------------------------------- contact lists (migration 0065) */

const LIST_FIELDS = "id,name,description,color,created_at,updated_at";

export async function listLists(): Promise<ContactList[]> {
  const { data, error } = await db().from("mail_lists").select(`${LIST_FIELDS},mail_list_members(count)`).order("updated_at", { ascending: false }).limit(200);
  if (error) adminError(error);
  return ((data ?? []) as (Omit<ContactList, "members"> & { mail_list_members: { count: number }[] })[]).map(({ mail_list_members, ...list }) => ({ ...list, members: mail_list_members?.[0]?.count ?? 0 }));
}

export async function saveList(input: { id?: string; name: string; description: string; color: string }, actor: string): Promise<ContactList> {
  const row = { name: input.name.trim(), description: input.description.trim(), color: (LIST_COLORS as readonly string[]).includes(input.color) ? input.color : "clay", updated_at: new Date().toISOString() };
  const result = input.id
    ? await db().from("mail_lists").update(row).eq("id", input.id).select(LIST_FIELDS).maybeSingle()
    : await db().from("mail_lists").insert({ ...row, created_by: actor }).select(LIST_FIELDS).single();
  if (result.error) adminError(result.error);
  if (!result.data) throw new HttpError(404, "not_found");
  const { count } = await db().from("mail_list_members").select("email", { count: "exact", head: true }).eq("list_id", result.data.id);
  return { ...(result.data as Omit<ContactList, "members">), members: count ?? 0 };
}

export async function deleteList(id: string) {
  const { error, count } = await db().from("mail_lists").delete({ count: "exact" }).eq("id", id);
  if (error) adminError(error);
  if (!count) throw new HttpError(404, "not_found");
}

export const MAX_LIST_MEMBERS = 20_000;

export async function listMembers(id: string, search = "", page = 0): Promise<{ members: (MailListMember & { suppressed: boolean })[]; total: number }> {
  let query = db().from("mail_list_members").select("email,name,added_at", { count: "exact" }).eq("list_id", id);
  const term = search.trim().replace(/[%,()*\\]/g, " ").slice(0, 80);
  if (term) query = query.or(`email.ilike.%${term}%,name.ilike.%${term}%`);
  const { data, error, count } = await query.order("added_at", { ascending: false }).range(page * 100, page * 100 + 99);
  if (error) adminError(error);
  const rows = (data ?? []) as MailListMember[];
  const blocked = await suppressedAmong(rows.map(row => row.email));
  return { members: rows.map(row => ({ ...row, suppressed: blocked.has(row.email) })), total: count ?? rows.length };
}

/** Add people to a list from recipients or pasted text / CSV ("Name <email>", "email,name" or one address a line). */
export async function addMembers(id: string, people: Recipient[] | string): Promise<{ added: number; total: number }> {
  const parsed = typeof people === "string" ? parseCsv(people) : mergeRecipients(people);
  const { count: before } = await db().from("mail_list_members").select("email", { count: "exact", head: true }).eq("list_id", id);
  const room = MAX_LIST_MEMBERS - (before ?? 0);
  if (room <= 0) throw new HttpError(400, "list_full");
  const rows = parsed.slice(0, room).map(person => ({ list_id: id, email: person.email.toLowerCase(), name: person.name?.slice(0, 160) || null }));
  for (const part of chunk(rows, 500)) {
    const { error } = await db().from("mail_list_members").upsert(part, { onConflict: "list_id,email", ignoreDuplicates: true });
    if (error) adminError(error, { violates: 404 });
  }
  await db().from("mail_lists").update({ updated_at: new Date().toISOString() }).eq("id", id);
  const { count: after } = await db().from("mail_list_members").select("email", { count: "exact", head: true }).eq("list_id", id);
  return { added: (after ?? 0) - (before ?? 0), total: after ?? 0 };
}

/** CSV with an email column (and optionally a name column), or anything parseRecipients understands. */
export function parseCsv(text: string): Recipient[] {
  const lines = text.split(/\r?\n/).filter(line => line.trim());
  const header = lines[0]?.toLowerCase().split(/[,;\t]/).map(cell => cell.trim().replace(/^"|"$/g, ""));
  const emailAt = header?.findIndex(cell => /^e-?mail/.test(cell)) ?? -1;
  if (emailAt < 0) return parseRecipients(text).recipients;
  const nameAt = header!.findIndex(cell => /^(full ?)?name$/.test(cell));
  const people: Recipient[] = [];
  for (const line of lines.slice(1)) {
    const cells = line.split(/[,;\t]/).map(cell => cell.trim().replace(/^"|"$/g, ""));
    if (isEmail(cells[emailAt] ?? "")) people.push({ email: cells[emailAt], name: nameAt >= 0 ? cells[nameAt] || null : null });
  }
  return mergeRecipients(people);
}

export async function removeMembers(id: string, emails: string[]) {
  const { error, count } = await db().from("mail_list_members").delete({ count: "exact" }).eq("list_id", id).in("email", emails.map(email => email.toLowerCase()));
  if (error) adminError(error);
  return count ?? 0;
}

/** Every member of these lists, without the suppressed ones, as recipients for a message. */
export async function recipientsOfLists(ids: string[]): Promise<{ people: Recipient[]; suppressed: number }> {
  const people: Recipient[] = [];
  for (const id of ids.slice(0, 20)) {
    for (let page = 0; ; page++) {
      const { data, error } = await db().from("mail_list_members").select("email,name").eq("list_id", id).order("email").range(page * 1000, page * 1000 + 999);
      if (error) adminError(error);
      people.push(...((data ?? []) as Recipient[]));
      if (!data || data.length < 1000) break;
    }
  }
  const merged = mergeRecipients(people);
  const blocked = await suppressedAmong(merged.map(person => person.email));
  return { people: merged.filter(person => !blocked.has(person.email.toLowerCase())), suppressed: blocked.size };
}

/* ---------------------------------------------------------------- suppressions (migration 0065) */

export async function listSuppressions(search = "", page = 0): Promise<{ suppressions: MailSuppression[]; total: number }> {
  let query = db().from("mail_suppressions").select("email,reason,note,created_at,mail_messages(subject)", { count: "exact" });
  const term = search.trim().replace(/[%,()*\\]/g, " ").slice(0, 80);
  if (term) query = query.ilike("email", `%${term}%`);
  const { data, error, count } = await query.order("created_at", { ascending: false }).range(page * 100, page * 100 + 99);
  if (error) adminError(error);
  const rows = (data ?? []) as unknown as (Omit<MailSuppression, "subject"> & { mail_messages: { subject: string } | null })[];
  return { suppressions: rows.map(({ mail_messages, ...row }) => ({ ...row, subject: mail_messages?.subject ?? null })), total: count ?? rows.length };
}

export async function addSuppressions(emails: string[], note: string | null) {
  const clean = [...new Set(emails.map(email => email.trim().toLowerCase()).filter(isEmail))].slice(0, 5000);
  for (const email of clean) await suppress(email, "manual", null, note);
  return clean.length;
}

export async function removeSuppressions(emails: string[]) {
  const { error, count } = await db().from("mail_suppressions").delete({ count: "exact" }).in("email", emails.map(email => email.toLowerCase()));
  if (error) adminError(error);
  return count ?? 0;
}

/* ---------------------------------------------------------------- insights (migration 0065) */

export async function insights(days: number): Promise<MailInsights> {
  const since = new Date(Date.now() - days * DAY);
  const { data, error } = await db().rpc("admin_mail_insights", { p_since: since.toISOString() });
  if (error) adminError(error);
  const raw = (data ?? {}) as Record<string, unknown>;
  const num = (key: string) => Number(raw[key] ?? 0);
  return {
    campaigns: num("campaigns"), recipients: num("recipients"), delivered: num("delivered"), failed: num("failed"),
    opens: num("opens"), clicks: num("clicks"), unsubscribes: num("unsubscribes"), suppressed: num("suppressed"), lists: num("lists"), contacts: num("contacts"),
    days: ((raw.days ?? []) as { day: string; campaigns: number; delivered: number }[]).map(day => ({ day: String(day.day).slice(0, 10), campaigns: Number(day.campaigns), delivered: Number(day.delivered) })),
    top: ((raw.top ?? []) as MailInsights["top"]).map(row => ({ ...row, sent_count: Number(row.sent_count), opens: Number(row.opens), clicks: Number(row.clicks) })),
    recent: (raw.recent ?? []) as MailInsights["recent"],
    windowDays: days, generatedAt: new Date().toISOString(),
  };
}
