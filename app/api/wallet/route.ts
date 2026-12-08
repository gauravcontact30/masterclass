import { api, readerId } from "@/lib/server/http";
import { walletSummary } from "@/lib/server/wallet";

/** GET → the signed-in learner's MCB Wallet: the welcome reward (sealed until scratched) and where it went. The first load creates it. */
export async function GET(request: Request) {
  return api(async () => Response.json(await walletSummary(await readerId()), { headers: { "Cache-Control": "private, no-store" } }), request);
}
