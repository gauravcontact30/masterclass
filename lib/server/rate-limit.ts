import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { redis, redisConfigured } from "@/lib/redis";
import { check, db } from "./db";
import { HttpError } from "./http";

/** One Upstash limiter per (max, window) policy, built on first use. */
const limiters = new Map<string, Ratelimit>();
function limiter(max: number, seconds: number) {
  const policy = `${max}:${seconds}`;
  let found = limiters.get(policy);
  if (!found) limiters.set(policy, found = new Ratelimit({ redis, limiter: Ratelimit.fixedWindow(max, `${seconds} s`), analytics: false, timeout: 400, prefix: `masterclass:rl:${policy}` }));
  return found;
}

/**
 * Per-key request budget (a user's action, an address's guest requests). With Upstash configured it is one REST call
 * to Redis instead of a Postgres function round trip (~170 ms to the database region, measured 2026-12-07), which most
 * write routes awaited before doing their own work. Redis never decides "allow" on its own failure: a timeout or error
 * falls back to the database's rate_limit function, so a Redis outage cannot lift a limit.
 */
export async function rateLimit(key: string, max = 10, seconds = 60) {
  if (redisConfigured) {
    try {
      const result = await limiter(max, seconds).limit(key);
      if (result.reason !== "timeout") {
        if (!result.success) throw new HttpError(429, "rate_limited");
        return;
      }
    } catch (error) {
      if (error instanceof HttpError) throw error;
    }
  }
  if (!check(await db().rpc("rate_limit", { p_key: key, p_max: max, p_seconds: seconds }))) throw new HttpError(429, "rate_limited");
}
