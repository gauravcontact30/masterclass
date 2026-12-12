import { api, HttpError } from "@/lib/server/http";
import { techProblem } from "@/lib/server/tech-problems";
import { studioViewer } from "@/lib/server/api-studio-access";
import { isFreeLevel } from "@/lib/tech-problems/types";

/**
 * One problem in full, codebases included. Simple problems are public and cached; Hard and Complex are for members
 * (a paid plan, or a super admin such as the owner account): 401 before sign-in, 402 without a plan, never cached.
 */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  return api(async () => {
    const problem = await techProblem((await params).slug);
    if (!problem) throw new HttpError(404, "not_found");
    if (isFreeLevel(problem.level)) {
      return Response.json(problem, { headers: { "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400" } });
    }
    const viewer = await studioViewer();
    if (!viewer.member) throw new HttpError(viewer.reason === "subscription_required" ? 402 : 401, viewer.reason ?? "signin_required");
    return Response.json(problem, { headers: { "Cache-Control": "private, no-store" } });
  }, request);
}
