import "server-only";
import { randomInt } from "node:crypto";
import { z } from "zod";
import { databaseConfigured } from "./config";
import { db, check } from "./db";
import { HttpError } from "./http-error";
import { WALLET_HOLD_DAYS, WALLET_MAX_RUPEES, WALLET_MIN_RUPEES, type WalletSummary } from "@/lib/wallet";

/*
 * MCB Wallet (user request 2026-12-07; supabase/migrations/0062_wallet.sql).
 *  - A new subscriber's first captured payment credits a welcome reward of ₹25 to ₹100, picked at random, once per
 *    account (grantWelcomeReward, called from reconcileSubscription).
 *  - It unlocks WALLET_HOLD_DAYS days later and is then withdrawn to a bank account or UPI ID through RazorpayX
 *    Payouts (withdraw). A refunded payment cancels a reward that is still in the wallet (cancelForRefund).
 *  - RazorpayX reports each payout's outcome to /api/webhooks/razorpayx (settleFromWebhook); a failed or reversed
 *    payout puts the money back in the wallet.
 * Bank account numbers and UPI IDs are sent to RazorpayX and never stored here: the wallet keeps a masked label.
 */

/** Payouts need the RazorpayX current account number; the API keys default to the Razorpay ones billing uses. */
export function payoutsConfigured() {
  const key = process.env.RAZORPAYX_KEY_ID ?? process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAYX_KEY_SECRET ?? process.env.RAZORPAY_KEY_SECRET;
  return Boolean(databaseConfigured() && key && secret && process.env.RAZORPAYX_ACCOUNT_NUMBER &&
    (!key.startsWith("rzp_live_") || process.env.ALLOW_LIVE_BILLING === "true"));
}

async function razorpayx<T>(path: string, body: unknown, idempotency?: string): Promise<T> {
  if (!payoutsConfigured()) throw new HttpError(503, "payouts_unavailable");
  const key = (process.env.RAZORPAYX_KEY_ID ?? process.env.RAZORPAY_KEY_ID)!;
  const secret = (process.env.RAZORPAYX_KEY_SECRET ?? process.env.RAZORPAY_KEY_SECRET)!;
  const response = await fetch(`https://api.razorpay.com/v1/${path}`, {
    method: "POST", cache: "no-store", signal: AbortSignal.timeout(20000), body: JSON.stringify(body),
    headers: { Authorization: `Basic ${Buffer.from(`${key}:${secret}`).toString("base64")}`, "Content-Type": "application/json", ...(idempotency ? { "X-Payout-Idempotency": idempotency } : {}) },
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const reason = (data as { error?: { code?: string; description?: string; field?: string } }).error;
    console.error("razorpayx_error", { resource: path, status: response.status, code: reason?.code, field: reason?.field, description: reason?.description });
    // A bad IFSC, account number or UPI ID is the learner's to fix; anything else is the provider's.
    if (response.status === 400 && path === "fund_accounts") throw new HttpError(400, "invalid_destination");
    throw new HttpError(502, "service_error");
  }
  return data as T;
}

const rupees = (paise: number) => paise / 100;

/** Credits the welcome reward for a subscription's first payment; repeat calls return the existing reward. */
export async function grantWelcomeReward(owner: string, subscriptionRef: string) {
  if (!databaseConfigured()) return null;
  const amount = randomInt(WALLET_MIN_RUPEES, WALLET_MAX_RUPEES + 1) * 100;
  try {
    const { data, error } = await db().rpc("wallet_grant_welcome", { p_user: owner, p_ref: subscriptionRef, p_amount: amount, p_hold: `${WALLET_HOLD_DAYS} days` });
    if (error) throw new Error(error.message);
    const reward = data as { amount_paise: number; created_at: string; available_at: string };
    // A just-created reward is announced in the bell (dashboard accounts only: notifications belong to auth users).
    if (Date.now() - Date.parse(reward.created_at) < 60_000 && /^[0-9a-f-]{36}$/i.test(owner)) {
      const unlock = new Date(reward.available_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
      await db().from("notifications").insert({ user_id: owner, kind: "billing", title: `₹${rupees(reward.amount_paise)} added to your MCB Wallet`,
        body: `Your welcome reward unlocks on ${unlock}. Withdraw it to your bank account or UPI ID from the wallet.`, link: "/learning" }).then(() => {}, () => {});
    }
    return reward;
  } catch (error) {
    // The membership must never fail because of the reward: log it and let a webhook retry grant it later.
    console.error("wallet_grant_failed", { message: error instanceof Error ? error.message : String(error) });
    return null;
  }
}

/** A refund of a subscription payment cancels that subscription's rewards still in the wallet. */
export async function cancelForRefund(subscriptionRef: string) {
  if (!databaseConfigured()) return 0;
  const { data, error } = await db().rpc("wallet_cancel_source", { p_ref: subscriptionRef, p_reason: "payment_refunded" });
  if (error) { console.error("wallet_cancel_failed", { message: error.message }); return 0; }
  return Number(data) || 0;
}

type RewardRow = { id: string; amount_paise: number; status: "held" | "withdrawn" | "cancelled"; available_at: string; created_at: string; cancelled_reason: string | null };
type PayoutRow = { id: string; amount_paise: number; method: "bank" | "upi"; destination: string; status: string; failure_reason: string | null; utr: string | null; created_at: string };

export async function walletSummary(userId: string): Promise<WalletSummary> {
  if (!databaseConfigured()) return { enabled: false, payouts: false, balance: 0, locked: 0, unlocksAt: null, withdrawn: 0, rewards: [], withdrawals: [] };
  const [rewards, payouts] = await Promise.all([
    db().from("wallet_rewards").select("id,amount_paise,status,available_at,created_at,cancelled_reason").eq("user_id", userId).order("created_at", { ascending: false }).limit(50),
    db().from("wallet_payouts").select("id,amount_paise,method,destination,status,failure_reason,utr,created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(50),
  ]);
  // Before the migration runs the tables are missing: the wallet shows as empty rather than failing the dashboard.
  if (rewards.error || payouts.error) return { enabled: false, payouts: false, balance: 0, locked: 0, unlocksAt: null, withdrawn: 0, rewards: [], withdrawals: [] };
  const now = Date.now();
  const held = (rewards.data as RewardRow[]).filter(r => r.status === "held");
  const open = held.filter(r => Date.parse(r.available_at) <= now);
  const waiting = held.filter(r => Date.parse(r.available_at) > now).sort((a, b) => Date.parse(a.available_at) - Date.parse(b.available_at));
  const list = payouts.data as PayoutRow[];
  return {
    enabled: true,
    payouts: payoutsConfigured(),
    balance: rupees(open.reduce((sum, r) => sum + r.amount_paise, 0)),
    locked: rupees(waiting.reduce((sum, r) => sum + r.amount_paise, 0)),
    unlocksAt: waiting[0]?.available_at ?? null,
    withdrawn: rupees(list.filter(p => p.status === "processed").reduce((sum, p) => sum + p.amount_paise, 0)),
    rewards: (rewards.data as RewardRow[]).map(r => ({ id: r.id, amount: rupees(r.amount_paise), status: r.status === "held" && Date.parse(r.available_at) > now ? "locked" : r.status === "held" ? "available" : r.status, availableAt: r.available_at, createdAt: r.created_at })),
    withdrawals: list.map(p => ({ id: p.id, amount: rupees(p.amount_paise), method: p.method, destination: p.destination, status: p.status, reason: p.failure_reason, utr: p.utr, createdAt: p.created_at })),
  };
}

export const withdrawInput = z.discriminatedUnion("method", [
  z.object({ method: z.literal("bank"), name: z.string().trim().min(3).max(100).regex(/^[A-Za-z .'-]+$/), account: z.string().trim().regex(/^\d{9,18}$/), ifsc: z.string().trim().toUpperCase().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/) }).strict(),
  z.object({ method: z.literal("upi"), name: z.string().trim().min(3).max(100).regex(/^[A-Za-z .'-]+$/), vpa: z.string().trim().toLowerCase().regex(/^[a-z0-9.\-_]{2,256}@[a-z]{2,64}$/) }).strict(),
]);
export type WithdrawInput = z.infer<typeof withdrawInput>;

const mask = (input: WithdrawInput) => input.method === "bank" ? `A/c ••••${input.account.slice(-4)} · ${input.ifsc}` : input.vpa.replace(/^(.{2}).*(@.*)$/, "$1•••$2");

/** Withdraws every unlocked reward to the given bank account or UPI ID, instantly (IMPS or UPI). */
export async function withdraw(userId: string, input: WithdrawInput) {
  if (!payoutsConfigured()) throw new HttpError(503, "payouts_unavailable");
  const reserved = await db().rpc("wallet_reserve", { p_user: userId, p_method: input.method, p_destination: mask(input) });
  if (reserved.error) {
    const code = /nothing_to_withdraw|withdrawal_in_progress/.exec(reserved.error.message)?.[0];
    if (code) throw new HttpError(409, code);
    if (/wallet_payouts_one_open/.test(reserved.error.message)) throw new HttpError(409, "withdrawal_in_progress");
    throw new Error(reserved.error.message);
  }
  const payout = reserved.data as { id: string; amount_paise: number };
  try {
    const contact = await razorpayx<{ id: string }>("contacts", { name: input.name, type: "customer", reference_id: userId.slice(0, 40), notes: { purpose: "mcb_wallet" } });
    const fund = await razorpayx<{ id: string }>("fund_accounts", input.method === "bank"
      ? { contact_id: contact.id, account_type: "bank_account", bank_account: { name: input.name, ifsc: input.ifsc, account_number: input.account } }
      : { contact_id: contact.id, account_type: "vpa", vpa: { address: input.vpa } });
    const sent = await razorpayx<{ id: string; status: string; utr?: string | null }>("payouts", {
      account_number: process.env.RAZORPAYX_ACCOUNT_NUMBER, fund_account_id: fund.id, amount: payout.amount_paise, currency: "INR",
      mode: input.method === "bank" ? "IMPS" : "UPI", purpose: "cashback", queue_if_low_balance: true,
      reference_id: payout.id.slice(0, 40), narration: "MCB Wallet reward", notes: { payout_id: payout.id },
    }, payout.id);
    check(await db().rpc("wallet_settle", { p_payout: payout.id, p_status: sent.status, p_provider_ref: sent.id, p_fund_account: fund.id, p_utr: sent.utr ?? null }));
    return { id: payout.id, amount: rupees(payout.amount_paise), status: sent.status };
  } catch (error) {
    // Nothing left RazorpayX: the money goes back into the wallet so the learner can try again.
    await db().rpc("wallet_settle", { p_payout: payout.id, p_status: "failed", p_reason: error instanceof HttpError ? error.code : "service_error" }).then(() => {}, () => {});
    throw error;
  }
}

const PAYOUT_STATUS = new Set(["queued", "pending", "scheduled", "processing", "processed", "reversed", "failed", "cancelled", "rejected"]);
/** A RazorpayX payout event: its status, by our payout id (the reference_id we sent). */
export async function settleFromWebhook(entity: { id: string; status: string; reference_id?: string | null; utr?: string | null; status_details?: { description?: string | null } | null; failure_reason?: string | null }) {
  if (!entity.reference_id || !PAYOUT_STATUS.has(entity.status)) return false;
  const found = check(await db().from("wallet_payouts").select("id").eq("id", entity.reference_id).maybeSingle());
  if (!found) return false;
  check(await db().rpc("wallet_settle", { p_payout: found.id, p_status: entity.status, p_provider_ref: entity.id, p_reason: entity.failure_reason ?? entity.status_details?.description ?? null, p_utr: entity.utr ?? null }));
  return true;
}
