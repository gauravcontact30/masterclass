import "server-only";
import { coachSystem, type CoachRequest } from "@/lib/english/coach-prompt";
import { examSession } from "./portal";
import { account } from "./repository";
import { HttpError } from "./http-error";
import { rateLimit } from "./rate-limit";
import { databaseConfigured } from "./config";
import { resolveProvider, streamWithFallback, type ProviderMessage } from "./ai-providers";
import { isSuperAdminUser } from "@/lib/study/preparations";
export { coachSchema, type CoachRequest } from "@/lib/english/coach-prompt";

/*
 * The Executive & Professional English Coach of the IELTS dashboard's "Improve English" page (user request 2026-12-01):
 * a streamed chat with the coaching brief the learner wrote as its system prompt, their profile (level, role, goals,
 * time per session) and the weak spots found so far, so recurring mistakes come back for spaced review across sessions.
 * The coach ends each feedback turn with a "WEAK_SPOTS:" line the page reads and keeps (components/improve-english.tsx).
 * IELTS Achievers members only; rate limited per account.
 */

/** The member's IELTS account, or a 401 (sign in) / 402 (membership) refusal. */
export async function requireIeltsMember(): Promise<string> {
  const session = await examSession("ielts");
  if (!session) throw new HttpError(401, "signin_required");
  const plan = await account(session.accountId);
  if (plan.tier === "free" && !isSuperAdminUser(session.user)) throw new HttpError(402, "subscription_required");
  return session.accountId;
}

const local = new Map<string, { count: number; expires: number }>();
export async function limitCoach(accountId: string) {
  if (databaseConfigured()) { await rateLimit(`english-coach:${accountId}`, 10, 60); await rateLimit(`english-coach-day:${accountId}`, 150, 86400); return; }
  const now = Date.now(); const bucket = local.get(accountId);
  const current = bucket && bucket.expires > now ? bucket : { count: 0, expires: now + 60_000 };
  if (++current.count > 10) throw new HttpError(429, "rate_limited");
  local.set(accountId, current);
}

/** The coach's reply as a stream of text. A failure before the first word throws; after it, the stream ends with a note. */
export function streamCoach(input: CoachRequest, signal: AbortSignal): ReadableStream<Uint8Array> {
  const provider = resolveProvider(null);
  if (!provider) throw new HttpError(503, "coach_unavailable");
  const encoder = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (text: string) => { try { controller.enqueue(encoder.encode(text)); } catch { /* reader gone */ } };
      try {
        await streamWithFallback(provider, coachSystem(input), input.messages as ProviderMessage[], 1600, send, signal, "english-coach");
      } catch (failure) {
        if (!signal.aborted) {
          console.error(JSON.stringify({ event: "english_coach_failed", reason: failure instanceof Error ? failure.message.slice(0, 200) : "unknown" }));
          send("\n\n_(The coach could not finish this reply. Send your message again.)_");
        }
      } finally { try { controller.close(); } catch { /* closed */ } }
    },
  });
}
