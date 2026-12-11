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

// User request 2026-12-11: today's visitors in AM and PM sections by arrival time (IST), each split into more than
// 1 minute on screen and 1 minute or less.
test("arrival halves follow IST: 11:59 is AM, 12:00 is PM", async () => {
  const { arrivalHalf } = await import("@/components/super-admin-today-people");
  expect(arrivalHalf("2026-12-09T18:30:00Z")).toBe("am"); // 00:00 IST
  expect(arrivalHalf("2026-12-10T06:29:59Z")).toBe("am"); // 11:59 IST
  expect(arrivalHalf("2026-12-10T06:30:00Z")).toBe("pm"); // 12:00 IST
  expect(arrivalHalf("2026-12-10T18:29:00Z")).toBe("pm"); // 23:59 IST
});

test("each half shows every visitor as a full card, earliest first, split at more than 60 seconds, with no pages or accordion", async () => {
  const at = (i: number, firstSeen: string, lastSeen: string, engagedSeconds: number): TodayPerson => ({ ...visitor(i), firstSeen, lastSeen, engagedSeconds });
  const many = Array.from({ length: 9 }, (_, i) => at(10 + i, `2026-12-10T0${i % 4}:1${i}:00Z`, `2026-12-10T0${i % 4}:3${i}:00Z`, 120));
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ since: "2026-12-09T18:30:00Z", generatedAt: "2026-12-10T09:00:00Z", capped: false, users: [],
    // 9:30 AM (61 s), 10:30 AM (60 s), 1:30 PM (300 s) IST, plus nine more AM visitors from 5:40 AM; the report was read at 2:30 PM IST.
    visitors: [at(1, "2026-12-10T04:00:00Z", "2026-12-10T04:20:00Z", 61), at(2, "2026-12-10T05:00:00Z", "2026-12-10T05:01:00Z", 60), at(4, "2026-12-10T08:00:00Z", "2026-12-10T08:59:30Z", 300), ...many] }) });
  const { unmount } = render(<SuperAdminTodayPeople kind="visitors" half="am" />);
  const long = await screen.findByRole("list", { name: "Engaged more than 1 minute" });
  const cards = [...long.children] as HTMLElement[];
  // All ten on one page, every detail in view: no pager, no toggles.
  expect(cards).toHaveLength(10);
  expect(screen.queryByRole("navigation", { name: "Pages" })).not.toBeInTheDocument();
  expect(document.querySelector("[aria-expanded]")).toBeNull();
  cards.forEach(card => ["Stay duration", "Arrived", "Departed", "Sections explored", "Pages and contents explored"].forEach(label => expect(within(card).getAllByText(label).length).toBeGreaterThan(0)));
  const arrived = cards.map(card => card.querySelector("time")!.getAttribute("datetime")!);
  expect(arrived).toEqual([...arrived].sort());
  const one = cards.at(-1)!;
  expect(one.querySelector("time")).toHaveTextContent("9:30 AM");
  expect(within(one).getByText("Stay duration").closest("div")).toHaveTextContent("1m 1s");
  expect(within(one).getByText("Arrived").closest("div")).toHaveTextContent("9:30:00 AM");
  expect(within(one).getByText("Departed").closest("div")).toHaveTextContent("9:50:00 AM");
  expect(within(one).getByRole("region", { name: "Pages and contents explored" })).toHaveTextContent("Page 1");
  expect(within(one).getByRole("region", { name: "Sections explored" })).toHaveTextContent("Home");
  const short = screen.getByRole("list", { name: "1 minute or less" });
  expect(within(short).getByText("Arrived").closest("div")).toHaveTextContent("10:30:00 AM");
  expect(screen.queryByText("1:30:00 PM")).not.toBeInTheDocument();
  unmount();

  // PM: the 1:30 PM visitor was seen 30 seconds before the report, so is still on the site.
  render(<SuperAdminTodayPeople kind="visitors" half="pm" />);
  const pm = await screen.findByRole("list", { name: "Engaged more than 1 minute" });
  expect(within(pm).getByText("Live now")).toBeInTheDocument();
  expect(within(pm).getByText("Still on site")).toBeInTheDocument();
  expect(within(pm).getByText("1:30:00 PM")).toBeInTheDocument();
});

test("a half with no visitors shows no cards, only a short note", async () => {
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ since: "2026-12-09T18:30:00Z", generatedAt: "2026-12-10T09:00:00Z", capped: false, users: [],
    visitors: [{ ...visitor(1), firstSeen: "2026-12-10T04:00:00Z" }] }) });
  render(<SuperAdminTodayPeople kind="visitors" half="pm" />);
  expect(await screen.findByText("No visitors have arrived since noon yet.")).toBeInTheDocument();
  expect(screen.queryByRole("list", { name: "Engaged more than 1 minute" })).not.toBeInTheDocument();
});

test("halves hold their own visitors in arrival order, split at more than 60 seconds", async () => {
  const { halfGroups } = await import("@/components/super-admin-today-people");
  const at = (i: number, firstSeen: string, engagedSeconds: number): TodayPerson => ({ ...visitor(i), firstSeen, engagedSeconds });
  // 1:40 PM (61 s), 12:05 PM (60 s), 1:10 PM (500 s) and 9:00 AM IST.
  const groups = halfGroups([at(1, "2026-12-10T08:10:00Z", 61), at(2, "2026-12-10T06:35:00Z", 60), at(3, "2026-12-10T07:40:00Z", 500), at(4, "2026-12-10T03:30:00Z", 900)], "pm");
  expect(groups.map(group => [group.id, group.people.map(person => person.city)])).toEqual([["long", ["City 3", "City 1"]], ["short", ["City 2"]]]);
});

