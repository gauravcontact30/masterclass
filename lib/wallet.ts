/**
 * MCB Wallet, client-safe: the reward rules and the shape /api/wallet returns (lib/server/wallet.ts).
 * A sealed welcome reward of ₹25 to ₹100 waits for every account at first sign-in; scratching the card reveals the
 * amount; the first subscription payment sends it back to the same UPI ID, card or bank account the payment came from.
 */
export const WALLET_MIN_RUPEES = 25;
export const WALLET_MAX_RUPEES = 100;

/**
 * `sealed`: not scratched yet, so `amount` is null. `state`: `waiting` for the first subscription payment; `sending`:
 * the refund to the payment method is on its way (or being retried); `paid`: it reached the payment method;
 * `withdrawn` and `cancelled`: rewards settled under the earlier withdrawal flow.
 */
export type WalletReward = {
  id: string; sealed: boolean; state: "waiting" | "sending" | "paid" | "withdrawn" | "cancelled";
  amount: number | null; paidTo: string | null; reference: string | null; createdAt: string; paidAt: string | null;
};
/** Withdrawals made under the earlier RazorpayX flow, kept in the history. */
export type WalletWithdrawal = { id: string; amount: number; method: "bank" | "upi"; destination: string; status: string; reason: string | null; utr: string | null; createdAt: string };
/** Amounts in rupees. `member`: the account has a paid membership now. `received`: everything that reached the learner. */
export type WalletSummary = { enabled: boolean; member: boolean; reward: WalletReward | null; received: number; withdrawals: WalletWithdrawal[] };

export const formatRupees = (value: number) => `₹${value.toLocaleString("en-IN", { minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2 })}`;

/** A well-formed wallet answer, as the chip and the landing page accept it. */
export const isWalletSummary = (data: unknown): data is WalletSummary => {
  const value = data as Partial<WalletSummary> | null;
  return !!value && value.enabled === true && typeof value.received === "number" && Array.isArray(value.withdrawals) && (value.reward === null || typeof value.reward === "object");
};
