import "server-only";
import { z } from "zod";
import { completeWithFallback, defaultProvider } from "./ai-providers";
import { validatedAiJson } from "./ai-json";
import { HttpError } from "./http";
import { siteName } from "@/lib/seo";
import { ART_THEMES, istToday, sanitizeMailHtml, seasonalArt, type ArtKind, type ArtSpec, type ArtTheme } from "@/lib/mail-play";

/*
 * Buddy - Mail Play's writer: drafts a whole email (subject, preview line, body and matching artwork) from a brief,
 * rewrites the current draft (improve, shorten, change tone) or produces a reusable template. Uses the app's default
 * AI provider with its fallbacks (lib/server/ai-providers.ts).
 */

export const aiReady = () => defaultProvider() !== null;

const KINDS = ["banner", "greeting", "promo", "announcement", "welcome", "event", "thanks"] as const satisfies readonly ArtKind[];
const THEMES = Object.keys(ART_THEMES) as [ArtTheme, ...ArtTheme[]];

const artSchema = z.object({
  kind: z.enum(KINDS), theme: z.enum(THEMES),
  headline: z.string().min(2).max(40), subline: z.string().max(80).optional(), badge: z.string().max(22).optional(), cta: z.string().max(22).optional(),
});
const draftSchema = z.object({
  subject: z.string().min(3).max(120),
  preheader: z.string().max(140),
  body_html: z.string().min(20).max(12000),
  art: artSchema,
  template_name: z.string().max(60).optional(),
  category: z.string().max(30).optional(),
});
export type AiDraft = { subject: string; preheader: string; body_html: string; art: ArtSpec; template_name?: string; category?: string };

export type AiRequest = {
  mode: "write" | "improve" | "shorter" | "friendlier" | "formal" | "template" | "art";
  brief: string; tone: string; audience: string; current?: { subject: string; body_html: string };
};

const SYSTEM = `You write marketing and relationship emails for ${siteName}, an online learning platform (tech courses, board exams, competitive exams, IELTS).
Write warm, decent, professional emails a real company would be proud to send: clear subject, one idea per paragraph, a single call to action, no spam words, no ALL CAPS, at most one emoji in the subject and none in the body headline.
Body HTML rules: use only <p>, <h3>, <ul>, <ol>, <li>, <strong>, <em>, <a href>, <br>. Inline style is allowed only on <a> buttons: style="display:inline-block;padding:12px 22px;border-radius:999px;background:#d97757;color:#ffffff;font-weight:600;text-decoration:none".
Personalise with the tokens {{first_name}} (greeting), and link buttons to {{site_url}} unless the brief gives a link. Never invent prices, discounts, dates or statistics the brief does not give; use a neutral phrase instead.
Close with "Warm regards," and "Team ${siteName}".
Also design the header artwork: kind is one of ${KINDS.join(", ")}; theme is one of ${THEMES.join(", ")} (pick a festival theme only for that festival); headline at most 40 characters; subline at most 80; badge at most 22; cta at most 22 (only for promo or event).
Today is ${"{{today}}"}. Return only JSON.`;

const instruction = (request: AiRequest) => {
  const current = request.current ? `\nCurrent subject: ${request.current.subject}\nCurrent body HTML:\n${request.current.body_html.slice(0, 8000)}` : "";
  switch (request.mode) {
    case "improve": return `Improve this email: clearer, more engaging and polished, same intent and facts.${current}`;
    case "shorter": return `Rewrite this email at about half the length, keeping the call to action.${current}`;
    case "friendlier": return `Rewrite this email in a warmer, friendlier tone.${current}`;
    case "formal": return `Rewrite this email in a more formal, professional tone.${current}`;
    case "template": return `Create a reusable email template (fill template_name and category, a single lowercase word such as greeting, promotion, onboarding, newsletter, event, announcement). Purpose: ${request.brief}`;
    case "art": return `Design only the header artwork for this email, keeping the subject, preheader and body exactly as given.${current}`;
    default: return `Write a new email. Brief: ${request.brief}`;
  }
};

export async function writeMail(request: AiRequest, signal?: AbortSignal): Promise<AiDraft> {
  const provider = defaultProvider();
  if (!provider) throw new HttpError(503, "ai_unavailable");
  const prompt = `${instruction(request)}\nTone: ${request.tone || "warm and professional"}.\nAudience: ${request.audience || "learners who use the platform"}.${request.brief && request.mode !== "write" && request.mode !== "template" ? `\nExtra guidance: ${request.brief}` : ""}`;
  const draft = await validatedAiJson(draftSchema, prompt, async text => {
    const completion = await completeWithFallback(provider, SYSTEM.replace("{{today}}", istToday()), [{ role: "user", content: text }], 3000, signal, "mail_play", { timeoutMs: 60_000 });
    if (completion.truncated) throw new Error("truncated");
    return completion.text;
  }, signal);
  return { ...draft, body_html: sanitizeMailHtml(draft.body_html) };
}

/** Artwork for a draft without calling AI: the season's greeting when one is near, else a banner from the subject. */
export function quickArt(subject: string): ArtSpec {
  const season = seasonalArt();
  const lower = subject.toLowerCase();
  if (/sale|offer|discount|% off|deal|coupon/.test(lower)) return { kind: "promo", theme: "sunset", headline: subject.replace(/\{\{[^}]+\}\}/g, "").replace(/[,!].*$/, "").trim().slice(0, 40) || "Special offer", subline: "A limited-time offer for you", badge: "Limited time", cta: "Claim offer" };
  if (/welcome/.test(lower)) return { kind: "welcome", theme: "royal", headline: "Welcome aboard!", subline: "Your learning journey starts today", badge: "New member" };
  if (/thank/.test(lower)) return { kind: "thanks", theme: "festive", headline: "Thank you!", subline: "For learning and growing with us", badge: "With gratitude" };
  if (/webinar|live|event|invite|class/.test(lower)) return { kind: "event", theme: "royal", headline: "You're invited", subline: "Join us live and learn together", badge: "Save the date", cta: "Save my seat" };
  if (/launch|new course|introducing|just released/.test(lower)) return { kind: "announcement", theme: "ocean", headline: "Just launched", subline: "Something new is waiting for you", badge: "New" };
  return season;
}
