import { api } from "@/lib/server/http";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { insights } from "@/lib/server/mail-play";

/** Buddy - Mail Play insights (migration 0065): delivery, opens, clicks and unsubscribes over the last 7–365 days. */
export async function GET(request: Request) {
  return api(async () => {
    await requireSuperAdmin();
    const days = Math.max(7, Math.min(365, Number(new URL(request.url).searchParams.get("days")) || 30));
    return Response.json(await insights(days), { headers: { "Cache-Control": "private, no-store" } });
  }, request);
}
