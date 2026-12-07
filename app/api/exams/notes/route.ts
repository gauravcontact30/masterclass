import { z } from "zod";
import { api, HttpError } from "@/lib/server/http";
import { isMember } from "@/lib/server/exam-member";
import { loadNotes, lockBook, NOTES_SUBJECTS, offered, type NotesSubject } from "@/lib/board-exams/notes";

/*
 * Subject Notes, served by the server (user request 2026-12-07: "only one topic should be free to study and rest must
 * be locked and must be unlocked after buying subscription"). Membership is the account's row in Supabase
 * `subscriptions` (lib/server/repository.ts account(): an active paid plan, or the new-account trial). A member gets
 * the whole book; anyone else gets the first chapter whole and the rest as titles only (lib/board-exams/notes.ts
 * lockBook), so locked notes are never sent. Requests from Board Scholars pages carry the x-portal header and read that
 * portal's own account; inside the Learning Dashboard the Tech Pro account is read. Checked on every request, so a
 * plan bought on the Plans page unlocks the notes on the next load.
 */
const query = z.object({
  board: z.enum(["up", "cbse", "icse"]),
  class: z.enum(["9", "10", "11", "12"]),
  subject: z.enum(NOTES_SUBJECTS.map(s => s.id) as [NotesSubject, ...NotesSubject[]]),
});

/**
 * Built books, kept in memory: a book depends only on board, class and subject, so it is built once per server instance
 * (a few hundred ms for the pack subjects) and every later request is served from here. At most 60 books (3 boards ×
 * 4 classes × 9 subjects, some not offered), so the map needs no eviction. A failed build is dropped so it is retried.
 */
const books = new Map<string, ReturnType<typeof loadNotes>>();
function book(board: Parameters<typeof loadNotes>[0], cls: Parameters<typeof loadNotes>[1], subject: NotesSubject) {
  const key = `${board}-${cls}-${subject}`;
  let pending = books.get(key);
  if (!pending) { pending = loadNotes(board, cls, subject); books.set(key, pending); pending.catch(() => books.delete(key)); }
  return pending;
}

export async function GET(request: Request) {
  return api(async () => {
    const params = new URL(request.url).searchParams;
    const { board, class: cls, subject } = query.parse({ board: params.get("board"), class: params.get("class"), subject: params.get("subject") });
    if (!offered(subject, cls)) throw new HttpError(404, "not_found");
    const [unlocked, full] = await Promise.all([isMember(), book(board, cls, subject)]);
    const served = unlocked ? { ...full, free: null } : lockBook(full);
    return Response.json({ book: served, access: { unlocked, free: served.free } }, { headers: { "Cache-Control": "private, no-store" } });
  }, request);
}
