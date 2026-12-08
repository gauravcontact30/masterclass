/** @jest-environment node */
import { payWelcomeReward, settleRewardRefund, revealWelcomeReward, walletSummary } from "@/lib/server/wallet";
import { razorpay } from "@/lib/server/razorpay";
import { db } from "@/lib/server/db";

jest.mock("server-only", () => ({}));
jest.mock("next/server", () => ({ after: jest.fn() }));
jest.mock("@/lib/server/config", () => ({ databaseConfigured: () => true }));
jest.mock("@/lib/server/razorpay", () => ({ razorpay: jest.fn() }));
jest.mock("@/lib/server/db", () => ({ db: jest.fn(), check: ({ data, error }: { data: unknown; error: unknown }) => { if (error) throw error; return data; } }));

type Row = Record<string, unknown>;
const USER = "11111111-1111-4111-8111-111111111111";
const REWARD = "22222222-2222-4222-8222-222222222222";
let reward: Row | null;
let notifications: Row[];
let refundsCreated: Row[];
let existingRefunds: Row[];

/** A tiny stand-in for the Supabase query builder, over one wallet_rewards row. */
function table(name: string) {
  const filters: [string, string, unknown][] = []; let patch: Row | null = null; let selected = false;
  const matches = () => !!reward && filters.every(([op, key, value]) => op === "eq" ? reward![key] === value : op === "neq" ? reward![key] !== value : reward![key] === null);
  const run = () => {
    if (name === "notifications") return { data: null, error: null };
    if (name !== "wallet_rewards") return { data: name === "wallet_payouts" ? [] : null, error: null };
    if (patch) { const hit = matches(); if (hit) reward = { ...reward!, ...patch }; return { data: selected ? (hit ? [{ id: reward!.id }] : []) : null, error: null }; }
    return { data: matches() ? { ...reward } : null, error: null };
  };
  const q: Row = {
    select: () => { selected = true; return q; }, update: (value: Row) => { patch = value; return q; },
    insert: (value: Row) => { notifications.push(value); return q; },
    eq: (k: string, v: unknown) => { filters.push(["eq", k, v]); return q; }, neq: (k: string, v: unknown) => { filters.push(["neq", k, v]); return q; },
    is: (k: string) => { filters.push(["is", k, null]); return q; }, order: () => q, limit: () => q,
    maybeSingle: async () => run(), then: (resolve: (v: unknown) => void, reject?: (e: unknown) => void) => Promise.resolve(run()).then(resolve, reject),
  };
  return q;
}

beforeEach(() => {
  notifications = []; refundsCreated = []; existingRefunds = [];
  reward = { id: REWARD, user_id: USER, kind: "welcome", amount_paise: 6700, status: "pending", created_at: new Date().toISOString(), revealed_at: null, payment_id: null, refund_id: null, refund_ref: null, paid_to: null, attempted_at: null, attempts: 0, paid_at: null };
  jest.mocked(db).mockReturnValue({
    from: table,
    rpc: async (fn: string, p: Row) => {
      if (fn === "wallet_grant_welcome") return { data: reward, error: null };
      if (fn !== "wallet_claim_refund" || !reward || reward.status !== "pending") return { data: null, error: null };
      reward = { ...reward, status: "sending", payment_id: p.p_payment, attempted_at: new Date().toISOString(), attempts: Number(reward.attempts) + 1 };
      return { data: { ...reward }, error: null };
    },
  } as never);
  jest.mocked(razorpay).mockImplementation(async (path: string, body?: unknown) => {
    if (path.startsWith("invoices?")) return { items: [{ status: "paid", payment_id: "pay_1", paid_at: 2 }, { status: "issued", payment_id: null }] };
    if (path.startsWith("payments/pay_1?")) return { id: "pay_1", amount: 29900, amount_refunded: 0, status: "captured", method: "upi", vpa: "learner@okaxis", created_at: Math.floor(Date.now() / 1000) };
    if (path === "payments/pay_1/refunds") return { items: existingRefunds };
    if (path === "payments/pay_1/refund") { refundsCreated.push(body as Row); return { id: "rfnd_1", payment_id: "pay_1", amount: (body as Row).amount, status: "pending", notes: (body as Row).notes }; }
    throw new Error(`unexpected ${path}`);
  });
});

test("sends the reward back as a partial refund on the subscription's payment, to the same UPI ID", async () => {
  await payWelcomeReward(USER, "sub_1");
  expect(refundsCreated).toEqual([expect.objectContaining({ amount: 6700, speed: "optimum", notes: expect.objectContaining({ kind: "welcome_reward", reward_id: REWARD }) })]);
  expect(reward).toMatchObject({ status: "sending", refund_id: "rfnd_1", payment_id: "pay_1", paid_to: "UPI le•••@okaxis" });
  expect(notifications[0]).toMatchObject({ title: expect.stringContaining("₹67") });
});

test("never refunds twice: a second payment event finds the reward already on its way", async () => {
  await payWelcomeReward(USER, "sub_1");
  await payWelcomeReward(USER, "sub_1");
  expect(refundsCreated).toHaveLength(1);
});

test("a retry adopts an earlier refund for the same reward instead of issuing another", async () => {
  existingRefunds = [{ id: "rfnd_0", payment_id: "pay_1", status: "processed", notes: { kind: "welcome_reward", reward_id: REWARD }, acquirer_data: { rrn: "123456789012" } }];
  await payWelcomeReward(USER, "sub_1");
  expect(refundsCreated).toHaveLength(0);
  expect(reward).toMatchObject({ status: "paid", refund_id: "rfnd_0", refund_ref: "123456789012" });
});

test("waits when the payment is from an older membership or already refunded", async () => {
  jest.mocked(razorpay).mockImplementation(async (path: string) => path.startsWith("invoices?") ? { items: [{ status: "paid", payment_id: "pay_1" }] }
    : { id: "pay_1", amount: 29900, amount_refunded: 29900, status: "refunded", method: "upi", created_at: 1 });
  await payWelcomeReward(USER, "sub_1");
  expect(reward).toMatchObject({ status: "pending" });
});

test("a failed refund call puts the reward back to wait for the next attempt", async () => {
  jest.mocked(razorpay).mockImplementation(async (path: string) => {
    if (path.startsWith("invoices?")) return { items: [{ status: "paid", payment_id: "pay_1" }] };
    if (path.startsWith("payments/pay_1?")) return { id: "pay_1", amount: 29900, status: "captured", method: "card", card: { network: "Visa", last4: "4242" }, created_at: Math.floor(Date.now() / 1000) };
    if (path === "payments/pay_1/refunds") return { items: [] };
    throw new Error("provider down");
  });
  await payWelcomeReward(USER, "sub_1");
  expect(reward).toMatchObject({ status: "pending", refund_id: null });
});

test("refund webhooks settle the reward: processed marks it paid once, with its bank reference", async () => {
  reward = { ...reward!, status: "sending", refund_id: "rfnd_1", paid_to: "UPI le•••@okaxis" };
  const event = { id: "rfnd_1", payment_id: "pay_1", status: "processed", notes: { kind: "welcome_reward", reward_id: REWARD }, acquirer_data: { arn: "ARN42" } };
  expect(await settleRewardRefund(event)).toBe(true);
  expect(await settleRewardRefund(event)).toBe(true);
  expect(reward).toMatchObject({ status: "paid", refund_ref: "ARN42" });
  expect(notifications).toHaveLength(1);
});

test("a failed refund webhook returns the reward to pending for a retry", async () => {
  reward = { ...reward!, status: "sending", refund_id: "rfnd_1" };
  await settleRewardRefund({ id: "rfnd_1", payment_id: "pay_1", status: "failed", notes: { kind: "welcome_reward", reward_id: REWARD } });
  expect(reward).toMatchObject({ status: "pending", refund_id: null });
});

test("the wallet keeps the amount sealed until the card is scratched", async () => {
  const sealed = await walletSummary(USER);
  expect(sealed.reward).toMatchObject({ sealed: true, amount: null, state: "waiting" });
  const opened = await revealWelcomeReward(USER);
  expect(opened.reward).toMatchObject({ sealed: false, amount: 67 });
});
