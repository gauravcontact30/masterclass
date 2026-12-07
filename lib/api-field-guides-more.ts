/**
 * Field guides for eight more technologies on API Docs (user request 2026-12-07: more API detail for Redis, Upstash,
 * Jest, React Testing Library, Vitest, n8n, Inngest and System Design), in the same shape as lib/api-field-guides.ts:
 * what it is, how to think about it, the five APIs to learn first and the mistakes its own documentation warns about.
 * Short descriptions only; parameters, examples and practice stay on the member pages. Every essential names an
 * entry that exists in the technology's API library (__tests__/api-field-guides-more.test.ts checks it).
 */
import type { FieldGuide } from "./api-field-guides";

export const MORE_FIELD_GUIDES: FieldGuide[] = [
  {
    id: "redis", name: "Redis", logo: "/images/tech/redis.png", version: "8", install: "npm install redis", source: "Source: Redis documentation",
    tagline: "An in-memory data structure server: strings, hashes, sets, streams and more, in microseconds.",
    idea: "Redis keeps data in memory and gives each kind of data its own structure and commands, so a cache, a counter, a queue or a leaderboard is one command away.",
    mentalModel: [
      "Commands run one at a time, so every single command is atomic.",
      "Choose the structure by how you read the data: hashes for objects, sorted sets for rankings, streams for event logs.",
      "Any key can expire. A TTL turns Redis into a cache that cleans itself.",
      "Memory is the limit: snapshots (RDB) and the append-only file (AOF) make it durable, and eviction policies decide what goes when it fills.",
    ],
    essentials: [
      { name: "SET", summary: "Stores a string, with an expiry and only-if-absent options in the same atomic call.", signature: "SET key value EX 60 NX" },
      { name: "HSET", summary: "Sets one or more fields of a hash: an object stored under one key.", signature: "HSET user:1 name \"Asha\" plan \"pro\"" },
      { name: "ZADD", summary: "Adds members with scores to a sorted set, kept in score order for ranges and rankings.", signature: "ZADD leaderboard 120 \"asha\"" },
      { name: "EXPIRE", summary: "Gives an existing key a time to live in seconds.", signature: "EXPIRE session:42 1800" },
      { name: "SCAN", summary: "Walks the keyspace in small batches with a cursor, without blocking the server.", signature: "SCAN 0 MATCH user:* COUNT 100" },
    ],
    pitfalls: [
      "KEYS walks every key and blocks the server while it does. Use SCAN in production.",
      "SETNX followed by EXPIRE is two commands and can leave a lock that never expires. Use SET with NX and EX together.",
      "MULTI/EXEC does not roll back: if one queued command fails, the others still run.",
    ],
  },
  {
    id: "upstash", name: "Upstash", logo: "/images/brands/upstash.svg", install: "npm install @upstash/redis @upstash/ratelimit", source: "Source: Upstash documentation",
    tagline: "Serverless Redis, rate limiting, messaging and workflows over HTTP, priced per request.",
    idea: "Upstash runs Redis and messaging as services you call over HTTP, so they work from serverless and edge functions that cannot hold a database connection open.",
    mentalModel: [
      "Every Redis command is an HTTP request. Batch with a pipeline when you send several.",
      "Ratelimit keeps its counters in your Redis database; you pick the algorithm: fixed window, sliding window or token bucket.",
      "QStash delivers HTTP messages to your endpoints with retries and schedules, and signs every delivery.",
      "Workflow builds durable multi-step functions on QStash: each step's result is kept, so a retry resumes where it stopped.",
    ],
    essentials: [
      { name: "Redis.fromEnv", summary: "Creates a Redis client from the REST URL and token in the environment.", signature: "const redis = Redis.fromEnv()" },
      { name: "Ratelimit.slidingWindow", summary: "A limiter that allows a number of requests in a rolling window.", signature: "new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(10, \"10 s\") })" },
      { name: "ratelimit.limit", summary: "Counts one request for an identifier and says whether it is allowed.", signature: "const { success, remaining } = await ratelimit.limit(ip)" },
      { name: "redis.pipeline", summary: "Sends several commands in one HTTP request.", signature: "const p = redis.pipeline(); p.set(\"a\", 1); p.incr(\"b\"); await p.exec()" },
      { name: "client.publishJSON", summary: "Queues a JSON message for QStash to deliver to a URL, with retries.", signature: "await client.publishJSON({ url, body: { id } })" },
    ],
    pitfalls: [
      "Redis.fromEnv needs UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN set, or it fails at the first command.",
      "Verify every QStash delivery with its signature (Receiver) before you act on it; anyone can call a public URL.",
      "With analytics or multi-region limits, ratelimit.limit returns a pending promise: hand it to waitUntil in serverless functions so it finishes.",
    ],
  },
  {
    id: "jest", name: "Jest", logo: "/images/brands/jest.svg", version: "30", install: "npm install --save-dev jest", source: "Source: Jest documentation",
    tagline: "A JavaScript test runner with assertions, mocks, snapshots and coverage built in.",
    idea: "Jest finds your test files, runs each test in an isolated module environment, and reports what failed with a readable diff.",
    mentalModel: [
      "describe groups tests; test (or it) is one case; expect with a matcher is one assertion.",
      "Every test file gets a fresh module registry, so files do not share state.",
      "Mocks replace a function or a whole module and record how they were called.",
      "Fake timers let a test move time forward instead of waiting for it.",
    ],
    essentials: [
      { name: "test.each", summary: "Runs the same test over a table of inputs and expected outputs.", signature: "test.each([[1, 1, 2], [2, 3, 5]])(\"%i + %i\", (a, b, sum) => ...)" },
      { name: "jest.fn", summary: "Creates a mock function that records its calls and can return set values.", signature: "const onSave = jest.fn().mockResolvedValue(true)" },
      { name: "jest.mock", summary: "Replaces a module with an automatic or hand-written mock for the whole file.", signature: "jest.mock(\"./api\", () => ({ fetchUser: jest.fn() }))" },
      { name: "jest.spyOn", summary: "Wraps an existing method to watch or replace it, and can restore it.", signature: "const spy = jest.spyOn(console, \"error\").mockImplementation(() => {})" },
      { name: "jest.useFakeTimers", summary: "Replaces timers and Date so tests control time.", signature: "jest.useFakeTimers(); jest.advanceTimersByTime(1000)" },
    ],
    pitfalls: [
      "jest.mock calls are hoisted above the imports, so the factory cannot use outer variables unless their names start with mock.",
      "Return or await every promise in a test; otherwise the test ends before the assertion runs and passes by mistake.",
      "Jest 30 removed the alias matchers such as toBeCalled and toThrowError. Use toHaveBeenCalled and toThrow.",
    ],
  },
  {
    id: "rtl", name: "React Testing Library", logo: "/images/brands/testing-library.svg", version: "16", install: "npm install --save-dev @testing-library/react @testing-library/dom @testing-library/user-event", source: "Source: Testing Library documentation",
    tagline: "Test React components the way people use them: by role, label and text.",
    idea: "React Testing Library renders a component into a real DOM and has you find elements as a user or screen reader would, so tests break only when behaviour changes.",
    mentalModel: [
      "Query by what people perceive: role and accessible name first, then label, then text; test IDs last.",
      "getBy throws when nothing matches, queryBy returns null, findBy waits for the element to appear.",
      "user-event simulates whole interactions (focus, keydown, input, click), closer to a real user than fireEvent.",
      "Assert on what is on screen, not on component state or implementation details.",
    ],
    essentials: [
      { name: "render", summary: "Renders a component into a container attached to document.body.", signature: "render(<Login />)" },
      { name: "screen", summary: "Queries the whole document, so tests need not keep render's return value.", signature: "screen.getByRole(\"button\", { name: /sign in/i })" },
      { name: "getByRole", summary: "Finds an element by its accessible role and name: the preferred query.", signature: "getByRole(\"textbox\", { name: \"Email\" })" },
      { name: "findByRole", summary: "Waits for an element with a role to appear, for content that loads later.", signature: "await screen.findByRole(\"alert\")" },
      { name: "userEvent.setup", summary: "Creates a user-event instance that types, clicks and tabs like a person.", signature: "const user = userEvent.setup(); await user.click(button)" },
    ],
    pitfalls: [
      "Version 16 needs @testing-library/dom installed alongside it as a peer dependency.",
      "Call userEvent.setup() before rendering, and await every user-event call.",
      "Put only assertions inside waitFor; side effects there can run many times.",
    ],
  },
  {
    id: "vitest", name: "Vitest", logo: "/images/tech/vitest.png", install: "npm install --save-dev vitest", source: "Source: Vitest documentation",
    tagline: "A fast test runner powered by Vite, with a Jest-compatible API.",
    idea: "Vitest runs tests through the same Vite pipeline as your app, so TypeScript, JSX and your aliases work in tests with no extra setup.",
    mentalModel: [
      "The API mirrors Jest: describe, test, expect, and vi in place of jest.",
      "Tests reuse your Vite config and plugins; one config can hold several projects, such as node and browser.",
      "Watch mode reruns only the tests affected by a change, using Vite's module graph.",
      "Browser Mode runs component tests in a real browser instead of a simulated DOM.",
    ],
    essentials: [
      { name: "vi.fn", summary: "Creates a mock function that records calls and can return set values.", signature: "const handler = vi.fn(() => 42)" },
      { name: "vi.mock", summary: "Replaces a module for the test file; the call is hoisted above imports.", signature: "vi.mock(\"./db\", () => ({ query: vi.fn() }))" },
      { name: "vi.hoisted", summary: "Runs code before the hoisted vi.mock calls, so mocks can use its values.", signature: "const { query } = vi.hoisted(() => ({ query: vi.fn() }))" },
      { name: "vi.useFakeTimers", summary: "Takes over timers and Date so tests control time.", signature: "vi.useFakeTimers(); vi.advanceTimersByTime(500)" },
      { name: "expectTypeOf", summary: "Asserts on TypeScript types, checked when the tests are type-checked.", signature: "expectTypeOf(parse).returns.toEqualTypeOf<User>()" },
    ],
    pitfalls: [
      "Globals are off by default: import describe, test and expect from vitest, or set test.globals to true.",
      "vi.mock is hoisted, so a factory cannot use variables declared above it. Create them with vi.hoisted.",
      "The workspace file is deprecated. List your configurations under test.projects instead.",
    ],
  },
  {
    id: "n8n", name: "n8n", logo: "/images/tech/n8n.png", install: "npx n8n", source: "Source: n8n documentation",
    tagline: "Connect apps, APIs and AI models in visual workflows you can also code.",
    idea: "n8n builds automations from nodes on a canvas: a trigger starts the workflow, and each node does one job with the data passed to it.",
    mentalModel: [
      "Data moves between nodes as a list of items, each a JSON object; most nodes run once per item.",
      "Expressions in double braces read earlier data, such as {{ $json.email }} for the current item.",
      "The AI Agent node takes a chat model, memory and tools as sub-nodes and decides which tools to call.",
      "A workflow has a test URL while you build it and a production URL once it is active.",
    ],
    essentials: [
      { name: "Webhook", summary: "Starts a workflow when an HTTP request reaches its URL.", signature: "POST https://<host>/webhook/<path>" },
      { name: "HTTP Request", summary: "Calls any REST API, with authentication, pagination and retries.", signature: "Method: GET · URL: https://api.example.com/items" },
      { name: "Code", summary: "Runs JavaScript or Python over the items, once for all of them or once each.", signature: "return $input.all().map(item => ({ json: { ...item.json, ok: true } }))" },
      { name: "AI Agent", summary: "An agent node that reasons with a chat model and calls the tools you attach.", signature: "AI Agent ← Chat Model + Memory + Tools" },
      { name: "$json", summary: "The current item's JSON data, inside an expression.", signature: "{{ $json.customer.email }}" },
    ],
    pitfalls: [
      "A webhook's test URL works only while you listen in the editor; activate the workflow to use the production URL.",
      "The Code node's mode matters: \"Run Once for All Items\" returns a list, \"Run Once for Each Item\" returns one item.",
      "Self-hosted instances can block $env in nodes (N8N_BLOCK_ENV_ACCESS_IN_NODE); keep secrets in credentials instead.",
    ],
  },
  {
    id: "inngest", name: "Inngest", logo: "", version: "v3", install: "npm install inngest", source: "Source: Inngest documentation",
    tagline: "Durable functions for background jobs and workflows, with retries and flow control built in.",
    idea: "Inngest runs your functions in response to events or schedules, and breaks them into steps that each retry on their own, so a long job survives failures and deploys.",
    mentalModel: [
      "A function has a trigger (an event or a cron) and a handler made of steps.",
      "Each step.run result is saved; on a retry the finished steps are skipped and their saved results reused.",
      "Code outside a step runs again on every call to the function, so keep it deterministic.",
      "Flow control is configuration: concurrency, throttle, rate limit, debounce and priority.",
    ],
    essentials: [
      { name: "createFunction", summary: "Defines a function from its options, its trigger and its handler.", signature: "inngest.createFunction({ id: \"sync-user\" }, { event: \"user/created\" }, handler)" },
      { name: "step.run", summary: "Runs a piece of code as a retriable step and saves its result.", signature: "const user = await step.run(\"load-user\", () => db.user(id))" },
      { name: "step.sleep", summary: "Pauses the function for a duration without holding a server.", signature: "await step.sleep(\"wait-a-day\", \"1d\")" },
      { name: "step.waitForEvent", summary: "Pauses until a matching event arrives, or a timeout passes.", signature: "await step.waitForEvent(\"paid\", { event: \"invoice/paid\", timeout: \"3d\" })" },
      { name: "inngest.send", summary: "Sends one or more events that trigger functions.", signature: "await inngest.send({ name: \"user/created\", data: { id } })" },
    ],
    pitfalls: [
      "Give every step a unique, stable ID; changing IDs between deploys breaks runs in progress.",
      "Step results are saved as JSON, so a Date comes back as a string and class instances lose their methods.",
      "Throw NonRetriableError for failures a retry cannot fix, so the function stops instead of retrying.",
    ],
  },
  {
    id: "systemdesign", name: "System Design", logo: "/images/tech/system-design.png", install: "", source: "Source: established distributed systems practice",
    tagline: "Design systems that stay fast, available and correct as traffic grows.",
    idea: "System design is choosing components and trade-offs for a stated load: where data lives, how requests flow, and what happens when part of it fails.",
    mentalModel: [
      "Start from requirements and numbers: users, requests per second, data size, read-to-write ratio.",
      "Scale reads with caches and replicas; scale writes with partitioning (sharding) and queues.",
      "Every choice trades something: consistency against availability, latency against cost, simplicity against scale.",
      "Assume parts fail: remove single points of failure and make retries safe with idempotency.",
    ],
    essentials: [
      { name: "Load Balancer", summary: "Spreads requests across servers and stops sending to unhealthy ones.", signature: "client → load balancer → [app-1, app-2, app-3]" },
      { name: "Cache-Aside", summary: "Read from the cache first; on a miss, read the database and fill the cache.", signature: "value = cache.get(k) ?? cache.set(k, db.read(k))" },
      { name: "Sharding", summary: "Splits data across databases by a key, so each holds a part of it.", signature: "shard = hash(user_id) % N" },
      { name: "Consistent Hashing", summary: "Maps keys to nodes so adding or removing a node moves only a few keys.", signature: "node = ring.next_clockwise(hash(key))" },
      { name: "CAP Theorem", summary: "During a network partition, a system must choose consistency or availability.", signature: "partition → choose C or A" },
    ],
    pitfalls: [
      "Do not draw boxes before the requirements and rough numbers are agreed; they decide every later choice.",
      "A cache needs an invalidation plan: decide how stale data may be and when it is refreshed or removed.",
      "Retries without idempotency create duplicates. Give writes an idempotency key.",
    ],
  },
];
