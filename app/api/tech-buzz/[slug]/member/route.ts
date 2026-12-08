import { api } from "@/lib/server/http";
import { currentUser } from "@/lib/server/auth";
import { account } from "@/lib/server/repository";
import { isSuperAdminUser } from "@/lib/study/preparations";
import { getPublishedTechBuzzArticle } from "@/lib/server/tech-buzz-storage";
import { listComments } from "@/lib/server/tech-buzz-marks";
import { toMemberContent } from "@/lib/tech-buzz-public";

/**
 * The member-only body of a Tech Buzz story (Medium-style metering): pages and the public API send only the preview,
 * and this route sends the rest after checking the session and plan on the server. Visitors who are not members get
 * a 200 with { member: false } rather than a 401/402, which would record a security event for every curious reader.
 */
export async function GET(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  return api(async () => {
    const { slug } = await params;
    // The story, the session, then the plan and the readers' comments: each pair is independent and read side by side.
    const [article, user] = await Promise.all([getPublishedTechBuzzArticle(slug), currentUser()]);
    if (!article) return Response.json({ error: "not_found" }, { status: 404 });
    if (!user) return Response.json({ member: false, reason: "signin_required" });
    const admin = isSuperAdminUser(user);
    const comments = listComments(article.id, user.id, admin);
    comments.catch(() => undefined);
    if (!admin && (await account(user.id)).tier === "free") return Response.json({ member: false, reason: "subscription_required" });
    const content = toMemberContent(article);
    const readers = await comments;
    return Response.json({ member: true, content: { ...content, comments: [...readers, ...content.comments] } });
  }, request);
}
