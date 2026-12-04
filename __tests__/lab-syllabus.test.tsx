import { fireEvent, render, screen, within } from "@testing-library/react";
import { Syllabus } from "@/components/landing-board-lab";
import type { SyllabusChapter } from "@/lib/board-lab";

const tr = (en: string) => en;
const chapter = (n: number, title: string): SyllabusChapter => ({ title, level: "CA Foundation", summary: `Summary ${n}`,
  topics: [1, 2, 3, 4].map(k => ({ no: n * 10 + k, title: `${title} topic ${k}`, points: ["First point here", "Second point here", "Third point here"], step: null })) });
const chapters = [chapter(1, "Theoretical framework"), chapter(2, "Accounting process")];

// The syllabus accordion (user request 2026-12-04: more core and detailed information, in accordion form).
test("a chapter shows what it covers and its counts; open, it shows the chapter at a glance and topics that fold on their own", () => {
  render(<Syllabus chapters={chapters} tr={tr} onWatch={jest.fn()} />);
  const toggle = (title: string) => screen.getAllByRole("button").find(b => b.hasAttribute("aria-expanded") && b.textContent?.includes(`Summary`) && b.textContent.includes(title))!;
  const first = toggle("Theoretical framework"), second = toggle("Accounting process");
  expect(first).toHaveAttribute("aria-expanded", "true");
  expect(first).toHaveTextContent("Covers");
  expect(first).toHaveTextContent("Theoretical framework topic 1 · Theoretical framework topic 2 · Theoretical framework topic 3 · +1 more");
  expect(first).toHaveTextContent("4 topics"); expect(first).toHaveTextContent("min read"); expect(first).toHaveTextContent("CA Foundation");
  const glance = screen.getByLabelText("Chapter at a glance");
  expect(within(glance).getByText("Study points").nextSibling).toHaveTextContent("12");
  // The first topic is open, the others folded.
  const topics = screen.getAllByText(/^Theoretical framework topic \d$/).map(b => b.closest("details")!);
  expect(topics.map(d => d.open)).toEqual([true, false, false, false]);
  expect(within(topics[0]).getByText("3 study points")).toBeInTheDocument();
  fireEvent.click(second);
  expect(toggle("Accounting process")).toHaveAttribute("aria-expanded", "true");
  expect(screen.getAllByLabelText("Chapter at a glance")).toHaveLength(2);
});
