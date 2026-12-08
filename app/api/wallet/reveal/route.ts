import { api, sameOrigin, userId } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rate-limit";
import { revealWelcomeReward } from "@/lib/server/wallet";

/** POST → { wallet }: scratches the learner's welcome card. The amount leaves the server only here (lib/server/wallet.ts). */
export async function POST(request: Request) {
  return api(async () => {
    sameOrigin(request);
    const owner = await userId();
    await rateLimit(`wallet-reveal:${owner}`, 10, 600);
    return Response.json({ wallet: await revealWelcomeReward(owner) }, { headers: { "Cache-Control": "private, no-store" } });
  }, request);
}
