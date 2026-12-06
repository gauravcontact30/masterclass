/** @jest-environment jsdom */
import { fireEvent, render, screen, within } from "@testing-library/react";
import { indexVisits, streamVisitors, type StreamVisit } from "@/lib/live-visits";
import { StaySections } from "@/components/super-admin-stay-sections";

const NOW = Date.parse("2026-12-03T14:30:00+05:30");
const FROM = Date.parse("2026-12-03T00:00:00+05:30");
const iso = (ms: number) => new Date(ms).toISOString();
const read = (visitor: string, session: string, start: number, seconds: number, extra: Partial<StreamVisit> = {}): StreamVisit[] => {
  const base = { visitor_id: visitor, session_id: session, path: "/learn", country: "IN", city: "Pune", device: "Desktop", browser: "Chrome", os: "Windows", ...extra };
  return [{ ...base, created_at: iso(start), event: "page_view" }, { ...base, created_at: iso(start + seconds * 1000), event: "page_leave", duration_ms: seconds * 1000 }];
};
const everyone = streamVisitors(indexVisits([
  ...read("quick0001", "s1", NOW - 3600_000, 20),
  ...read("reader001", "s2", NOW - 7200_000, 400, { city: "Lucknow" }),
  ...read("deep00001", "s3", NOW - 9000_000, 1000, { city: "Delhi" }),
], []), NOW);

test("four bands that do not overlap, each with its visitors and their time", () => {
  render(<StaySections everyone={everyone} from={FROM} ownHosts={[]} ready />);
  const section = (name: string) => within(screen.getByRole("region", { name }));
  const count = (name: string) => section(name).getByText("of 3 visitors").parentElement?.textContent;
  expect(count("Visitors who stayed under 1 minute")).toBe("1of 3 visitors");
  expect(count("Visitors who stayed 1 to 5 minutes")).toBe("0of 3 visitors");
  expect(count("Visitors who stayed 5 to 15 minutes")).toBe("1of 3 visitors");
  expect(count("Visitors who stayed 15 minutes or more")).toBe("1of 3 visitors");
  expect(section("Visitors who stayed 1 to 5 minutes").getByText("No visitor has stayed 1–5 min today yet.")).toBeTruthy();
  expect(section("Visitors who stayed 5 to 15 minutes").getAllByText("6m 40s").length).toBeGreaterThan(0);
  expect(section("Visitors who stayed 5 to 15 minutes").queryAllByText("16m 40s")).toEqual([]);
  expect(section("Visitors who stayed 15 minutes or more").getAllByText("16m 40s").length).toBeGreaterThan(0);
  expect(section("Visitors who stayed 15 minutes or more").queryAllByText("6m 40s")).toEqual([]);
  expect(section("Visitors who stayed under 1 minute").getAllByText("20s").length).toBeGreaterThan(0);
  // Search within a band.
  fireEvent.change(screen.getByRole("searchbox", { name: "Search visitors who stayed 15 minutes or more" }), { target: { value: "lucknow" } });
  expect(section("Visitors who stayed 15 minutes or more").queryByRole("table")).toBeNull();
  expect(section("Visitors who stayed 15 minutes or more").getByText(/No visitor in this section matches/)).toBeTruthy();
});

test("nothing is shown until the stream holds the whole day", () => {
  render(<StaySections everyone={everyone} from={FROM} ownHosts={[]} ready={false} />);
  expect(screen.getByRole("status").textContent).toMatch(/Loading today/);
  expect(screen.queryByRole("region")).toBeNull();
});

test("a band pages its visitors ten rows at a time", () => {
  const many = streamVisitors(indexVisits(Array.from({ length: 23 }, (_, i) => read(`quick${String(i).padStart(4, "0")}`, `q${i}`, NOW - 3600_000 - i * 60_000, 20)).flat(), []), NOW);
  render(<StaySections everyone={many} from={FROM} ownHosts={[]} ready />);
  const band = within(screen.getByRole("region", { name: "Visitors who stayed under 1 minute" }));
  const bodyRows = () => band.getAllByRole("row").length - 1;
  expect(bodyRows()).toBe(10);
  expect(band.getByText("Showing 1–10 of 23")).toBeTruthy();
  fireEvent.click(band.getByRole("button", { name: "Next page" }));
  expect(band.getByText("Showing 11–20 of 23")).toBeTruthy();
  fireEvent.click(band.getByRole("button", { name: "3" }));
  expect(band.getByText("Showing 21–23 of 23")).toBeTruthy();
  expect(bodyRows()).toBe(3);
  expect((band.getByRole("button", { name: "Next page" }) as HTMLButtonElement).disabled).toBe(true);
});
