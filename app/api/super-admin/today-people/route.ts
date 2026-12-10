import { api } from "@/lib/server/http";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { cacheFetch } from "@/lib/redis";
import { istMidnight, todayPeople } from "@/lib/server/today-people";

/**
 * Today's signed-in users and visitors with their contact details, time on screen and the pages they read (user request
 * 2026-12-10). Personal data, so super admins only and never cached in the browser; shared on the server for 20 seconds
 * so two open tabs (or both sections) cost one read.
 */
export async function GET(request: Request) {
  return api(async () => {
    await requireSuperAdmin();
    const report = await cacheFetch(`superadmin:today-people:${istMidnight()}`, () => todayPeople(), 20);
    return Response.json(report, { headers: { "Cache-Control": "private, no-store" } });
  }, request);
}
