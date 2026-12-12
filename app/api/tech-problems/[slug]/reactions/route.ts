import { z } from "zod";
import { api, HttpError, jsonBody, sameOrigin } from "@/lib/server/http";
import { currentUser, sessionUserId } from "@/lib/server/auth";
import { rateLimit } from "@/lib/server/rate-limit";
import { revalidateTag } from "next/cache";
import { problemReactions, reactionsTag, reactToProblem, techProblem } from "@/lib/server/tech-problems";

/*
 * Reader marks on a Tech problem statement (migration 0066): Helpful, Faced this, Saved. GET: totals and the signed-in
 * reader's own marks. POST { kind, on }: sets or clears one mark. Marking needs a session.
 */
type Params = { params: Promise<{ slug: string }> };
const bodySchema = z.object({ kind: z.enum(["helpful", "faced", "saved"]), on: z.boolean() });

async function known(params: Params["params"]) {
  const { slug } = await params;
  if (!(await techProblem(slug))) throw new HttpError(404, "not_found");
  return slug;
}

export async function GET(request: Request, { params }: Params) {
  return api(async () => {
    const [slug, reader] = await Promise.all([known(params), sessionUserId()]);
    return Response.json({ ...(await problemReactions(slug, reader)), signedIn: !!reader });
  }, request);
}

export async function POST(request: Request, { params }: Params) {
  return api(async () => {
    sameOrigin(request);
    const [slug, user] = await Promise.all([known(params), currentUser()]);
    if (!user) throw new HttpError(401, "signin_required");
    await rateLimit(`tech-problems:react:${user.id}`, 60, 60);
    const { kind, on } = bodySchema.parse(await jsonBody(request, 200));
    const state = await reactToProblem(slug, user.id, kind, on);
    if (!state) throw new HttpError(503, "reactions_unavailable");
    // Signed-out visitors read cached totals (lib/server/tech-problems.ts): the next one sees this mark.
    revalidateTag(reactionsTag(slug), { expire: 0 });
    return Response.json({ ...state, signedIn: true });
  }, request);
}
