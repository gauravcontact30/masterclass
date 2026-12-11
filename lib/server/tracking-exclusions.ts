import "server-only";
import { OWNER_EMAIL } from "@/lib/study/preparations";

/**
 * Accounts kept out of the Super Admin's audience numbers (User activities, Audience, live presence): the owner,
 * plus any address in TRACKING_EXCLUDED_EMAILS (comma-separated). Their own browsing would otherwise skew every chart.
 */
export function untrackedEmails() {
  const extra = (process.env.TRACKING_EXCLUDED_EMAILS ?? "").split(",").map(email => email.trim().toLowerCase()).filter(Boolean);
  return new Set([OWNER_EMAIL, ...extra]);
}
export function isUntrackedEmail(email: unknown) {
  return typeof email === "string" && untrackedEmails().has(email.trim().toLowerCase());
}

/**
 * Accounts kept out of every report built from Supabase Auth (user request 2026-12-11: "do not track
 * garvcontact30@gmail.com in this entire application"): today's signed-in users, student tracking and the mail
 * audiences of today's sign-ups and sign-ins. The Users directory still lists them: it manages accounts, it does not
 * measure an audience. Page views and presence are never written for them in the first place (app/api/track).
 */
export const trackedUsers = <T extends { email?: string | null }>(users: T[]): T[] => users.filter(user => !isUntrackedEmail(user.email));
/** The ids of the untracked accounts among `users`, to drop their rows from visit data. */
export const untrackedIds = (users: { id: string; email?: string | null }[]) => new Set(users.filter(user => isUntrackedEmail(user.email)).map(user => user.id));

/**
 * Set on a browser once an untracked account is seen in it, so its signed-out visits stay out of the numbers too.
 * Anyone can set it to opt out of page-view analytics, which is harmless: it grants nothing.
 */
export const UNTRACKED_COOKIE = "mc_untracked";
