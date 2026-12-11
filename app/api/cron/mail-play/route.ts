import { cronAuthorized } from "@/lib/server/visit-retention";
import { dispatchDue, mailConfig } from "@/lib/server/mail-play";

/*
 * Buddy - Mail Play scheduled sends: delivers every scheduled message that is due. Needs the cron secret. Point any
 * scheduler at it (Vercel Cron on a paid plan, or an external pinger every few minutes); opening Mail Play in the
 * super admin console also dispatches due mail, so a missing scheduler only delays it until the next visit.
 */
export const maxDuration = 300;

export async function GET(request: Request) {
  if (!cronAuthorized(request)) return new Response(null, { status: 401 });
  if (!mailConfig(false).configured) return Response.json({ sent: 0, configured: false });
  return Response.json({ sent: await dispatchDue(10) }, { headers: { "Cache-Control": "no-store" } });
}
