/** @jest-environment node */
import { GET } from "@/app/api/exams/bank/route";
import { userId } from "@/lib/server/http";
import { account } from "@/lib/server/repository";
import { currentUser } from "@/lib/server/auth";
import { authConfigured } from "@/lib/server/config";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

// The question banks are served to members only (user request 2026-12-07). Session and plan lookups are replaced;
// the real banks, validation and error mapping run. Supabase is never touched.
jest.mock("@/lib/server/auth", () => ({ currentUser: jest.fn(), supabaseServer: jest.fn() }));
jest.mock("@/lib/server/config", () => ({ ...jest.requireActual("@/lib/server/config"), authConfigured: jest.fn() }));
jest.mock("@/lib/server/http", () => ({ ...jest.requireActual("@/lib/server/http"), userId: jest.fn() }));
jest.mock("@/lib/server/repository", () => ({ account: jest.fn() }));

const get = (query: string) => GET(new Request(`http://localhost/api/exams/bank?${query}`));
beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(authConfigured).mockReturnValue(true);
  (userId as jest.Mock).mockResolvedValue("account");
  jest.mocked(currentUser).mockResolvedValue({ id: "auth-user", email: "learner@example.com" } as never);
});

describe("question banks behind the membership check", () => {
  it("refuses an account without a membership (402) and a signed-out visitor (401)", async () => {
    jest.mocked(account).mockResolvedValue({ tier: "free" } as never);
    expect((await get("kind=board&class=10&subject=math")).status).toBe(402);
    expect((await get("kind=exam&id=ssc")).status).toBe(402);
    (userId as jest.Mock).mockRejectedValueOnce(new (jest.requireActual("@/lib/server/http").HttpError)(401, "signin_required"));
    expect((await get("kind=exam&id=ssc&part=quick")).status).toBe(401);
  });

  it("serves members the board pack, its Quick Q&A and an exam pack, privately", async () => {
    jest.mocked(account).mockResolvedValue({ tier: "trial" } as never);
    const pack = await get("kind=board&class=12&subject=physics");
    expect(pack.status).toBe(200);
    expect(pack.headers.get("cache-control")).toContain("private");
    expect((await pack.json()).items.length).toBeGreaterThan(100);
    expect((await (await get("kind=board&class=12&subject=physics&part=quick")).json()).length).toBeGreaterThan(100);
    expect((await (await get("kind=exam&id=banks")).json()).objective.length).toBeGreaterThan(100);
  });

  it("rejects unknown banks", async () => {
    jest.mocked(account).mockResolvedValue({ tier: "monthly" } as never);
    expect((await get("kind=board&class=13&subject=math")).status).toBe(400);
    expect((await get("kind=exam&id=../../etc")).status).toBe(400);
  });

  it("keeps the banks out of every browser module: no client file imports a bank loader module", () => {
    const files: string[] = [];
    const walk = (dir: string) => { for (const name of readdirSync(dir)) { const path = join(dir, name); if (statSync(path).isDirectory()) { if (name !== "node_modules") walk(path); } else if (/\.tsx?$/.test(name)) files.push(path); } };
    for (const dir of ["components", "app", "lib"]) walk(dir);
    const offenders = files.filter(file => { const text = readFileSync(file, "utf8"); return /^["']use client["']/m.test(text) && /(board-exams|competitive-exams)\/bank["']|from ["']\.\/bank["']/.test(text); });
    expect(offenders).toEqual([]);
    for (const bank of ["lib/board-exams/bank.ts", "lib/competitive-exams/bank.ts"]) expect(readFileSync(bank, "utf8")).toMatch(/^import "server-only";/);
  });
});
