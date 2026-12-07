/** MCB Wallet, client-safe: the reward rules the landing page states and the shape /api/wallet returns (lib/server/wallet.ts). */
export const WALLET_MIN_RUPEES = 25;
export const WALLET_MAX_RUPEES = 100;
/** Days after the subscription payment before the reward can be withdrawn (the refund window). */
export const WALLET_HOLD_DAYS = 5;

export type WalletReward = { id: string; amount: number; status: "locked" | "available" | "withdrawn" | "cancelled"; availableAt: string; createdAt: string };
export type WalletWithdrawal = { id: string; amount: number; method: "bank" | "upi"; destination: string; status: string; reason: string | null; utr: string | null; createdAt: string };
/** Amounts in rupees. `balance`: withdrawable now; `locked`: credited, unlocking at `unlocksAt`. `payouts`: withdrawals are switched on. */
export type WalletSummary = { enabled: boolean; payouts: boolean; balance: number; locked: number; unlocksAt: string | null; withdrawn: number; rewards: WalletReward[]; withdrawals: WalletWithdrawal[] };

export const formatRupees = (value: number) => `₹${value.toLocaleString("en-IN", { minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2 })}`;
