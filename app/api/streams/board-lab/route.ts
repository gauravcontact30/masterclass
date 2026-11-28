import { api, HttpError } from "@/lib/server/http";
import { labContent, labSuggest, labSummary } from "@/lib/server/board-lab";
import { isBoard, isClass, isKind, isSubject, MARKS_BANDS, type LabFilters, type MarksBand } from "@/lib/board-lab";

/**
 * GET /api/streams/board-lab?board=up&class=10&subject=math[&lang=hi]
 *   → the Board Exam Lab summary: paper list, question counts, chapters, and whether the viewer is a member.
 * GET …&kind=papers|subjective|objective|quiz|asked&index=N[&q=…&ch=…&marks=1-2|3|4|5+&type=subjective|objective&stars=4|5]
 *   → one paper (index = paper), one page of matching questions (index = page) or one quiz (index = quiz number).
 * GET …&kind=suggest&list=subjective|objective|asked&q=… → up to eight matching question texts (members only).
 * The first paper is free; anything else answers 401 (sign in) or 402 (subscribe) without a membership
 * (lib/server/board-lab.ts). Never cached: the answer depends on the session.
 */
const text = (value: string | null, max: number) => { const v = (value ?? "").trim(); if (v.length > max) throw new HttpError(400, "invalid_request"); return v || undefined; };

export async function GET(request: Request) {
  return api(async () => {
    const params = new URL(request.url).searchParams;
    const board = params.get("board"), cls = params.get("class"), subject = params.get("subject"), kind = params.get("kind");
    if (!isBoard(board) || !isClass(cls) || !isSubject(subject)) throw new HttpError(400, "invalid_request");
    const lab = { board, cls, subject, hindi: params.get("lang") === "hi" };
    const headers = { "Cache-Control": "private, no-store" };
    if (kind === null) return Response.json(await labSummary(lab), { headers });
    if (kind === "suggest") {
      const list = params.get("list");
      if (list !== "subjective" && list !== "objective" && list !== "asked") throw new HttpError(400, "invalid_request");
      return Response.json({ suggestions: await labSuggest(lab, list, text(params.get("q"), 120) ?? "") }, { headers });
    }
    if (!isKind(kind)) throw new HttpError(400, "invalid_request");
    const index = Number(params.get("index") ?? 0);
    if (!Number.isInteger(index) || index < 0 || index > 10_000) throw new HttpError(400, "invalid_request");
    const marks = params.get("marks"), type = params.get("type"), stars = params.get("stars");
    if (marks && !MARKS_BANDS.includes(marks as MarksBand)) throw new HttpError(400, "invalid_request");
    if (type && type !== "subjective" && type !== "objective") throw new HttpError(400, "invalid_request");
    if (stars && stars !== "4" && stars !== "5") throw new HttpError(400, "invalid_request");
    const filters: LabFilters = { q: text(params.get("q"), 120), ch: text(params.get("ch"), 200), marks: (marks || undefined) as MarksBand | undefined,
      type: (type || undefined) as LabFilters["type"], stars: stars ? Number(stars) as 4 | 5 : undefined };
    return Response.json(await labContent(lab, kind, index, filters), { headers });
  }, request);
}
