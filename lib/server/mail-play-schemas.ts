import "server-only";
import { z } from "zod";
import { MAX_RECIPIENTS } from "@/lib/mail-play";

/** Request shapes shared by the Buddy - Mail Play routes (app/api/super-admin/mail-play/*). */
export const email = z.string().trim().toLowerCase().max(320);
export const audiencePortal = z.enum(["all", "tech", "boards", "competitive", "ielts"]);
export const audiencePlan = z.enum(["all", "members", "free"]);
export const artSpec = z.object({
  kind: z.enum(["banner", "greeting", "promo", "announcement", "welcome", "event", "thanks"]),
  theme: z.enum(["christmas", "newyear", "diwali", "holi", "birthday", "festive", "ocean", "sunset", "forest", "royal", "mono"]),
  headline: z.string().max(80), subline: z.string().max(140).optional(), badge: z.string().max(40).optional(), cta: z.string().max(40).optional(),
});
const publicUrl = z.url({ protocol: /^https?$/ }).max(1000);
export const artItem = z.object({ id: z.string().max(64), url: publicUrl, spec: artSpec, placement: z.enum(["top", "bottom"]), attach: z.boolean(), link: z.url().max(1000).optional() });
export const attachment = z.object({ id: z.string().max(64), name: z.string().max(200), url: publicUrl, path: z.string().max(400), size: z.number().int().min(0), type: z.string().max(120), generated: z.boolean().optional() });
export const messageSchema = z.object({
  id: z.uuid().optional(),
  subject: z.string().max(300).default(""), preheader: z.string().max(300).default(""), body_html: z.string().max(200_000).default(""),
  from_name: z.string().max(120).default(""), reply_to: z.string().max(320).nullable().default(null),
  to_recipients: z.array(z.object({ email, name: z.string().max(160).nullable().optional() })).max(MAX_RECIPIENTS + 500).default([]),
  cc: z.array(email).max(50).default([]), bcc: z.array(email).max(50).default([]),
  art: z.array(artItem).max(6).default([]), attachments: z.array(attachment).max(10).default([]),
  labels: z.array(z.string().max(40)).max(12).default([]),
  audience: z.object({ kind: z.enum(["signup", "signin", "both"]), from: z.iso.date(), to: z.iso.date(), portal: audiencePortal.optional(), plan: audiencePlan.optional() }).nullable().default(null),
  send_mode: z.enum(["individual", "together"]).default("individual"),
  template_id: z.string().max(64).nullable().default(null),
  starred: z.boolean().optional(), important: z.boolean().optional(),
  track: z.boolean().optional(), list_ids: z.array(z.uuid()).max(20).optional(),
});
export const templateSchema = z.object({
  id: z.string().max(64).optional(),
  name: z.string().trim().min(1).max(120), category: z.string().trim().toLowerCase().regex(/^[a-z0-9_-]{1,40}$/).default("general"),
  subject: z.string().max(300).default(""), preheader: z.string().max(300).default(""), body_html: z.string().max(200_000).default(""),
  art: z.array(artItem).max(6).default([]),
});
export const listSchema = z.object({
  id: z.uuid().optional(), name: z.string().trim().min(1).max(80), description: z.string().trim().max(300).default(""), color: z.string().max(16).default("clay"),
});
export const membersSchema = z.object({
  id: z.uuid(),
  people: z.array(z.object({ email, name: z.string().max(160).nullable().optional() })).max(20_000).optional(),
  text: z.string().max(2_000_000).optional(),
});
