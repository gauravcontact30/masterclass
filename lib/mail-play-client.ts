/* Buddy - Mail Play in the browser: one fetch helper for its routes, with each error code as a sentence. */

const MESSAGES: Record<string, string> = {
  migration_required: "Apply the Mail Play migrations in Supabase (0064_mail_play.sql, and 0065_mail_play_engagement.sql for lists, unsubscribes and tracking).",
  list_full: "That list is full (20,000 contacts). Start another list.",
  mail_not_configured: "Sending is off. Set RESEND_API_KEY and MAIL_FROM in the environment, then redeploy.",
  ai_unavailable: "No AI provider is configured, so the writer is unavailable.",
  no_recipients: "Add at least one recipient.",
  too_many_recipients: "That is more than 2,000 recipients. Split the mailing into smaller sends.",
  too_many_together: "“Send together” puts everyone in To; it allows at most 50 people. Use “Individually” for bulk mail.",
  too_many_with_files: "Mail with attachments goes one email per person: at most 250 recipients. Remove the files or split the list.",
  subject_required: "Add a subject.",
  body_required: "Write a message or add artwork.",
  schedule_in_past: "Pick a time in the future.",
  schedule_required: "Pick when to send it.",
  message_locked: "This message is already being sent or was sent; it can no longer change.",
  no_admin_email: "Your account has no email address to send the test to.",
  invalid_range: "Pick a valid date range.",
  range_too_long: "Pick at most 92 days.",
  file_type_blocked: "That file type cannot be attached.",
  image_required: "Choose an image file.",
  request_too_large: "That is too large (files up to 10 MB).",
  rate_limited: "Too many requests. Wait a moment and try again.",
  invalid_request: "Something in the form is not valid. Check the fields and try again.",
  invalid_ai_response: "The AI writer returned something unusable. Try again.",
  forbidden: "Your account does not have super admin access.",
  signin_required: "Your session ended. Sign in again.",
  not_found: "That item no longer exists.",
};

export class MailError extends Error { constructor(public code: string) { super(MESSAGES[code] ?? "Something went wrong. Please try again."); } }

export async function mailFetch<T>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {};
  const response = await fetch(url, {
    cache: "no-store", ...rest,
    ...(json !== undefined ? { body: JSON.stringify(json), headers: { "Content-Type": "application/json", ...rest.headers } } : {}),
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new MailError(typeof body.error === "string" ? body.error : "service_error");
  return body as T;
}

export const errorText = (error: unknown) => error instanceof Error ? error.message : "Something went wrong. Please try again.";

export const shortDate = (iso: string) => {
  const date = new Date(iso), now = new Date();
  const sameDay = date.toDateString() === now.toDateString();
  return new Intl.DateTimeFormat("en-IN", sameDay ? { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" } : date.getFullYear() === now.getFullYear() ? { day: "numeric", month: "short", timeZone: "Asia/Kolkata" } : { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(date);
};
export const longDate = (iso: string) => new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(iso)) + " IST";
export const dayLabel = (date: string) => new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`));
export const fileSize = (bytes: number) => bytes < 1024 ? `${bytes} B` : bytes < 1048576 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / 1048576).toFixed(1)} MB`;
