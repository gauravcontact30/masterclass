import { z } from "zod";
import { api } from "@/lib/server/http";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { cacheFetch } from "@/lib/redis";
import { audience } from "@/lib/server/mail-play";
import { istDate } from "@/lib/mail-play";
import { audiencePlan, audiencePortal } from "@/lib/server/mail-play-schemas";

/**
 * Buddy - Mail Play audience: everyone who signed up and/or signed in on each India day of a window (today by default),
 * with their email, name and phone, filtered by portal and membership. Personal data: super admins only, never cached in the browser, shared on the
 * server for 30 seconds so switching tabs does not re-read every Auth account.
 */
const query = z.object({
  kind: z.enum(["signup", "signin", "both"]).catch("both"),
  from: z.iso.date().catch(() => istDate()),
  to: z.iso.date().catch(() => istDate()),
  portal: audiencePortal.catch("all"),
  plan: audiencePlan.catch("all"),
});

export async function GET(request: Request) {
  return api(async () => {
    await requireSuperAdmin();
    const params = new URL(request.url).searchParams;
    const input = query.parse({ kind: params.get("kind"), from: params.get("from"), to: params.get("to"), portal: params.get("portal"), plan: params.get("plan") });
    const [from, to] = input.from <= input.to ? [input.from, input.to] : [input.to, input.from];
    const report = await cacheFetch(`superadmin:mail-audience:${input.kind}:${from}:${to}:${input.portal}:${input.plan}`, () => audience({ kind: input.kind, from, to, portal: input.portal, plan: input.plan }), 30);
    return Response.json(report, { headers: { "Cache-Control": "private, no-store" } });
  }, request);
}
