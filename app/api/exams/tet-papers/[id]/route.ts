import { api, readerId } from "@/lib/server/http";
import { currentUser } from "@/lib/server/auth";
import { account } from "@/lib/server/repository";
import { isSuperAdminUser } from "@/lib/study/preparations";
import { TET_PAPER_FILES } from "@/lib/server/tet-paper-files";
import { FREE_TET_PAPER, tetPaper, toPaper } from "@/lib/competitive-exams/tet-papers";

/**
 * One full-length TET or Super TET year paper (lib/competitive-exams/tet-papers.ts), in the medium asked for (?lang=hi).
 * The free paper goes to every signed-in account; the rest only to a paid membership (a trial does not count: user
 * request, "rest must be unlocked after student buy subscription plan"). The check runs here, so a locked paper's
 * questions never reach the browser. Like the Tech Buzz member route, a locked paper is a 200 with { locked: reason },
 * not a 401/402, so a curious reader does not record a security event.
 */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return api(async () => {
    const { id } = await params;
    const meta = tetPaper(id);
    const load = TET_PAPER_FILES[id];
    if (!meta || !load) return Response.json({ error: "not_found" }, { status: 404 });
    let owner: string;
    try { owner = await readerId(); } catch { return Response.json({ locked: "signin_required" }); }
    if (id !== FREE_TET_PAPER) {
      // The Auth server and the account row answer independently.
      const [user, { tier }] = await Promise.all([currentUser(), account(owner)]);
      if (!isSuperAdminUser(user) && tier !== "monthly" && tier !== "yearly") return Response.json({ locked: "subscription_required" });
    }
    const hindi = new URL(request.url).searchParams.get("lang") === "hi";
    return Response.json({ paper: toPaper(await load(), hindi) }, { headers: { "Cache-Control": "private, no-store" } });
  }, request);
}
