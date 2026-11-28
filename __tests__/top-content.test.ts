import type { StreamVisitor } from "@/lib/live-visits";
import { isLearningContent, topLearningContent } from "@/lib/top-content";

/* Overview → Most visited learning content (lib/top-content.ts): ranked by distinct real visitors, learning pages only. */
type Step = [path: string, at: number, ms: number | null, title?: string];
const visitor = (key: string, steps: Step[], extra: Partial<StreamVisitor> = {}) => ({
  key, email: null, signedIn: false, first: { new_visitor: true }, current: { city: "Lucknow", country: "IN", device: "Mobile" },
  visits: [{ steps: steps.map(([path, at, ms, title]) => ({ path, at, ms, title: title ?? path, category: "", open: false, clicks: [] })) }], ...extra,
}) as unknown as StreamVisitor;

test("only learning pages are ranked", () => {
  for (const path of ["/", "/sign-in", "/exams/board-exams/sign-up", "/subscribe", "/learning", "/learning/settings", "/learning/notes", "/privacy", "/ielts/plans"]) expect([path, isLearningContent(path)]).toEqual([path, false]);
  for (const path of ["/streams", "/learning/board-exams", "/tech-buzz/some-story", "/interview-questions/react", "/learning/lessons/nextjs/routing"]) expect([path, isLearningContent(path)]).toEqual([path, true]);
});

test("ranks by people, not page loads, and keeps the window", () => {
  const top = topLearningContent([
    visitor("a", [["/streams", 100, 5000], ["/streams", 200, 5000], ["/streams", 300, 5000], ["/", 50, 1000]]),
    visitor("b", [["/learning/board-exams", 100, 2000], ["/tech-buzz", 150, 1000]]),
    visitor("c", [["/learning/board-exams/", 120, 4000]], { signedIn: true, email: "c@example.com" }),
    visitor("d", [["/tech-buzz", 10, 1000]]), // before the window
  ], 100);
  expect(top.rows.map(r => [r.rank, r.path, r.visitors, r.views])).toEqual([[1, "/learning/board-exams", 2, 2], [2, "/streams", 1, 3], [3, "/tech-buzz", 1, 1]]);
  const board = top.rows[0];
  expect([board.signedIn, board.guests, board.readingMs, board.avgReadingMs, board.share]).toEqual([1, 1, 6000, 3000, 2 / 3]);
  expect(board.readers.map(r => r.key)).toEqual(["c", "b"]);
  expect([top.visitors, top.readers, top.pages]).toEqual([3, 3, 3]);
});

test("at most ten, in a stable order on ties", () => {
  const many = Array.from({ length: 14 }, (_, i) => visitor(`v${i}`, [[`/learn/h${String(i).padStart(2, "0")}`, 1, 1000]]));
  const top = topLearningContent(many, 0);
  expect(top.rows).toHaveLength(10);
  expect(top.rows.map(r => r.rank)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  expect(top.rows[0].path).toBe("/learn/h00");
  expect(top.pages).toBe(14);
});
