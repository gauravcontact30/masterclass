/*
 * Buddy - Mail Play (super admin → Growth): shared shapes, starter templates, art presets and the email renderer.
 * Plain data and string functions with no server imports, so the composer's preview and the sender produce the
 * same email byte for byte.
 */

export const MAIL_FOLDERS = ["inbox", "starred", "important", "scheduled", "sent", "draft", "failed", "trash"] as const;
export type MailFolder = (typeof MAIL_FOLDERS)[number];
/** Folders stored on a message; inbox, starred and important are views over them. */
export type StoredFolder = "draft" | "scheduled" | "sending" | "sent" | "failed" | "trash";

export type Recipient = { email: string; name?: string | null };
export type ArtKind = "banner" | "greeting" | "promo" | "announcement" | "welcome" | "event" | "thanks";
export type ArtTheme = "christmas" | "newyear" | "diwali" | "holi" | "birthday" | "festive" | "ocean" | "sunset" | "forest" | "royal" | "mono";
export type ArtSpec = { kind: ArtKind; theme: ArtTheme; headline: string; subline?: string; badge?: string; cta?: string };
/** A generated image: shown in the email at `placement`, and also sent as a file when `attach` is set. */
export type MailArt = { id: string; url: string; spec: ArtSpec; placement: "top" | "bottom"; attach: boolean; link?: string };
export type MailAttachment = { id: string; name: string; url: string; path: string; size: number; type: string; generated?: boolean };

export type MailMessage = {
  id: string; folder: StoredFolder; previous_folder: StoredFolder | null;
  subject: string; preheader: string; body_html: string; from_name: string; reply_to: string | null;
  to_recipients: Recipient[]; cc: string[]; bcc: string[];
  art: MailArt[]; attachments: MailAttachment[]; labels: string[];
  audience: AudienceQuery | null; send_mode: SendMode; starred: boolean;
  /** Opens and clicks are tracked and an unsubscribe link added (individual sends only, migration 0065). */
  track: boolean; list_ids: string[];
  /** Unique openers, clickers and unsubscribes, filled in by the mailbox list and reading pane. */
  engagement?: Engagement; important: boolean; template_id: string | null;
  scheduled_at: string | null; sent_at: string | null;
  recipient_count: number; sent_count: number; failed_count: number; last_error: string | null;
  created_at: string; updated_at: string;
};
export type Engagement = { opens: number; clicks: number; unsubscribes: number };
export type MailDelivery = {
  id: number; email: string; name: string | null; status: "sent" | "failed" | "suppressed"; provider_id: string | null; error: string | null; created_at: string;
  opened?: boolean; clicked?: boolean; unsubscribed?: boolean;
};
export type MailTemplate = {
  id: string; name: string; category: string; subject: string; preheader: string; body_html: string; art: MailArt[];
  created_at: string; updated_at: string; builtIn?: boolean;
};

export type SendMode = "individual" | "together";
export type AudienceKind = "signup" | "signin" | "both";
/** Which portal's accounts (lib/server/admin-students.ts maps each to portal_accounts rows) and which plan. */
export const AUDIENCE_PORTALS = { all: "All portals", tech: "Tech Pro", boards: "Board Exams", competitive: "Govt. & Competitive Exams", ielts: "IELTS" } as const;
export type AudiencePortal = keyof typeof AUDIENCE_PORTALS;
export type AudiencePlan = "all" | "members" | "free";
export type AudienceQuery = { kind: AudienceKind; from: string; to: string; portal?: AudiencePortal; plan?: AudiencePlan };
export type AudiencePerson = {
  id: string; email: string; name: string | null; phone: string | null;
  signedUpAt: string; lastSignInAt: string | null; signins: number; signedUp: boolean; signedIn: boolean;
  /** Portals the person has an account in, whether any account has an active membership, and whether they unsubscribed. */
  portals: string[]; member: boolean; suppressed: boolean;
  /** IST dates (YYYY-MM-DD) this person signed up or signed in within the window. */
  days: string[];
};
export type AudienceDay = { date: string; signups: number; signins: number; people: number };
export type AudienceReport = {
  query: AudienceQuery; days: AudienceDay[]; people: AudiencePerson[];
  /** "audit": sign-ins from the Auth audit log (every sign-in); "latest": only each account's latest sign-in. */
  signinSource: "audit" | "latest"; generatedAt: string;
};

export type MailList = { id: string; name: string; description: string; color: string; members: number; created_at: string; updated_at: string };
export type MailListMember = { email: string; name: string | null; added_at: string };
export type MailSuppression = { email: string; reason: "unsubscribed" | "bounced" | "complained" | "manual"; note: string | null; created_at: string; subject?: string | null };
export type MailInsights = {
  campaigns: number; recipients: number; delivered: number; failed: number; opens: number; clicks: number; unsubscribes: number;
  suppressed: number; lists: number; contacts: number;
  days: { day: string; campaigns: number; delivered: number }[];
  top: { id: string; subject: string; sent_at: string; sent_count: number; opens: number; clicks: number }[];
  recent: { kind: "open" | "click" | "unsubscribe"; email: string; url: string | null; created_at: string; subject: string }[];
  windowDays: number; generatedAt: string;
};
export const LIST_COLORS = ["clay", "blue", "green", "violet", "amber", "rose", "teal", "slate"] as const;

export type MailConfig = { configured: boolean; from: string | null; replyTo: string | null; ai: boolean; maxRecipients: number; maxWithFiles: number };

export const MAX_RECIPIENTS = 2000;
/** Resend's batch endpoint takes no attachments, so mail with files goes one request per person. */
export const MAX_RECIPIENTS_WITH_FILES = 250;

/** Tokens the composer offers; each is replaced per recipient. */
export const MAIL_TOKENS = [
  { token: "{{first_name}}", label: "First name" },
  { token: "{{name}}", label: "Full name" },
  { token: "{{email}}", label: "Email" },
  { token: "{{today}}", label: "Today's date" },
  { token: "{{site_url}}", label: "Site link" },
] as const;

const EMAIL = /^[^\s@<>(),;:"[\]]+@[^\s@<>(),;:"[\]]+\.[a-z]{2,}$/i;
export const isEmail = (value: string) => value.length <= 320 && EMAIL.test(value.trim());

/** "Ada <ada@x.com>, bob@y.com; c@z.com" → recipients, de-duplicated by address; anything unreadable is returned in `invalid`. */
export function parseRecipients(input: string): { recipients: Recipient[]; invalid: string[] } {
  const seen = new Set<string>(), recipients: Recipient[] = [], invalid: string[] = [];
  for (const raw of input.split(/[,;\n]+/).map(part => part.trim()).filter(Boolean)) {
    const match = raw.match(/^\s*"?([^"<]*?)"?\s*<([^>]+)>\s*$/);
    const email = (match ? match[2] : raw).trim().toLowerCase();
    const name = match?.[1]?.trim() || null;
    if (!isEmail(email)) { invalid.push(raw); continue; }
    if (seen.has(email)) continue;
    seen.add(email); recipients.push({ email, name });
  }
  return { recipients, invalid };
}

export function mergeRecipients(...lists: Recipient[][]): Recipient[] {
  const byEmail = new Map<string, Recipient>();
  for (const list of lists) for (const person of list) {
    const email = person.email.trim().toLowerCase();
    if (!isEmail(email)) continue;
    const known = byEmail.get(email);
    byEmail.set(email, { email, name: known?.name || person.name || null });
  }
  return [...byEmail.values()];
}

export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Today in India as "11 December 2026": the dashboard's day everywhere. */
export const istToday = (now = Date.now()) => new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(now));
/** YYYY-MM-DD in India. */
export const istDate = (value: string | number | Date = Date.now()) => new Date(new Date(value).getTime() + 5.5 * 3600_000).toISOString().slice(0, 10);

const firstName = (name?: string | null, email?: string) => (name?.trim().split(/\s+/)[0]) || (email ? email.split("@")[0].replace(/[._-]+/g, " ").replace(/\b\w/g, c => c.toUpperCase()).split(" ")[0] : "there");

/** Fill the tokens for one recipient. Values are HTML-escaped; the subject is plain text, so pass `html: false` for it. */
export function personalize(text: string, recipient: Recipient | null, siteUrl: string, html = true, now = Date.now()) {
  const esc = html ? escapeHtml : (value: string) => value;
  const values: Record<string, string> = {
    first_name: firstName(recipient?.name, recipient?.email),
    name: recipient?.name?.trim() || firstName(recipient?.name, recipient?.email),
    email: recipient?.email ?? "",
    today: istToday(now),
    site_url: siteUrl,
  };
  return text.replace(/\{\{\s*(first_name|name|email|today|site_url)\s*\}\}/g, (_, key: string) => esc(values[key]));
}

/** Removes scripts, frames, forms, event handlers and javascript: links from authored HTML. The author is a super admin; this keeps a pasted snippet from breaking mail clients or the preview. */
export function sanitizeMailHtml(html: string) {
  const tags = "script|style|iframe|object|embed|form|input|button|textarea|select|meta|link|base";
  return html
    // Paired elements go with their content first, then any opening, closing or self-closing tag left over.
    .replace(new RegExp(`<\\s*(${tags})\\b[^>]*>[\\s\\S]*?<\\s*\\/\\s*\\1\\s*>`, "gi"), "")
    .replace(new RegExp(`<\\s*\\/?\\s*(${tags})\\b[^>]*>`, "gi"), "")
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*(["'])\s*(javascript|vbscript|data:text)[^"']*\2/gi, '$1="#"');
}

/** Plain-text part for clients that do not show HTML (and spam filters that prefer both parts). */
export function htmlToText(html: string) {
  return html
    .replace(/<\s*br\s*\/?>/gi, "\n").replace(/<\/(p|div|h[1-6]|li|tr)>/gi, "\n").replace(/<li[^>]*>/gi, "• ")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>(.*?)<\/a>/gi, "$2 ($1)").replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
    .replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

export type RenderInput = {
  subject: string; preheader?: string; body_html: string; art?: MailArt[]; brand: string; siteUrl: string;
  /** A recipient's own unsubscribe link and open pixel (lib/server/mail-play-tracking.ts). */
  unsubscribeUrl?: string; pixelUrl?: string;
};

/** The full email document: a 600 px table layout that Gmail, Outlook and Apple Mail all render the same way. */
export function renderEmail({ subject, preheader = "", body_html, art = [], brand, siteUrl, unsubscribeUrl, pixelUrl }: RenderInput) {
  const image = (item: MailArt) => {
    const img = `<img src="${escapeHtml(item.url)}" width="600" alt="${escapeHtml(item.spec.headline)}" style="display:block;width:100%;max-width:600px;height:auto;border:0;border-radius:14px">`;
    return `<tr><td style="padding:${item.placement === "top" ? "0 0 20px" : "20px 0 0"}">${item.link ? `<a href="${escapeHtml(item.link)}" target="_blank">${img}</a>` : img}</td></tr>`;
  };
  const top = art.filter(item => item.placement === "top").map(image).join("");
  const bottom = art.filter(item => item.placement === "bottom").map(image).join("");
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHtml(subject)}</title></head>
<body style="margin:0;padding:0;background:#f4f2ee">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(preheader)}&#8203;&#160;&#8203;&#160;&#8203;&#160;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f2ee"><tr><td align="center" style="padding:28px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px">
<tr><td style="padding:0 4px 16px;font:700 15px/1.2 Georgia,'Times New Roman',serif;color:#141413"><a href="${escapeHtml(siteUrl)}" style="color:#141413;text-decoration:none">${escapeHtml(brand)}</a></td></tr>
${top}
<tr><td style="background:#ffffff;border:1px solid #e8e6dc;border-radius:16px;padding:28px 30px;font:16px/1.65 -apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#2b2a27">${body_html}</td></tr>
${bottom}
<tr><td style="padding:20px 6px 0;font:12px/1.6 -apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#87857c;text-align:center">You are receiving this because you have an account with ${escapeHtml(brand)}.<br><a href="${escapeHtml(siteUrl)}" style="color:#87857c">${escapeHtml(siteUrl.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</a>${unsubscribeUrl ? `<br><a href="${escapeHtml(unsubscribeUrl)}" style="color:#87857c">Unsubscribe</a> from these emails` : ""}${pixelUrl ? `<img src="${escapeHtml(pixelUrl)}" width="1" height="1" alt="" style="display:block;width:1px;height:1px;border:0">` : ""}</td></tr>
</table></td></tr></table></body></html>`;
}

/** Colours for each art theme: two gradient stops, an accent for badges and the ink for text. */
export const ART_THEMES: Record<ArtTheme, { label: string; from: string; to: string; accent: string; ink: string; ornament: "snow" | "sparkle" | "lamp" | "dots" | "confetti" | "waves" | "leaves" | "none" }> = {
  christmas: { label: "Christmas", from: "#0f5132", to: "#b42318", accent: "#f5c542", ink: "#ffffff", ornament: "snow" },
  newyear: { label: "New Year", from: "#0b1d51", to: "#4b2a8a", accent: "#f7c948", ink: "#ffffff", ornament: "sparkle" },
  diwali: { label: "Diwali", from: "#5a0f2e", to: "#d9480f", accent: "#ffd43b", ink: "#fff8e6", ornament: "lamp" },
  holi: { label: "Holi", from: "#e64980", to: "#4c6ef5", accent: "#fcc419", ink: "#ffffff", ornament: "confetti" },
  birthday: { label: "Birthday", from: "#f783ac", to: "#9775fa", accent: "#ffe066", ink: "#ffffff", ornament: "confetti" },
  festive: { label: "Festive gold", from: "#3b2a12", to: "#a97a1f", accent: "#ffe8a3", ink: "#fffaf0", ornament: "sparkle" },
  ocean: { label: "Ocean", from: "#0b3a5b", to: "#1c7ed6", accent: "#63e6be", ink: "#ffffff", ornament: "waves" },
  sunset: { label: "Sunset", from: "#c2255c", to: "#f08c00", accent: "#fff3bf", ink: "#ffffff", ornament: "dots" },
  forest: { label: "Forest", from: "#1b4332", to: "#40916c", accent: "#d8f3dc", ink: "#ffffff", ornament: "leaves" },
  royal: { label: "Royal", from: "#2b2d6e", to: "#7048e8", accent: "#ffd8a8", ink: "#ffffff", ornament: "dots" },
  mono: { label: "Classic", from: "#141413", to: "#3d3d3a", accent: "#d97757", ink: "#faf9f5", ornament: "none" },
};
export const ART_KINDS: Record<ArtKind, { label: string; hint: string }> = {
  banner: { label: "Header banner", hint: "A wide header for newsletters and updates" },
  greeting: { label: "Greeting card", hint: "Festivals, wishes and seasonal greetings" },
  promo: { label: "Promotional ad", hint: "Offers, discounts and sales with a badge" },
  announcement: { label: "Announcement", hint: "Launches, new courses and big news" },
  welcome: { label: "Welcome card", hint: "For people who just signed up" },
  event: { label: "Event invite", hint: "Webinars, live classes and deadlines" },
  thanks: { label: "Thank-you card", hint: "Gratitude for learners and customers" },
};

/** What to suggest for today's date: the nearest occasion within the next two weeks, else a neutral banner. */
export function seasonalArt(now = Date.now()): ArtSpec {
  const date = istDate(now), md = date.slice(5);
  const year = Number(date.slice(0, 4));
  if (md >= "12-10" && md <= "12-27") return { kind: "greeting", theme: "christmas", headline: "Merry Christmas", subline: "Warm wishes and a joyful season of learning", badge: "Season's greetings" };
  if (md >= "12-28" || md <= "01-07") return { kind: "greeting", theme: "newyear", headline: `Happy New Year ${md >= "12-28" ? year + 1 : year}`, subline: "New goals, new skills, a brilliant year ahead", badge: "Cheers!" };
  if (md >= "10-15" && md <= "11-15") return { kind: "greeting", theme: "diwali", headline: "Happy Diwali", subline: "May the festival of lights brighten your path", badge: "Shubh Deepavali" };
  if (md >= "03-01" && md <= "03-20") return { kind: "greeting", theme: "holi", headline: "Happy Holi", subline: "A colourful season of learning and joy", badge: "Rang Barse" };
  return { kind: "banner", theme: "royal", headline: "Learn something new today", subline: "Fresh lessons, practice and guides waiting for you", badge: "MasterClass Buddy" };
}

const p = (text: string) => `<p style="margin:0 0 14px">${text}</p>`;
const button = (label: string, href = "{{site_url}}") => `<p style="margin:22px 0"><a href="${href}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#d97757;color:#ffffff;font-weight:600;text-decoration:none">${label}</a></p>`;
const sign = `<p style="margin:22px 0 0">Warm regards,<br><strong>Team MasterClass Buddy</strong></p>`;
const h3 = (text: string) => `<h3 style="margin:20px 0 6px;font-size:17px;color:#141413">${text}</h3>`;
const ul = (items: string[]) => `<ul style="margin:0 0 14px;padding-left:20px">${items.map(item => `<li style="margin:0 0 6px">${item}</li>`).join("")}</ul>`;
const box = (html: string, tone = "#fdf6f1", edge = "#d97757") => `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:6px 0 16px;width:100%;border:1px solid ${edge};border-radius:12px;background:${tone}"><tr><td style="padding:14px 18px">${html}</td></tr></table>`;
const note = (text: string) => `<p style="margin:0 0 14px;font-size:13px;color:#87857c">${text}</p>`;
const site = (path: string) => `{{site_url}}${path}`;
const rows = (pairs: [string, string][]) => `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;font-size:15px">${pairs.map(([k, v]) => `<tr><td style="padding:4px 12px 4px 0;white-space:nowrap"><strong>${k}</strong></td><td style="padding:4px 0">${v}</td></tr>`).join("")}</table>`;

/** Template groups, in gallery order: one for each audience of the platform, then lifecycle and seasonal mail. */
export const TEMPLATE_GROUPS: { id: string; label: string; hint: string }[] = [
  { id: "tech", label: "Tech Pro", hint: "Developers and IT professionals" },
  { id: "board-exams", label: "Board Exams", hint: "School students and parents" },
  { id: "govt-exams", label: "Govt. & Competitive", hint: "Government job and entrance exam aspirants" },
  { id: "ielts", label: "IELTS", hint: "IELTS test takers" },
  { id: "onboarding", label: "Welcome", hint: "New sign-ups" },
  { id: "engagement", label: "Engagement", hint: "Feedback, milestones, referrals and win-back" },
  { id: "billing", label: "Membership", hint: "Trials, receipts, renewals and payments" },
  { id: "promotion", label: "Offers", hint: "Sales and discounts" },
  { id: "announcement", label: "Announcements", hint: "Launches and news" },
  { id: "event", label: "Events", hint: "Live classes and webinars" },
  { id: "newsletter", label: "Newsletters", hint: "Regular digests" },
  { id: "greeting", label: "Greetings", hint: "Festivals and wishes" },
];

/** "[Exam name]"-style placeholders still in a subject or body: the composer asks for them to be filled before sending. */
export function placeholdersIn(text: string) {
  return [...new Set(text.replace(/<[^>]+>/g, " ").match(/\[[A-Z][^\]\n<>]{0,48}\]/g) ?? [])];
}

/** Ready-made templates, always available beside the saved ones. Ids start with "starter-" so they are never written. */
export const STARTER_TEMPLATES: (Omit<MailTemplate, "created_at" | "updated_at" | "art"> & { artSpec?: ArtSpec })[] = [
  // For professionals who signed in today (user request 2026-12-11): a warm welcome, a request for feedback, and the
  // cash surprise that subscribers receive in their account 3–5 days after subscribing.
  { id: "starter-pro-welcome-cash", builtIn: true, name: "Welcome professionals · Feedback & cash surprise", category: "tech",
    subject: "Welcome, {{first_name}}! A cash surprise is waiting for you 🎁", preheader: "Great to have you on MasterClass Buddy today. Share your feedback, and subscribe for a cash surprise.",
    artSpec: { kind: "welcome", theme: "ocean", headline: "Welcome, Pro!", subline: "Great to have you learning with us today", badge: "Cash surprise inside" },
    body_html: `${p("Hi {{first_name}},")}${p("A very warm welcome to <strong>MasterClass Buddy</strong>! We noticed you signed in today, and we are truly glad to have a professional like you learning with us.")}${p("MasterClass Buddy is built for working tech professionals: hands-on courses, interview preparation, official documentation guides, coding practice and AI-assisted study, all in one place, so you can keep growing alongside a busy schedule.")}<h3 style="margin:22px 0 6px;font-size:17px">💬 We would love your feedback</h3>${p("You are one of the first people to explore the platform, and your opinion matters a lot to us. What did you like? What felt confusing? What would you like us to add next? Simply <strong>reply to this email</strong> or share your thoughts on our contact page. We read every message personally.")}${button("Share my feedback", "https://www.masterclassbuddy.com/contact")}<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 16px;width:100%;border:1px dashed #d97757;border-radius:12px;background:#fdf6f1"><tr><td style="padding:16px 18px"><strong style="font-size:16px">🎁 A cash surprise for you</strong><br>Subscribe to MasterClass Buddy and receive a <strong>cash surprise credited directly to your account within 3–5 days</strong> of your subscription. It is our way of saying thank you for choosing to learn with us.</td></tr></table>${button("Subscribe & get my cash surprise", "https://www.masterclassbuddy.com/subscribe")}${p("Thank you for being part of our community. We are excited to support your learning journey.")}${p('<span style="font-size:13px;color:#87857c">Visit us any time at <a href="https://www.masterclassbuddy.com" style="color:#87857c">www.masterclassbuddy.com</a>.</span>')}${sign}` },
  { id: "starter-welcome", builtIn: true, name: "Welcome aboard", category: "onboarding", subject: "Welcome to MasterClass Buddy, {{first_name}}!", preheader: "Your learning space is ready. Here is where to start.",
    artSpec: { kind: "welcome", theme: "royal", headline: "Welcome aboard!", subline: "Your learning journey starts today", badge: "New member" },
    body_html: `${p("Hi {{first_name}},")}${p("Thank you for joining <strong>MasterClass Buddy</strong>. Your account is ready, and so is a library of courses, practice questions and study guides built to help you learn faster.")}<ul style="margin:0 0 14px;padding-left:20px"><li>Pick a track: Tech, Board Exams, Competitive Exams or IELTS</li><li>Save lessons to your dashboard and track progress</li><li>Ask Study Buddy whenever you are stuck</li></ul>${button("Start learning")}${sign}` },
  { id: "starter-christmas", builtIn: true, name: "Christmas greeting", category: "greeting", subject: "Merry Christmas, {{first_name}} 🎄", preheader: "Warm wishes from all of us at MasterClass Buddy.",
    artSpec: { kind: "greeting", theme: "christmas", headline: "Merry Christmas", subline: "Wishing you joy, peace and a season of learning", badge: "Season's greetings" },
    body_html: `${p("Dear {{first_name}},")}${p("As the year winds down, we want to thank you for learning with us. Every lesson you finished and every question you asked made MasterClass Buddy better.")}${p("May your holidays be filled with warmth, rest and the people you love.")}${button("Open your dashboard")}${sign}` },
  { id: "starter-newyear", builtIn: true, name: "New Year wishes", category: "greeting", subject: "Happy New Year, {{first_name}}! Here's to your best year yet", preheader: "New goals, new skills: let's make it count.",
    artSpec: { kind: "greeting", theme: "newyear", headline: "Happy New Year", subline: "New goals, new skills, a brilliant year ahead", badge: "Cheers!" },
    body_html: `${p("Hi {{first_name}},")}${p("A new year is the perfect moment to set a learning goal. Whether it is cracking an exam, landing a new role or mastering a skill, we will be with you every step.")}${p("<strong>Tip:</strong> pick one topic and study it for 20 minutes a day. Small streaks build big results.")}${button("Set my goal")}${sign}` },
  { id: "starter-promo", builtIn: true, name: "Limited-time offer", category: "promotion", subject: "{{first_name}}, your exclusive offer ends soon", preheader: "Unlock every course and practice set at a special price.",
    artSpec: { kind: "promo", theme: "sunset", headline: "Year-end sale", subline: "Unlock every course, guide and practice set", badge: "Up to 40% off", cta: "Claim offer" },
    body_html: `${p("Hi {{first_name}},")}${p("For a limited time, MasterClass Buddy membership is available at our lowest price of the year. Get unlimited access to courses, exam practice, Study Buddy and every new release.")}<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 14px;width:100%;border:1px dashed #d97757;border-radius:12px"><tr><td style="padding:14px 18px"><strong>What you get</strong><br>✔ All tech and exam courses<br>✔ Unlimited practice and mock tests<br>✔ AI study help, any time</td></tr></table>${button("Claim my offer")}${p('<span style="font-size:13px;color:#87857c">Offer valid while it lasts. Prices shown at checkout.</span>')}${sign}` },
  { id: "starter-launch", builtIn: true, name: "New course launch", category: "announcement", subject: "New on MasterClass Buddy: something you'll love", preheader: "A fresh course just went live. Be among the first to try it.",
    artSpec: { kind: "announcement", theme: "ocean", headline: "Just launched", subline: "A brand-new course is live on MasterClass Buddy", badge: "New" },
    body_html: `${p("Hi {{first_name}},")}${p("We have just released a new course, built from the questions learners like you asked most. It is hands-on, practical and ready for you today.")}${button("Explore the new course")}${p("As always, reply to this email and tell us what you would like to learn next.")}${sign}` },
  { id: "starter-winback", builtIn: true, name: "We miss you", category: "engagement", subject: "{{first_name}}, your lessons are waiting", preheader: "Pick up right where you left off.",
    artSpec: { kind: "banner", theme: "forest", headline: "Pick up where you left off", subline: "Your saved lessons and progress are waiting", badge: "Welcome back" },
    body_html: `${p("Hi {{first_name}},")}${p("It has been a little while! Your progress, bookmarks and notes are all saved, so you can jump back in with one click.")}${p("Even ten minutes today keeps your streak alive.")}${button("Continue learning")}${sign}` },
  { id: "starter-thanks", builtIn: true, name: "Thank you", category: "greeting", subject: "Thank you, {{first_name}}", preheader: "A small note of gratitude from our team.",
    artSpec: { kind: "thanks", theme: "festive", headline: "Thank you!", subline: "For learning, sharing and growing with us", badge: "With gratitude" },
    body_html: `${p("Dear {{first_name}},")}${p("We just wanted to say thank you. Learners like you are the reason we keep building, improving and adding new lessons every week.")}${button("See what's new")}${sign}` },
  { id: "starter-event", builtIn: true, name: "Live class invite", category: "event", subject: "You're invited: live class with MasterClass Buddy", preheader: "Save your seat. Limited spots available.",
    artSpec: { kind: "event", theme: "royal", headline: "Live class this week", subline: "Learn live, ask questions, get answers", badge: "Free seat", cta: "Save my seat" },
    body_html: `${p("Hi {{first_name}},")}${p("Join our next live session, where we will walk through key concepts step by step and answer your questions in real time.")}<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 14px"><tr><td style="padding:4px 0"><strong>📅 Date:</strong> to be announced</td></tr><tr><td style="padding:4px 0"><strong>⏰ Time:</strong> 7:00 PM IST</td></tr><tr><td style="padding:4px 0"><strong>📍 Where:</strong> Online</td></tr></table>${button("Save my seat")}${sign}` },
  { id: "starter-newsletter", builtIn: true, name: "Weekly newsletter", category: "newsletter", subject: "Your weekly learning digest · {{today}}", preheader: "Top lessons, tips and what's new this week.",
    artSpec: { kind: "banner", theme: "mono", headline: "This week in learning", subline: "Top lessons, quick tips and what's new", badge: "Weekly digest" },
    body_html: `${p("Hi {{first_name}},")}${p("Here is what is worth your time this week:")}<h3 style="margin:18px 0 6px;font-size:17px">📚 Top lessons</h3>${p("Short description of the most popular lesson this week.")}<h3 style="margin:18px 0 6px;font-size:17px">💡 Quick tip</h3>${p("One practical study tip learners can use today.")}<h3 style="margin:18px 0 6px;font-size:17px">🚀 What's new</h3>${p("New courses, features or improvements.")}${button("Read more on the site")}${sign}` },
  /* ---------- Tech Pro ---------- */
  { id: "starter-tech-digest", builtIn: true, name: "Weekly tech digest", category: "tech", subject: "{{first_name}}, your tech digest: what's new this week", preheader: "New lessons, Tech Buzz stories and one skill to practise this week.",
    artSpec: { kind: "banner", theme: "ocean", headline: "Your weekly tech digest", subline: "New lessons, stories and one skill to practise", badge: "This week" },
    body_html: `${p("Hi {{first_name}},")}${p("Here is your short, no-noise roundup of what is new on MasterClass Buddy this week.")}${h3("🚀 New and updated lessons")}${ul(["[Lesson or track]: [what it teaches]", "[Lesson or track]: [what it teaches]"])}${h3("📰 On Tech Buzz")}${p("Fresh technology stories every week, rated by developers. Catch up in ten minutes.")}${h3("🎯 Skill of the week")}${p("[Skill]: spend 20 minutes on it today and try the practice questions at the end.")}${button("Open my dashboard", site("/learning"))}${sign}` },
  { id: "starter-tech-interview", builtIn: true, name: "Interview prep sprint", category: "tech", subject: "Crack your next tech interview, {{first_name}}: a 7-day sprint", preheader: "Daily questions, model answers and a mock round to finish.",
    artSpec: { kind: "announcement", theme: "royal", headline: "7-day interview sprint", subline: "Questions, model answers and a mock round", badge: "Interview ready" },
    body_html: `${p("Hi {{first_name}},")}${p("Interviews reward preparation, not luck. Here is a simple seven-day plan using the interview Q&amp;A on MasterClass Buddy:")}${ul(["<strong>Days 1–2:</strong> core concepts of your main language and framework", "<strong>Days 3–4:</strong> system design basics and trade-offs", "<strong>Day 5:</strong> data structures and coding patterns", "<strong>Day 6:</strong> behavioural answers in the STAR format", "<strong>Day 7:</strong> a timed mock round and review"])}${button("Start the sprint", site("/learning/interview"))}${p("Tip: say your answers out loud. It is the fastest way to find the gaps.")}${sign}` },
  { id: "starter-tech-track", builtIn: true, name: "New technology track launched", category: "tech", subject: "New track: [Technology] from basics to production", preheader: "A structured path with projects, cheat sheets and interview questions.",
    artSpec: { kind: "announcement", theme: "forest", headline: "New learning track", subline: "From basics to production, step by step", badge: "Just launched" },
    body_html: `${p("Hi {{first_name}},")}${p("We have just launched a complete learning track for <strong>[Technology]</strong>, built for working professionals.")}${box(`<strong>Inside the track</strong>${ul(["A step-by-step roadmap from foundations to advanced", "Hands-on projects from starter to pro", "A copy-ready cheat sheet of everyday commands", "The most-asked interview questions with answers"])}`)}${button("Explore the track", site("/learning/tech-notes"))}${sign}` },
  { id: "starter-tech-certification", builtIn: true, name: "Certification prep reminder", category: "tech", subject: "{{first_name}}, ready for your [Certification] exam?", preheader: "Your study plan, practice questions and final-week checklist.",
    artSpec: { kind: "event", theme: "royal", headline: "Certification countdown", subline: "Practise, revise and walk in confident", badge: "Get certified", cta: "Practise now" },
    body_html: `${p("Hi {{first_name}},")}${p("Preparing for <strong>[Certification]</strong>? Here is how to use your remaining time well:")}${ul(["Take one full practice test to find weak domains", "Revise those domains with the official-docs guides", "Re-take the practice questions you got wrong", "In the final week, revise your notes only: no new topics"])}${button("Practise certification questions", site("/learning/certifications"))}${sign}` },
  { id: "starter-tech-milestone", builtIn: true, name: "Learning milestone congratulations", category: "tech", subject: "Well done, {{first_name}}! You hit a learning milestone 🎉", preheader: "Your consistency is paying off. Here is what to tackle next.",
    artSpec: { kind: "thanks", theme: "festive", headline: "Milestone unlocked!", subline: "Your consistency is paying off", badge: "Well done" },
    body_html: `${p("Hi {{first_name}},")}${p("Congratulations! You have reached <strong>[Milestone, e.g. 25 lessons completed]</strong> on MasterClass Buddy. That kind of consistency is exactly what builds real skill.")}${h3("What to do next")}${ul(["Build one of the starter projects to apply what you learnt", "Try the interview questions for the topics you finished", "Share your progress with your team or on LinkedIn"])}${button("See my progress", site("/learning"))}${sign}` },
  { id: "starter-tech-buzz", builtIn: true, name: "Tech Buzz: this week's stories", category: "tech", subject: "This week on Tech Buzz: 5 stories worth your time", preheader: "AI, system design, cloud and more, rated by developers.",
    artSpec: { kind: "banner", theme: "sunset", headline: "Tech Buzz this week", subline: "Fresh stories, rated by developers", badge: "New edition" },
    body_html: `${p("Hi {{first_name}},")}${p("A new edition of <strong>Tech Buzz</strong> is live: hand-picked technology stories, each with a quick summary so you get the point in two minutes.")}${ul(["[Story 1 title]", "[Story 2 title]", "[Story 3 title]", "[Story 4 title]", "[Story 5 title]"])}${button("Read this week's stories", site("/tech-buzz"))}${p("Like one? Clap for it. Your ratings help other developers find the best reads.")}${sign}` },

  /* ---------- Board exams ---------- */
  { id: "starter-board-countdown", builtIn: true, name: "Board exam countdown & revision plan", category: "board-exams", subject: "[Days] days to your board exams, {{first_name}}: here's your plan", preheader: "A calm, step-by-step revision plan for every subject.",
    artSpec: { kind: "event", theme: "royal", headline: "Board exam countdown", subline: "A calm, step-by-step revision plan", badge: "Stay on track" },
    body_html: `${p("Dear {{first_name}},")}${p("Your board exams begin in <strong>[Days] days</strong>. With a clear plan, that is plenty of time. Here is a simple way to use it:")}${ul(["<strong>Weeks 1–2:</strong> finish the full syllabus once, one chapter at a time", "<strong>Weeks 3–4:</strong> solve previous years' papers and note the repeated questions", "<strong>Last 10 days:</strong> timed sample papers and revision of your own notes", "<strong>Every day:</strong> 7–8 hours of sleep and a short break every hour"])}${button("Open my revision plan", site("/exams/board-exams"))}${p("You have got this. Study steadily, not in panic.")}${sign}` },
  { id: "starter-board-papers", builtIn: true, name: "Sample & previous-year papers released", category: "board-exams", subject: "New: [Class] [Subject] sample papers with solutions", preheader: "Practise with board-pattern papers and step-by-step solutions.",
    artSpec: { kind: "announcement", theme: "ocean", headline: "New sample papers", subline: "Board-pattern papers with full solutions", badge: "Free practice" },
    body_html: `${p("Dear {{first_name}},")}${p("We have added new <strong>[Class] [Subject]</strong> sample papers and previous years' question papers, each with step-by-step solutions and marking guidance.")}${box(`<strong>How to practise for the best results</strong>${ul(["Attempt the paper in exam time, without notes", "Check your answers against the solutions and the marking scheme", "Re-write every answer you lost marks on"])}`, "#eef5ff", "#1c7ed6")}${button("Start practising", site("/exams/board-exams"))}${sign}` },
  { id: "starter-board-mock", builtIn: true, name: "Pre-board mock test invite", category: "board-exams", subject: "{{first_name}}, take your free pre-board mock test", preheader: "A full board-pattern test with instant results and a weak-topic report.",
    artSpec: { kind: "event", theme: "forest", headline: "Pre-board mock test", subline: "Full pattern, instant results, weak topics", badge: "Free test", cta: "Take the test" },
    body_html: `${p("Dear {{first_name}},")}${p("Find out exactly where you stand before the real exam. Our pre-board mock test follows the latest board pattern and marking scheme.")}${ul(["Full-length paper in board exam format", "Instant score and question-wise review", "A list of weak chapters to revise first"])}${p("<strong>Available from:</strong> [Date and time]")}${button("Take the mock test", site("/exams/board-exams"))}${sign}` },
  { id: "starter-board-wishes", builtIn: true, name: "Best wishes before board exams (English + हिन्दी)", category: "board-exams", subject: "All the best for your board exams, {{first_name}}! 🌟", preheader: "Stay calm, read carefully and give your best. शुभकामनाएँ!",
    artSpec: { kind: "greeting", theme: "festive", headline: "All the best!", subline: "Stay calm, read carefully, give your best", badge: "Board exams" },
    body_html: `${p("Dear {{first_name}},")}${p("Your board exams are here, and all your hard work is ready to show. Remember these few things on exam day:")}${ul(["Use the reading time to go through the whole paper", "Start with the questions you know best", "Write neat, point-wise answers with headings and diagrams", "Keep 10 minutes at the end to check your answers"])}${box(`<strong>प्रिय {{first_name}},</strong><br>बोर्ड परीक्षा के लिए हार्दिक शुभकामनाएँ! शांत रहें, प्रश्न ध्यान से पढ़ें और अपना सर्वश्रेष्ठ दें। आपकी मेहनत ज़रूर रंग लाएगी।`, "#fff8e6", "#e8a33d")}${p("We are proud of you. Go and shine!")}${sign}` },
  { id: "starter-board-result", builtIn: true, name: "Board result congratulations & next steps", category: "board-exams", subject: "Congratulations on your results, {{first_name}}! What's next?", preheader: "Celebrate today, then plan your next step with us.",
    artSpec: { kind: "thanks", theme: "birthday", headline: "Congratulations!", subline: "Your hard work paid off", badge: "Results day" },
    body_html: `${p("Dear {{first_name}},")}${p("Congratulations on completing your board exams and on your results! Take today to celebrate with your family.")}${h3("Planning your next step?")}${ul(["Entrance or competitive exams: start with our practice sets", "Moving to the next class: get a head start on the new syllabus", "Curious about tech: try a beginner coding track"])}${button("Plan my next step", site("/exams"))}${note("Not happy with a result? Re-evaluation and supplementary exams are options. Check your board's official notice for the dates.")}${sign}` },
  { id: "starter-board-parents", builtIn: true, name: "Parent update: study progress", category: "board-exams", subject: "{{first_name}}'s study progress this week", preheader: "A short update on practice, strengths and topics to revise.",
    artSpec: { kind: "banner", theme: "mono", headline: "Weekly progress update", subline: "Practice, strengths and topics to revise", badge: "For parents" },
    body_html: `${p("Dear Parent,")}${p("Here is a short update on <strong>{{first_name}}</strong>'s preparation this week on MasterClass Buddy.")}${box(`<strong>This week</strong>${ul(["Practice sets completed: [Number]", "Strongest subject: [Subject]", "Topics to revise: [Topics]"])}`)}${p("A few minutes of encouragement at home makes a big difference. Ask {{first_name}} to show you one thing they learnt this week.")}${button("View progress", site("/exams/board-exams"))}${sign}` },

  /* ---------- Govt. & competitive exams ---------- */
  { id: "starter-govt-notification", builtIn: true, name: "Exam notification alert", category: "govt-exams", subject: "📢 [Exam] [Year] notification is out: key dates inside", preheader: "Eligibility, important dates and how to start preparing today.",
    artSpec: { kind: "announcement", theme: "royal", headline: "Notification released", subline: "Key dates, eligibility and your prep plan", badge: "Exam alert" },
    body_html: `${p("Dear {{first_name}},")}${p("The official notification for <strong>[Exam] [Year]</strong> has been released. Here are the details you need:")}${box(rows([["Vacancies", "[Number]"], ["Applications open", "[Date]"], ["Last date to apply", "[Date]"], ["Exam date", "[Date]"], ["Eligibility", "[Age and qualification]"]]), "#f3f0ff", "#7048e8")}${note("Always confirm the details on the official website before you apply.")}${button("Start preparing now", site("/exams/competitive-exams"))}${sign}` },
  { id: "starter-govt-admit-card", builtIn: true, name: "Admit card release reminder", category: "govt-exams", subject: "[Exam] admit card is out: download it today, {{first_name}}", preheader: "Download it, check every detail and keep two printouts ready.",
    artSpec: { kind: "event", theme: "ocean", headline: "Admit card released", subline: "Download it and check every detail", badge: "Action needed" },
    body_html: `${p("Dear {{first_name}},")}${p("The admit card for <strong>[Exam]</strong> is now available on the official website. Please download it today.")}${h3("✅ Check these details")}${ul(["Your name, photo and signature", "Exam date, reporting time and shift", "Exam centre address (visit it a day early if you can)", "Instructions on documents and items allowed"])}${p("Keep two printouts and a valid photo ID ready. If anything is wrong, contact the exam authority right away.")}${button("Final revision practice", site("/exams/competitive-exams"))}${sign}` },
  { id: "starter-govt-mock", builtIn: true, name: "Free full-length mock test", category: "govt-exams", subject: "Free [Exam] full-length mock test this [Day], {{first_name}}", preheader: "Real exam pattern, a rank among all test takers and detailed analysis.",
    artSpec: { kind: "event", theme: "sunset", headline: "Free full mock test", subline: "Real pattern, ranking and detailed analysis", badge: "Free", cta: "Reserve my seat" },
    body_html: `${p("Dear {{first_name}},")}${p("Test yourself in real exam conditions with our free <strong>[Exam]</strong> full-length mock test.")}${ul(["Latest exam pattern and difficulty level", "Section-wise score, accuracy and time per question", "Your rank among everyone who takes the test", "Detailed solutions for every question"])}${p("<strong>When:</strong> [Day, date and time]")}${button("Take the mock test", site("/exams/competitive-exams"))}${sign}` },
  { id: "starter-govt-current-affairs", builtIn: true, name: "Current affairs digest", category: "govt-exams", subject: "Current affairs for [Week or month], {{first_name}}", preheader: "The most exam-relevant news, with practice questions.",
    artSpec: { kind: "banner", theme: "mono", headline: "Current affairs digest", subline: "Exam-relevant news with practice questions", badge: "This week" },
    body_html: `${p("Dear {{first_name}},")}${p("Here are the most exam-relevant current affairs, in short points you can revise in minutes:")}${h3("🏛️ National")}${ul(["[Point]", "[Point]"])}${h3("🌍 International")}${ul(["[Point]"])}${h3("💰 Economy &amp; schemes")}${ul(["[Point]"])}${h3("🏆 Awards, sports &amp; appointments")}${ul(["[Point]"])}${button("Practise current affairs questions", site("/exams/competitive-exams"))}${sign}` },
  { id: "starter-govt-exam-day", builtIn: true, name: "Exam-day checklist & best wishes", category: "govt-exams", subject: "Your [Exam] checklist for tomorrow, {{first_name}} ✅", preheader: "Documents, timing and a calm strategy. All the best!",
    artSpec: { kind: "greeting", theme: "forest", headline: "Best of luck!", subline: "Stay calm and trust your preparation", badge: "Exam day" },
    body_html: `${p("Dear {{first_name}},")}${p("Your <strong>[Exam]</strong> is tomorrow. You have prepared well; now it is about staying calm and organised.")}${box(`<strong>Carry with you</strong>${ul(["Admit card (two printouts)", "The original photo ID named on the admit card", "Passport-size photos, if asked", "Only the stationery the instructions allow"])}`, "#ecfdf3", "#2f9e44")}${h3("In the exam hall")}${ul(["Reach before the reporting time", "Attempt your strongest section first", "Mind negative marking: skip pure guesses", "Watch the clock section by section"])}${p("All the best! We are rooting for you.")}${sign}` },
  { id: "starter-govt-answer-key", builtIn: true, name: "Answer key & cut-off analysis", category: "govt-exams", subject: "[Exam] answer key & expected cut-off analysis", preheader: "Calculate your score and see where you stand.",
    artSpec: { kind: "announcement", theme: "royal", headline: "Answer key analysis", subline: "Calculate your score, see where you stand", badge: "Now live" },
    body_html: `${p("Dear {{first_name}},")}${p("The answer key for <strong>[Exam]</strong> is out. Here is how to make the most of it:")}${ul(["Match your responses and calculate your score, including negative marking", "Compare it with the expected cut-off for your category", "If an answer looks wrong, raise an objection on the official portal before [Date]"])}${box(`<strong>Expected cut-off (indicative):</strong> [Category-wise figures]<br><span style="font-size:13px;color:#87857c">Final cut-offs are published by the exam authority.</span>`)}${button("Prepare for the next stage", site("/exams/competitive-exams"))}${sign}` },
  { id: "starter-govt-next-stage", builtIn: true, name: "Result & next stage preparation", category: "govt-exams", subject: "Cleared [Stage]? Congratulations, {{first_name}}! Next: [Next stage]", preheader: "Your plan for the next stage, from mains to interview.",
    artSpec: { kind: "thanks", theme: "festive", headline: "On to the next stage!", subline: "Congratulations, now let's prepare", badge: "Qualified" },
    body_html: `${p("Dear {{first_name}},")}${p("Congratulations on clearing <strong>[Stage]</strong> of <strong>[Exam]</strong>! The next stage is <strong>[Next stage]</strong>, and focused preparation now makes the difference.")}${ul(["Revise the syllabus areas that carry the most weight in the next stage", "Practise previous years' questions under time limits", "For interviews: prepare your introduction, background and current affairs", "Keep your documents ready for verification"])}${button("Start next-stage practice", site("/exams/competitive-exams"))}${sign}` },

  /* ---------- IELTS ---------- */
  { id: "starter-ielts-speaking", builtIn: true, name: "IELTS speaking practice invite", category: "ielts", subject: "{{first_name}}, practise IELTS Speaking with instant feedback", preheader: "Part 1, 2 and 3 style questions with band-score tips.",
    artSpec: { kind: "event", theme: "ocean", headline: "Speaking practice", subline: "Exam-style questions, band-score tips", badge: "IELTS", cta: "Practise now" },
    body_html: `${p("Hi {{first_name}},")}${p("Speaking is where many candidates lose easy marks, and it is the section that improves fastest with practice.")}${ul(["<strong>Part 1:</strong> short answers about familiar topics", "<strong>Part 2:</strong> the cue card: speak for two minutes", "<strong>Part 3:</strong> discuss ideas in depth"])}${p("Record your answer, review the feedback on fluency, vocabulary and grammar, then try again.")}${button("Start speaking practice", site("/ielts/improve-english"))}${sign}` },
  { id: "starter-ielts-band", builtIn: true, name: "Band score booster plan", category: "ielts", subject: "Your 4-week plan to a higher IELTS band, {{first_name}}", preheader: "One focus each week: Listening, Reading, Writing and Speaking.",
    artSpec: { kind: "banner", theme: "royal", headline: "Boost your band score", subline: "A focused four-week IELTS plan", badge: "Band 7+" },
    body_html: `${p("Hi {{first_name}},")}${p("Aiming for a higher band? Follow this four-week plan:")}${ul(["<strong>Week 1 · Listening:</strong> one section a day; note every spelling slip", "<strong>Week 2 · Reading:</strong> skimming and scanning under time limits", "<strong>Week 3 · Writing:</strong> one Task 1 and one Task 2 every other day", "<strong>Week 4 · Speaking + full tests:</strong> two complete mock tests"])}${button("Follow the plan", site("/ielts/test-quiz"))}${sign}` },
  { id: "starter-ielts-test-day", builtIn: true, name: "IELTS test-day tips", category: "ielts", subject: "IELTS tomorrow? Test-day tips for {{first_name}}", preheader: "What to bring, how to manage time and how to stay calm.",
    artSpec: { kind: "greeting", theme: "forest", headline: "Good luck tomorrow!", subline: "Calm, clear and confident", badge: "IELTS test day" },
    body_html: `${p("Hi {{first_name}},")}${p("Your IELTS test is almost here. A few tips for the day:")}${ul(["Bring the same ID you used to register", "Arrive early: check-in takes time", "Listening: read the questions before each section plays", "Reading: spend no more than 20 minutes on a passage", "Writing: plan for 3–5 minutes before you write Task 2", "Speaking: extend your answers with reasons and examples"])}${p("Breathe, smile and do your best. Good luck!")}${sign}` },

  /* ---------- Membership & lifecycle ---------- */
  { id: "starter-trial-ending", builtIn: true, name: "Trial ending soon", category: "billing", subject: "{{first_name}}, your free trial ends in [Days] days", preheader: "Keep your progress, notes and full access by choosing a plan.",
    artSpec: { kind: "promo", theme: "sunset", headline: "Your trial ends soon", subline: "Keep your progress and full access", badge: "Don't lose access", cta: "Choose a plan" },
    body_html: `${p("Hi {{first_name}},")}${p("Your free trial ends in <strong>[Days] days</strong>. Choose a plan to keep everything you have built:")}${ul(["Your progress, bookmarks and notes", "Unlimited courses, practice sets and mock tests", "AI study help whenever you are stuck"])}${button("Choose my plan", site("/subscribe"))}${note("Prefer not to continue? No action is needed: your trial will simply end.")}${sign}` },
  { id: "starter-membership-active", builtIn: true, name: "Membership activated · thank you", category: "billing", subject: "Welcome to membership, {{first_name}}! You're all set", preheader: "Your full access is active. Here's how to get the most from it.",
    artSpec: { kind: "thanks", theme: "festive", headline: "You're a member!", subline: "Full access is now active", badge: "Thank you" },
    body_html: `${p("Hi {{first_name}},")}${p("Thank you for becoming a member of <strong>MasterClass Buddy</strong>! Your payment was received and full access is now active.")}${box(`<strong>Make the most of it</strong>${ul(["Pick a learning path and follow its roadmap", "Use practice sets and mock tests every week", "Ask Study Buddy whenever you are stuck"])}`)}${p("You can view invoices and manage your plan any time from Membership in your dashboard.")}${button("Go to my dashboard", site("/learning"))}${sign}` },
  { id: "starter-renewal", builtIn: true, name: "Renewal reminder", category: "billing", subject: "Your membership renews on [Date]", preheader: "A friendly reminder: no action is needed to continue.",
    artSpec: { kind: "banner", theme: "mono", headline: "Renewal reminder", subline: "Your learning continues without a break", badge: "Membership" },
    body_html: `${p("Hi {{first_name}},")}${p("A friendly reminder: your <strong>[Plan]</strong> membership renews automatically on <strong>[Date]</strong> for <strong>[Amount]</strong>.")}${p("No action is needed to keep learning. To change or cancel your plan, visit Membership in your dashboard before the renewal date.")}${button("Manage my membership", site("/learning/plans"))}${sign}` },
  { id: "starter-payment-failed", builtIn: true, name: "Payment failed · update payment", category: "billing", subject: "Action needed: we couldn't process your payment", preheader: "Update your payment method to keep uninterrupted access.",
    artSpec: { kind: "announcement", theme: "sunset", headline: "Payment didn't go through", subline: "Update it to keep uninterrupted access", badge: "Action needed" },
    body_html: `${p("Hi {{first_name}},")}${p("We tried to renew your membership, but the payment did not go through. This often happens when a card expires or a UPI mandate is paused.")}${p("Please update your payment method to keep uninterrupted access to your courses and practice.")}${button("Update payment", site("/learning/plans"))}${note("Already sorted? You can ignore this email. Need help? Just reply and we will assist.")}${sign}` },
  { id: "starter-feedback-survey", builtIn: true, name: "Feedback survey (2 minutes)", category: "engagement", subject: "{{first_name}}, how are we doing? (2-minute survey)", preheader: "Your answers decide what we build next.",
    artSpec: { kind: "banner", theme: "forest", headline: "Tell us what you think", subline: "Two minutes that shape what we build next", badge: "Your voice" },
    body_html: `${p("Hi {{first_name}},")}${p("We would love to hear how MasterClass Buddy is working for you. It takes two minutes, and our team reads every answer.")}${box(`<strong>How likely are you to recommend us to a friend?</strong><br><span style="font-size:13px;color:#87857c">Reply with a number from 0 (not likely) to 10 (very likely), and one thing we could do better.</span>`)}${button("Share detailed feedback", site("/contact"))}${p("Thank you for helping us improve!")}${sign}` },
  { id: "starter-referral", builtIn: true, name: "Refer a friend", category: "engagement", subject: "Learn together: invite a friend to MasterClass Buddy", preheader: "Share what helps you learn with a friend who is preparing too.",
    artSpec: { kind: "promo", theme: "birthday", headline: "Learn with a friend", subline: "Share MasterClass Buddy with someone preparing too", badge: "Invite & grow", cta: "Invite a friend" },
    body_html: `${p("Hi {{first_name}},")}${p("Studying is easier with a friend. If MasterClass Buddy has helped you, share it with a friend or classmate who is preparing for exams or learning new tech skills.")}${ul(["Study the same topics and quiz each other", "Compare mock test scores and stay motivated", "Keep each other consistent"])}${button("Share MasterClass Buddy", site("/"))}${note("[Referral reward details, if any]")}${sign}` },
  { id: "starter-course-complete", builtIn: true, name: "Course completed · congratulations", category: "engagement", subject: "You completed [Course], {{first_name}}! 🎓", preheader: "Celebrate, then put your new skill to work.",
    artSpec: { kind: "thanks", theme: "royal", headline: "Course completed!", subline: "Your new skill is ready to use", badge: "Congratulations" },
    body_html: `${p("Hi {{first_name}},")}${p("Congratulations on completing <strong>[Course]</strong>! Finishing a course takes real commitment.")}${h3("Put it to work")}${ul(["Build one project from the course's project list", "Add the skill to your CV and LinkedIn profile", "Start the next course in your learning path"])}${button("Choose my next course", site("/learning"))}${sign}` },
];
