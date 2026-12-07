import { z } from "zod";
import { api } from "@/lib/server/http";
import { tallies } from "@/lib/server/test-prep-store";
import { openWeek, trackId } from "@/lib/server/test-prep-viewer";
import { studyBuddyAccess } from "@/lib/server/subscription-access";
import { freePrepIds } from "@/lib/server/test-prep";

/**
 * GET ?week=<n>&track=<id> → { tallies: { questionId: [picks of A, B, C, D] } }: how every learner answered one set.
 * Counts only. A non-member gets the free questions' counts only (the locked ones would give their answers away),
 * so the answer depends on the visitor and is cached in the browser alone.
 */
export async function GET(request: Request) {
  return api(async () => {
    const params = new URL(request.url).searchParams;
    const { week, track } = z.object({ week: openWeek, track: trackId }).parse({ week: params.get("week"), track: params.get("track") });
    const [all, access] = await Promise.all([tallies(week, track), studyBuddyAccess().catch(() => ({ access: false }))]);
    const free = access.access ? null : await freePrepIds(week, track);
    const shown = free ? Object.fromEntries(Object.entries(all).filter(([id]) => free.has(id))) : all;
    return Response.json({ tallies: shown }, { headers: { "Cache-Control": "private, max-age=30" } });
  }, request);
}
