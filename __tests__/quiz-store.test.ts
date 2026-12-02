/** @jest-environment node */
import { readFileSync } from "node:fs";
import path from "node:path";

/*
 * Quiz progress in Supabase (supabase/migrations/0059_quiz_progress.sql, lib/server/quiz-store.ts, user request
 * 2026-12-01): attempts, the test in progress and the IELTS coach's state, always scoped to the caller's own portal
 * account; when the tables do not exist yet the store answers "stored: false" so the pages fall back to the browser.
 */
jest.mock("server-only", () => ({}));
jest.mock("next/headers", () => ({ headers: jest.fn() }));
jest.mock("@/lib/server/db", () => ({ db: jest.fn() }));
import { headers } from "next/headers";
import { db } from "@/lib/server/db";
import { deleteAttempts, getCoachState, listAttempts, missedItems, putSession, requestPortal, saveAttempt, standing } from "@/lib/server/quiz-store";
import { attemptSchema, coachStateSchema, sessionSchema, standingQuerySchema } from "@/lib/quiz-progress";

type Result = { data?: unknown; error?: { code?: string; message: string } | null; count?: number };
/** A PostgREST-like query that records every call and resolves to the next queued result. */
function fakeDb(results: Result[]) {
  const calls: { table: string; ops: [string, unknown[]][] }[] = [];
  const from = (table: string) => {
    const entry = { table, ops: [] as [string, unknown[]][] }; calls.push(entry);
    const result = results.shift() ?? { data: null, error: null };
    const query: Record<string, unknown> = {};
    for (const op of ["select", "eq", "order", "range", "limit", "insert", "delete", "upsert", "single", "maybeSingle"]) query[op] = (...args: unknown[]) => { entry.ops.push([op, args]); return query; };
    query.then = (resolve: (value: Result) => unknown) => Promise.resolve({ error: null, ...result }).then(resolve);
    return query;
  };
  jest.mocked(db).mockReturnValue({ from } as unknown as ReturnType<typeof db>);
  return calls;
}
const eqs = (call: { ops: [string, unknown[]][] }) => Object.fromEntries(call.ops.filter(([op]) => op === "eq").map(([, args]) => args as [string, unknown]));
const MISSING = { code: "PGRST205", message: "relation does not exist" };
const row = (percent: number, at: string) => ({ id: `id-${percent}`, dashboard: "ielts", source_id: "ielts:all", source_name: "All skills", question_count: 10, score: String(percent / 10), max_score: "10",
  percent, correct: percent / 10, wrong: 0, skipped: 10 - percent / 10, seconds: 120, timed_out: false, submitted_at: at, settings: {} });

beforeEach(() => jest.clearAllMocks());

test("the history is one page of the account's own attempts, newest first, with best and average over all", async () => {
  const calls = fakeDb([{ data: [row(80, "2026-12-01T10:00:00Z")], count: 12 }, { data: [{ percent: 80, submitted_at: "2026-12-01T10:00:00Z" }, { percent: 40, submitted_at: "2026-11-30T10:00:00Z" }] }]);
  const page = await listAttempts("acct-1", "ielts", "ielts", 1);
  expect(eqs(calls[0])).toEqual({ account_id: "acct-1", portal: "ielts", dashboard: "ielts" });
  expect(calls[0].ops.find(([op]) => op === "range")![1]).toEqual([10, 19]);
  expect(page).toMatchObject({ total: 12, page: 1, pages: 2, stored: true, stats: { attempts: 12, best: 80, average: 60 } });
  expect(page.attempts[0]).toMatchObject({ id: "id-80", score: 8, max: 10, percent: 80, sourceName: "All skills" });
});

test("until the migration runs, the store answers stored: false instead of failing", async () => {
  fakeDb([{ error: MISSING }, { error: MISSING }]);
  expect(await listAttempts("acct-1", "ielts", "ielts", 0)).toMatchObject({ attempts: [], stored: false });
  fakeDb([{ error: MISSING }]);
  expect(await saveAttempt("acct-1", "ielts", attemptSchema.parse(input()))).toEqual({ id: null, stored: false });
  fakeDb([{ error: MISSING }]);
  expect(await getCoachState("acct-1")).toEqual({ state: null, stored: false });
  fakeDb([{ error: { code: "XX000", message: "boom" } }]);
  await expect(listAttempts("acct-1", "ielts", "ielts", 0)).rejects.toThrow("boom");
});

const input = () => ({ dashboard: "ielts", sourceId: "ielts:all", sourceName: "All skills", settings: { questionIds: ["a", "b"] }, score: 1, max: 2, percent: 50, correct: 1, wrong: 1, skipped: 0, seconds: 40,
  subjects: [{ subject: "Reading", total: 2, correct: 1, wrong: 1, skipped: 0, score: 1, max: 2, percent: 50 }],
  answers: [{ id: "a", subject: "Reading", chosen: 1, correct: 1, status: "correct", earned: 1, marks: 1 }, { id: "b", subject: "Reading", chosen: 0, correct: 2, status: "wrong", earned: 0, marks: 1 }],
  startedAt: "2026-12-01T09:59:00.000Z" });

test("a submitted attempt is stored with every answer for the account and portal", async () => {
  const calls = fakeDb([{ data: { id: "new-id" } }]);
  expect(await saveAttempt("acct-1", "competitive", attemptSchema.parse(input()))).toEqual({ id: "new-id", stored: true });
  const row = calls[0].ops.find(([op]) => op === "insert")![1][0] as Record<string, unknown>;
  expect(calls[0].table).toBe("quiz_attempts");
  expect(row).toMatchObject({ account_id: "acct-1", portal: "competitive", dashboard: "ielts", question_count: 2, score: 1, max_score: 2, percent: 50, timed_out: false });
  expect(row.answers).toHaveLength(2);
});

test("attempts, sessions and coach state are validated before they reach the database", () => {
  expect(() => attemptSchema.parse({ ...input(), skipped: 3 })).toThrow();
  expect(() => attemptSchema.parse({ ...input(), dashboard: "nope" })).toThrow();
  expect(() => attemptSchema.parse({ ...input(), answers: [] })).toThrow();
  expect(() => sessionSchema.parse({ sourceId: "x", questionIds: [], answers: {}, startedAt: 1, deadline: null })).toThrow();
  expect(sessionSchema.parse({ sourceId: "x", questionIds: ["a"], answers: { a: 2 }, startedAt: 1, deadline: null })).toMatchObject({ marked: [], index: 0 });
  expect(() => coachStateSchema.parse({ weakSpots: Array.from({ length: 13 }, (_, i) => `spot ${i}`) })).toThrow();
});

test("missed questions are the ones got wrong or skipped lately and not answered right since", async () => {
  fakeDb([{ data: [
    { answers: [{ id: "q1", status: "correct" }, { id: "q2", status: "wrong" }] },
    { answers: [{ id: "q1", status: "wrong" }, { id: "q3", status: "skipped" }, { id: "q2", status: "correct" }] },
  ] }]);
  expect(await missedItems("acct-1", "ielts", "ielts-vocab")).toEqual(["q2", "q3"]);
});

test("deleting, sessions and the portal all stay scoped to the caller", async () => {
  let calls = fakeDb([{}]);
  await deleteAttempts("acct-1", "ielts", "ielts", "id-1");
  expect(eqs(calls[0])).toEqual({ account_id: "acct-1", portal: "ielts", dashboard: "ielts", id: "id-1" });
  calls = fakeDb([{}]);
  await putSession("acct-1", "ielts", "ielts", sessionSchema.parse({ sourceId: "x", questionIds: ["a"], answers: {}, startedAt: 1, deadline: null }));
  expect(calls[0].ops[0]).toEqual(["upsert", [expect.objectContaining({ account_id: "acct-1", portal: "ielts", dashboard: "ielts" }), { onConflict: "account_id,portal,dashboard" }]]);
  jest.mocked(headers).mockResolvedValue(new Headers({ "x-portal": "ielts" }) as Awaited<ReturnType<typeof headers>>);
  expect(await requestPortal()).toBe("ielts");
  jest.mocked(headers).mockResolvedValue(new Headers({ "x-portal": "evil" }) as Awaited<ReturnType<typeof headers>>);
  expect(await requestPortal()).toBe("tech");
});

test("the migration creates the three tables, service-role only", () => {
  const sql = readFileSync(path.join(process.cwd(), "supabase/migrations/0059_quiz_progress.sql"), "utf8");
  for (const table of ["quiz_attempts", "quiz_sessions", "english_coach_state"]) {
    expect(sql).toContain(`create table if not exists public.${table}`);
    expect(sql).toContain(`alter table public.${table} enable row level security`);
  }
  expect(sql).toContain("revoke all on public.quiz_attempts, public.quiz_sessions, public.english_coach_state from anon, authenticated");
});

/* ---------- Standing among all students (supabase/migrations/0060_quiz_standing.sql, user request 2026-12-02) */
test("a score's standing comes from the quiz_standing function for the caller, and is null until the migration runs", async () => {
  const rpc = jest.fn().mockResolvedValueOnce({ data: { candidates: 5, rank: 3, percentile: 60, topper: 100, average: 77, attempts: 7, buckets: [0, 0, 0, 0, 0, 1, 0, 2, 0, 2] }, error: null })
    .mockResolvedValueOnce({ data: null, error: { code: "PGRST202", message: "function not found" } });
  jest.mocked(db).mockReturnValue({ rpc } as unknown as ReturnType<typeof db>);
  expect(await standing("acct-1", "competitive", "exams", "entrance:neet", "mock", 70)).toEqual({ candidates: 5, rank: 3, percentile: 60, topper: 100, average: 77, attempts: 7, buckets: [0, 0, 0, 0, 0, 1, 0, 2, 0, 2] });
  expect(rpc).toHaveBeenCalledWith("quiz_standing", { p_portal: "competitive", p_dashboard: "exams", p_source: "entrance:neet", p_mode: "mock", p_account: "acct-1", p_percent: 70 });
  expect(await standing("acct-1", "competitive", "exams", "entrance:neet", "mock", 70)).toBeNull();
  expect(standingQuerySchema.safeParse({ dashboard: "exams", source: "entrance:neet", mode: "mock", percent: "72" }).success).toBe(true);
  expect(standingQuerySchema.safeParse({ dashboard: "exams", source: "x", percent: "140" }).success).toBe(false);
});

test("the standing migration ranks each account once by its best, keeps mocks apart from practice, service role only", () => {
  const sql = readFileSync(path.join(process.cwd(), "supabase/migrations/0060_quiz_standing.sql"), "utf8");
  expect(sql).toContain("create or replace function public.quiz_standing");
  expect(sql).toContain("max(percent) as best");
  expect(sql).toContain("coalesce(settings->>'mode', 'practice') = p_mode");
  expect(sql).toContain("from public, anon, authenticated");
  expect(sql).toContain("to service_role");
});
