import type { CodeExample } from "./code-examples";

/*
 * Worked code examples for learners, part two: data, auth, testing, AI-assisted testing, automation and foundations.
 */
export const EXAMPLES_B: Record<string, CodeExample[]> = {
  numpy: [
    { file: "vectorised.py", title: "Vectorisation, broadcasting and boolean masks", lang: "python", src: `import numpy as np

rng = np.random.default_rng(seed=7)          # reproducible random numbers
scores = rng.integers(35, 100, size=(5, 3))  # 5 students x 3 subjects
print(scores)

# Broadcasting: subtract each subject's mean from its column in one step.
centred = scores - scores.mean(axis=0)

# Normalise rows to 0..1 without a Python loop.
low, high = scores.min(axis=1, keepdims=True), scores.max(axis=1, keepdims=True)
normalised = (scores - low) / (high - low)

# Boolean masks select and update in place.
passed = scores >= 40
print("pass rate per subject:", passed.mean(axis=0))
grace = np.where((scores >= 37) & (scores < 40), 40, scores)

# Linear algebra: weighted total with a dot product.
weights = np.array([0.5, 0.3, 0.2])
print("weighted:", scores @ weights)
print(centred.round(1), normalised.round(2), grace, sep="\\n")
` },
    { file: "performance.py", title: "Why vectorised code is faster: a timed comparison", lang: "python", src: `import time
import numpy as np

values = np.random.default_rng(0).random(1_000_000)

def python_loop(xs) -> float:
    total = 0.0
    for x in xs:
        total += x * x
    return total

start = time.perf_counter()
slow = python_loop(values)
loop_s = time.perf_counter() - start

start = time.perf_counter()
fast = float(np.dot(values, values))   # runs in optimised C
vec_s = time.perf_counter() - start

print(f"loop: {loop_s:.3f}s  vectorised: {vec_s:.5f}s  speed-up: {loop_s / vec_s:.0f}x")
assert np.isclose(slow, fast)

# Views vs copies: slicing returns a view that shares memory.
a = np.arange(10)
view = a[2:5]
view[:] = 0
print(a)            # the original changed
copy = a[2:5].copy()
` },
  ],
  pandas: [
    { file: "clean_and_group.py", title: "Load, clean, group and pivot a dataset", lang: "python", src: `import pandas as pd

df = pd.DataFrame({
    "student": ["Asha", "Ravi", "Meera", "Asha", "Ravi", None],
    "subject": ["Maths", "Maths", "Physics", "Physics", "Physics", "Maths"],
    "score": [82, None, 74, 91, 67, 55],
    "date": ["2026-01-05", "2026-01-05", "2026-01-06", "2026-01-06", "2026-01-07", "2026-01-07"],
})

clean = (
    df.dropna(subset=["student"])                          # rows without a student are unusable
      .assign(score=lambda d: d["score"].fillna(d.groupby("subject")["score"].transform("median")),
              date=lambda d: pd.to_datetime(d["date"]))
)

summary = clean.groupby("subject").agg(students=("student", "nunique"), avg=("score", "mean"), best=("score", "max"))
pivot = clean.pivot_table(index="student", columns="subject", values="score", aggfunc="max")

print(summary.round(1))
print(pivot)
print(clean.loc[clean["score"] >= 80, ["student", "subject", "score"]])
` },
    { file: "merge_and_time.py", title: "Joins and time-series resampling", lang: "python", src: `import pandas as pd

students = pd.DataFrame({"id": [1, 2, 3], "name": ["Asha", "Ravi", "Meera"], "city": ["Pune", "Delhi", "Pune"]})
attempts = pd.DataFrame({
    "student_id": [1, 1, 2, 3, 3, 3],
    "at": pd.to_datetime(["2026-01-01", "2026-01-08", "2026-01-03", "2026-01-02", "2026-01-09", "2026-01-16"]),
    "score": [70, 78, 64, 81, 85, 88],
})

# validate= catches accidental duplicate keys that would multiply rows.
joined = attempts.merge(students, left_on="student_id", right_on="id", how="left", validate="many_to_one")

weekly = joined.set_index("at").groupby("name")["score"].resample("W").mean()
by_city = joined.groupby("city")["score"].describe()
trend = joined.sort_values("at").groupby("name")["score"].diff()   # change since last attempt

print(weekly.dropna())
print(by_city[["count", "mean", "max"]])
print(joined.assign(change=trend)[["name", "at", "score", "change"]])
` },
  ],
  redis: [
    { file: "cache_aside.py", title: "Cache-aside with TTL and a rate limiter", lang: "python", src: `import json
import time
import redis

r = redis.Redis(host="localhost", port=6379, decode_responses=True)

def slow_db_lookup(course_id: str) -> dict:
    time.sleep(0.5)
    return {"id": course_id, "title": "Redis in practice"}

def get_course(course_id: str) -> dict:
    key = f"course:{course_id}"
    if (cached := r.get(key)) is not None:
        return json.loads(cached)                      # hit
    course = slow_db_lookup(course_id)                 # miss: load and fill
    r.set(key, json.dumps(course), ex=300)             # expire after 5 minutes
    return course

def invalidate(course_id: str) -> None:
    r.delete(f"course:{course_id}")                    # call after every update

def allow(user_id: str, limit: int = 10, window: int = 60) -> bool:
    """Fixed-window rate limit: at most \`limit\` requests per \`window\` seconds."""
    key = f"rate:{user_id}:{int(time.time() // window)}"
    pipe = r.pipeline()
    pipe.incr(key)
    pipe.expire(key, window)
    count, _ = pipe.execute()
    return count <= limit

print(get_course("42"), get_course("42"), allow("u1"))
` },
    { file: "leaderboard.py", title: "A leaderboard with sorted sets and a stream", lang: "python", src: `import redis

r = redis.Redis(decode_responses=True)

# Sorted set: members ordered by score, with O(log n) updates and rank queries.
r.zadd("leaderboard:week", {"asha": 120, "ravi": 95, "meera": 140})
r.zincrby("leaderboard:week", 30, "ravi")

top3 = r.zrevrange("leaderboard:week", 0, 2, withscores=True)
asha_rank = r.zrevrank("leaderboard:week", "asha")   # 0-based
print(top3, "asha is #", asha_rank + 1)

# Streams: an append-only log that consumer groups read reliably.
r.xadd("events", {"type": "quiz_done", "user": "asha", "score": "9"})
try:
    r.xgroup_create("events", "mailers", id="0", mkstream=True)
except redis.ResponseError:
    pass  # the group already exists
for _stream, messages in r.xreadgroup("mailers", "worker-1", {"events": ">"}, count=10):
    for message_id, fields in messages:
        print("send congrats to", fields["user"])
        r.xack("events", "mailers", message_id)       # acknowledge after processing
` },
  ],
  upstash: [
    { file: "ratelimit.ts", title: "Serverless rate limiting with @upstash/ratelimit", lang: "typescript", src: `// app/api/ask/route.ts
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// HTTP-based client: works in serverless and edge runtimes without connection pools.
const redis = Redis.fromEnv();   // UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN

const ratelimit = new Ratelimit({
  redis,
  limiter: Ratelimit.slidingWindow(10, "60 s"),   // 10 requests per minute per key
  analytics: true,
  prefix: "ask",
});

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] ?? "anonymous";
  const { success, limit, remaining, reset } = await ratelimit.limit(ip);
  if (!success) {
    return Response.json({ error: "Too many requests" }, {
      status: 429,
      headers: { "X-RateLimit-Limit": String(limit), "X-RateLimit-Remaining": String(remaining), "Retry-After": String(Math.ceil((reset - Date.now()) / 1000)) },
    });
  }
  return Response.json({ answer: "…" });
}
` },
    { file: "cache.ts", title: "Typed caching and counters with @upstash/redis", lang: "typescript", src: `import { Redis } from "@upstash/redis";

const redis = Redis.fromEnv();
type Course = { id: string; title: string };

// Values are JSON-serialised automatically.
export async function cachedCourse(id: string, load: (id: string) => Promise<Course>): Promise<Course> {
  const key = \`course:\${id}\`;
  const hit = await redis.get<Course>(key);
  if (hit) return hit;
  const course = await load(id);
  await redis.set(key, course, { ex: 600 });
  return course;
}

// Atomic counters for page views; pipeline batches commands in one HTTP request.
export async function trackView(slug: string) {
  const day = new Date().toISOString().slice(0, 10);
  const p = redis.pipeline();
  p.incr(\`views:\${slug}\`);
  p.hincrby(\`views:daily:\${day}\`, slug, 1);
  p.expire(\`views:daily:\${day}\`, 60 * 60 * 24 * 30);
  const [total] = await p.exec<[number, number, number]>();
  return total;
}
` },
  ],
  neon: [
    { file: "db.ts", title: "Serverless Postgres with the Neon HTTP driver", lang: "typescript", src: `import { neon } from "@neondatabase/serverless";

// Queries over HTTP: no TCP connection to manage in serverless functions.
const sql = neon(process.env.DATABASE_URL!);

export type Course = { id: number; title: string; price: number };

export async function listCourses(maxPrice: number): Promise<Course[]> {
  // Tagged template: values are sent as parameters, so this is safe from SQL injection.
  return (await sql\`SELECT id, title, price FROM courses WHERE price <= \${maxPrice} ORDER BY title LIMIT 50\`) as Course[];
}

export async function enroll(userId: string, courseId: number) {
  // Several statements in one transaction over HTTP.
  return sql.transaction([
    sql\`INSERT INTO enrollments (user_id, course_id) VALUES (\${userId}, \${courseId}) ON CONFLICT DO NOTHING\`,
    sql\`UPDATE courses SET students = students + 1 WHERE id = \${courseId}\`,
  ]);
}
` },
    { file: "schema.sql", title: "Schema, indexes and a branch-friendly migration", lang: "sql", src: `-- migrations/001_courses.sql — run on a Neon branch first, then on main.
CREATE TABLE IF NOT EXISTS courses (
  id         bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title      text        NOT NULL CHECK (length(title) BETWEEN 3 AND 80),
  price      integer     NOT NULL DEFAULT 0 CHECK (price >= 0),
  students   integer     NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS enrollments (
  user_id    text   NOT NULL,
  course_id  bigint NOT NULL REFERENCES courses (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, course_id)          -- one enrollment per user and course
);

-- Index the columns you filter and sort by.
CREATE INDEX IF NOT EXISTS courses_price_title_idx ON courses (price, title);
CREATE INDEX IF NOT EXISTS enrollments_course_idx ON enrollments (course_id);

-- Check a plan before shipping a query:
-- EXPLAIN ANALYZE SELECT id, title FROM courses WHERE price <= 500 ORDER BY title LIMIT 50;
` },
  ],
  supabase: [
    { file: "rls.sql", title: "Tables protected with Row Level Security policies", lang: "sql", src: `create table public.notes (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title      text not null,
  body       text,
  created_at timestamptz not null default now()
);

-- Without RLS, anyone with the anon key could read every row.
alter table public.notes enable row level security;

create policy "Users read their own notes" on public.notes
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "Users insert their own notes" on public.notes
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "Users update their own notes" on public.notes
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create index notes_user_id_idx on public.notes (user_id);   -- policies filter on user_id
` },
    { file: "notes.ts", title: "Typed queries, auth and realtime with supabase-js", lang: "typescript", src: `import { createClient } from "@supabase/supabase-js";

const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);

export async function myNotes() {
  // RLS filters rows to the signed-in user; no user_id filter needed here.
  const { data, error } = await supabase.from("notes").select("id, title, created_at").order("created_at", { ascending: false }).limit(20);
  if (error) throw error;
  return data;
}

export async function addNote(title: string, body: string) {
  const { data, error } = await supabase.from("notes").insert({ title, body }).select().single();
  if (error) throw error;
  return data;
}

export function onNewNotes(callback: (title: string) => void) {
  const channel = supabase
    .channel("notes-feed")
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "notes" }, payload => callback(payload.new.title as string))
    .subscribe();
  return () => supabase.removeChannel(channel);      // unsubscribe on unmount
}

export const signIn = (email: string) => supabase.auth.signInWithOtp({ email });  // magic link
` },
  ],
  clerk: [
    { file: "proxy.ts", title: "Protect routes with clerkMiddleware in proxy.ts", lang: "typescript", src: `// proxy.ts (Next.js 16)
import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";

const isProtected = createRouteMatcher(["/dashboard(.*)", "/api/private(.*)"]);
const isAdmin = createRouteMatcher(["/admin(.*)"]);

export default clerkMiddleware(async (auth, request) => {
  if (isAdmin(request)) await auth.protect(has => has({ role: "org:admin" }));
  else if (isProtected(request)) await auth.protect();   // redirects signed-out users to sign in
});

export const config = {
  matcher: ["/((?!_next|[^?]*\\\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico)).*)", "/(api|trpc)(.*)"],
};
` },
    { file: "page.tsx", title: "Read the user on the server and gate UI on the client", lang: "tsx", src: `// app/dashboard/page.tsx — Server Component
import { auth, currentUser } from "@clerk/nextjs/server";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/nextjs";

export default async function Dashboard() {
  const { userId, has } = await auth();
  if (!userId) return <p>Please sign in.</p>;            // authorise next to the data too
  const user = await currentUser();
  const isPro = has({ plan: "pro" });

  return (
    <main>
      <header>
        <SignedIn><UserButton /></SignedIn>
        <SignedOut><SignInButton /></SignedOut>
      </header>
      <h1>Welcome, {user?.firstName ?? "learner"}</h1>
      {isPro ? <p>All Pro lessons are unlocked.</p> : <p>Upgrade to unlock Pro lessons.</p>}
    </main>
  );
}
` },
  ],
  kinde: [
    { file: "route-protection.ts", title: "Protect routes and read the session with Kinde", lang: "typescript", src: `// proxy.ts — redirect signed-out users away from /dashboard
import { withAuth } from "@kinde-oss/kinde-auth-nextjs/middleware";

export default withAuth(async function proxy() {}, { publicPaths: ["/", "/pricing"] });
export const config = { matcher: ["/dashboard/:path*"] };

// app/api/auth/[kindeAuth]/route.ts — login, register, logout and callback handlers
// import { handleAuth } from "@kinde-oss/kinde-auth-nextjs/server";
// export const GET = handleAuth();
` },
    { file: "page.tsx", title: "Server-side session, permissions and feature flags", lang: "tsx", src: `// app/dashboard/page.tsx
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { LoginLink, LogoutLink } from "@kinde-oss/kinde-auth-nextjs/components";

export default async function Dashboard() {
  const { isAuthenticated, getUser, getPermission, getBooleanFlag } = getKindeServerSession();
  if (!(await isAuthenticated())) return <LoginLink>Sign in</LoginLink>;

  const user = await getUser();
  const canPublish = (await getPermission("publish:notes"))?.isGranted;
  const newEditor = await getBooleanFlag("new-editor", false);   // flag with a safe default

  return (
    <main>
      <h1>Hi {user?.given_name}</h1>
      {canPublish && <button>Publish notes</button>}
      {newEditor ? <p>Try the new editor.</p> : <p>Classic editor.</p>}
      <LogoutLink>Sign out</LogoutLink>
    </main>
  );
}
` },
  ],
  "better-auth": [
    { file: "auth.ts", title: "Server config: email/password, social login and a plugin", lang: "typescript", src: `// lib/auth.ts
import { betterAuth } from "better-auth";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins";
import { Pool } from "pg";

export const auth = betterAuth({
  database: new Pool({ connectionString: process.env.DATABASE_URL }),
  emailAndPassword: { enabled: true, minPasswordLength: 10 },
  socialProviders: {
    github: { clientId: process.env.GITHUB_CLIENT_ID!, clientSecret: process.env.GITHUB_CLIENT_SECRET! },
  },
  session: { expiresIn: 60 * 60 * 24 * 7, updateAge: 60 * 60 * 24 },   // 7 days, refreshed daily
  plugins: [twoFactor(), nextCookies()],
});

// app/api/auth/[...all]/route.ts
// import { toNextJsHandler } from "better-auth/next-js";
// export const { GET, POST } = toNextJsHandler(auth);
// Create tables: npx @better-auth/cli migrate
` },
    { file: "client.tsx", title: "Client sign-in and a server-side session check", lang: "tsx", src: `// lib/auth-client.ts
import { createAuthClient } from "better-auth/react";
export const authClient = createAuthClient();

// components/SignIn.tsx
"use client";
export function SignIn() {
  const { data: session, isPending } = authClient.useSession();
  if (isPending) return null;
  if (session) return <button onClick={() => authClient.signOut()}>Sign out {session.user.name}</button>;
  return <>
    <button onClick={() => authClient.signIn.social({ provider: "github", callbackURL: "/dashboard" })}>Continue with GitHub</button>
    <button onClick={() => authClient.signIn.email({ email: "asha@example.org", password: "a-long-password" })}>Sign in with email</button>
  </>;
}

// app/dashboard/page.tsx (server)
// import { headers } from "next/headers";
// const session = await auth.api.getSession({ headers: await headers() });
// if (!session) redirect("/sign-in");
` },
  ],
  arcjet: [
    { file: "route.ts", title: "Shield, bot detection and rate limiting on a route", lang: "typescript", src: `// app/api/contact/route.ts
import arcjet, { detectBot, shield, tokenBucket } from "@arcjet/next";

const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [
    shield({ mode: "LIVE" }),                                   // common attacks such as SQL injection
    detectBot({ mode: "LIVE", allow: ["CATEGORY:SEARCH_ENGINE"] }),
    tokenBucket({ mode: "LIVE", refillRate: 5, interval: 10, capacity: 10 }),
  ],
});

export async function POST(request: Request) {
  const decision = await aj.protect(request, { requested: 1 });   // spend 1 token
  if (decision.isDenied()) {
    if (decision.reason.isRateLimit()) return Response.json({ error: "Slow down" }, { status: 429 });
    if (decision.reason.isBot()) return Response.json({ error: "Bots are not allowed" }, { status: 403 });
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }
  return Response.json({ ok: true });
}
` },
    { file: "signup.ts", title: "Protect a signup form: email validation and bots", lang: "typescript", src: `import arcjet, { protectSignup } from "@arcjet/next";

const aj = arcjet({
  key: process.env.ARCJET_KEY!,
  rules: [
    protectSignup({
      email: { mode: "LIVE", deny: ["DISPOSABLE", "INVALID", "NO_MX_RECORDS"] },
      bots: { mode: "LIVE", allow: [] },
      rateLimit: { mode: "LIVE", interval: "10m", max: 5 },
    }),
  ],
});

export async function POST(request: Request) {
  const { email } = await request.json();
  const decision = await aj.protect(request, { email });
  if (decision.isDenied()) {
    const message = decision.reason.isEmail() ? "Please use a real email address." : "Too many attempts. Try again later.";
    return Response.json({ error: message }, { status: 400 });
  }
  // create the account…
  return Response.json({ ok: true }, { status: 201 });
}
` },
  ],
  jest: [
    { file: "pricing.test.ts", title: "Unit tests with describe, test.each and mocks", lang: "typescript", src: `import { applyCoupon, checkout } from "./pricing";
import * as payments from "./payments";

jest.mock("./payments");                       // auto-mock the module
const charge = jest.mocked(payments.charge);

describe("applyCoupon", () => {
  test.each([
    [1000, "SAVE10", 900],
    [1000, "FLAT200", 800],
    [100, "FLAT200", 0],                         // never below zero
    [1000, "UNKNOWN", 1000],
  ])("%i with %s -> %i", (price, code, expected) => {
    expect(applyCoupon(price, code)).toBe(expected);
  });
});

describe("checkout", () => {
  beforeEach(() => jest.clearAllMocks());

  test("charges the discounted amount once", async () => {
    charge.mockResolvedValue({ id: "pay_1", status: "succeeded" });
    await expect(checkout({ price: 1000, coupon: "SAVE10" })).resolves.toMatchObject({ status: "succeeded" });
    expect(charge).toHaveBeenCalledTimes(1);
    expect(charge).toHaveBeenCalledWith(900);
  });

  test("surfaces payment failures", async () => {
    charge.mockRejectedValue(new Error("card declined"));
    await expect(checkout({ price: 1000 })).rejects.toThrow("card declined");
  });
});
` },
    { file: "timers.test.ts", title: "Fake timers, spies and snapshot of a small object", lang: "typescript", src: `import { debounce } from "./debounce";

describe("debounce", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  test("calls once after the user stops typing", () => {
    const save = jest.fn();
    const debounced = debounce(save, 300);
    debounced("a"); debounced("ab"); debounced("abc");
    expect(save).not.toHaveBeenCalled();
    jest.advanceTimersByTime(300);               // no real waiting
    expect(save).toHaveBeenCalledTimes(1);
    expect(save).toHaveBeenLastCalledWith("abc");
  });
});

test("logs a warning for deprecated options", () => {
  const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
  console.warn("option 'x' is deprecated");
  expect(warn).toHaveBeenCalledWith(expect.stringContaining("deprecated"));
  warn.mockRestore();
});

test("config shape", () => {
  expect({ retries: 3, timeoutMs: 5000 }).toMatchInlineSnapshot(\`
{
  "retries": 3,
  "timeoutMs": 5000,
}
\`);
});
` },
  ],
  vitest: [
    { file: "cart.test.ts", title: "Vitest: vi.mock, vi.fn and parameterised tests", lang: "typescript", src: `import { afterEach, describe, expect, it, vi } from "vitest";
import { addToCart } from "./cart";
import { track } from "./analytics";

vi.mock("./analytics", () => ({ track: vi.fn() }));   // hoisted above imports

describe("addToCart", () => {
  afterEach(() => vi.clearAllMocks());

  it.each([
    { qty: 1, expected: 1 },
    { qty: 3, expected: 3 },
    { qty: 0, expected: 1 },   // minimum quantity is 1
  ])("adds $qty -> $expected", ({ qty, expected }) => {
    expect(addToCart([], { id: "a", qty }).at(0)?.qty).toBe(expected);
  });

  it("tracks the event with the item id", () => {
    addToCart([], { id: "ielts", qty: 1 });
    expect(track).toHaveBeenCalledWith("cart:add", { id: "ielts" });
  });
});
` },
    { file: "fetch.test.ts", title: "Stubbing globals and testing async code", lang: "typescript", src: `import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { loadCourses } from "./courses";

beforeEach(() => {
  // Stub fetch for this file only.
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify([{ id: "1", title: "Vitest" }]), { status: 200 })));
});
afterEach(() => vi.unstubAllGlobals());

test("returns parsed courses", async () => {
  await expect(loadCourses()).resolves.toEqual([{ id: "1", title: "Vitest" }]);
  expect(fetch).toHaveBeenCalledWith("/api/courses", expect.any(Object));
});

test("throws a friendly error on 500", async () => {
  vi.mocked(fetch).mockResolvedValueOnce(new Response("oops", { status: 500 }));
  await expect(loadCourses()).rejects.toThrow(/could not load courses/i);
});

// vitest.config.ts: export default defineConfig({ test: { environment: "jsdom", coverage: { provider: "v8" } } })
` },
  ],
  rtl: [
    { file: "LoginForm.test.tsx", title: "Query by role, type with user-event, assert behaviour", lang: "tsx", src: `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { LoginForm } from "./LoginForm";

test("shows an error for an invalid email and submits a valid one", async () => {
  const user = userEvent.setup();
  const onSubmit = jest.fn();
  render(<LoginForm onSubmit={onSubmit} />);

  // Query the way users and assistive tech find things: by role and accessible name.
  const email = screen.getByRole("textbox", { name: /email/i });
  const submit = screen.getByRole("button", { name: /sign in/i });

  await user.type(email, "not-an-email");
  await user.click(submit);
  expect(screen.getByRole("alert")).toHaveTextContent(/valid email/i);
  expect(onSubmit).not.toHaveBeenCalled();

  await user.clear(email);
  await user.type(email, "asha@example.org");
  await user.type(screen.getByLabelText(/password/i), "a-long-password");
  await user.click(submit);
  expect(onSubmit).toHaveBeenCalledWith({ email: "asha@example.org", password: "a-long-password" });
});
` },
    { file: "CourseList.test.tsx", title: "Async UI: findBy, waitFor and loading states", lang: "tsx", src: `import { render, screen, waitForElementToBeRemoved, within } from "@testing-library/react";
import { CourseList } from "./CourseList";

const courses = [{ id: "1", title: "React" }, { id: "2", title: "Testing" }];

test("shows a loader, then the courses", async () => {
  const load = jest.fn().mockResolvedValue(courses);
  render(<CourseList load={load} />);

  expect(screen.getByText(/loading/i)).toBeInTheDocument();
  await waitForElementToBeRemoved(() => screen.queryByText(/loading/i));

  const list = screen.getByRole("list", { name: /courses/i });
  expect(within(list).getAllByRole("listitem")).toHaveLength(2);
});

test("shows an error message when loading fails", async () => {
  render(<CourseList load={jest.fn().mockRejectedValue(new Error("boom"))} />);
  // findBy* waits for the element to appear.
  expect(await screen.findByRole("alert")).toHaveTextContent(/could not load/i);
});
` },
  ],
  playwright: [
    { file: "checkout.spec.ts", title: "Locators, web-first assertions and network mocking", lang: "typescript", src: `import { expect, test } from "@playwright/test";

test.describe("checkout", () => {
  test.beforeEach(async ({ page }) => {
    // Mock the payment API so the test is fast and deterministic.
    await page.route("**/api/pay", route => route.fulfill({ status: 200, json: { status: "succeeded" } }));
    await page.goto("/pricing");
  });

  test("buys the Pro plan", async ({ page }) => {
    await page.getByRole("button", { name: "Choose Pro" }).click();
    await page.getByLabel("Email").fill("asha@example.org");
    await page.getByRole("button", { name: "Pay now" }).click();
    // Web-first assertions retry until they pass or time out: no manual sleeps.
    await expect(page.getByRole("heading", { name: "Payment successful" })).toBeVisible();
    await expect(page).toHaveURL(/\\/welcome/);
  });

  test("shows a validation error", async ({ page }) => {
    await page.getByRole("button", { name: "Choose Pro" }).click();
    await page.getByRole("button", { name: "Pay now" }).click();
    await expect(page.getByRole("alert")).toContainText("Enter your email");
  });
});
` },
    { file: "fixtures.ts", title: "A custom fixture with a page object and saved login", lang: "typescript", src: `import { test as base, expect, type Page } from "@playwright/test";

class NotesPage {
  constructor(private readonly page: Page) {}
  async open() { await this.page.goto("/tech-notes"); }
  async search(text: string) { await this.page.getByRole("searchbox", { name: "Search topics" }).fill(text); }
  topic(name: string) { return this.page.getByRole("button", { name }); }
}

// Fixtures give each test ready-made helpers with setup and teardown.
export const test = base.extend<{ notes: NotesPage }>({
  notes: async ({ page }, use) => {
    const notes = new NotesPage(page);
    await notes.open();
    await use(notes);
  },
});

test.use({ storageState: "playwright/.auth/user.json" });   // reuse a saved login

test("finds a topic", async ({ notes }) => {
  await notes.search("caching");
  await expect(notes.topic(/caching/i).first()).toBeVisible();
});

// playwright.config.ts: projects for chromium, firefox and webkit; retries: 2 on CI; trace: "on-first-retry".
` },
  ],
  cypress: [
    { file: "login.cy.ts", title: "A login flow with intercepts and data-cy selectors", lang: "typescript", src: `describe("login", () => {
  beforeEach(() => {
    cy.intercept("POST", "/api/login", { statusCode: 200, body: { name: "Asha" } }).as("login");
    cy.visit("/login");
  });

  it("signs in and shows the dashboard", () => {
    cy.get("[data-cy=email]").type("asha@example.org");
    cy.get("[data-cy=password]").type("a-long-password", { log: false });
    cy.get("[data-cy=submit]").click();

    cy.wait("@login").its("request.body").should("deep.include", { email: "asha@example.org" });
    cy.location("pathname").should("eq", "/dashboard");
    cy.contains("h1", "Welcome, Asha").should("be.visible");   // retries automatically
  });

  it("shows an error for wrong credentials", () => {
    cy.intercept("POST", "/api/login", { statusCode: 401, body: { error: "Invalid credentials" } });
    cy.get("[data-cy=email]").type("asha@example.org");
    cy.get("[data-cy=password]").type("wrong");
    cy.get("[data-cy=submit]").click();
    cy.get("[role=alert]").should("contain", "Invalid credentials");
  });
});
` },
    { file: "commands.ts", title: "A custom command with cy.session for fast logins", lang: "typescript", src: `// cypress/support/commands.ts
declare global {
  namespace Cypress {
    interface Chainable { login(email?: string): Chainable<void> }
  }
}

Cypress.Commands.add("login", (email = "asha@example.org") => {
  // cy.session caches cookies and storage, so later tests skip the UI login.
  cy.session([email], () => {
    cy.request("POST", "/api/test/login", { email }).its("status").should("eq", 200);
  }, {
    validate: () => { cy.getCookie("session").should("exist"); },
  });
});

export {};

// In a spec:
// beforeEach(() => cy.login());
// it("opens notes", () => { cy.visit("/tech-notes"); cy.contains("Tech Notes"); });
` },
  ],
  selenium: [
    { file: "LoginPage.java", title: "Page Object with explicit waits", lang: "java", src: `package example;

import java.time.Duration;
import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

public class LoginPage {
    private final WebDriver driver;
    private final WebDriverWait wait;

    // Locators live in one place; prefer ids or data-test attributes.
    private final By email = By.id("email");
    private final By password = By.id("password");
    private final By submit = By.cssSelector("[data-test='submit']");
    private final By error = By.cssSelector("[role='alert']");

    public LoginPage(WebDriver driver) {
        this.driver = driver;
        this.wait = new WebDriverWait(driver, Duration.ofSeconds(10));
    }

    public LoginPage open(String baseUrl) { driver.get(baseUrl + "/login"); return this; }

    public void loginAs(String user, String pass) {
        wait.until(ExpectedConditions.visibilityOfElementLocated(email)).sendKeys(user);
        driver.findElement(password).sendKeys(pass);
        wait.until(ExpectedConditions.elementToBeClickable(submit)).click();
    }

    public String errorText() {
        WebElement alert = wait.until(ExpectedConditions.visibilityOfElementLocated(error));
        return alert.getText();
    }
}
` },
    { file: "LoginTest.java", title: "JUnit 5 test using the page object", lang: "java", src: `package example;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;

class LoginTest {
    private WebDriver driver;
    private static final String BASE_URL = System.getProperty("baseUrl", "http://localhost:3000");

    @BeforeEach
    void setUp() {
        ChromeOptions options = new ChromeOptions();
        options.addArguments("--headless=new");        // Selenium Manager finds the driver
        driver = new ChromeDriver(options);
    }

    @AfterEach
    void tearDown() { driver.quit(); }                  // always close the browser

    @Test
    void validLoginOpensDashboard() {
        new LoginPage(driver).open(BASE_URL).loginAs("asha@example.org", "a-long-password");
        assertTrue(driver.getCurrentUrl().endsWith("/dashboard"));
    }

    @Test
    void wrongPasswordShowsError() {
        LoginPage page = new LoginPage(driver).open(BASE_URL);
        page.loginAs("asha@example.org", "wrong");
        assertEquals("Invalid credentials", page.errorText());
    }
}
` },
  ],
  "rest-assured": [
    { file: "CoursesApiTest.java", title: "Given-when-then API tests with JSON assertions", lang: "java", src: `package example;

import static io.restassured.RestAssured.given;
import static org.hamcrest.Matchers.*;

import io.restassured.RestAssured;
import io.restassured.http.ContentType;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;

class CoursesApiTest {
    @BeforeAll
    static void setUp() {
        RestAssured.baseURI = System.getProperty("baseUrl", "http://localhost:8080");
        RestAssured.enableLoggingOfRequestAndResponseIfValidationFails();
    }

    @Test
    void listsBeginnerCourses() {
        given().queryParam("level", "beginner")
        .when().get("/courses")
        .then().statusCode(200)
            .contentType(ContentType.JSON)
            .body("size()", greaterThan(0))
            .body("level", everyItem(equalTo("beginner")))
            .time(lessThan(2000L));                    // simple performance guard
    }

    @Test
    void createsACourseAndReturns201() {
        String id = given().contentType(ContentType.JSON).body("{\\"title\\":\\"REST Assured\\",\\"price\\":0}")
            .when().post("/courses")
            .then().statusCode(201).body("title", equalTo("REST Assured")).extract().path("id");

        given().pathParam("id", id).when().get("/courses/{id}").then().statusCode(200);
    }

    @Test
    void rejectsInvalidInput() {
        given().contentType(ContentType.JSON).body("{\\"title\\":\\"x\\"}")
            .when().post("/courses")
            .then().statusCode(422).body("error", containsString("title"));
    }
}
` },
    { file: "AuthSpecTest.java", title: "Reusable specs, auth tokens and POJO mapping", lang: "java", src: `package example;

import static io.restassured.RestAssured.given;
import static org.junit.jupiter.api.Assertions.assertEquals;

import io.restassured.builder.RequestSpecBuilder;
import io.restassured.http.ContentType;
import io.restassured.specification.RequestSpecification;
import org.junit.jupiter.api.Test;

class AuthSpecTest {
    record Course(String id, String title, int price) {}

    // One spec for base URI, headers and auth: every test stays short.
    private static RequestSpecification authed() {
        String token = given().contentType(ContentType.JSON)
            .body("{\\"email\\":\\"qa@example.org\\",\\"password\\":\\"secret-pass\\"}")
            .post("/auth/login").then().statusCode(200).extract().path("token");
        return new RequestSpecBuilder()
            .setBaseUri(System.getProperty("baseUrl", "http://localhost:8080"))
            .addHeader("Authorization", "Bearer " + token)
            .setContentType(ContentType.JSON)
            .build();
    }

    @Test
    void mapsResponseToARecord() {
        Course course = given().spec(authed()).when().get("/courses/1").then().statusCode(200).extract().as(Course.class);
        assertEquals("1", course.id());
    }

    @Test
    void withoutTokenIs401() {
        given().baseUri(System.getProperty("baseUrl", "http://localhost:8080")).when().get("/me").then().statusCode(401);
    }
}
` },
  ],
  appium: [
    { file: "login_test.py", title: "Appium 2 with UiAutomator2 options and accessibility ids", lang: "python", src: `import pytest
from appium import webdriver
from appium.options.android import UiAutomator2Options
from appium.webdriver.common.appiumby import AppiumBy
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

@pytest.fixture
def driver():
    options = UiAutomator2Options()
    options.platform_name = "Android"
    options.device_name = "emulator-5554"
    options.app = "/path/to/app-debug.apk"
    options.auto_grant_permissions = True
    drv = webdriver.Remote("http://127.0.0.1:4723", options=options)
    yield drv
    drv.quit()

def test_login(driver):
    wait = WebDriverWait(driver, 15)
    # Accessibility ids are stable across Android and iOS builds.
    wait.until(EC.presence_of_element_located((AppiumBy.ACCESSIBILITY_ID, "email"))).send_keys("asha@example.org")
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "password").send_keys("a-long-password")
    driver.find_element(AppiumBy.ACCESSIBILITY_ID, "sign-in").click()
    welcome = wait.until(EC.visibility_of_element_located((AppiumBy.ACCESSIBILITY_ID, "welcome-title")))
    assert "Welcome" in welcome.text
` },
    { file: "gestures.py", title: "Scrolling and swiping with W3C actions", lang: "python", src: `from appium.webdriver.common.appiumby import AppiumBy

def scroll_to_text(driver, text: str):
    """Android: let UiScrollable find an element below the fold."""
    selector = f'new UiScrollable(new UiSelector().scrollable(true)).scrollIntoView(new UiSelector().text("{text}"))'
    return driver.find_element(AppiumBy.ANDROID_UIAUTOMATOR, selector)

def swipe_left(driver, element):
    """Swipe a carousel card with the mobile gesture command (UiAutomator2)."""
    driver.execute_script("mobile: swipeGesture", {
        "elementId": element.id, "direction": "left", "percent": 0.75,
    })

def test_carousel(driver):
    card = driver.find_element(AppiumBy.ACCESSIBILITY_ID, "course-card-0")
    swipe_left(driver, card)
    assert driver.find_element(AppiumBy.ACCESSIBILITY_ID, "course-card-1").is_displayed()
    scroll_to_text(driver, "Pricing").click()
` },
  ],
  junit5: [
    { file: "PriceCalculatorTest.java", title: "Parameterised tests, assertAll and nested classes", lang: "java", src: `package example;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class PriceCalculatorTest {
    private final PriceCalculator calc = new PriceCalculator();

    @ParameterizedTest(name = "{0} with {1} = {2}")
    @CsvSource({ "1000, SAVE10, 900", "1000, FLAT200, 800", "100, FLAT200, 0", "1000, NONE, 1000" })
    void appliesCoupons(int price, String coupon, int expected) {
        assertEquals(expected, calc.apply(price, coupon));
    }

    @Nested
    @DisplayName("when the input is invalid")
    class Invalid {
        @Test
        void negativePriceThrows() {
            IllegalArgumentException e = assertThrows(IllegalArgumentException.class, () -> calc.apply(-1, "NONE"));
            assertEquals("price must be >= 0", e.getMessage());
        }
    }

    @Test
    void receiptHasAllFields() {
        var receipt = calc.receipt(1000, "SAVE10");
        // assertAll reports every failing assertion, not just the first.
        assertAll(
            () -> assertEquals(1000, receipt.original()),
            () -> assertEquals(900, receipt.total()),
            () -> assertEquals("SAVE10", receipt.coupon())
        );
    }
}
` },
    { file: "PriceCalculator.java", title: "The class under test, written to be testable", lang: "java", src: `package example;

public class PriceCalculator {
    public record Receipt(int original, int total, String coupon) {}

    public int apply(int price, String coupon) {
        if (price < 0) throw new IllegalArgumentException("price must be >= 0");
        return switch (coupon) {
            case "SAVE10" -> price - price / 10;
            case "FLAT200" -> Math.max(0, price - 200);
            default -> price;
        };
    }

    public Receipt receipt(int price, String coupon) {
        return new Receipt(price, apply(price, coupon), coupon);
    }
}
` },
  ],
  pytest: [
    { file: "test_pricing.py", title: "Fixtures, parametrize and raises", lang: "python", src: `import pytest
from pricing import Cart, apply_coupon

@pytest.fixture
def cart() -> Cart:
    c = Cart()
    c.add("ielts-pro", price=2999)
    return c

@pytest.mark.parametrize(
    ("price", "code", "expected"),
    [(1000, "SAVE10", 900), (1000, "FLAT200", 800), (100, "FLAT200", 0), (1000, "NONE", 1000)],
    ids=["percent", "flat", "floor-at-zero", "no-coupon"],
)
def test_apply_coupon(price, code, expected):
    assert apply_coupon(price, code) == expected

def test_cart_total(cart):
    cart.add("tech-pro", price=4999)
    assert cart.total() == 7998

def test_negative_price_rejected():
    with pytest.raises(ValueError, match="price must be"):
        apply_coupon(-1, "NONE")
` },
    { file: "conftest.py", title: "conftest: shared fixtures, monkeypatch and tmp_path", lang: "python", src: `import json
import pytest

@pytest.fixture
def settings_file(tmp_path):
    """A temporary config file, cleaned up automatically."""
    path = tmp_path / "settings.json"
    path.write_text(json.dumps({"retries": 3}))
    return path

@pytest.fixture
def no_network(monkeypatch):
    """Fail loudly if a test tries a real HTTP call."""
    def blocked(*args, **kwargs):
        raise RuntimeError("network disabled in tests")
    monkeypatch.setattr("urllib.request.urlopen", blocked)

@pytest.fixture(scope="session")
def api_base_url() -> str:
    return "http://localhost:8000"

# test_config.py
# def test_reads_retries(settings_file, no_network):
#     assert load_settings(settings_file)["retries"] == 3
# Run: pytest -q -k retries --maxfail=1
` },
  ],
  "robot-framework": [
    { file: "login.robot", title: "Keyword-driven web test with SeleniumLibrary", lang: "robot", src: `*** Settings ***
Library           SeleniumLibrary
Suite Setup       Open Browser    \${BASE_URL}/login    headlesschrome
Suite Teardown    Close All Browsers
Test Setup        Go To    \${BASE_URL}/login

*** Variables ***
\${BASE_URL}       http://localhost:3000
\${EMAIL}          asha@example.org

*** Test Cases ***
Valid Login Opens Dashboard
    Login As    \${EMAIL}    a-long-password
    Wait Until Location Contains    /dashboard
    Page Should Contain    Welcome

Invalid Password Shows Error
    Login As    \${EMAIL}    wrong
    Wait Until Element Is Visible    css:[role="alert"]
    Element Should Contain    css:[role="alert"]    Invalid credentials

*** Keywords ***
Login As
    [Arguments]    \${email}    \${password}
    Input Text        id:email       \${email}
    Input Password    id:password    \${password}
    Click Button      css:[data-test="submit"]
` },
    { file: "api.robot", title: "Data-driven API tests with RequestsLibrary", lang: "robot", src: `*** Settings ***
Library           RequestsLibrary
Suite Setup       Create Session    api    http://localhost:8080
Test Template     Course Should Be Created

*** Test Cases ***         TITLE              PRICE    STATUS
Free course                Robot basics       0        201
Paid course                Robot advanced     999      201
Title too short            x                  0        422

*** Keywords ***
Course Should Be Created
    [Arguments]    \${title}    \${price}    \${status}
    \${body}=    Create Dictionary    title=\${title}    price=\${price}
    \${response}=    POST On Session    api    /courses    json=\${body}    expected_status=\${status}
    IF    \${status} == 201
        Should Be Equal As Strings    \${response.json()}[title]    \${title}
    END
` },
  ],
  applitools: [
    { file: "visual.spec.ts", title: "Visual checks with Eyes and Playwright", lang: "typescript", src: `import { test } from "@playwright/test";
import { BatchInfo, Configuration, Eyes, MatchLevel, Target, VisualGridRunner, BrowserType } from "@applitools/eyes-playwright";

const runner = new VisualGridRunner({ testConcurrency: 5 });
const config = new Configuration();
config.setBatch(new BatchInfo("Pricing page"));
config.addBrowser(1280, 800, BrowserType.CHROME);
config.addBrowser(1280, 800, BrowserType.FIREFOX);
config.addBrowser(390, 844, BrowserType.SAFARI);     // rendered in parallel in the cloud

test("pricing page looks right", async ({ page }) => {
  const eyes = new Eyes(runner, config);
  await page.goto("/pricing");
  await eyes.open(page, "Masterclass", "Pricing");
  await eyes.check("Full page", Target.window().fully());
  // Ignore regions that change every run, and use Layout for dynamic content.
  await eyes.check("Plans", Target.region("[data-test=plans]").ignoreRegion("[data-test=today]").matchLevel(MatchLevel.Layout));
  await eyes.close(false);
});

test.afterAll(async () => {
  const results = await runner.getAllTestResults(false);
  console.log(results.getAllResults().map(r => r.getTestResults()?.getStatus()));
});
` },
    { file: "VisualTest.java", title: "Eyes with Selenium Java and a classic runner", lang: "java", src: `package example;

import com.applitools.eyes.BatchInfo;
import com.applitools.eyes.selenium.ClassicRunner;
import com.applitools.eyes.selenium.Eyes;
import com.applitools.eyes.selenium.fluent.Target;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;

class VisualTest {
    @Test
    void homePageHasNoVisualRegressions() {
        WebDriver driver = new ChromeDriver();
        Eyes eyes = new Eyes(new ClassicRunner());
        eyes.setApiKey(System.getenv("APPLITOOLS_API_KEY"));
        eyes.setBatch(new BatchInfo("Smoke"));
        try {
            eyes.open(driver, "Masterclass", "Home", new com.applitools.eyes.RectangleSize(1200, 800));
            driver.get("http://localhost:3000");
            eyes.check(Target.window().fully().withName("Home"));
            eyes.closeAsync();
        } finally {
            eyes.abortAsync();      // no-op if already closed
            driver.quit();
        }
    }
}
` },
  ],
  mabl: [
    { file: "mabl-ci.yml", title: "Run mabl plans from CI and gate the deploy", lang: "yaml", src: `# .github/workflows/mabl.yml
name: mabl regression
on:
  deployment_status:
jobs:
  test:
    if: github.event.deployment_status.state == 'success'
    runs-on: ubuntu-latest
    steps:
      - name: Run mabl tests against the new deployment
        uses: mablhq/github-run-tests-action@v1
        env:
          MABL_API_KEY: \${{ secrets.MABL_API_KEY }}
        with:
          application-id: \${{ vars.MABL_APP_ID }}
          environment-id: \${{ vars.MABL_ENV_ID }}
          uri: \${{ github.event.deployment_status.target_url }}   # test the preview URL
          plan-labels: smoke,regression
          rebaseline-images: false
          event-time: \${{ github.event.deployment_status.created_at }}
` },
    { file: "mabl-cli.sh", title: "mabl CLI: run a test locally and in the cloud", lang: "bash", src: `#!/usr/bin/env bash
set -euo pipefail

# Install and authenticate once.
npm install -g @mablhq/mabl-cli
mabl auth activate-key "$MABL_API_KEY"

# Run one test locally in a headless browser while developing it.
mabl tests run --id "$MABL_TEST_ID" --headless --environment-id "$MABL_ENV_ID"

# Run a labelled set of plans in the cloud against a preview URL and wait for results.
mabl deployments create \\
  --application-id "$MABL_APP_ID" \\
  --environment-id "$MABL_ENV_ID" \\
  --url "$PREVIEW_URL" \\
  --labels smoke \\
  --await-completion

# Tips: keep flows small, use data tables for inputs, and review auto-healed steps before accepting them.
` },
  ],
  testim: [
    { file: "login.test.js", title: "Testim Dev Kit: a coded test with smart locators", lang: "javascript", src: `// Testim Dev Kit (coded tests). Smart locators are recorded in the Testim editor
// and referenced by name, so tests keep working when attributes change.
"use strict";

const { go, waitForElement, click, type, getText, test, l, describe } = require("testim");
const { expect } = require("chai");

describe("Login", () => {
  test("signs in with valid credentials", async () => {
    await go("http://localhost:3000/login");
    await type(l("Email input"), "asha@example.org");
    await type(l("Password input"), "a-long-password");
    await click(l("Sign in button"));
    await waitForElement(l("Welcome heading"));
    expect(await getText(l("Welcome heading"))).to.contain("Welcome");
  });
});

// Run locally:  testim --token "$TESTIM_TOKEN" --project "$TESTIM_PROJECT" --require-credentials
// Run on a grid: add --grid "Testim-Grid" --parallel 4
` },
    { file: "testim-ci.yml", title: "Run a Testim suite in CI with a label", lang: "yaml", src: `# .github/workflows/testim.yml
name: testim
on: [pull_request]
jobs:
  e2e:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm install -g @testim/testim-cli
      - name: Run the smoke suite on the Testim grid
        run: >
          testim --token "\${{ secrets.TESTIM_TOKEN }}"
          --project "\${{ vars.TESTIM_PROJECT }}"
          --grid "Testim-Grid"
          --label smoke
          --parallel 4
          --base-url "\${{ vars.PREVIEW_URL }}"
          --report-file testim-report.xml
      - uses: actions/upload-artifact@v4
        if: always()
        with: { name: testim-report, path: testim-report.xml }
` },
  ],
  n8n: [
    { file: "code-node.js", title: "A Code node: clean, deduplicate and enrich items", lang: "javascript", src: `// n8n Code node, mode: "Run Once for All Items".
// Input: rows from a form or sheet. Output: one item per unique, valid lead.
const seen = new Set();
const results = [];

for (const item of $input.all()) {
  const email = String(item.json.email ?? "").trim().toLowerCase();
  if (!email.includes("@") || seen.has(email)) continue;    // skip invalid and duplicates
  seen.add(email);

  results.push({
    json: {
      email,
      name: String(item.json.name ?? "").trim() || "Learner",
      source: $("Webhook").first().json.headers?.["user-agent"] ? "web" : "import",
      score: item.json.exam === "IELTS" ? 2 : 1,
      receivedAt: $now.toISO(),
    },
  });
}

return results;
` },
    { file: "workflow.json", title: "Webhook → validate → branch → respond (importable)", lang: "json", src: `{
  "name": "Lead intake",
  "nodes": [
    { "name": "Webhook", "type": "n8n-nodes-base.webhook", "typeVersion": 2, "position": [0, 0],
      "parameters": { "httpMethod": "POST", "path": "lead", "responseMode": "responseNode" } },
    { "name": "Valid email?", "type": "n8n-nodes-base.if", "typeVersion": 2, "position": [220, 0],
      "parameters": { "conditions": { "conditions": [ { "leftValue": "={{ $json.body.email }}", "rightValue": "@", "operator": { "type": "string", "operation": "contains" } } ] } } },
    { "name": "Accepted", "type": "n8n-nodes-base.respondToWebhook", "typeVersion": 1, "position": [440, -80],
      "parameters": { "respondWith": "json", "responseBody": "={{ { ok: true } }}" } },
    { "name": "Rejected", "type": "n8n-nodes-base.respondToWebhook", "typeVersion": 1, "position": [440, 80],
      "parameters": { "respondWith": "json", "responseCode": 422, "responseBody": "={{ { ok: false, error: 'invalid email' } }}" } }
  ],
  "connections": {
    "Webhook": { "main": [[ { "node": "Valid email?", "type": "main", "index": 0 } ]] },
    "Valid email?": { "main": [[ { "node": "Accepted", "type": "main", "index": 0 } ], [ { "node": "Rejected", "type": "main", "index": 0 } ]] }
  }
}
` },
  ],
  inngest: [
    { file: "functions.ts", title: "A durable multi-step function with retries and sleep", lang: "typescript", src: `import { Inngest } from "inngest";

export const inngest = new Inngest({ id: "masterclass" });

export const onboarding = inngest.createFunction(
  { id: "onboarding-emails", retries: 4, concurrency: { limit: 10 } },
  { event: "user/signed.up" },
  async ({ event, step }) => {
    // Each step's result is saved: a retry re-runs only the step that failed.
    const user = await step.run("load-user", () => db.users.find(event.data.userId));
    await step.run("send-welcome", () => email.send(user.email, "welcome"));

    await step.sleep("wait-3-days", "3d");                  // no server is held while sleeping

    const { completed } = await step.run("check-progress", () => db.progress.of(user.id));
    if (!completed) await step.run("send-nudge", () => email.send(user.email, "nudge"));
    return { nudged: !completed };
  },
);

declare const db: { users: { find(id: string): Promise<{ id: string; email: string }> }; progress: { of(id: string): Promise<{ completed: boolean }> } };
declare const email: { send(to: string, template: string): Promise<void> };
` },
    { file: "route.ts", title: "Serve functions in Next.js and send events", lang: "typescript", src: `// app/api/inngest/route.ts — Inngest calls this endpoint to run your steps.
import { serve } from "inngest/next";
import { inngest, onboarding } from "@/inngest/functions";

export const { GET, POST, PUT } = serve({ client: inngest, functions: [onboarding] });

// Anywhere on the server, after a user signs up:
// await inngest.send({ name: "user/signed.up", data: { userId: user.id } });

// Wait for another event instead of polling:
// const paid = await step.waitForEvent("wait-for-payment",
//   { event: "billing/paid", timeout: "7d", if: "async.data.userId == event.data.userId" });

// Local dev server with a dashboard of runs: npx inngest-cli@latest dev
` },
  ],
  celery: [
    { file: "tasks.py", title: "Tasks with retries, backoff and idempotency", lang: "python", src: `import requests
from celery import Celery

app = Celery("masterclass", broker="redis://localhost:6379/0", backend="redis://localhost:6379/1")
app.conf.update(task_acks_late=True, worker_prefetch_multiplier=1)  # safer for long tasks

SENT: set[str] = set()  # use a database unique key in production

@app.task(
    bind=True,
    autoretry_for=(requests.ConnectionError, requests.Timeout),
    retry_backoff=True,          # 1s, 2s, 4s, ... with jitter
    retry_kwargs={"max_retries": 5},
)
def send_receipt(self, order_id: str, email: str) -> str:
    if order_id in SENT:                     # idempotent: safe if delivered twice
        return "already sent"
    response = requests.post("https://mail.internal/send", json={"to": email, "order": order_id}, timeout=10)
    response.raise_for_status()
    SENT.add(order_id)
    return "sent"

# Enqueue from your web app (returns immediately):
# send_receipt.delay("ord_42", "asha@example.org")
# Run a worker: celery -A tasks worker --loglevel=info
` },
    { file: "workflows.py", title: "Chains, groups, chords and periodic tasks", lang: "python", src: `from celery import chain, chord, group
from celery.schedules import crontab
from tasks import app

@app.task
def fetch_scores(student_id: int) -> int:
    return student_id * 10

@app.task
def summarise(scores: list[int]) -> dict:
    return {"count": len(scores), "average": sum(scores) / len(scores)}

@app.task
def email_report(summary: dict) -> str:
    return f"Report sent: {summary}"

# chord = run a group in parallel, then a callback with all results (fan-out/fan-in).
report = chain(chord(group(fetch_scores.s(i) for i in range(1, 6)), summarise.s()), email_report.s())

# Celery beat schedules recurring work.
app.conf.beat_schedule = {
    "weekly-report": {"task": "workflows.email_report", "schedule": crontab(hour=8, minute=0, day_of_week="mon"),
                      "args": ({"count": 0, "average": 0},)},
}

if __name__ == "__main__":
    print(report.apply_async().get(timeout=30))
` },
  ],
  "system-design": [
    { file: "url_shortener.py", title: "URL shortener core: base62 ids, cache-aside and redirects", lang: "python", src: `import string
import time

ALPHABET = string.digits + string.ascii_letters  # base62: short, URL-safe codes

def encode(n: int) -> str:
    code = ""
    while True:
        n, r = divmod(n, 62)
        code = ALPHABET[r] + code
        if n == 0:
            return code

class Shortener:
    """Write path: id -> code -> store. Read path: cache -> store -> 301/302."""

    def __init__(self) -> None:
        self.next_id = 100_000          # a distributed id service (Snowflake, DB sequence) in production
        self.store: dict[str, str] = {}  # key-value store, sharded by code
        self.cache: dict[str, tuple[str, float]] = {}

    def shorten(self, url: str) -> str:
        code = encode(self.next_id)
        self.next_id += 1
        self.store[code] = url
        return code

    def resolve(self, code: str) -> str | None:
        hit = self.cache.get(code)
        if hit and hit[1] > time.time():
            return hit[0]                          # hot links never reach the store
        url = self.store.get(code)
        if url:
            self.cache[code] = (url, time.time() + 3600)
        return url

s = Shortener()
code = s.shorten("https://docs.python.org/3/library/")
print(code, s.resolve(code))
# Scale notes: ~100:1 reads to writes -> cache + read replicas; analytics via an async queue; rate-limit creation.
` },
    { file: "rate_limiter.py", title: "Token bucket rate limiter, as asked in design rounds", lang: "python", src: `import time
from dataclasses import dataclass, field

@dataclass
class TokenBucket:
    """Allows bursts up to \`capacity\`, refilling at \`rate\` tokens per second."""
    capacity: float
    rate: float
    tokens: float = field(init=False)
    updated: float = field(default_factory=time.monotonic)

    def __post_init__(self) -> None:
        self.tokens = self.capacity

    def allow(self, cost: float = 1.0) -> bool:
        now = time.monotonic()
        self.tokens = min(self.capacity, self.tokens + (now - self.updated) * self.rate)
        self.updated = now
        if self.tokens >= cost:
            self.tokens -= cost
            return True
        return False

buckets: dict[str, TokenBucket] = {}

def allow(user_id: str) -> bool:
    bucket = buckets.setdefault(user_id, TokenBucket(capacity=5, rate=1))  # 5 burst, 1/second
    return bucket.allow()

print([allow("asha") for _ in range(7)])  # five True, then False
# Distributed version: keep tokens and timestamp in Redis, update atomically with a Lua script.
` },
  ],
  dsa: [
    { file: "patterns.py", title: "Core patterns: two pointers, sliding window, binary search", lang: "python", src: `from collections import defaultdict

def two_sum_sorted(nums: list[int], target: int) -> tuple[int, int] | None:
    """Two pointers on a sorted array: O(n) time, O(1) space."""
    lo, hi = 0, len(nums) - 1
    while lo < hi:
        total = nums[lo] + nums[hi]
        if total == target:
            return lo, hi
        lo, hi = (lo + 1, hi) if total < target else (lo, hi - 1)
    return None

def longest_unique_substring(s: str) -> int:
    """Sliding window: grow right, shrink left on a repeat. O(n)."""
    last: dict[str, int] = {}
    best = start = 0
    for i, ch in enumerate(s):
        if last.get(ch, -1) >= start:
            start = last[ch] + 1
        last[ch] = i
        best = max(best, i - start + 1)
    return best

def first_true(lo: int, hi: int, ok) -> int:
    """Binary search on the answer: smallest x in [lo, hi] with ok(x) True."""
    while lo < hi:
        mid = (lo + hi) // 2
        lo, hi = (lo, mid) if ok(mid) else (mid + 1, hi)
    return lo

def group_anagrams(words: list[str]) -> list[list[str]]:
    """Hashing: same sorted letters -> same bucket."""
    groups: dict[str, list[str]] = defaultdict(list)
    for w in words:
        groups["".join(sorted(w))].append(w)
    return list(groups.values())

assert two_sum_sorted([1, 3, 4, 6, 9], 10) == (0, 4)
assert longest_unique_substring("abcabcbb") == 3
assert first_true(1, 100, lambda x: x * x >= 50) == 8
print(group_anagrams(["eat", "tea", "tan", "ate", "nat"]))
` },
    { file: "graphs_dp.py", title: "BFS shortest path, topological sort and a DP table", lang: "python", src: `from collections import deque
from functools import lru_cache

def shortest_path(grid: list[str], start: tuple[int, int], goal: tuple[int, int]) -> int:
    """BFS on an unweighted grid: the first time we reach goal is the shortest."""
    rows, cols = len(grid), len(grid[0])
    queue, seen = deque([(start, 0)]), {start}
    while queue:
        (r, c), dist = queue.popleft()
        if (r, c) == goal:
            return dist
        for nr, nc in ((r + 1, c), (r - 1, c), (r, c + 1), (r, c - 1)):
            if 0 <= nr < rows and 0 <= nc < cols and grid[nr][nc] != "#" and (nr, nc) not in seen:
                seen.add((nr, nc))
                queue.append(((nr, nc), dist + 1))
    return -1

def course_order(n: int, prereqs: list[tuple[int, int]]) -> list[int]:
    """Kahn's algorithm: an order exists only if the graph has no cycle."""
    graph, indegree = {i: [] for i in range(n)}, [0] * n
    for course, before in prereqs:
        graph[before].append(course)
        indegree[course] += 1
    queue = deque(i for i in range(n) if indegree[i] == 0)
    order = []
    while queue:
        node = queue.popleft()
        order.append(node)
        for nxt in graph[node]:
            indegree[nxt] -= 1
            if indegree[nxt] == 0:
                queue.append(nxt)
    return order if len(order) == n else []

def coin_change(coins: list[int], amount: int) -> int:
    """DP: state = amount left; transition = try each coin; memoised top-down."""
    @lru_cache(maxsize=None)
    def best(left: int) -> float:
        if left == 0:
            return 0
        return min((best(left - c) + 1 for c in coins if c <= left), default=float("inf"))
    answer = best(amount)
    return -1 if answer == float("inf") else int(answer)

print(shortest_path(["..#", "...", "#.."], (0, 0), (2, 2)))   # 4
print(course_order(4, [(1, 0), (2, 1), (3, 2)]))               # [0, 1, 2, 3]
print(coin_change([1, 5, 10], 27))                             # 5
` },
  ],
};
