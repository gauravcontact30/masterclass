/** @jest-environment node */
import { GET } from "@/app/api/super-admin/today-people/route";
import { requireSuperAdmin } from "@/lib/server/super-admin";
import { adminRpc } from "@/lib/server/admin-rpc";
import { allAuthUsers } from "@/lib/server/admin-users";
import { HttpError } from "@/lib/server/http";
import { istMidnight, todayPeople } from "@/lib/server/today-people";
import { contentArea, contentTitle, duration, engagementLevel } from "@/lib/today-people";

jest.mock("@/lib/server/super-admin", () => ({ requireSuperAdmin: jest.fn() }));
jest.mock("@/lib/server/admin-rpc", () => ({ adminRpc: jest.fn() }));
jest.mock("@/lib/server/admin-users", () => ({ allAuthUsers: jest.fn() }));
jest.mock("@/lib/server/monitoring", () => ({ recordEvent: jest.fn() }));
jest.mock("@/lib/redis", () => ({ cacheFetch: (_key: string, fetcher: () => Promise<unknown>) => fetcher() }));

// site_visits and subscriptions, as the Supabase query builder returns them.
const tables: Record<string, unknown[]> = {};
jest.mock("@/lib/server/db", () => {
  const builder = (table: string) => {
    const chain: Record<string, unknown> = {};
    for (const method of ["select", "gte", "eq", "order", "in", "not", "limit"]) chain[method] = () => chain;
    chain.range = () => Promise.resolve({ data: tables[table] ?? [], error: null });
    chain.then = (resolve: (value: unknown) => unknown) => resolve({ data: tables[table] ?? [], error: null });
    return chain;
  };
  return { db: () => ({ from: builder }) };
});

const NOW = Date.parse("2026-12-10T12:00:00+05:30");
const since = istMidnight(NOW);
const at = (hhmm: string) => new Date(`2026-12-10T${hhmm}:00+05:30`).toISOString();
const person = (over: Record<string, unknown>) => ({ views: 1, sessions: 1, engaged_seconds: 0, status: "new visitor", first_seen: at("09:00"), last_seen: at("09:05"),
  last_path: "/", country: "IN", city: "Pune", device: "Desktop", browser: "Chrome", os: "Windows", email: null, user_id: null, ...over });

beforeEach(() => {
  jest.mocked(requireSuperAdmin).mockResolvedValue({ id: "admin" } as never);
  tables.site_visits = [
    { created_at: at("09:00"), event: "page_view", visitor_id: "vis-asha-1", session_id: "s1", user_id: "u-asha", path: "/learning/api-docs/langgraph", title: "LangGraph · Master Class Buddy", duration_ms: null, referrer_host: "google.com", utm_source: null, utm_campaign: null },
    { created_at: at("09:20"), event: "page_leave", visitor_id: "vis-asha-1", session_id: "s1", user_id: "u-asha", path: "/learning/api-docs/langgraph", title: null, duration_ms: 1_200_000, referrer_host: null, utm_source: null, utm_campaign: null },
    { created_at: at("09:21"), event: "page_view", visitor_id: "vis-asha-1", session_id: "s1", user_id: "u-asha", path: "/tech-buzz", title: "Tech Buzz", duration_ms: null, referrer_host: null, utm_source: null, utm_campaign: null },
    { created_at: at("10:00"), event: "page_view", visitor_id: "vis-anon-22", session_id: "s2", user_id: null, path: "/", title: null, duration_ms: null, referrer_host: null, utm_source: "linkedin", utm_campaign: "launch" },
    { created_at: at("10:01"), event: "page_leave", visitor_id: "vis-anon-22", session_id: "s2", user_id: null, path: "/", title: null, duration_ms: 75_000, referrer_host: null, utm_source: null, utm_campaign: null },
    // A bot session the report already left out: never attributed to anyone.
    { created_at: at("10:02"), event: "page_view", visitor_id: "vis-bot-999", session_id: "s3", user_id: null, path: "/", title: null, duration_ms: null, referrer_host: null, utm_source: null, utm_campaign: null },
  ];
  tables.subscriptions = [{ user_id: "u-asha", tier: "yearly", status: "active" }];
  jest.mocked(adminRpc).mockResolvedValue({ people: [
    person({ person: "u-asha", user_id: "u-asha", email: "asha@example.com", status: "existing account", engaged_seconds: 1200, views: 2 }),
    person({ person: "visitor:vis-anon-22", engaged_seconds: 75 }),
  ] });
  jest.mocked(allAuthUsers).mockResolvedValue([
    { id: "u-asha", email: "asha@example.com", phone: "919876543210", created_at: "2026-01-02T00:00:00Z", last_sign_in_at: at("08:59"), user_metadata: { full_name: "Asha Rao" } },
    { id: "u-ravi", email: "ravi@example.com", phone: "", created_at: at("11:00"), last_sign_in_at: at("11:00"), user_metadata: {} },
    { id: "u-old", email: "old@example.com", phone: "", created_at: "2025-01-01T00:00:00Z", last_sign_in_at: "2026-12-01T00:00:00Z", user_metadata: {} },
  ] as never);
});

test("today starts at 00:00 IST", () => {
  expect(since).toBe("2026-12-09T18:30:00.000Z");
});

test("signed-in users carry contact details, time, areas and the pages they studied", async () => {
  const report = await todayPeople(NOW);
  const asha = report.users.find(user => user.id === "u-asha")!;
  expect(asha).toMatchObject({ name: "Asha Rao", email: "asha@example.com", phone: "+919876543210", plan: "yearly", signedInToday: true, engagedSeconds: 1200, referrer: "google.com" });
  expect(asha.pages[0]).toMatchObject({ title: "LangGraph", area: "API Docs", seconds: 1200, views: 1 });
  expect(asha.areas[0]).toEqual({ area: "API Docs", seconds: 1200 });
  expect(asha.pageCount).toBe(2);
  // Signed in today without opening a tracked page: still listed. An account last seen days ago is not.
  expect(report.users.map(user => user.id)).toEqual(["u-asha", "u-ravi"]);
  expect(report.users[1]).toMatchObject({ status: "new account", views: 0, pages: [] });
});

test("visitors are anonymous, with their source and pages; bots never appear", async () => {
  const report = await todayPeople(NOW);
  expect(report.visitors).toHaveLength(1);
  expect(report.visitors[0]).toMatchObject({ id: "visitor:vis-anon-22", kind: "visitor", email: null, phone: null, campaign: "linkedin · launch", engagedSeconds: 75 });
  expect(report.visitors[0].pages[0]).toMatchObject({ path: "/", area: "Home", seconds: 75 });
});

test("the route is super-admin only and never cached by the browser", async () => {
  jest.mocked(requireSuperAdmin).mockRejectedValueOnce(new HttpError(403, "forbidden"));
  expect((await GET(new Request("https://example.com/api/super-admin/today-people"))).status).toBe(403);
  const response = await GET(new Request("https://example.com/api/super-admin/today-people"));
  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toContain("no-store");
});

test("labels: areas, titles, durations and engagement", () => {
  expect(contentArea("/learning/api-docs/react/useState")).toBe("API Docs");
  expect(contentArea("/ielts/reading")).toBe("IELTS");
  expect(contentArea("/")).toBe("Home");
  expect(contentTitle("useState · Master Class Buddy", "/x")).toBe("useState");
  expect(contentTitle(null, "/learning/api-docs/react/use-effect")).toBe("use effect");
  expect(duration(75)).toBe("1m 15s");
  expect(duration(3900)).toBe("1h 5m");
  expect(engagementLevel(1200).label).toBe("Deep study");
  expect(engagementLevel(5).label).toBe("Bounced");
});
