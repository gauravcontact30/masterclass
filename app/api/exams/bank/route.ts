import { z } from "zod";
import { api, HttpError } from "@/lib/server/http";
import { isMember } from "@/lib/server/exam-member";
import { loadPack, loadQuick } from "@/lib/board-exams/bank";
import { loadExam, loadQuick as loadExamQuick } from "@/lib/competitive-exams/bank";
import { ALL_EXAMS, type ExamId } from "@/lib/competitive-exams/exams";

/*
 * The question banks, for members only (user request 2026-12-07: "move the question banks behind the membership
 * check"). Board Exams packs and Quick Q&A (`kind=board&class=10&subject=math[&part=quick]`) and Competitive Exams
 * packs (`kind=exam&id=ssc[&part=quick]`). The banks are server-only modules (lib/board-exams/bank.ts,
 * lib/competitive-exams/bank.ts), so no page bundle carries them; the browser reads them here through
 * lib/board-exams/bank-client.ts and lib/competitive-exams/bank-client.ts. Membership is read from Supabase on every
 * request (lib/server/exam-member.ts): signed out 401, no plan 402.
 */
const query = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("board"), class: z.enum(["9", "10", "11", "12"]), subject: z.enum(["math", "physics", "organic", "inorganic", "english", "commerce"]), part: z.enum(["pack", "quick"]).default("pack") }),
  z.object({ kind: z.literal("exam"), id: z.enum(ALL_EXAMS.map(exam => exam.id) as [ExamId, ...ExamId[]]), part: z.enum(["pack", "quick"]).default("pack") }),
]);

/** Built banks, once per server instance: a bank depends only on its key. A failed build is dropped and retried. */
const built = new Map<string, Promise<unknown>>();
const once = (key: string, build: () => Promise<unknown>) => {
  let pending = built.get(key);
  if (!pending) { pending = build(); built.set(key, pending); pending.catch(() => built.delete(key)); }
  return pending;
};

export async function GET(request: Request) {
  return api(async () => {
    const input = query.parse(Object.fromEntries(new URL(request.url).searchParams));
    if (!await isMember()) throw new HttpError(402, "subscription_required");
    const data = input.kind === "board"
      ? await once(`b:${input.class}:${input.subject}:${input.part}`, () => input.part === "quick" ? loadQuick(input.class, input.subject) : loadPack(input.class, input.subject))
      : await once(`e:${input.id}:${input.part}`, () => input.part === "quick" ? loadExamQuick(input.id) : loadExam(input.id));
    // Private: the answer depends on the caller's membership. A member's browser keeps it for ten minutes.
    return Response.json(data, { headers: { "Cache-Control": "private, max-age=600" } });
  }, request);
}
