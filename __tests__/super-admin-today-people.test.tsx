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

// User request 2026-12-11: everyone on one page, three cards a row, no pagination.
test("today's people show every card on one page, with no pager", async () => {
  render(<SuperAdminTodayPeople kind="visitors" />);
  const grid = async () => (await screen.findAllByRole("listitem")).filter(item => item.parentElement?.tagName === "UL" && item.querySelector("header"));
  expect(await grid()).toHaveLength(14);
  expect(screen.queryByRole("navigation", { name: "Pages" })).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Deep study" }));
  expect((await grid()).length).toBeLessThanOrEqual(14);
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


// User request 2026-12-11: signed-in users, AM visitors and PM visitors are separate sections; signed-in users show their
// full name, email and mobile on the same light cards, three to a row, with no pager.
test("signed-in users have their own section with full name, email and mobile, and stay out of the AM and PM halves", async () => {
  const user = (i: number, extra: Partial<TodayPerson>): TodayPerson => ({ ...visitor(i), id: `user-${i}`, kind: "user", firstSeen: "2026-12-10T04:00:00Z", lastSeen: "2026-12-10T04:10:00Z", ...extra });
  global.fetch = jest.fn().mockResolvedValue({ ok: true, json: async () => ({ since: "2026-12-09T18:30:00Z", generatedAt: "2026-12-10T09:00:00Z", capped: false,
    users: [user(1, { name: "Asha Verma", email: "asha@example.com", phone: "+91 98765 43210", status: "new account" }), user(2, { name: null, email: "ravi@example.com", phone: null, status: "existing account" })],
    visitors: [visitor(3)] }) });
  const { unmount } = render(<SuperAdminTodayPeople kind="users" />);
  const list = await screen.findByRole("list", { name: "Signed-in users" });
  expect(list.children).toHaveLength(2);
  expect(screen.queryByRole("navigation", { name: "Pages" })).not.toBeInTheDocument();
  const asha = [...list.children].find(card => within(card as HTMLElement).queryByText("Asha Verma", { selector: "b" })) as HTMLElement;
  const contact = asha.querySelector('dl[aria-label="Contact details"]') as HTMLElement;
  expect(contact).toHaveTextContent("Full nameAsha Verma");
  expect(within(contact).getByRole("link", { name: "asha@example.com" })).toHaveAttribute("href", "mailto:asha@example.com");
  expect(within(contact).getByRole("link", { name: "+91 98765 43210" })).toHaveAttribute("href", "tel:+91 98765 43210");
  expect(within(asha).getByText("Signed up today")).toBeInTheDocument();
  expect(within(asha).getByText("Arrived")).toBeInTheDocument();
  const ravi = [...list.children].find(card => card !== asha) as HTMLElement;
  expect(within(ravi).getByText("No name on file")).toBeInTheDocument();
  expect(within(ravi).getByText("No mobile on file")).toBeInTheDocument();
  // The contact panel is a show/hide panel, open by default because each user has at least one detail on file.
  expect((contact.closest("details") as HTMLDetailsElement).open).toBe(true);
  expect(contact.closest("details")!.querySelector("summary")).toHaveTextContent("3 of 3 on file");
  expect((ravi.querySelector('dl[aria-label="Contact details"]')!.closest("details") as HTMLDetailsElement).open).toBe(true);
  unmount();

  // The AM half lists only the anonymous visitor, whose card still has name, email and mobile rows, marked not shared.
  render(<SuperAdminTodayPeople kind="visitors" half="am" />);
  const long = await screen.findByRole("list", { name: "Engaged more than 1 minute" });
  expect(long.children).toHaveLength(1);
  expect(screen.queryByText("asha@example.com")).not.toBeInTheDocument();
  const anonymous = long.querySelector('dl[aria-label="Contact details"]') as HTMLElement;
  expect(anonymous).toHaveTextContent("Full nameNot shared (anonymous visitor)");
  expect(anonymous).toHaveTextContent("EmailNot shared");
  expect(anonymous).toHaveTextContent("MobileNot shared");
  // Nothing on file, so the panel starts closed and opens on click.
  const panel = anonymous.closest("details") as HTMLDetailsElement;
  expect(panel.open).toBe(false);
  expect(panel.querySelector("summary")).toHaveTextContent("Not shared");
  fireEvent.click(panel.querySelector("summary")!);
  expect(panel.open).toBe(true);
});

// User request 2026-12-11: "Pages and contents explored" is an accordion, closed by default.
test("pages and contents explored start closed and open on click", async () => {
  render(<SuperAdminTodayPeople kind="visitors" half="am" />);
  const long = await screen.findByRole("list", { name: "Engaged more than 1 minute" });
  const accordions = [...long.querySelectorAll('section[aria-label="Pages and contents explored"] details')] as HTMLDetailsElement[];
  expect(accordions.length).toBe(long.children.length);
  expect(accordions.every(item => !item.open)).toBe(true);
  const first = accordions[0]!;
  expect(first.querySelector("summary")).toHaveTextContent(/Pages and contents explored\s*1/);
  fireEvent.click(first.querySelector("summary")!);
  expect(first.open).toBe(true);
});
