import { fireEvent, render, screen, within } from "@testing-library/react";
import { resetTodayPeopleCache, SuperAdminTodayPeople } from "@/components/super-admin-today-people";
import type { TodayPerson } from "@/lib/today-people";

const visitor = (i: number): TodayPerson => ({
  id: `visitor:v-${String(i).padStart(6, "0")}`, kind: "visitor", name: null, email: null, phone: null, status: i % 2 ? "new visitor" : "returning visitor",
  signedInToday: false, accountCreatedAt: null, plan: null, firstSeen: "2026-12-10T04:00:00Z", lastSeen: "2026-12-10T04:10:00Z",
  engagedSeconds: 1000 - i * 10, views: 2, sessions: 1, lastPath: "/", country: "IN", city: `City ${i}`, device: "Desktop", browser: "Chrome", os: "Windows",
  referrer: null, campaign: null, browsers: 1, pages: [{ path: "/", title: `Page ${i}`, area: "Home", views: 2, seconds: 60, lastAt: "2026-12-10T04:10:00Z" }], pageCount: 1,
  areas: [{ area: "Home", seconds: 60 }],
});

beforeEach(() => {
  resetTodayPeopleCache();
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ since: "2026-12-09T18:30:00Z", generatedAt: "2026-12-10T05:00:00Z", capped: false, users: [], visitors: Array.from({ length: 14 }, (_, i) => visitor(i)) }) });
});

// User request 2026-12-10: six cards a page, three to a row, with proper pagination.
test("today's visitors page six cards at a time", async () => {
  render(<SuperAdminTodayPeople kind="visitors" />);
  const grid = async () => (await screen.findAllByRole("listitem")).filter(item => item.parentElement?.tagName === "UL" && item.querySelector("header"));
  expect(await grid()).toHaveLength(6);
  expect(screen.getByText("Showing 1–6 of 14")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Next page" }));
  expect(screen.getByText("Showing 7–12 of 14")).toBeInTheDocument();
  expect(screen.getByText(/City 6,/)).toBeInTheDocument();
  fireEvent.click(within(screen.getByRole("navigation", { name: "Pages" })).getByRole("button", { name: "3" }));
  expect(await grid()).toHaveLength(2);
  // A new filter starts again at page 1.
  fireEvent.click(screen.getByRole("button", { name: "Engaged 1 min+" }));
  expect(screen.getByText("Showing 1–6 of 14")).toBeInTheDocument();
});

test("a response that is not a today-people report shows an error, not cards", async () => {
  resetTodayPeopleCache();
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ users: [{ id: "one", email: "learner@example.com" }] }) });
  render(<SuperAdminTodayPeople kind="users" />);
  expect(await screen.findByRole("alert")).toHaveTextContent("unexpected shape");
  expect(screen.queryByText("learner@example.com")).not.toBeInTheDocument();
});
