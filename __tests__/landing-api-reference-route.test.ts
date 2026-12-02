/** @jest-environment node */
/*
 * The landing API Studio's explorer route (app/api/landing/api-reference/[pkg]/route.ts, user request 2026-12-02):
 * every API of a technology from the official cards; a visitor gets a few in full and the rest as names only.
 */
jest.mock("server-only", () => ({}));
jest.mock("@/lib/server/subscription-access", () => ({ studyBuddyAccess: jest.fn() }));
import { studyBuddyAccess } from "@/lib/server/subscription-access";
import { GET } from "@/app/api/landing/api-reference/[pkg]/route";
import { FREE_APIS } from "@/lib/api-field-guides";
import type { ExplorerPayload } from "@/lib/api-studio/explorer";

const call = async (pkg: string) => (await GET(new Request(`http://localhost/api/landing/api-reference/${pkg}`), { params: Promise.resolve({ pkg }) })).json() as Promise<ExplorerPayload>;

test("a visitor gets FREE_APIS official APIs in full and every other name locked, with nothing else", async () => {
  jest.mocked(studyBuddyAccess).mockResolvedValue({ access: false, reason: "subscription_required" });
  const body = await call("pandas");
  expect(body.member).toBe(false);
  expect(body.entries.length).toBeGreaterThan(100);
  const open = body.entries.filter(e => !e.locked);
  expect(open).toHaveLength(FREE_APIS);
  expect(open.every(e => e.summary && e.origin !== "name")).toBe(true);
  for (const e of body.entries.filter(x => x.locked)) expect(Object.keys(e).sort()).toEqual(["kind", "locked", "name", "origin", "status"]);
});

test("a member gets every API, most of them written from the official docs", async () => {
  jest.mocked(studyBuddyAccess).mockResolvedValue({ access: true, reason: null });
  const body = await call("pandas");
  expect(body.member).toBe(true);
  expect(body.entries.some(e => e.locked)).toBe(false);
  expect(body.entries.filter(e => e.origin === "official").length).toBeGreaterThan(100);
  expect((await GET(new Request("http://localhost/x"), { params: Promise.resolve({ pkg: "nope" }) })).status).toBe(404);
});
