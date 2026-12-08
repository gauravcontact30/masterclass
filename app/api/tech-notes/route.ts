import { z } from "zod";
import { api } from "@/lib/server/http";
import { isMember } from "@/lib/server/exam-member";
import { TECH_IDS } from "@/lib/tech-notes/meta";
import { loadTechBook, lockTechBook } from "@/lib/tech-notes/notes";

/*
 * Tech Notes (Tech Pro dashboard, user request 2026-12-08), served like Subject Notes (app/api/exams/notes): a member
 * (paid plan, the new-account trial or a super admin, lib/server/exam-member.ts) gets every topic of the technology;
 * anyone else the first topic whole and the rest as titles only. Checked on every request, so a plan bought on the
 * Plans page unlocks the notes on the next load.
 */
const query = z.object({ tech: z.enum(TECH_IDS) });
const books = new Map<string, ReturnType<typeof loadTechBook>>();

export async function GET(request: Request) {
  return api(async () => {
    const { tech } = query.parse({ tech: new URL(request.url).searchParams.get("tech") });
    let pending = books.get(tech);
    if (!pending) { pending = loadTechBook(tech); books.set(tech, pending); pending.catch(() => books.delete(tech)); }
    const [unlocked, full] = await Promise.all([isMember(), pending]);
    const served = unlocked ? { ...full, free: null } : lockTechBook(full);
    return Response.json({ book: served, access: { unlocked, free: served.free } }, { headers: { "Cache-Control": "private, no-store" } });
  }, request);
}
