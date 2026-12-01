import { api, HttpError } from "@/lib/server/http";
import { examLabContent, examLabSuggest, examLabSummary } from "@/lib/server/exam-lab";
import { isKind, type LabFilters } from "@/lib/board-lab";
import { isLabSource } from "@/lib/exam-lab";

/**
 * GET /api/streams/exam-lab?exam=banks[&lang=hi]  → an Exam Lab summary: papers, question counts, subjects, pattern and
 *                                                   official site, and whether the viewer is a member.
 * GET …&kind=papers|subjective|objective|quiz|asked|quick&index=N[&q=…&ch=…&type=subjective|objective&stars=4|5]
 *   → one paper (index = paper), one page of matching questions (index = page) or one quiz (index = quiz number).
 * GET …&kind=suggest&list=subjective|objective|asked&q=… → up to eight matching question texts (members only).
 * `exam` is an exam id, "ielts" or "tech:<bank>" (lib/exam-lab.ts). The first paper is free; anything else answers 401
 * (sign in) or 402 (subscribe) without a membership (lib/server/exam-lab.ts). Never cached: the answer depends on the session.
 */
const text = (value: string | null, max: number) => { const v = (value ?? "").trim(); if (v.length > max) throw new HttpError(400, "invalid_request"); return v || undefined; };

export async function GET(request: Request) {
  return api(async () => {
    const params = new URL(request.url).searchParams;
    const key = params.get("exam"), kind = params.get("kind");
    // Hindi medium (government exams only; lib/server/exam-lab.ts ignores it for the rest).
    const hindi = params.get("lang") === "hi";
    if (!isLabSource(key)) throw new HttpError(400, "invalid_request");
    const headers = { "Cache-Control": "private, no-store" };
    if (kind === null) return Response.json(await examLabSummary(key, hindi), { headers });
    if (kind === "suggest") {
      const list = params.get("list");
      if (list !== "subjective" && list !== "objective" && list !== "asked") throw new HttpError(400, "invalid_request");
      return Response.json({ suggestions: await examLabSuggest(key, list, text(params.get("q"), 120) ?? "", hindi) }, { headers });
    }
    if (!isKind(kind) || kind === "notes") throw new HttpError(400, "invalid_request");
    const index = Number(params.get("index") ?? 0);
    if (!Number.isInteger(index) || index < 0 || index > 10_000) throw new HttpError(400, "invalid_request");
    const type = params.get("type"), stars = params.get("stars");
    if (type && type !== "subjective" && type !== "objective") throw new HttpError(400, "invalid_request");
    if (stars && stars !== "4" && stars !== "5") throw new HttpError(400, "invalid_request");
    const filters: LabFilters = { q: text(params.get("q"), 120), ch: text(params.get("ch"), 200),
      type: (type || undefined) as LabFilters["type"], stars: stars ? Number(stars) as 4 | 5 : undefined };
    return Response.json(await examLabContent(key, kind, index, filters, hindi), { headers });
  }, request);
}
