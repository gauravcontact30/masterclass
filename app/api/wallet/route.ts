import { api, readerId } from "@/lib/server/http";
import { walletSummary } from "@/lib/server/wallet";

/** GET → the signed-in learner's MCB Wallet: withdrawable balance, locked rewards and their unlock date, history. */
export async function GET(request: Request) {
  return api(async () => Response.json(await walletSummary(await readerId()), { headers: { "Cache-Control": "private, no-store" } }), request);
}
