import { fireEvent, render, screen, within } from "@testing-library/react";
import { Papers, PAPERS_PAGE } from "@/components/landing-board-lab";
import type { LabPaperInfo } from "@/lib/board-lab";

Element.prototype.scrollIntoView ??= function () {};

// 35 papers: 6 sample papers, then year papers from 2025 back. Non-member, so only the first opens (no fetch for the rest).
const papers: LabPaperInfo[] = Array.from({ length: 35 }, (_, index) => index < 6
  ? { index, title: `Sample Paper ${index + 1}`, year: 0, marks: 100, minutes: 60, questions: 50, free: index === 0, kind: "sample" }
  : { index, title: `${2031 - index} practice paper`, year: 2031 - index, marks: 100, minutes: 60, questions: 50, free: false, kind: "year" });
const summary = { member: false, signedIn: false, papers, counts: { subjective: 0, objective: 0, quiz: 0, asked: 0, quick: 0, notes: 0 }, chapters: [] };
const tr = (en: string) => en;
const rows = () => within(screen.getByRole("list", { name: "Sample papers" })).getAllByRole("button");

beforeEach(() => { global.fetch = jest.fn(() => new Promise<Response>(() => {})) as jest.Mock; });

// The paper list (user request 2026-12-04): 20 rows a page with a pager, and a filter starts again at page 1.
test("the paper list shows 20 papers a page, with a pager, and a filter returns to page 1", () => {
  render(<Papers base="/api/x?exam=tet" summary={summary} tr={tr} />);
  expect(PAPERS_PAGE).toBe(20);
  expect(rows()).toHaveLength(20);
  expect(screen.getByText("Showing 1–20 of 35 papers")).toBeInTheDocument();
  const pager = screen.getByRole("navigation", { name: "Paper list pages" });
  fireEvent.click(within(pager).getByRole("button", { name: "Next page" }));
  expect(rows()).toHaveLength(15);
  expect(screen.getByText("Showing 21–35 of 35 papers")).toBeInTheDocument();
  // Sample papers only: 6 fit one page, so the pager goes.
  fireEvent.click(screen.getByRole("button", { name: /^Filters/ }));
  fireEvent.click(screen.getByRole("button", { name: /Sample papers/ }));
  expect(rows()).toHaveLength(6);
  expect(screen.queryByRole("navigation", { name: "Paper list pages" })).not.toBeInTheDocument();
});
