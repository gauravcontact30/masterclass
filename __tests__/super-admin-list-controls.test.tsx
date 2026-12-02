import { fireEvent, render, screen, within } from "@testing-library/react";
import { useListControls } from "@/components/super-admin-list-controls";

/* Overview lists (user request 2026-12-02): 10 rows a page, search and filters built from the rows. */
type Row = { name: string; country: string; device: string };
const ROWS: Row[] = Array.from({ length: 23 }, (_, i) => ({ name: `visitor-${i + 1}`, country: i % 3 === 0 ? "IN" : "US", device: i % 2 ? "Mobile" : "Desktop" }));

function List({ rows }: { rows: Row[] }) {
  const list = useListControls(rows, {
    noun: "visitors", search: r => `${r.name} ${r.country}`,
    filters: [{ id: "country", label: "Country", value: r => r.country }, { id: "device", label: "Device", value: r => r.device }],
  });
  return <div>{list.controls}<ul aria-label="Rows">{list.shown.map(r => <li key={r.name}>{r.name}</li>)}</ul>{list.pager}</div>;
}
const names = () => within(screen.getByRole("list", { name: "Rows" })).queryAllByRole("listitem").map(li => li.textContent);

test("pages ten rows at a time", () => {
  render(<List rows={ROWS} />);
  expect(names()).toHaveLength(10);
  expect(screen.getByText("Showing 1–10 of 23")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "3" }));
  expect(names()).toEqual(["visitor-21", "visitor-22", "visitor-23"]);
});

test("search and filters narrow the rows, count what each option would show, and go back to page 1", () => {
  render(<List rows={ROWS} />);
  fireEvent.click(screen.getByRole("button", { name: "Next page" }));
  // shadcn faceted filter: a button opening a searchable list; each option shows how many rows it would leave.
  fireEvent.click(screen.getByRole("button", { name: /Filter by Country/ }));
  expect(screen.getByRole("option", { name: /^US/ })).toHaveTextContent("15");
  fireEvent.click(screen.getByRole("option", { name: /^IN/ }));
  expect(names()).toEqual(["visitor-1", "visitor-4", "visitor-7", "visitor-10", "visitor-13", "visitor-16", "visitor-19", "visitor-22"]);
  expect(screen.getByRole("button", { name: "Filter by Country: IN" })).toBeInTheDocument();
  expect(screen.getByText("of 23 visitors", { exact: false })).toBeInTheDocument();
  // The device menu now counts only Indian visitors.
  fireEvent.click(screen.getByRole("button", { name: /Filter by Device/ }));
  expect(screen.getByRole("option", { name: /^Desktop/ })).toHaveTextContent("4");
  fireEvent.change(screen.getByRole("searchbox", { name: "Search visitors" }), { target: { value: "visitor-1" } });
  expect(names()).toEqual(["visitor-1", "visitor-10", "visitor-13", "visitor-16", "visitor-19"]);
  fireEvent.change(screen.getByRole("searchbox", { name: "Search visitors" }), { target: { value: "nobody" } });
  expect(screen.getByText(/No visitors match/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Reset search and filters" }));
  expect(names()).toHaveLength(10);
});
