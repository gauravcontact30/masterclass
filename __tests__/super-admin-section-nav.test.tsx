import { fireEvent, render, screen } from "@testing-library/react";
import { Activity } from "lucide-react";
import { SectionNav } from "@/components/super-admin-section-head";

/* The Overview's section menu (user request 2026-12-03): one row, paged, never cut off at the right edge. */
const ITEMS = Array.from({ length: 13 }, (_, i) => ({ id: `s${i + 1}`, label: `Section ${i + 1}`, icon: Activity }));

test("shows one page of sections at a time, with arrows, a page count and dots", () => {
  render(<SectionNav items={ITEMS} label="Overview sections" />);
  const pills = () => screen.getAllByRole("button", { name: /^Section \d+$/ }).map(button => button.textContent);
  expect(pills()).toEqual(["Section 1", "Section 2", "Section 3", "Section 4", "Section 5", "Section 6"]);
  expect(screen.getByText("1 / 3")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Previous sections" })).toBeDisabled();
  fireEvent.click(screen.getByRole("button", { name: "Next sections" }));
  expect(pills()[0]).toBe("Section 7");
  fireEvent.click(screen.getByRole("button", { name: "Sections page 3 of 3" }));
  expect(pills()).toEqual(["Section 13"]);
  expect(screen.getByRole("button", { name: "Next sections" })).toBeDisabled();
});
