import { api, HttpError } from "@/lib/server/http";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { adminRpc } from "@/lib/server/admin-rpc";
import { cacheFetch } from "@/lib/redis";

/*
 * The Live command centre polls ?day=today every 5 seconds per open tab, and each read is an aggregate over the whole
 * day. Reports are cached briefly and shared (cacheFetch also joins concurrent reads), so several tabs or admins cost
 * one database read per TTL: 5 s for today (the poll interval, so figures are never older than one refresh) and 30 s
 * for the reporting-window summaries. One person's timeline is never cached.
 */
const TODAY_TTL = 5, WINDOW_TTL = 30;

/** The User activities page: the reporting window's summary, or one person's full trail (?person=<user id>|visitor:<id>). */
export async function GET(request: Request) {
  return api(async () => {
    await requireSuperAdmin();
    const params = new URL(request.url).searchParams;
    const person = params.get("person");
    if (person) {
      if (!/^(visitor:[\w-]{8,64}|[0-9a-f-]{36})$/i.test(person)) throw new HttpError(400, "invalid_request");
      return Response.json({ ...(await adminRpc<object>("admin_person_timeline", { p_person: person }, { not_found: 404 })), generatedAt: new Date().toISOString() });
    }
    // ?day=today: the Live command centre counts from 00:00 IST, so its cards start fresh every day.
    if (params.get("day") === "today") {
      const since = new Date(`${new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10)}T00:00:00+05:30`).toISOString();
      try {
        const report = await cacheFetch(`superadmin:activity:since:${since}`, async () => ({ ...(await adminRpc<object>("admin_user_activity_since", { p_since: since })), generatedAt: new Date().toISOString() }), TODAY_TTL);
        return Response.json({ ...report, window: "today", since });
      } catch (error) {
        // Before migration 0045 the rolling 24 h report stands in, labelled as such.
        if (!(error instanceof HttpError && error.status === 503)) throw error;
        return Response.json({ ...(await adminRpc<object>("admin_user_activity", { p_days: 1 })), window: "24h", generatedAt: new Date().toISOString() });
      }
    }
    const days = Number(params.get("days"));
    const window = [1, 7, 30, 90].includes(days) ? days : 7;
    // The Audience explorer's complete country/city/page/source lists (migration 0027; 503 migration_required before it).
    if (params.get("view") === "breakdowns") return Response.json(await cacheFetch(`superadmin:activity:breakdowns:${window}`, async () => ({ ...(await adminRpc<object>("admin_activity_breakdowns", { p_days: window })), generatedAt: new Date().toISOString() }), WINDOW_TTL));
    return Response.json(await cacheFetch(`superadmin:activity:window:${window}`, async () => ({ ...(await adminRpc<object>("admin_user_activity", { p_days: window })), generatedAt: new Date().toISOString() }), WINDOW_TTL));
  }, request);
}
