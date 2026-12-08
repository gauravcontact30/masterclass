import { o, type ContentPack } from "../source";

/**
 * The rest of each syllabus (user request 2026-12-08): Backend & validation, Data & databases, Auth & security,
 * Testing, Workflows & jobs, CS foundations. In-depth topics live in the category files.
 */
const pack: ContentPack = {
  nodejs: [
    o("npm, package.json and semver", "Ecosystem", 4, ["dependencies vs devDependencies; lock files pin exact versions.", "Semver ^ allows minor updates, ~ patch only."], [["^1.2.3 vs ~1.2.3?", "^ accepts <2.0.0; ~ accepts <1.3.0.", "basic"]]),
    o("File system and path", "Core", 3, ["fs/promises for async file work; path.join/resolve build paths safely.", "Avoid sync APIs in request handlers."], [["Why avoid readFileSync in a server?", "It blocks the event loop for every request until the read finishes.", "basic"]]),
    o("EventEmitter and process", "Core", 3, ["EventEmitter: on/emit/once; remember to remove listeners.", "process.env, process.argv, exit codes and signals."], [["MaxListenersExceededWarning means?", "Probably a leak: listeners added repeatedly without removal.", "mid"]]),
    o("Worker threads, cluster and child processes", "Core", 4, ["worker_threads share memory via SharedArrayBuffer; cluster forks processes sharing a port.", "child_process runs other programs."], [["cluster vs worker_threads?", "cluster scales a server across CPU cores as processes; worker threads offload CPU tasks inside one process.", "mid"]]),
    o("Security best practices", "Web", 4, ["Validate input, parameterised queries, helmet headers, rate limits.", "npm audit, lock files and least-privilege tokens."], [["How do you prevent prototype pollution?", "Validate keys, avoid merging untrusted objects deeply, use Object.create(null) or Map for dictionaries.", "senior"]]),
    o("Testing and debugging Node", "Ecosystem", 3, ["node:test or Jest/Vitest; supertest for HTTP.", "--inspect for Chrome DevTools; clinic/0x for profiling."], [["Debug a memory leak in Node?", "Take heap snapshots over time with --inspect, compare retained objects, and look for growing caches or listeners.", "senior"]]),
  ],
  nestjs: [
    o("DTOs and class-validator", "Request lifecycle", 4, ["DTO classes with decorators (@IsEmail, @Length) validate bodies.", "class-transformer converts plain objects to instances."], [["What does whitelist: true do?", "Strips properties without validation decorators from incoming bodies.", "mid"]]),
    o("Authentication with Passport and JWT", "Request lifecycle", 5, ["@nestjs/passport strategies (local, jwt) plus AuthGuard.", "Roles via custom decorators and a RolesGuard reading metadata."], [["Implement role-based access in Nest.", "A @Roles() decorator sets metadata; a RolesGuard reads it with Reflector and checks request.user.roles.", "senior"]]),
    o("Custom providers and dynamic modules", "Architecture", 3, ["useValue, useClass, useFactory and injection tokens.", "forRoot/forRootAsync configure reusable modules."], [["When use useFactory?", "When a provider depends on config or async setup, like a database client built from ConfigService.", "mid"]]),
    o("Microservices and events", "Ecosystem", 3, ["@MessagePattern for request-response, @EventPattern for events.", "Transports: TCP, Redis, NATS, Kafka, RabbitMQ, gRPC."], [["MessagePattern vs EventPattern?", "MessagePattern expects a response; EventPattern is fire-and-forget.", "mid"]]),
  ],
  fastapi: [
    o("Routers and project structure", "Core", 4, ["APIRouter splits endpoints by feature with prefixes and tags.", "Keep schemas, services and DB models separate."], [["How do you organise a large FastAPI app?", "Feature routers, Pydantic schemas, service layer, dependencies module, and settings via pydantic-settings.", "mid"]]),
    o("Databases with SQLAlchemy and SQLModel", "Production", 4, ["Async SQLAlchemy sessions via a dependency; Alembic for migrations.", "SQLModel merges Pydantic and SQLAlchemy models."], [["How do you share a DB session per request?", "A yield dependency creating an AsyncSession and closing it after the response.", "mid"]]),
    o("Error handling and validation errors", "Core", 3, ["HTTPException for expected errors; exception handlers for custom types.", "422 responses come from validation errors."], [["Customise validation error responses?", "Register an exception handler for RequestValidationError.", "mid"]]),
    o("WebSockets and streaming responses", "Production", 3, ["@app.websocket endpoints; StreamingResponse for SSE or LLM tokens.", "Mind proxies' buffering and timeouts."], [["Stream LLM tokens with FastAPI?", "Return StreamingResponse(generator(), media_type=\"text/event-stream\") yielding SSE lines.", "mid"]]),
  ],
  graphql: [
    o("Subscriptions and real-time", "Server", 3, ["Subscriptions push events over WebSockets (graphql-ws) or SSE.", "Use a pub/sub backend (Redis) across instances."], [["Scaling subscriptions across servers?", "A shared pub/sub like Redis so any instance can publish events to clients connected elsewhere.", "senior"]]),
    o("Errors, nullability and schema design", "Core", 4, ["Errors return in an errors array with partial data.", "Design: nullable by default for resilience; use input types and payload types for mutations."], [["Why return payload types from mutations?", "They can include the changed object and user-facing errors, and evolve without breaking clients.", "senior"]]),
    o("Caching and persisted queries", "Ecosystem", 3, ["POST queries defeat HTTP caching; persisted queries (hashes) enable GET and CDN caching.", "Response caching per field with cache hints."], [["How do you cache GraphQL at the CDN?", "Automatic persisted queries over GET with cache-control hints from the schema.", "senior"]]),
  ],
  pydantic: [
    o("Serialisation control: aliases, computed fields, exclude", "Core", 4, ["Field(alias=...) maps external names; serialization_alias for output.", "@computed_field adds derived output; model_dump(exclude=...) hides fields."], [["Accept camelCase input but use snake_case in Python?", "model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True).", "mid"]]),
    o("Nested models, unions and discriminators", "Advanced", 4, ["Models nest naturally; lists of models validate each item.", "Discriminated unions with Field(discriminator=\"type\") pick the right model fast."], [["Why discriminated unions?", "Validation picks the variant by a tag field instead of trying each, giving faster and clearer errors.", "senior"]]),
    o("Performance and strict JSON parsing", "Advanced", 3, ["model_validate_json parses JSON directly in Rust, faster than json.loads + validate.", "Reuse TypeAdapters; avoid validators doing I/O."], [["Fastest way to validate a JSON string?", "Model.model_validate_json(raw).", "mid"]]),
  ],
  zod: [
    o("Objects: strict, passthrough, extend, pick", "Core", 4, ["z.object strips unknown keys by default; z.strictObject rejects them; z.looseObject keeps them.", ".extend, .pick, .omit, .partial reshape schemas."], [["Reject unknown keys in a payload?", "Use z.strictObject (or .strict()).", "mid"]]),
    o("Unions, discriminated unions and enums", "Core", 4, ["z.union tries options; z.discriminatedUnion uses a tag.", "z.enum([...]) for string sets; z.literal for exact values."], [["Validate an event that is 'click' or 'view' with different fields?", "z.discriminatedUnion(\"type\", [z.object({type: z.literal(\"click\"), ...}), ...]).", "mid"]]),
    o("Zod in forms, APIs and env", "Practice", 5, ["Validate API bodies, form data (z.coerce), env vars and LLM structured output with one tool.", "Error formatting: z.treeifyError, z.prettifyError, flatten."], [["Validate process.env at startup?", "Parse process.env with a Zod object schema once, export the typed result, and fail fast on errors.", "mid"]]),
    o("JSON Schema and metadata", "Advanced", 3, ["z.toJSONSchema converts schemas for OpenAPI and LLM tools.", ".meta and registries attach descriptions."], [["Why convert Zod to JSON Schema?", "Tool definitions for LLMs and OpenAPI docs need JSON Schema; one source avoids drift.", "mid"]]),
  ],
  conform: [
    o("Conform with React Router and Remix", "Advanced", 3, ["Actions receive request.formData(); parseWithZod validates and submission.reply() returns errors.", "useActionData feeds lastResult to useForm."], [["How does the same form work in Remix and Next.js?", "Both pass FormData to a server action; only the hook that returns the action result differs (useActionData vs useActionState).", "mid"]]),
    o("Validation timing and accessibility", "Core", 3, ["shouldValidate and shouldRevalidate choose onSubmit, onBlur or onInput.", "Fields get ids and aria attributes for errors automatically."], [["Why validate on blur then revalidate on input?", "Avoids nagging while typing, then gives instant feedback once a field has an error.", "mid"]]),
    o("File uploads and multi-step forms", "Advanced", 3, ["FormData carries files; schemas validate size and type.", "Multi-step forms keep state in hidden fields or per-step actions."], [["Validate an uploaded file size with Conform + Zod?", "z.instanceof(File).refine(f => f.size < 5_000_000) in the schema parsed by parseWithZod.", "mid"]]),
  ],

  numpy: [
    o("Reshaping, stacking and splitting", "Arrays", 4, ["reshape, ravel/flatten, transpose (.T), squeeze, expand_dims.", "concatenate, stack, vstack, hstack, split."], [["ravel vs flatten?", "ravel returns a view when possible; flatten always copies.", "mid"]]),
    o("Statistics and random sampling", "Computation", 3, ["mean, median, percentile, var, std, corrcoef.", "Generator methods: normal, integers, choice, shuffle with a seed."], [["Reproducible random numbers?", "rng = np.random.default_rng(seed) and draw from rng.", "basic"]]),
    o("Memory, dtypes and performance tips", "Computation", 3, ["Pick smaller dtypes (float32, int32) to halve memory.", "In-place ops (out=, +=) avoid temporaries; einsum expresses complex contractions."], [["Why might a float64 array be too slow?", "Twice the memory bandwidth of float32; downcast when precision allows.", "mid"]]),
  ],
  pandas: [
    o("Time series", "Analysis", 4, ["DatetimeIndex, resample, rolling windows, shift and diff.", "Time zones with tz_localize/tz_convert."], [["7-day moving average?", "s.rolling(\"7D\").mean() on a datetime-indexed series.", "mid"]]),
    o("apply, map and vectorisation", "Analysis", 4, ["Vectorised column operations beat apply.", "map for value lookups; np.where/select for conditions."], [["Why is apply slow?", "It calls a Python function per row; vectorised ops run in C over whole columns.", "mid"]]),
    o("Categoricals, memory and big data", "Analysis", 3, ["category dtype shrinks repeated strings; downcast numerics.", "Chunked reading (chunksize) or Polars/DuckDB for large files."], [["Reduce DataFrame memory?", "Convert low-cardinality strings to category, downcast numbers, read only needed columns.", "mid"]]),
    o("Window functions and ranking", "Analysis", 3, ["groupby().cumsum, rank, cumcount and shift emulate SQL window functions.", "nlargest per group with groupby().head after sorting."], [["Top 3 orders per customer?", "Sort by amount descending, then groupby(\"customer\").head(3).", "mid"]]),
  ],
  redis: [
    o("Transactions, Lua and distributed locks", "Operations", 4, ["MULTI/EXEC queue commands; WATCH gives optimistic locking.", "SET key value NX PX ttl implements a simple lock; Redlock for multiple nodes."], [["Implement a distributed lock safely?", "SET lock token NX PX ttl; release with a Lua script that deletes only if the token matches.", "senior"]]),
    o("Sessions, queues and counters", "Patterns", 4, ["Session store with TTL; BullMQ queues on Redis; INCR for counters.", "Expire idle keys to bound memory."], [["Why store sessions in Redis?", "Fast shared access for all app instances with automatic expiry.", "basic"]]),
    o("Redis as a vector database", "Patterns", 3, ["Redis Query Engine indexes hashes/JSON with vector fields (HNSW, FLAT).", "Combine vector KNN with filters for RAG caches."], [["What is a semantic cache?", "Store LLM responses keyed by embedding; return a cached answer when a new prompt is similar enough.", "mid"]]),
  ],
  upstash: [
    o("Pricing, limits and global databases", "Redis", 3, ["Pay per request with a free tier; set max request size and bandwidth limits.", "Global databases replicate reads to regions; writes go to the primary."], [["Global database trade-off?", "Fast reads everywhere but writes travel to the primary region, and replicas are eventually consistent.", "mid"]]),
    o("Upstash Vector and Search", "Platform", 3, ["Vector: serverless vector index with metadata filters and built-in embeddings.", "Used for RAG in serverless apps."], [["Why a serverless vector DB?", "No servers to run; pay per request; HTTP access from edge functions.", "mid"]]),
    o("Workflow: durable steps on QStash", "Platform", 3, ["serve() defines a workflow; context.run steps are retried and memoised; context.sleep pauses.", "Runs on serverless functions through HTTP callbacks."], [["Upstash Workflow vs Inngest?", "Both give durable steps over HTTP; Upstash Workflow builds on QStash, Inngest on its own event platform with flow control.", "senior"]]),
  ],
  neon: [
    o("Branching workflows for CI and previews", "Usage", 4, ["Create a branch per PR from main, run migrations, delete on merge.", "Reset a branch from its parent to refresh data."], [["How do you test migrations safely?", "Run them on a fresh branch of production data before applying to main.", "mid"]]),
    o("Autoscaling, cold starts and limits", "Core", 3, ["Compute units scale between min and max; scale-to-zero adds a cold start.", "Keep a minimum for latency-sensitive production."], [["Avoid cold starts in production?", "Disable scale-to-zero or set a minimum compute size for the production branch.", "mid"]]),
    o("Postgres features: extensions and pgvector", "Usage", 3, ["Supports extensions such as pgvector, PostGIS and pg_trgm.", "Neon Auth and the Data API add auth and HTTP access."], [["Enable vector search on Neon?", "create extension vector; add a vector column and an HNSW index.", "basic"]]),
  ],
  supabase: [
    o("Database functions, triggers and RPC", "Core", 4, ["Postgres functions callable with supabase.rpc(name, args).", "Triggers react to inserts/updates (e.g. create a profile on signup)."], [["Create a profile when a user signs up?", "A trigger on auth.users insert calling a security definer function that inserts into public.profiles.", "mid"]]),
    o("Migrations, CLI and local development", "Platform", 3, ["supabase init/start runs the stack locally; migrations live in supabase/migrations.", "supabase db push applies them; gen types creates TypeScript types."], [["Generate types for supabase-js?", "supabase gen types typescript and pass Database to createClient<Database>().", "basic"]]),
    o("Supabase with Next.js SSR", "Security", 4, ["@supabase/ssr createServerClient reads and writes auth cookies.", "Refresh sessions in proxy.ts; call getUser/getClaims on the server for verified identity."], [["getSession vs getUser on the server?", "getSession reads the cookie without verifying; getUser (or getClaims) verifies the token, so use it for authorisation.", "senior"]]),
  ],

  clerk: [
    o("Multi-factor, social logins and bot protection", "Setup", 3, ["Enable OAuth providers, passkeys, MFA (TOTP, SMS, backup codes) in the dashboard.", "Built-in bot protection and rate limits on sign-up."], [["Add Google sign-in with Clerk?", "Enable Google in the dashboard SSO connections; the prebuilt components show the button automatically.", "basic"]]),
    o("Sessions, JWTs and backend verification", "Usage", 4, ["Short-lived session JWTs refresh automatically.", "Verify tokens in other backends with Clerk's JWKS or SDK; JWT templates for third parties."], [["Call your own API with Clerk auth?", "Send getToken() as a Bearer token; the API verifies it with Clerk's backend SDK/JWKS.", "mid"]]),
    o("Customising UI and metadata", "Usage", 3, ["Appearance prop themes components; Elements builds custom flows.", "publicMetadata, privateMetadata and unsafeMetadata store user data."], [["Where store a user's plan?", "publicMetadata (readable by the frontend, writable only by the backend) or your own database.", "mid"]]),
  ],
  kinde: [
    o("Kinde with React and other frameworks", "Setup", 3, ["SDKs for React, Next.js, Node, Python and mobile.", "KindeProvider and useKindeAuth in React SPAs."], [["SPA vs Next.js SDK?", "The SPA SDK keeps tokens in the browser with PKCE; the Next.js SDK handles sessions on the server with cookies.", "mid"]]),
    o("Feature flags and billing", "Usage", 3, ["Flags per environment, organisation or user: boolean, string, integer, JSON.", "Kinde billing attaches plans to users and orgs."], [["Roll out a feature to one customer?", "Set the flag value for that organisation and check getBooleanFlag in code.", "mid"]]),
    o("Kinde with APIs and machine-to-machine", "Usage", 3, ["Register APIs to get audience-scoped access tokens.", "M2M applications use client credentials."], [["Service-to-service auth with Kinde?", "An M2M app gets a token via client credentials and calls the API, which verifies audience and scopes.", "mid"]]),
  ],
  "better-auth": [
    o("Social providers and account linking", "Plugins", 3, ["socialProviders config for Google, GitHub, Apple, Discord and more.", "Account linking connects providers to one user."], [["Same email via Google and password?", "Enable account linking with trusted providers so both accounts map to one user.", "mid"]]),
    o("Database adapters and schema", "Setup", 3, ["Adapters for Drizzle, Prisma, Kysely, MongoDB and direct Postgres/MySQL/SQLite.", "Core tables: user, session, account, verification."], [["What does the account table store?", "Linked providers per user (credential or OAuth tokens).", "mid"]]),
    o("Sessions, cookies and security", "Plugins", 4, ["Database sessions with cookie cache; secure, httpOnly cookies.", "trustedOrigins, rate limiting and CSRF checks built in."], [["Why set BETTER_AUTH_SECRET?", "It signs and encrypts cookies and tokens; a weak or missing secret breaks security.", "basic"]]),
  ],
  arcjet: [
    o("Rate limiting algorithms", "Core", 4, ["fixedWindow: simple counters; slidingWindow: smoother limits; tokenBucket: bursts with a refill rate.", "Characteristics (ip, userId, header) choose what is limited."], [["Which algorithm allows short bursts?", "Token bucket: capacity sets the burst, refill rate the sustained rate.", "mid"]]),
    o("Testing and observability", "Use cases", 3, ["DRY_RUN mode logs decisions without blocking.", "The dashboard shows decisions, reasons and IP details per request."], [["Roll out a new rule safely?", "Start in DRY_RUN, watch decisions in the dashboard, then switch to LIVE.", "basic"]]),
    o("Fingerprints, IP details and proxies", "Use cases", 3, ["Decisions include IP details (country, VPN, hosting).", "Configure trusted proxies so the client IP is correct."], [["Block VPN or hosting traffic on signup?", "Check decision.ip.isHosting() or isVpn() and deny or challenge.", "mid"]]),
  ],

  jest: [
    o("Testing async code and promises", "Basics", 4, ["await expect(promise).resolves/rejects.", "expect.assertions(n) ensures callbacks ran."], [["Test that an async function throws?", "await expect(fn()).rejects.toThrow(\"message\").", "basic"]]),
    o("Testing React with Jest", "Setup", 4, ["testEnvironment jsdom; @testing-library/jest-dom matchers in setup.", "Mock next/navigation and network in Next.js apps."], [["Why jsdom?", "It simulates the browser DOM in Node so components can render in tests.", "basic"]]),
  ],
  vitest: [
    o("Testing async code and timers", "Basics", 4, ["await expect(p).resolves / rejects.", "vi.useFakeTimers with vi.advanceTimersByTime or runAllTimers."], [["Test a debounced function?", "Fake timers, call it repeatedly, advance by the delay, and assert it ran once.", "mid"]]),
    o("Mocking with vi", "Basics", 4, ["vi.mock hoisted module mocks; vi.hoisted for shared mock variables.", "vi.spyOn and vi.useFakeTimers mirror Jest."], [["Share a mock variable with vi.mock factory?", "Create it with vi.hoisted(() => ({ fn: vi.fn() })) so it exists before the hoisted mock runs.", "senior"]]),
    o("Snapshot and inline snapshot tests", "Advanced", 3, ["toMatchSnapshot and toMatchInlineSnapshot; -u updates.", "Keep snapshots small and meaningful."], [["Inline snapshot benefit?", "The expected output lives in the test file, easy to review in PRs.", "basic"]]),
  ],
  rtl: [
    o("Accessibility-first queries in depth", "Basics", 4, ["ByRole matches implicit roles (button, link, heading) and accessible names.", "hidden: true includes hidden elements; level filters headings."], [["Why does getByRole fail on a div with onClick?", "A div has no button role; use a real <button> (good for a11y too).", "mid"]]),
    o("within, screen and debugging", "Basics", 3, ["within(container) scopes queries; screen.debug() prints the DOM.", "logRoles shows accessible roles."], [["Query a button inside one table row?", "within(screen.getByRole(\"row\", { name: /ada/i })).getByRole(\"button\", { name: /edit/i }).", "mid"]]),
    o("Testing hooks and context", "Interaction", 3, ["renderHook tests custom hooks; wrapper provides providers.", "Prefer testing hooks through components when possible."], [["Test a hook needing a provider?", "renderHook(() => useX(), { wrapper: Providers }).", "mid"]]),
  ],
  playwright: [
    o("Page Object Model and test organisation", "Advanced", 4, ["Page objects wrap locators and actions per page.", "Projects per browser/device; tags and grep to select suites."], [["Why page objects?", "Tests read as user flows and selectors change in one place.", "mid"]]),
    o("Visual, API and component testing", "Advanced", 3, ["toHaveScreenshot for visual regressions.", "request fixture for API tests; experimental component testing."], [["Make screenshot tests stable?", "Fix viewport and fonts, mask dynamic areas, disable animations, run in the same OS image.", "senior"]]),
    o("CI, parallelism and sharding", "Advanced", 3, ["fullyParallel and workers; --shard=1/4 splits across machines.", "Retries plus traces on CI."], [["Speed up a slow E2E suite?", "Parallel workers, sharding, reuse auth state, mock slow third parties, test more at lower levels.", "mid"]]),
  ],
  cypress: [
    o("Configuration and CI", "Basics", 3, ["cypress.config.ts sets baseUrl, specPattern, retries and env.", "Run headless in CI with cypress run; parallelise with Cypress Cloud."], [["Retries in Cypress?", "retries: { runMode: 2, openMode: 0 } retries failing tests in CI only.", "basic"]]),
    o("Component testing", "Advanced", 3, ["cy.mount renders components in a real browser with dev server config.", "Great for visual interaction tests."], [["Cypress component vs RTL tests?", "Cypress runs in a real browser with visual debugging; RTL runs in jsdom, faster but simulated.", "mid"]]),
    o("Flakiness and best practices", "Basics", 4, ["Avoid cy.wait(ms); wait on aliases and assertions.", "Don't share state between tests; use data-cy selectors."], [["Why avoid cy.wait(5000)?", "Fixed waits are slow and still flaky; wait for the specific request or element.", "basic"]]),
  ],

  n8n: [
    o("Credentials, webhooks and security", "Building", 3, ["Webhook auth (header, basic, JWT); validate payloads.", "Limit who can edit workflows; use external secrets for credentials."], [["Secure an n8n webhook?", "Header or JWT auth on the Webhook node, validate input, and restrict by IP or signature where possible.", "mid"]]),
    o("Sub-workflows and reuse", "Building", 3, ["Execute Workflow node calls other workflows with inputs.", "Build small reusable workflows for common tasks."], [["Why sub-workflows?", "Reuse, smaller graphs, separate error handling and testing.", "basic"]]),
  ],
  inngest: [
    o("Errors, retries and idempotency", "Basics", 4, ["Steps retry with backoff; NonRetriableError stops retries.", "Idempotency keys and event ids prevent duplicate runs."], [["Stop retrying on a permanent error?", "Throw NonRetriableError from the step.", "mid"]]),
    o("Local dev server and observability", "Basics", 3, ["npx inngest-cli dev runs a local dashboard that discovers functions.", "Inspect runs, steps, inputs and outputs; replay failed runs."], [["How do you replay failed runs after a fix?", "Use replay in the dashboard for the affected time range.", "mid"]]),
    o("Fan-out and batching", "Advanced", 3, ["One event can trigger many functions (fan-out).", "batchEvents processes events in groups."], [["Send a welcome email and start a trial job on signup?", "Two functions both triggered by user/signed.up: fan-out keeps them independent.", "mid"]]),
  ],

  "system-design": [
    o("Consistency models and transactions", "Building blocks", 4, ["Strong, eventual, causal and read-your-writes consistency.", "Isolation levels; distributed transactions via sagas instead of 2PC."], [["Saga vs two-phase commit?", "2PC locks across services (blocking, fragile); sagas run local transactions with compensating actions.", "senior"]]),
    o("API design: REST, gRPC, GraphQL, pagination", "Building blocks", 4, ["Resource-oriented REST with idempotent methods; gRPC for internal services; GraphQL for flexible clients.", "Cursor pagination for large lists; versioning strategies."], [["Why cursor over offset pagination?", "Stable under inserts and fast on large tables since it seeks by index instead of skipping rows.", "mid"]]),
    o("Classic designs: chat, feed, rate limiter, notifications", "Case studies", 5, ["Chat: WebSockets, message store per conversation, presence, fan-out.", "Feed: fan-out on write vs read; notifications: queue + workers + provider retries."], [["News feed: fan-out on write or read?", "Write for most users (precomputed timelines), read for celebrities with huge follower counts: a hybrid.", "senior"]]),
    o("Search and storage systems", "Case studies", 3, ["Inverted indexes (Elasticsearch/OpenSearch) for full-text search.", "Object storage (S3) for files, with CDN and signed URLs."], [["Design file uploads at scale?", "Presigned URLs for direct client upload to object storage, async processing via events, CDN for delivery.", "mid"]]),
    o("Designing LLM-powered systems", "Case studies", 4, ["Gateway with rate limits and model routing; RAG with vector DB; caching; evaluation and tracing.", "Queue long jobs; stream tokens to clients."], [["Design a support chatbot over company docs.", "Ingestion pipeline to a vector store, RAG service with reranking, LLM gateway with guardrails, conversation store, tracing and eval datasets, human handoff.", "senior"]]),
  ],
  dsa: [
    o("Sorting and searching", "Techniques", 5, ["Merge sort O(n log n) stable; quicksort average O(n log n); heap sort in place.", "Binary search on sorted arrays and on answer spaces."], [["Find first occurrence in a sorted array with duplicates?", "Binary search that keeps searching left when it finds the target.", "mid"]]),
    o("Tries, intervals and union-find", "Structures", 4, ["Tries for prefix search; interval problems sort by start then merge.", "Union-find with path compression for connectivity."], [["Merge overlapping intervals?", "Sort by start; extend the last merged interval while starts overlap, else append: O(n log n).", "mid"]]),
    o("Greedy algorithms", "Techniques", 4, ["Make the locally best choice when it provably leads to a global optimum.", "Examples: interval scheduling, jump game, Huffman coding."], [["How do you justify a greedy solution?", "Exchange argument: show any optimal solution can be transformed to include the greedy choice.", "senior"]]),
    o("Bit manipulation and math", "Techniques", 3, ["XOR finds the single number; x & (x-1) clears the lowest set bit.", "GCD, modular arithmetic, prime sieves."], [["Find the number appearing once when others appear twice?", "XOR all numbers: pairs cancel to 0.", "basic"]]),
    o("Interview strategy for coding rounds", "Basics", 5, ["Clarify, give examples, state brute force, optimise, code, test edge cases.", "Talk through complexity and trade-offs."], [["What to do when stuck?", "Work small examples by hand, look for a pattern (two pointers, hashing, DP), and say your reasoning aloud.", "basic"]]),
  ],
};
export default pack;
