/** @jest-environment node */
// lib/server/rate-limit.ts: Upstash decides when it answers; a timeout or error falls back to the database, never to "allow".
const limit = jest.fn();
const rpc = jest.fn();
let configured = true;
jest.mock("server-only", () => ({}));
jest.mock("@upstash/ratelimit", () => ({ Ratelimit: Object.assign(jest.fn().mockImplementation(() => ({ limit })), { fixedWindow: jest.fn() }) }));
jest.mock("@/lib/redis", () => ({ redis: {}, get redisConfigured() { return configured; } }));
jest.mock("@/lib/server/db", () => ({ db: () => ({ rpc }), check: ({ data, error }: { data: unknown; error: unknown }) => { if (error) throw error; return data; } }));

import { rateLimit } from "@/lib/server/rate-limit";

beforeEach(() => { limit.mockReset(); rpc.mockReset(); configured = true; });

test("Redis allows without a database round trip", async () => {
  limit.mockResolvedValue({ success: true });
  await expect(rateLimit("k", 5, 60)).resolves.toBeUndefined();
  expect(rpc).not.toHaveBeenCalled();
});

test("Redis refuses with 429", async () => {
  limit.mockResolvedValue({ success: false });
  await expect(rateLimit("k", 5, 60)).rejects.toMatchObject({ status: 429, code: "rate_limited" });
  expect(rpc).not.toHaveBeenCalled();
});

test("a Redis timeout asks the database, which can still refuse", async () => {
  limit.mockResolvedValue({ success: true, reason: "timeout" });
  rpc.mockResolvedValue({ data: false, error: null });
  await expect(rateLimit("k", 5, 60)).rejects.toMatchObject({ status: 429 });
  expect(rpc).toHaveBeenCalledWith("rate_limit", { p_key: "k", p_max: 5, p_seconds: 60 });
});

test("a Redis error asks the database", async () => {
  limit.mockRejectedValue(new Error("network"));
  rpc.mockResolvedValue({ data: true, error: null });
  await expect(rateLimit("k")).resolves.toBeUndefined();
  expect(rpc).toHaveBeenCalledTimes(1);
});

test("without Redis the database decides, as before", async () => {
  configured = false;
  rpc.mockResolvedValue({ data: false, error: null });
  await expect(rateLimit("k")).rejects.toMatchObject({ status: 429 });
  expect(limit).not.toHaveBeenCalled();
});
