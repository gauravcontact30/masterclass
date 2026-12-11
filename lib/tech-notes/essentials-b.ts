import type { Essentials } from "./essentials";

/*
 * Technology-wide learning content, part two: data, auth, testing, AI-assisted testing, automation and foundations.
 */
export const ESSENTIALS_B: Record<string, Essentials> = {
  numpy: {
    f: [["ndarray", "Fast, typed, n-dimensional arrays stored in contiguous memory."], ["Vectorisation", "Whole-array operations run in compiled code."], ["Broadcasting", "Operations between arrays of compatible shapes without copying."], ["Linear algebra and random", "np.linalg and the Generator API (default_rng)."]],
    r: [["View vs copy?", "Basic slicing returns a view sharing memory; fancy indexing and .copy() return copies.", 5], ["What does axis=0 mean?", "Operate down the rows (per column) for a 2-D array.", 5], ["Broadcasting rule?", "Compare shapes from the right; dimensions must be equal or 1.", 4], ["Why use default_rng?", "It's the modern, reproducible random API with better generators.", 3]],
    k: ["Replace Python loops with array operations.", "Watch dtypes: integer overflow is silent.", "Check shapes often while debugging."],
  },
  pandas: {
    f: [["DataFrame and Series", "Labelled, column-oriented tables with mixed types."], ["I/O", "read_csv, read_parquet, read_sql and many writers."], ["groupby and pivot", "Split-apply-combine aggregations and reshaping."], ["Time series", "DatetimeIndex, resample, rolling windows."]],
    r: [["loc vs iloc?", "loc selects by label; iloc by integer position.", 5], ["Why avoid chained assignment?", "df[a][b] = x may modify a copy; use df.loc[rows, col] = x.", 5], ["merge validate= does what?", "Checks key uniqueness (e.g. many_to_one) to catch row explosions.", 4], ["How do you speed up large data?", "Use proper dtypes (category), vectorised ops, Parquet, or Polars/DuckDB for bigger data.", 4]],
    k: ["Inspect with info(), describe() and value_counts() first.", "Prefer method chaining with assign for readable pipelines.", "Keep raw data unchanged; write cleaned output separately."],
  },
  redis: {
    f: [["In-memory data structures", "Strings, hashes, lists, sets, sorted sets, streams and more."], ["Expiry", "TTL on keys for caches and sessions."], ["Pub/Sub and Streams", "Messaging and durable event logs with consumer groups."], ["Persistence and replication", "RDB/AOF persistence, replicas and clustering."]],
    r: [["Why is Redis fast?", "Data is in memory and commands run on an efficient single-threaded event loop.", 5], ["Which structure for a leaderboard?", "Sorted set (ZADD, ZREVRANGE, ZRANK).", 5], ["Cache invalidation strategy?", "Cache-aside with TTL and delete-on-write.", 5], ["Why avoid KEYS in production?", "It blocks the server while scanning; use SCAN.", 4]],
    k: ["Always set a TTL on cache keys.", "Name keys with a clear prefix scheme (type:id:field).", "Plan for cache misses: Redis is not the source of truth."],
  },
  upstash: {
    f: [["Serverless Redis", "Pay-per-request Redis over HTTP, ideal for edge and serverless."], ["Rate limiting", "@upstash/ratelimit with fixed, sliding and token-bucket algorithms."], ["QStash", "HTTP-based messaging and scheduled jobs with retries."], ["Vector", "A serverless vector database for RAG."]],
    r: [["Why HTTP instead of TCP?", "Serverless functions can't keep connection pools; HTTP works per request and at the edge.", 5], ["Sliding vs fixed window?", "Sliding smooths bursts at window edges; fixed is simpler and cheaper.", 4], ["How do you batch commands?", "pipeline() sends several commands in one request.", 4], ["Where do credentials come from?", "Redis.fromEnv() reads the REST URL and token.", 3]],
    k: ["Rate-limit by user id when signed in, IP otherwise.", "Return Retry-After with 429 responses.", "Use QStash for retries instead of in-request loops."],
  },
  neon: {
    f: [["Serverless Postgres", "Compute scales to zero and autoscales; storage is separate."], ["Branching", "Copy-on-write branches of the database for previews and tests."], ["Serverless driver", "Query over HTTP or WebSockets from edge functions."], ["Connection pooling", "Built-in PgBouncer for many short-lived connections."]],
    r: [["Why branch a database?", "Test migrations and preview deployments on real data without touching production.", 5], ["When use the pooled connection string?", "For serverless apps with many short connections.", 5], ["What is cold start in Neon?", "A suspended compute takes a moment to wake; keep it on for latency-critical apps.", 4], ["Is it standard Postgres?", "Yes: extensions, SQL and drivers work as with Postgres.", 4]],
    k: ["Run every migration on a branch first.", "Use parameterised queries always.", "Index the columns you filter and sort by."],
  },
  supabase: {
    f: [["Postgres database", "A full Postgres with a REST and GraphQL API generated from your schema."], ["Auth", "Email, magic link, OAuth and phone sign-in tied to Row Level Security."], ["Storage", "File buckets with policies."], ["Realtime and Edge Functions", "Database change streams and Deno serverless functions."]],
    r: [["Why is RLS essential?", "The anon key is public; without RLS policies anyone could read or change rows.", 5], ["anon key vs service role key?", "anon respects RLS and can be public; service role bypasses RLS and must stay on the server.", 5], ["How do you scope rows to a user?", "Policies comparing auth.uid() to a user_id column.", 5], ["How do you keep types in sync?", "Generate TypeScript types from the schema with the CLI.", 4]],
    k: ["Enable RLS on every table, then add policies.", "Never ship the service role key to the browser.", "Keep schema changes in migrations."],
  },
  clerk: {
    f: [["Prebuilt UI", "SignIn, SignUp, UserButton and UserProfile components."], ["Middleware protection", "clerkMiddleware and createRouteMatcher protect routes."], ["Organisations", "Multi-tenant orgs with roles and permissions."], ["Webhooks and billing", "Sync users to your database and gate features by plan."]],
    r: [["How do you read the user on the server?", "await auth() for ids and checks; currentUser() for the full profile.", 5], ["How do you check a role?", "has({ role: 'org:admin' }) or auth.protect with a condition.", 4], ["Why sync users with webhooks?", "To keep your own database updated when users are created or changed.", 4], ["Is middleware enough for security?", "No; also check auth where data is read or changed.", 5]],
    k: ["Verify webhook signatures.", "Use orgs early if you sell to teams.", "Keep user data you own minimal."],
  },
  kinde: {
    f: [["Hosted auth", "Sign-in, sign-up, social and passwordless flows."], ["Organisations", "Multi-tenant orgs with roles and permissions."], ["Feature flags", "Boolean, string and integer flags per user or org."], ["Billing", "Plans and entitlements linked to users."]],
    r: [["How do you read the session on the server?", "getKindeServerSession() with isAuthenticated, getUser and getPermission.", 5], ["Why give flags a default?", "So the app behaves safely if a flag is missing.", 4], ["Where are auth routes handled?", "In app/api/auth/[kindeAuth]/route.ts with handleAuth().", 4], ["How do you protect pages?", "withAuth in proxy/middleware plus server checks.", 4]],
    k: ["Check permissions, not just sign-in.", "Use flags to release features gradually.", "Keep callback URLs exact per environment."],
  },
  "better-auth": {
    f: [["Framework-agnostic", "TypeScript auth that runs with your own database."], ["Built-in methods", "Email/password, social providers, magic links and passkeys."], ["Plugins", "Two-factor, organisations, admin, API keys and more."], ["Sessions", "Cookie sessions with configurable expiry and refresh."]],
    r: [["Where does user data live?", "In your own database, created by the CLI migrate command.", 5], ["How do you check a session on the server?", "auth.api.getSession({ headers }).", 5], ["What does nextCookies() do?", "Lets server actions set auth cookies in Next.js.", 3], ["How do you add 2FA?", "Add the twoFactor plugin on server and client.", 4]],
    k: ["Run the migration whenever you add plugins.", "Set a strong secret and trusted origins.", "Protect auth endpoints with rate limits."],
  },
  arcjet: {
    f: [["Shield", "Protects against common attacks such as SQL injection and XSS patterns."], ["Bot detection", "Allow or deny bots by category."], ["Rate limiting", "Fixed window, sliding window and token bucket rules."], ["Email validation and signup protection", "Block disposable or invalid emails at signup."]],
    r: [["What does DRY_RUN mode do?", "Logs decisions without blocking, to test rules safely.", 5], ["Where do you call protect()?", "In route handlers, server actions or middleware with the request.", 4], ["How do you return a rate-limit error?", "Check decision.reason.isRateLimit() and return 429.", 4], ["Why still validate input?", "Arcjet adds protection; it doesn't replace validation and auth.", 4]],
    k: ["Start rules in DRY_RUN, then switch to LIVE.", "Rate-limit expensive endpoints first.", "Log denied decisions to tune rules."],
  },
  jest: {
    f: [["Test runner", "describe/test, setup and teardown hooks, parallel workers."], ["Matchers", "toBe, toEqual, toThrow, toHaveBeenCalledWith and more."], ["Mocks", "jest.fn, jest.mock and jest.spyOn."], ["Snapshots and coverage", "toMatchSnapshot and --coverage reports."]],
    r: [["toBe vs toEqual?", "toBe checks identity (Object.is); toEqual checks deep equality.", 5], ["How do you test async code?", "Return or await the promise; use resolves/rejects.", 5], ["clearAllMocks vs resetAllMocks?", "clear resets calls; reset also removes implementations.", 4], ["How do you test timers?", "jest.useFakeTimers and advanceTimersByTime.", 4]],
    k: ["One behaviour per test with a clear name.", "Mock only what you don't own.", "Keep snapshots small and review them."],
  },
  vitest: {
    f: [["Vite-native", "Uses your Vite config, transforms and aliases."], ["Jest-compatible API", "describe, it, expect and vi mocks."], ["Fast watch mode", "Re-runs only affected tests."], ["Browser and UI modes", "Run in real browsers and inspect in a UI."]],
    r: [["vi.mock is hoisted: why does it matter?", "It runs before imports, so factory code can't use variables defined later (use vi.hoisted).", 4], ["How do you stub globals?", "vi.stubGlobal and vi.unstubAllGlobals.", 4], ["Which environment for DOM tests?", "jsdom or happy-dom in the test config.", 4], ["How do you get coverage?", "vitest run --coverage with the v8 or istanbul provider.", 3]],
    k: ["Share config with Vite to avoid drift.", "Use test.each for input tables.", "Run vitest run in CI, watch mode locally."],
  },
  rtl: {
    f: [["User-centric queries", "getByRole, getByLabelText and getByText find elements as users do."], ["user-event", "Realistic typing, clicking and keyboard interaction."], ["Async utilities", "findBy*, waitFor and waitForElementToBeRemoved."], ["jest-dom matchers", "toBeInTheDocument, toHaveTextContent, toBeDisabled."]],
    r: [["Which query is preferred?", "getByRole with an accessible name.", 5], ["getBy vs queryBy vs findBy?", "getBy throws if missing; queryBy returns null; findBy waits and returns a promise.", 5], ["Why avoid testing implementation details?", "Tests break on refactors without catching real bugs.", 4], ["Why userEvent.setup()?", "It creates a session that simulates full interactions correctly.", 3]],
    k: ["If you can't find it by role, the UI may not be accessible.", "Assert what users see, not component state.", "Avoid test ids unless nothing else works."],
  },
  playwright: {
    f: [["Cross-browser", "Chromium, Firefox and WebKit with one API."], ["Auto-waiting", "Actions wait for elements to be actionable; assertions retry."], ["Network control", "page.route to mock or modify requests."], ["Tooling", "Codegen, UI mode, trace viewer and HTML reports."]],
    r: [["Why are web-first assertions reliable?", "expect(locator) retries until the condition is met or times out.", 5], ["Preferred locators?", "getByRole, getByLabel, getByText and getByTestId.", 5], ["How do you reuse login?", "Save storageState in a setup project and load it in tests.", 4], ["How do you debug a CI failure?", "Open the trace (trace: on-first-retry) in the trace viewer.", 4]],
    k: ["Never use fixed waits.", "Isolate tests with fresh browser contexts.", "Run sharded in CI for speed."],
  },
  cypress: {
    f: [["In-browser runner", "Tests run alongside the app with time-travel snapshots."], ["Automatic retries", "Commands and assertions retry until they pass."], ["cy.intercept", "Stub or spy on network requests."], ["Component testing", "Mount components in a real browser."]],
    r: [["Why can't you use async/await with cy commands?", "Commands are queued and run later; chain with .then().", 5], ["How do you speed up logins?", "cy.session caches the session across tests.", 4], ["Best selectors?", "Dedicated data-cy or data-test attributes.", 5], ["How do you wait for a request?", "Alias with cy.intercept(...).as('x') then cy.wait('@x').", 4]],
    k: ["Reset state through APIs, not the UI.", "Avoid cy.wait(ms) with fixed times.", "Keep tests independent of order."],
  },
  selenium: {
    f: [["WebDriver", "A W3C standard API to drive real browsers."], ["Locators", "By.id, cssSelector, xpath and relative locators."], ["Waits", "Explicit waits with WebDriverWait and ExpectedConditions."], ["Grid", "Run tests in parallel across browsers and machines."]],
    r: [["Implicit vs explicit wait?", "Implicit applies globally to finds; explicit waits for a condition; don't mix them.", 5], ["What is Selenium Manager?", "Built-in driver management that downloads the right browser driver.", 4], ["What causes StaleElementReferenceException?", "The DOM changed after you found the element; find it again.", 5], ["Why Page Object Model?", "Keeps locators and actions in one place for maintainable tests.", 5]],
    k: ["Prefer ids and data-test attributes over long XPaths.", "Always quit the driver in teardown.", "Run headless in CI and capture screenshots on failure."],
  },
  "rest-assured": {
    f: [["Given-when-then DSL", "Readable request setup, call and assertions."], ["JSON/XML path", "Assert and extract values with GPath expressions."], ["Specifications", "Reusable request and response specs."], ["Serialisation", "Map JSON to POJOs or records."]],
    r: [["How do you extract a value?", ".extract().path(\"id\") or .extract().as(Class).", 5], ["How do you reuse auth headers?", "Build a RequestSpecification and use given().spec(spec).", 4], ["How do you validate a schema?", "matchesJsonSchemaInClasspath with the json-schema-validator module.", 4], ["How do you log only failures?", "enableLoggingOfRequestAndResponseIfValidationFails().", 3]],
    k: ["Test status, body, headers and error cases.", "Keep test data independent per test.", "Validate contracts with JSON Schema."],
  },
  appium: {
    f: [["Cross-platform", "One WebDriver API for Android and iOS apps."], ["Drivers", "UiAutomator2, Espresso and XCUITest drivers as plugins."], ["Inspector", "Find locators in a running app."], ["Gestures", "W3C actions and mobile: commands."]],
    r: [["Best locator strategy?", "Accessibility id: stable and cross-platform.", 5], ["What changed in Appium 2?", "Drivers and plugins are installed separately; options classes replace raw capabilities.", 4], ["Native vs hybrid contexts?", "Switch between NATIVE_APP and WEBVIEW contexts for hybrid apps.", 4], ["Why avoid XPath on mobile?", "It's slow and brittle on large view hierarchies.", 4]],
    k: ["Ask developers to add accessibility ids.", "Reset app state between tests.", "Run on real devices before release."],
  },
  junit5: {
    f: [["Jupiter API", "@Test, @BeforeEach, @AfterEach, @DisplayName and @Nested."], ["Parameterised tests", "@ParameterizedTest with CsvSource, MethodSource and ValueSource."], ["Assertions", "assertEquals, assertThrows, assertAll and assertTimeout."], ["Extensions", "Integrate Mockito, Spring and more via @ExtendWith."]],
    r: [["@BeforeEach vs @BeforeAll?", "BeforeEach runs before every test; BeforeAll once per class (static by default).", 5], ["Why assertAll?", "Reports all failing assertions together.", 4], ["How do you test exceptions?", "assertThrows returns the exception for further checks.", 5], ["What is the platform/jupiter/vintage split?", "Platform launches tests; Jupiter is the new API; Vintage runs JUnit 4 tests.", 3]],
    k: ["Name tests after behaviour.", "Use parameterised tests for input tables.", "Keep tests independent; no shared mutable state."],
  },
  pytest: {
    f: [["Plain asserts", "Assertion rewriting shows detailed failure messages."], ["Fixtures", "Reusable setup with scopes and dependency injection."], ["Parametrize", "Run a test with many inputs."], ["Plugins", "pytest-cov, pytest-xdist, pytest-mock and more."]],
    r: [["Where do shared fixtures go?", "In conftest.py; pytest finds them automatically.", 5], ["Fixture scopes?", "function (default), class, module, package and session.", 4], ["How do you test exceptions?", "with pytest.raises(Error, match=\"...\").", 5], ["How do you run tests in parallel?", "pytest -n auto with pytest-xdist.", 4]],
    k: ["Use tmp_path and monkeypatch instead of real files and env.", "Keep fixtures small and composable.", "Mark slow tests and run them separately."],
  },
  "robot-framework": {
    f: [["Keyword-driven", "Readable tests built from keywords in plain text."], ["Libraries", "SeleniumLibrary, Browser, RequestsLibrary and custom Python libraries."], ["Data-driven tests", "Test templates run the same keyword with many rows."], ["Reports", "HTML logs and reports generated after each run."]],
    r: [["How do you create a keyword?", "In a *** Keywords *** section or as a Python function in a library.", 5], ["What does Test Template do?", "Turns each test case row into a call of one keyword with arguments.", 4], ["Suite Setup vs Test Setup?", "Suite setup runs once per suite; test setup before every test.", 4], ["How do you pass variables at run time?", "robot --variable NAME:value.", 3]],
    k: ["Write keywords in business language.", "Move complex logic into Python libraries.", "Keep resource files organised by feature."],
  },
  applitools: {
    f: [["Visual AI", "Compares screenshots like a human, ignoring rendering noise."], ["Ultrafast Grid", "Render many browsers and devices in parallel from one run."], ["Match levels", "Strict, Layout, Content and Exact for different needs."], ["Root cause analysis", "Shows DOM and CSS changes behind a visual difference."]],
    r: [["What is a baseline?", "The approved image each new checkpoint is compared with.", 5], ["When use Layout match level?", "For pages with dynamic content but stable structure.", 4], ["How do you ignore dynamic areas?", "Add ignore regions in the check.", 4], ["What is a batch?", "A group of tests shown together in the dashboard.", 3]],
    k: ["Review differences before accepting new baselines.", "Check full pages and key components.", "Combine with functional assertions."],
  },
  mabl: {
    f: [["Low-code trainer", "Record tests in the browser with assertions and variables."], ["Auto-healing", "Adapts to UI changes using multiple element attributes."], ["Cloud runs and plans", "Schedule plans across environments and browsers."], ["Insights", "Performance, accessibility and visual change detection."]],
    r: [["What is a plan?", "A group of tests with schedule, environment and browser settings.", 4], ["How do you run mabl from CI?", "Use the CLI or CI integrations to trigger plans and wait for results.", 5], ["What should you do with auto-healed steps?", "Review and accept them so the test stays correct.", 4], ["How do you parameterise tests?", "Use variables and DataTables.", 4]],
    k: ["Keep flows short and reusable.", "Gate deploys on mabl results.", "Use separate environments for test data."],
  },
  testim: {
    f: [["Smart locators", "AI-weighted locators that keep working when attributes change."], ["Recorder and editor", "Record flows and add steps, validations and code."], ["Reusable groups", "Share steps such as login across tests."], ["Grid and CI", "Run in parallel on Testim or third-party grids."]],
    r: [["Why are smart locators stable?", "They score many attributes of an element, not one selector.", 5], ["How do you reuse steps?", "Create shared groups and parameterise them.", 4], ["How do you run tests in CI?", "Use the Testim CLI with a token, project and label.", 4], ["How do you handle test data?", "Parameters, data-driven runs and setup steps.", 3]],
    k: ["Name steps clearly for readable results.", "Label tests by suite (smoke, regression).", "Review locator changes after app releases."],
  },
  n8n: {
    f: [["Visual workflows", "Connect triggers and nodes on a canvas."], ["Integrations", "Hundreds of app nodes plus HTTP Request for anything else."], ["Code node", "JavaScript or Python for custom logic."], ["Self-hosting and AI", "Run on your servers; AI agent and LangChain nodes."]],
    r: [["What is an item in n8n?", "A JSON object passed between nodes; nodes run once per item by default.", 5], ["How do you handle errors?", "Error workflows, retry on fail and continue-on-fail settings.", 5], ["Where do credentials live?", "In n8n's encrypted credential store, not in node fields.", 4], ["How do you reference another node's data?", "Expressions like {{ $('Node').item.json.field }}.", 4]],
    k: ["Add an error workflow to every production workflow.", "Pin sample data while building.", "Version workflows by exporting JSON."],
  },
  inngest: {
    f: [["Durable functions", "step.run results are saved, so retries resume from the failed step."], ["Events", "Trigger functions by sending named events."], ["Flow control", "Concurrency, throttling, rate limiting, debounce and priority."], ["Sleep and wait", "step.sleep and step.waitForEvent without holding servers."]],
    r: [["Why put side effects inside step.run?", "Steps run once and are memoised; code outside steps re-runs on every retry.", 5], ["How long can a function sleep?", "Days or longer; no compute is used while sleeping.", 4], ["How do functions run in Next.js?", "Through a serve() route handler that Inngest calls.", 4], ["How do you limit load on an API?", "Concurrency or throttle settings per function or key.", 4]],
    k: ["Keep steps small and idempotent.", "Name events with a domain/verb pattern.", "Use the dev server dashboard locally."],
  },
  celery: {
    f: [["Distributed task queue", "Workers process tasks from brokers like Redis or RabbitMQ."], ["Retries", "autoretry_for, retry_backoff and max_retries."], ["Canvas", "chain, group and chord for workflows."], ["Beat", "Periodic tasks on a schedule."]],
    r: [["Why pass ids instead of objects to tasks?", "Arguments are serialised; objects get stale or fail to serialise.", 5], ["What does acks_late do?", "Acknowledges after the task finishes, so crashes cause redelivery.", 4], ["Why must tasks be idempotent?", "They can run more than once after retries or redelivery.", 5], ["How do you monitor workers?", "Flower, celery inspect and task events.", 3]],
    k: ["Set time limits on tasks.", "Use separate queues for slow and fast work.", "Don't wait for task results inside other tasks."],
  },
  "system-design": {
    f: [["Requirements and estimates", "Functional and non-functional needs, then traffic and storage maths."], ["Building blocks", "Load balancers, caches, queues, databases, CDNs and object storage."], ["Data choices", "SQL vs NoSQL, replication, sharding and indexing."], ["Reliability", "Redundancy, failover, monitoring and graceful degradation."]],
    r: [["What's the first step in a design round?", "Clarify requirements and scale before drawing anything.", 5], ["When do you add a cache?", "For read-heavy, repeatable data; plan invalidation and TTLs.", 5], ["Why use a queue?", "To decouple services, absorb spikes and retry work asynchronously.", 5], ["Vertical vs horizontal scaling?", "Bigger machine vs more machines behind a load balancer.", 4]],
    k: ["State trade-offs for every choice.", "Design for failure: everything breaks eventually.", "Keep it simple first, then scale the bottleneck."],
  },
  dsa: {
    f: [["Complexity analysis", "Big-O for time and space."], ["Core structures", "Arrays, hash maps, stacks, queues, heaps, trees and graphs."], ["Patterns", "Two pointers, sliding window, binary search, BFS/DFS, DP and greedy."], ["Problem method", "Clarify, brute force, optimise, code, test, analyse."]],
    r: [["Hash map lookup cost?", "O(1) average, O(n) worst case.", 5], ["When is binary search possible?", "When the search space is sorted or the predicate is monotonic.", 5], ["BFS vs DFS memory?", "BFS stores a level (can be wide); DFS stores a path (can be deep).", 4], ["How do you spot DP?", "Overlapping subproblems with optimal substructure.", 5]],
    k: ["Learn patterns, not individual problems.", "Always test edge cases: empty, one item, duplicates, large.", "Explain your approach before you code."],
  },
};
