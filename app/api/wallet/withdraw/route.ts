import { api, jsonBody, sameOrigin, userId } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rate-limit";
import { walletSummary, withdraw, withdrawInput } from "@/lib/server/wallet";

/**
 * POST { method: "bank", name, account, ifsc } | { method: "upi", name, vpa } → { payout, wallet }
 * Withdraws every unlocked reward to the learner's bank account or UPI ID through RazorpayX (lib/server/wallet.ts).
 * The account details go to RazorpayX only; the wallet keeps a masked label.
 */
export async function POST(request: Request) {
  return api(async () => {
    sameOrigin(request);
    const owner = await userId();
    await rateLimit(`wallet-withdraw:${owner}`, 5, 600);
    const input = withdrawInput.parse(await jsonBody(request, 1000));
    const payout = await withdraw(owner, input);
    return Response.json({ payout, wallet: await walletSummary(owner) }, { headers: { "Cache-Control": "private, no-store" } });
  }, request);
}
