/*
 * More Subject Notes topics (user request 2026-12-08), for every board, class (9 to 12) and subject, written in English
 * and Hindi (format: lib/board-exams/notes-authored.ts). Each topic carries its study points, key points for the board
 * examination, the most asked subjective questions (3 to 5 stars, with the boards that set them), solved and unsolved
 * practice with answers, and MCQs with options, answers and reasons. lib/board-exams/notes.ts adds them to the books
 * the packs build: a new title becomes a chapter, a title the book has gains the questions.
 *
 * Board-specific topics carry "@u", "@c" or "@i" (UP Board, CBSE, ICSE / ISC). Each file loads as its own chunk.
 */
import { authoredBook, type AuthoredBook } from "../notes-authored";
import type { NotesSubject } from "../notes-meta";
import type { BoardId, ClassId } from "../types";

type Pack = "math" | "physics" | "chemistry" | "english" | "commerce";
const FILES: Record<`${ClassId}-${Pack}`, () => Promise<string>> = {
  "9-math": () => import("./c9-math").then(m => m.TEXT), "9-physics": () => import("./c9-physics").then(m => m.TEXT),
  "9-chemistry": () => import("./c9-chemistry").then(m => m.TEXT), "9-english": () => import("./c9-english").then(m => m.TEXT),
  "9-commerce": () => import("./c9-commerce").then(m => m.TEXT),
  "10-math": () => import("./c10-math").then(m => m.TEXT), "10-physics": () => import("./c10-physics").then(m => m.TEXT),
  "10-chemistry": () => import("./c10-chemistry").then(m => m.TEXT), "10-english": () => import("./c10-english").then(m => m.TEXT),
  "10-commerce": () => import("./c10-commerce").then(m => m.TEXT),
  "11-math": () => import("./c11-math").then(m => m.TEXT), "11-physics": () => import("./c11-physics").then(m => m.TEXT),
  "11-chemistry": () => import("./c11-chemistry").then(m => m.TEXT), "11-english": () => import("./c11-english").then(m => m.TEXT),
  "11-commerce": () => import("./c11-commerce").then(m => m.TEXT),
  "12-math": () => import("./c12-math").then(m => m.TEXT), "12-physics": () => import("./c12-physics").then(m => m.TEXT),
  "12-chemistry": () => import("./c12-chemistry").then(m => m.TEXT), "12-english": () => import("./c12-english").then(m => m.TEXT),
  "12-commerce": () => import("./c12-commerce").then(m => m.TEXT),
};

/** The added topics of a board, class and subject (a Commerce branch reads the Commerce file), or null. */
export async function loadExtra(board: BoardId, cls: ClassId, subject: NotesSubject): Promise<AuthoredBook | null> {
  const pack = (["math", "physics", "chemistry", "english", "commerce"] as const).find(id => id === subject);
  const file = pack && FILES[`${cls}-${pack}`];
  if (!file) return null;
  return authoredBook(`x${cls}${pack}`, pack, await file(), board);
}
