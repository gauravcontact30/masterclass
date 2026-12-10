/** @jest-environment node */
/*
 * The landing API Studio's explorer route (app/api/landing/api-reference/[pkg]/route.ts, user request 2026-12-02):
 * every API of a technology from the official cards; a visitor gets a few in full and the rest as names only.
 */
jest.mock("server-only", () => ({}));
jest.mock("@/lib/server/subscription-access", () => ({ studyBuddyAccess: jest.fn() }));
jest.mock("@/lib/server/api-examples", () => ({ apiExamples: jest.fn() }));
import { studyBuddyAccess } from "@/lib/server/subscription-access";
import { apiExamples } from "@/lib/server/api-examples";
import { GET } from "@/app/api/landing/api-reference/[pkg]/route";
import type { ExplorerPayload } from "@/lib/api-studio/explorer";

const call = async (pkg: string) => (await GET(new Request(`http://localhost/api/landing/api-reference/${pkg}`), { params: Promise.resolve({ pkg }) })).json() as Promise<ExplorerPayload>;

test("a visitor gets one written API in full per accordion and every other name locked, with nothing else", async () => {
  jest.mocked(studyBuddyAccess).mockResolvedValue({ access: false, reason: "subscription_required" });
  const body = await call("pandas");
  expect(body.member).toBe(false);
  expect(body.entries.length).toBeGreaterThan(100);
  const open = body.entries.filter(e => !e.locked);
  // User request 2026-12-09: exactly one free API in each package/module accordion.
  expect(open).toHaveLength(body.modules!.length);
  for (const heading of body.modules!) expect(open.filter(e => (e.module ?? "More APIs") === heading)).toHaveLength(1);
  expect(open.every(e => e.summary && e.origin !== "name")).toBe(true);
  for (const e of body.entries.filter(x => x.locked)) expect(Object.keys(e).filter(key => key !== "path").sort()).toEqual(["kind", "locked", "module", "name", "origin", "status"]);
  // Module headings come with the list so the accordions work for visitors too (lib/api-modules.ts).
  expect(body.modules).toContain("pandas.DataFrame");
  expect(body.category).toBe("ai");
  expect(body.entries.find(e => e.name === "df.nlargest")?.module).toBe("pandas.DataFrame");
  // Where each API is imported from, for the info icons (lib/api-paths.ts): names only, so visitors get them too.
  expect(body.entries.find(e => e.name === "df.nlargest")?.path?.full).toBe("pandas.DataFrame.nlargest");
  expect(body.headingPaths?.["pandas.DataFrame"]).toBe("pandas.DataFrame");
});

test("a member gets every API, most of them written from the official docs", async () => {
  jest.mocked(studyBuddyAccess).mockResolvedValue({ access: true, reason: null });
  const body = await call("pandas");
  expect(body.member).toBe(true);
  expect(body.entries.some(e => e.locked)).toBe(false);
  expect(body.entries.filter(e => e.origin === "official").length).toBeGreaterThan(100);
  expect((await GET(new Request("http://localhost/x"), { params: Promise.resolve({ pkg: "nope" }) })).status).toBe(404);
});

test("an API's Hard and Complex examples ride beside its Simple one for members; a visitor gets Simple only", async () => {
  const level = (title: string) => ({ title, summary: "s", files: [{ path: "main.py", lang: "py" as const, code: "df.groupby('a')" }] });
  jest.mocked(apiExamples).mockImplementation((pkg, name) => pkg === "pandas" ? { hard: level(`hard ${name}`), complex: level(`complex ${name}`), checkedAt: "2026-12-03" } : undefined);
  jest.mocked(studyBuddyAccess).mockResolvedValue({ access: true, reason: null });
  const member = await call("pandas");
  const withExample = member.entries.find(e => e.example)!;
  expect(withExample.examples).toMatchObject({ hard: { title: `hard ${withExample.name}` }, complex: { title: `complex ${withExample.name}` } });
  expect(member.entries.filter(e => !e.example).every(e => !e.examples)).toBe(true);
  jest.mocked(studyBuddyAccess).mockResolvedValue({ access: false, reason: "subscription_required" });
  const visitor = await call("pandas");
  expect(visitor.entries.filter(e => e.locked).every(e => !e.examples)).toBe(true);
  // A free API keeps its Simple example; its Hard and Complex are withheld and marked locked (user rule 2026-12-04).
  const free = visitor.entries.filter(e => !e.locked && e.example);
  expect(free.length).toBeGreaterThan(0);
  expect(free.every(e => !e.examples && e.example?.code && JSON.stringify(e.lockedLevels) === JSON.stringify(["hard", "complex"]))).toBe(true);
  jest.mocked(apiExamples).mockReset();
});

// User request 2026-12-10: a free API with no card or reference still opens with a worked example, never "being written".
test("free APIs without a card open with their worked example and what to adjust", async () => {
  jest.mocked(studyBuddyAccess).mockResolvedValue({ access: false, reason: "subscription_required" });
  for (const pkg of ["crewai", "aws-s3", "selenium"]) {
    const open = (await call(pkg)).entries.filter(e => !e.locked);
    expect(open.filter(e => e.origin === "name").map(e => e.name)).toEqual([]);
  }
  const process = (await call("crewai")).entries.find(e => e.name === "Process")!;
  expect(process.example).toMatchObject({ file: "crew.py", language: "python" });
  expect(process.example!.code).toContain("Process.sequential");
  expect(process.adjust?.length).toBeGreaterThanOrEqual(2);
});
