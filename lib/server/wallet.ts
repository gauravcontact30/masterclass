import "server-only";
import { randomInt } from "node:crypto";
import { after } from "next/server";
import { z } from "zod";
import { databaseConfigured } from "./config";
import { db, check } from "./db";
import { razorpay } from "./razorpay";
import { HttpError } from "./http-error";
import { WALLET_MAX_RUPEES, WALLET_MIN_RUPEES, type WalletReward, type WalletSummary } from "@/lib/wallet";

/*
 * MCB Wallet (user requests 2026-12-07, 2026-12-08; supabase/migrations/0063_wallet_refund_rewards.sql).
 *  - First sign-in: a sealed welcome reward of ₹25 to ₹100, picked at random, is created once per account the first
 *    time the wallet is loaded (walletSummary). Its amount never leaves the server until the learner scratches the card
 *    (revealWelcomeReward).
 *  - First subscription payment: the reward goes back to the same UPI ID, card or bank account that payment came from,
 *    as a partial refund on that payment (payWelcomeReward, called from reconcileSubscription on the payment webhook).
 *    Razorpay takes refunds out of the payment's settlement, so the reward is cut before settlement day. No account
 *    details are ever asked for or stored: only a masked label of the payment method.
 *  - Razorpay reports the refund on /api/webhooks/razorpay (settleRewardRefund): processed → paid; failed → retried.
 *  A refund can never be issued twice: the reward is claimed atomically (wallet_claim_refund), every refund carries
 *  the reward's id in its notes, and a retry first looks for an earlier refund with that id.
 */

type RewardRow = {
  id: string; user_id: string; amount_paise: number; status: "pending" | "sending" | "paid" | "withdrawn" | "cancelled";
  created_at: string; revealed_at: string | null; payment_id: string | null; refund_id: string | null; refund_ref: string | null;
  paid_to: string | null; attempted_at: string | null; attempts: number; paid_at: string | null;
};
const REWARD_COLUMNS = "id,user_id,amount_paise,status,created_at,revealed_at,payment_id,refund_id,refund_ref,paid_to,attempted_at,attempts,paid_at";
const RETRY_MS = 15 * 60_000;
const MAX_ATTEMPTS = 8;
/** A payment made this long before the reward was created still counts (a guest checkout creates the account after paying). */
const PAYMENT_GRACE_MS = 2 * 24 * 60 * 60_000;

const rupees = (paise: number) => paise / 100;
const isAuthUser = (id: string) => /^[0-9a-f-]{36}$/i.test(id);

async function rewardOf(userId: string) {
  const { data, error } = await db().from("wallet_rewards").select(REWARD_COLUMNS).eq("user_id", userId).eq("kind", "welcome").maybeSingle();
  if (error) throw new Error(error.message);
  return data as RewardRow | null;
}

/** A bell notification (dashboard accounts only: notifications belong to auth users). Never fails the caller. */
async function notify(userId: string, title: string, body: string) {
  if (!isAuthUser(userId)) return;
  await db().from("notifications").insert({ user_id: userId, kind: "billing", title, body, link: "/learning" }).then(() => {}, () => {});
}

/** Creates the account's sealed welcome reward, once; a repeat call returns the existing one. */
export async function grantWelcomeReward(userId: string): Promise<RewardRow | null> {
  if (!databaseConfigured()) return null;
  const amount = randomInt(WALLET_MIN_RUPEES, WALLET_MAX_RUPEES + 1) * 100;
  const { data, error } = await db().rpc("wallet_grant_welcome", { p_user: userId, p_amount: amount });
  if (error) {
    // Before the profile row exists (the very first request of a new account) the next wallet load grants it.
    if (!/foreign key|23503/i.test(`${error.message} ${(error as { code?: string }).code ?? ""}`)) console.error("wallet_grant_failed", { message: error.message });
    return null;
  }
  const reward = data as RewardRow;
  if (Date.now() - Date.parse(reward.created_at) < 60_000) await notify(userId, "A surprise is waiting in your MCB Wallet", "Open your wallet and scratch your welcome card to see what you got.");
  return reward;
}

/** Scratching the card: the amount becomes visible. */
export async function revealWelcomeReward(userId: string) {
  check(await db().from("wallet_rewards").update({ revealed_at: new Date().toISOString() }).eq("user_id", userId).eq("kind", "welcome").is("revealed_at", null));
  const summary = await walletSummary(userId, { grant: false });
  if (!summary.reward) throw new HttpError(404, "not_found");
  return summary;
}

const notes = z.union([z.record(z.string(), z.unknown()), z.array(z.unknown()), z.null()]).optional();
const refundEntity = z.object({
  id: z.string(), payment_id: z.string(), amount: z.number().optional(), status: z.string(), notes,
  acquirer_data: z.object({ arn: z.string().nullable().optional(), rrn: z.string().nullable().optional(), utr: z.string().nullable().optional() }).passthrough().nullable().optional(),
}).passthrough();
type RazorpayRefund = z.infer<typeof refundEntity>;
const paymentEntity = z.object({
  id: z.string(), amount: z.number(), amount_refunded: z.number().nullable().optional(), status: z.string(), method: z.string().optional(), created_at: z.number(),
  vpa: z.string().nullable().optional(), upi: z.object({ vpa: z.string().nullable().optional() }).passthrough().nullable().optional(),
  bank: z.string().nullable().optional(), wallet: z.string().nullable().optional(),
  card: z.object({ last4: z.string().nullable().optional(), network: z.string().nullable().optional() }).passthrough().nullable().optional(),
}).passthrough();
type RazorpayPayment = z.infer<typeof paymentEntity>;

const rewardIdOf = (refund: RazorpayRefund) => refund.notes && !Array.isArray(refund.notes) && typeof refund.notes.reward_id === "string" ? refund.notes.reward_id : null;
export const isRewardRefund = (refund: { notes?: unknown }) => !!refund.notes && typeof refund.notes === "object" && !Array.isArray(refund.notes) && (refund.notes as Record<string, unknown>).kind === "welcome_reward";
const referenceOf = (refund: RazorpayRefund) => refund.acquirer_data?.arn ?? refund.acquirer_data?.rrn ?? refund.acquirer_data?.utr ?? null;

/** Where the money goes back to, masked: never a full UPI ID, card or account number. */
function paidTo(payment: RazorpayPayment) {
  const vpa = payment.vpa ?? payment.upi?.vpa;
  switch (payment.method) {
    case "upi": return vpa ? `UPI ${vpa.replace(/^(.{2}).*(@.*)$/, "$1•••$2")}` : "UPI";
    case "card": return `${payment.card?.network ?? "Card"} ••••${payment.card?.last4 ?? ""}`.trim().slice(0, 80);
    case "netbanking": return payment.bank ? `${payment.bank} net banking` : "Net banking";
    case "wallet": return payment.wallet ? `${payment.wallet} wallet` : "Wallet";
    case "emandate": case "nach": return payment.bank ? `${payment.bank} bank account` : "Bank account";
    default: return "Original payment method";
  }
}

/** The subscription's latest paid payment, if it can carry the reward: captured, recent and not refunded beyond it. */
async function refundablePayment(subscriptionRef: string, reward: RewardRow) {
  const invoices = z.object({ items: z.array(z.object({ status: z.string(), payment_id: z.string().nullable().optional(), paid_at: z.number().nullable().optional() }).passthrough()) })
    .parse(await razorpay(`invoices?subscription_id=${encodeURIComponent(subscriptionRef)}&count=25`)).items
    .filter(invoice => invoice.status === "paid" && invoice.payment_id).sort((a, b) => (b.paid_at ?? 0) - (a.paid_at ?? 0));
  const latest = invoices[0]?.payment_id;
  if (!latest) return null;
  const payment = paymentEntity.parse(await razorpay(`payments/${encodeURIComponent(latest)}?expand[]=card`));
  if (payment.status !== "captured") return null;
  // A payment from before this reward existed is an older membership's; the reward waits for the next payment.
  if (payment.created_at * 1000 < Date.parse(reward.created_at) - PAYMENT_GRACE_MS) return null;
  if (payment.amount - (payment.amount_refunded ?? 0) < reward.amount_paise) return null;
  return payment;
}

/** Records a refund's state on the reward. Returns true when this call is the one that marked it paid. */
async function recordRefund(rewardId: string, refund: RazorpayRefund, label?: string) {
  const reference = referenceOf(refund);
  if (refund.status === "failed") {
    check(await db().from("wallet_rewards").update({ status: "pending", refund_id: null, failure_reason: "refund_failed" }).eq("id", rewardId).eq("refund_id", refund.id).neq("status", "paid"));
    return false;
  }
  const paid = refund.status === "processed";
  const changed = check(await db().from("wallet_rewards").update({
    status: paid ? "paid" : "sending", refund_id: refund.id, payment_id: refund.payment_id, ...(reference ? { refund_ref: reference } : {}),
    ...(label ? { paid_to: label } : {}), ...(paid ? { paid_at: new Date().toISOString() } : {}), failure_reason: null,
  }).eq("id", rewardId).neq("status", "paid").select("id")) as { id: string }[] | null;
  return paid && !!changed?.length;
}

/**
 * Sends the account's welcome reward back to the payment method of the subscription's latest payment, as a partial
 * refund. Called on every reconciled payment; does nothing unless the reward is waiting. Never fails the membership.
 */
export async function payWelcomeReward(owner: string, subscriptionRef: string) {
  if (!databaseConfigured()) return null;
  try {
    // A learner who paid before ever opening the wallet (a guest checkout) gets the reward here.
    const reward = (await rewardOf(owner)) ?? (await grantWelcomeReward(owner));
    const stale = reward?.status === "sending" && !reward.refund_id && (!reward.attempted_at || Date.now() - Date.parse(reward.attempted_at) > RETRY_MS);
    if (!reward || (reward.status !== "pending" && !stale) || reward.attempts >= MAX_ATTEMPTS) return reward;
    const payment = await refundablePayment(subscriptionRef, reward);
    if (!payment) return reward;
    const claimed = check(await db().rpc("wallet_claim_refund", { p_user: owner, p_payment: payment.id, p_ref: subscriptionRef })) as RewardRow | null;
    if (!claimed?.id) return reward;
    const label = paidTo(payment);
    try {
      // A retry first adopts an earlier refund for this reward whose answer never arrived, so it is never paid twice.
      const earlier = z.object({ items: z.array(refundEntity) }).parse(await razorpay(`payments/${encodeURIComponent(payment.id)}/refunds`)).items
        .find(refund => rewardIdOf(refund) === claimed.id && refund.status !== "failed");
      const refund = earlier ?? refundEntity.parse(await razorpay(`payments/${encodeURIComponent(payment.id)}/refund`, {
        amount: claimed.amount_paise,
        // Instant where the bank supports it; Razorpay falls back to a normal refund on its own.
        speed: "optimum",
        receipt: `welcome-${claimed.id}`.slice(0, 40),
        notes: { kind: "welcome_reward", reward_id: claimed.id, user_id: owner.slice(0, 200) },
      }));
      const paidNow = await recordRefund(claimed.id, refund, label);
      if (refund.status !== "failed") {
        const amount = `₹${rupees(claimed.amount_paise)}`;
        await notify(owner, paidNow ? `${amount} welcome reward sent to your ${label}` : `${amount} welcome reward is on its way to your ${label}`,
          "It comes back to the payment method you subscribed with. Your bank or UPI app shows it as a refund from MasterClass.");
      }
      return { ...claimed, status: refund.status === "processed" ? "paid" : "sending" };
    } catch (error) {
      // Nothing reached the learner: the reward waits for the next attempt (the next payment event or wallet visit).
      await db().from("wallet_rewards").update({ status: "pending", failure_reason: error instanceof HttpError ? error.code : "service_error" }).eq("id", claimed.id).eq("status", "sending").is("refund_id", null).then(() => {}, () => {});
      throw error;
    }
  } catch (error) {
    console.error("wallet_refund_failed", { message: error instanceof Error ? error.message : String(error) });
    return null;
  }
}

/** A Razorpay refund event for a welcome reward (notes.kind = welcome_reward): its state on the reward. */
export async function settleRewardRefund(entity: unknown) {
  const refund = refundEntity.parse(entity);
  const rewardId = rewardIdOf(refund);
  if (!rewardId || !/^[0-9a-f-]{36}$/i.test(rewardId)) return false;
  const reward = check(await db().from("wallet_rewards").select("id,user_id,amount_paise,refund_id,paid_to").eq("id", rewardId).maybeSingle()) as Pick<RewardRow, "id" | "user_id" | "amount_paise" | "refund_id" | "paid_to"> | null;
  if (!reward) return false;
  // A failure only counts for the refund the reward is waiting on, never for an older one.
  if (refund.status === "failed" && reward.refund_id && reward.refund_id !== refund.id) return true;
  if (refund.status === "failed" && !reward.refund_id) check(await db().from("wallet_rewards").update({ refund_id: refund.id }).eq("id", reward.id).eq("status", "sending"));
  if (await recordRefund(reward.id, refund)) await notify(reward.user_id, `₹${rupees(reward.amount_paise)} welcome reward has reached your ${reward.paid_to ?? "payment method"}`, "Your bank or UPI app shows it as a refund from MasterClass.");
  return true;
}

function view(row: RewardRow, member: boolean): WalletReward {
  const sealed = !row.revealed_at;
  const state = row.status === "pending" ? (member ? "sending" : "waiting") : row.status;
  return { id: row.id, sealed, state, amount: sealed ? null : rupees(row.amount_paise), paidTo: row.paid_to, reference: row.refund_ref, createdAt: row.created_at, paidAt: row.paid_at };
}

type PayoutRow = { id: string; amount_paise: number; method: "bank" | "upi"; destination: string; status: string; failure_reason: string | null; utr: string | null; created_at: string };
const OFF: WalletSummary = { enabled: false, member: false, reward: null, received: 0, withdrawals: [] };

/**
 * The learner's wallet. The first load after sign-in creates the sealed welcome reward (`grant`). A paid member
 * whose reward is still waiting (a missed webhook, a failed refund) gets it sent again from here, after the response.
 */
export async function walletSummary(userId: string, { grant = true } = {}): Promise<WalletSummary> {
  if (!databaseConfigured()) return OFF;
  const [rewardResult, subscription, payouts] = await Promise.all([
    db().from("wallet_rewards").select(REWARD_COLUMNS).eq("user_id", userId).eq("kind", "welcome").maybeSingle(),
    db().from("subscriptions").select("provider_ref,current_period_end").eq("user_id", userId).maybeSingle(),
    db().from("wallet_payouts").select("id,amount_paise,method,destination,status,failure_reason,utr,created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(20),
  ]);
  // Before the migration runs the columns are missing: the wallet stays hidden rather than failing the dashboard.
  if (rewardResult.error) return OFF;
  let row = rewardResult.data as RewardRow | null;
  if (!row && grant) row = await grantWelcomeReward(userId);
  const sub = subscription.data as { provider_ref: string | null; current_period_end: string | null } | null;
  const member = !!sub?.current_period_end && Date.parse(sub.current_period_end) > Date.now();
  const due = row && member && sub?.provider_ref && row.attempts < MAX_ATTEMPTS && (row.status === "pending" || (row.status === "sending" && !row.refund_id))
    && (!row.attempted_at || Date.now() - Date.parse(row.attempted_at) > RETRY_MS);
  if (due) { const ref = sub!.provider_ref!; try { after(() => payWelcomeReward(userId, ref)); } catch { /* outside a request: the next payment event sends it */ } }
  const list = (payouts.error ? [] : payouts.data) as PayoutRow[];
  return {
    enabled: true,
    member,
    reward: row ? view(row, member) : null,
    received: (row?.status === "paid" && row.revealed_at ? rupees(row.amount_paise) : 0) + rupees(list.filter(p => p.status === "processed").reduce((sum, p) => sum + p.amount_paise, 0)),
    withdrawals: list.map(p => ({ id: p.id, amount: rupees(p.amount_paise), method: p.method, destination: p.destination, status: p.status, reason: p.failure_reason, utr: p.utr, createdAt: p.created_at })),
  };
}

const PAYOUT_STATUS = new Set(["queued", "pending", "scheduled", "processing", "processed", "reversed", "failed", "cancelled", "rejected"]);
/** A RazorpayX payout event for a withdrawal made under the earlier flow (0062): its status, by our payout id. */
export async function settleFromWebhook(entity: { id: string; status: string; reference_id?: string | null; utr?: string | null; status_details?: { description?: string | null } | null; failure_reason?: string | null }) {
  if (!entity.reference_id || !PAYOUT_STATUS.has(entity.status)) return false;
  const found = check(await db().from("wallet_payouts").select("id").eq("id", entity.reference_id).maybeSingle());
  if (!found) return false;
  check(await db().rpc("wallet_settle", { p_payout: found.id, p_status: entity.status, p_provider_ref: entity.id, p_reason: entity.failure_reason ?? entity.status_details?.description ?? null, p_utr: entity.utr ?? null }));
  return true;
}
