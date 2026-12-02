/** @jest-environment jsdom */
import { fireEvent, render, screen } from "@testing-library/react";
import { ResultReport, summarise, type ReportRow } from "@/components/result-report";

/*
 * The shared result report (user request 2026-12-02): every objective quiz's result as a report card with score,
 * grade, accuracy, an answer strip, subject-wise bars and next steps.
 */
const rows: ReportRow[] = [
  { status: "correct", subject: "Physics", marks: 4, earned: 4 }, { status: "correct", subject: "Physics", marks: 4, earned: 4 },
  { status: "wrong", subject: "Chemistry", marks: 4, earned: -1 }, { status: "skipped", subject: "Chemistry", marks: 4, earned: 0 },
];

test("the summary scores with negative marking and ranks subjects", () => {
  expect(summarise(rows)).toMatchObject({ correct: 2, wrong: 1, skipped: 1, score: 7, max: 16, percent: 44, accuracy: 67, marked: true });
  expect(summarise(rows).subjects.map(s => [s.subject, s.percent])).toEqual([["Physics", 100], ["Chemistry", 0]]);
  expect(summarise([{ status: "correct" }, { status: "wrong" }])).toMatchObject({ score: 1, max: 2, percent: 50, marked: false });
});

test("the report shows the score, the strip, subjects and next steps, and jumps to a question", () => {
  const jump = jest.fn();
  render(<ResultReport title="NEET mock" rows={rows} seconds={600} onJump={jump} />);
  expect(screen.getByText("7 out of 16 marks")).toBeInTheDocument();
  expect(screen.getByText("44%")).toBeInTheDocument();
  expect(screen.getByText("Subject-wise")).toBeInTheDocument();
  expect(screen.getByText(/Negative marking cost you marks/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Question 3: wrong" }));
  expect(jump).toHaveBeenCalledWith(2);
});
