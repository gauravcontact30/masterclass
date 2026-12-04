import { lockedShowcaseLevels } from "@/lib/landing-api-showcase";
import { studioViewer } from "@/lib/server/api-studio-access";

/*
 * The Hard and Complex code of the landing API Docs carousel (user rule 2026-12-04: only each technology's Simple
 * example is free). Members get it; anyone else gets 403 and their page keeps the locked panels. Depends on the session, so it is
 * never cached or shared.
 */
export async function GET() {
  const viewer = await studioViewer();
  const headers = { "Cache-Control": "private, no-store", Vary: "Cookie" };
  if (!viewer.member) return Response.json({ error: viewer.reason ?? "signin_required" }, { status: 403, headers });
  return Response.json({ levels: lockedShowcaseLevels() }, { headers });
}
