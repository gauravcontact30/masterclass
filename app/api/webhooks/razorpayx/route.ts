import { z } from "zod";
import { api, HttpError } from "@/lib/server/http";
import { verifyHmac } from "@/lib/server/secrets";
import { required } from "@/lib/server/config";
import { settleFromWebhook } from "@/lib/server/wallet";

/**
 * RazorpayX payout events (payout.queued, .processed, .reversed, .failed, .rejected, .updated): the MCB Wallet's
 * withdrawal status. Signed with RAZORPAYX_WEBHOOK_SECRET; repeats are harmless (wallet_settle is idempotent).
 */
export async function POST(request: Request) {
  return api(async () => {
    const raw = await request.text(); if (raw.length > 100000) throw new HttpError(413, "invalid_request");
    if (!verifyHmac(raw, request.headers.get("x-razorpay-signature") ?? "", required("RAZORPAYX_WEBHOOK_SECRET"))) throw new HttpError(401, "unauthorized");
    let parsed: unknown;
    try { parsed = JSON.parse(raw); } catch { throw new HttpError(400, "invalid_request"); }
    const event = z.object({ event: z.string(), payload: z.object({ payout: z.object({ entity: z.object({
      id: z.string(), status: z.string(), reference_id: z.string().nullable().optional(), utr: z.string().nullable().optional(),
      failure_reason: z.string().nullable().optional(), status_details: z.object({ description: z.string().nullable().optional() }).nullable().optional(),
    }) }).optional() }) }).parse(parsed);
    if (!event.event.startsWith("payout.") || !event.payload.payout) return Response.json({ ignored: true });
    return Response.json({ ok: await settleFromWebhook(event.payload.payout.entity) });
  }, request);
}
