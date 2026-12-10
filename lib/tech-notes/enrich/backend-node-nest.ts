import type { EnrichPack } from "./source";

/** Node.js and NestJS: in-depth study notes for every syllabus topic (user request 2026-12-10). */
const pack: EnrichPack = {
  nodejs: {
    "Runtime, event loop and libuv": {
      n: [
        ["The runtime", ["Node.js runs JavaScript on the V8 engine outside the browser, adding modules for files, networking and processes.", "Your JavaScript runs on one main thread; libuv handles I/O and a small thread pool behind it."]],
        ["The event loop phases", ["Timers (setTimeout, setInterval), pending callbacks, poll (I/O), check (setImmediate), close callbacks.", "Between phases Node drains microtasks: process.nextTick first, then promise callbacks.", "A long synchronous task blocks every phase, so no request is served meanwhile."]],
        ["Where work runs", ["Network I/O is handled by the operating system asynchronously.", "File system, DNS lookup, crypto and zlib use libuv's thread pool (4 threads by default, UV_THREADPOOL_SIZE)."]],
        ["Interview angle", ["Explain why Node scales well for many concurrent I/O-bound connections.", "Explain why CPU-heavy work (image resizing, large JSON) must move off the main thread."]],
      ],
      tip: ["Measure event-loop delay (perf_hooks.monitorEventLoopDelay) in production.", "Avoid process.nextTick recursion: it starves I/O.", "Move CPU-heavy work to worker threads or a separate service."],
      c: [["Order of callbacks", "javascript", `setTimeout(() => console.log("timeout"), 0);
setImmediate(() => console.log("immediate"));
Promise.resolve().then(() => console.log("promise"));
process.nextTick(() => console.log("nextTick"));
console.log("sync");
// sync → nextTick → promise → then timeout and immediate
// (their order in the main module depends on timing; inside an I/O callback, immediate runs first)`]],
      q: [["What is the difference between process.nextTick and setImmediate?", "nextTick runs before the event loop continues, right after the current operation (before promise callbacks); setImmediate runs in the check phase of the next loop iteration.", "mid"],
        ["How would you find what blocks the event loop?", "Measure event-loop delay, then profile with --cpu-prof or the inspector to find long synchronous functions such as JSON.parse of huge payloads, sync crypto or regex backtracking.", "senior"]],
    },
    "Modules, streams and buffers": {
      n: [
        ["Modules", ["ES modules (import/export, \"type\": \"module\" or .mjs) are the standard; CommonJS (require) remains for older code.", "Node's built-ins use the node: prefix: import { readFile } from \"node:fs/promises\"."]],
        ["Streams", ["Readable, Writable, Duplex and Transform streams process data in chunks instead of loading it all into memory.", "pipeline() connects streams, forwards errors and cleans up.", "Backpressure: when the writer is slow, write() returns false and the reader pauses until 'drain'."]],
        ["Buffers", ["Buffer holds raw bytes; convert with toString(\"utf8\") or Buffer.from(text).", "Use streams for large files and buffers for small binary data."]],
      ],
      tip: ["Always use pipeline (or for await) rather than chained .pipe() without error handling.", "Set highWaterMark only after measuring.", "Do not concatenate large buffers in memory; stream them."],
      q: [["Why use streams for a 2 GB file upload?", "Reading it whole would use 2 GB of memory per upload; streaming processes it in small chunks with backpressure, so memory stays flat.", "basic"]],
    },
    "File system and path": {
      n: [
        ["Three APIs", ["fs/promises (async/await) for servers, callback fs for older code, fs sync methods only for start-up scripts and CLIs.", "Sync methods block the event loop for every other request."]],
        ["Paths", ["path.join and path.resolve build paths safely on every OS.", "In ES modules use import.meta.dirname (or fileURLToPath(import.meta.url)) instead of __dirname."]],
        ["Common tasks", ["readFile and writeFile for small files; createReadStream for large ones.", "mkdir with { recursive: true }; rm with { recursive: true, force: true }.", "fs.watch for change events (behaviour differs by OS)."]],
        ["Security", ["Never join user input into a path without checking it stays inside an allowed folder (path traversal)."]],
      ],
      tip: ["Write files atomically: write to a temp file, then rename.", "Handle ENOENT explicitly instead of checking existence first (avoids race conditions).", "Use path.resolve and compare prefixes to block ../ traversal."],
      c: [["Safe file serving", "javascript", `import { readFile } from "node:fs/promises";
import path from "node:path";

const ROOT = path.resolve("uploads");

export async function readUpload(name) {
  const file = path.resolve(ROOT, name);
  if (!file.startsWith(ROOT + path.sep)) throw new Error("Invalid path");  // blocks ../../etc/passwd
  try {
    return await readFile(file);
  } catch (err) {
    if (err.code === "ENOENT") return null;                                // not found
    throw err;
  }
}`]],
      m: [["Why avoid readFileSync inside a request handler?", ["It returns a Buffer", "It blocks the event loop, stalling every other request", "It cannot read text", "It is deprecated"], 1, "Synchronous I/O holds the only JavaScript thread until the disk returns."],
        ["How do you get the current file's folder in an ES module?", ["__dirname", "import.meta.dirname", "process.cwd()", "require.main"], 1, "__dirname does not exist in ES modules; import.meta.dirname does (Node 20.11+)."]],
      q: [["What is a path traversal attack and how do you stop it?", "User input like ../../secret escapes the intended folder. Resolve the full path and check it starts with the allowed root before opening it.", "mid"]],
    },
    "EventEmitter and process": {
      n: [
        ["EventEmitter", ["on(event, listener), once, emit(event, ...args) and off: the basis of streams, servers and many libraries.", "Listeners run synchronously in the order they were added.", "An 'error' event with no listener throws and can crash the process."]],
        ["The process object", ["process.env, process.argv, process.exit(code), process.exitCode.", "Signals: process.on(\"SIGTERM\", …) for graceful shutdown in containers.", "process.on(\"unhandledRejection\") and \"uncaughtException\" for last-resort logging, then exit."]],
        ["Leaks", ["MaxListenersExceededWarning (default 10) usually means listeners are added repeatedly without removal."]],
      ],
      tip: ["Always add an 'error' listener to emitters you create.", "Remove listeners when the work they belong to ends.", "Use events.once(emitter, \"ready\") to await an event."],
      c: [["Graceful shutdown", "javascript", `const server = app.listen(3000);

process.on("SIGTERM", () => {
  console.log("Shutting down…");
  server.close(async () => {          // stop accepting, finish in-flight requests
    await db.end();
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10_000).unref();   // force exit if stuck
});`]],
      m: [["What happens if an EventEmitter emits 'error' with no listener?", ["Nothing", "The error is thrown and can crash the process", "It is logged only", "It retries"], 1, "Node treats an unhandled 'error' event as an exception."],
        ["Which signal do container platforms send to stop a process?", ["SIGKILL first", "SIGTERM", "SIGHUP", "SIGINT only"], 1, "SIGTERM allows a graceful shutdown before SIGKILL after a timeout."]],
      q: [["What should you do in an uncaughtException handler?", "Log the error with context and exit; the process may be in an unknown state, so let the supervisor restart it rather than continue.", "senior"]],
    },
    "Worker threads, cluster and child processes": {
      n: [
        ["worker_threads", ["Run JavaScript in parallel threads within one process, sharing memory through SharedArrayBuffer if needed.", "Best for CPU-heavy work: image processing, compression, parsing.", "Communicate with postMessage; use a pool (piscina) rather than one thread per task."]],
        ["cluster", ["Forks several Node processes that share one server port, to use every CPU core for request handling.", "Each worker has its own memory; state must live outside (Redis, a database)."]],
        ["child_process", ["spawn or execFile runs other programs (ffmpeg, git) and streams their output.", "Never pass user input to exec through a shell: use execFile or spawn with an argument array."]],
        ["Choosing", ["CPU work inside the app: worker threads. More throughput on a multi-core machine: cluster or several containers. External tools: child processes."]],
      ],
      tip: ["Prefer several containers behind a load balancer over cluster in orchestrated environments.", "Reuse workers through a pool; starting a thread costs time.", "Set timeouts and kill stuck child processes."],
      c: [["Offload CPU work to a worker", "javascript", `// main.js
import { Worker } from "node:worker_threads";

export function resize(image) {
  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./resize-worker.js", import.meta.url), { workerData: image });
    worker.once("message", resolve);
    worker.once("error", reject);
  });
}

// resize-worker.js
import { parentPort, workerData } from "node:worker_threads";
parentPort.postMessage(heavyResize(workerData));`]],
      m: [["Which fits CPU-heavy image processing inside a Node app?", ["cluster", "worker_threads", "EventEmitter", "setImmediate"], 1, "Worker threads run the work in parallel without blocking the main event loop."],
        ["Why is exec with user input dangerous?", ["It is slow", "It runs through a shell, so input can inject commands", "It cannot return output", "It only works on Linux"], 1, "Use execFile or spawn with an argument array to avoid shell injection."]],
      q: [["Do worker threads share memory with the main thread?", "Not by default: messages are copied (structured clone). They can share memory explicitly with SharedArrayBuffer and transfer ArrayBuffers without copying.", "senior"]],
    },
    "HTTP servers, Express and production practice": {
      n: [
        ["The HTTP layer", ["node:http creates servers; frameworks (Express, Fastify, Hono) add routing, middleware and body parsing.", "Middleware runs in order: (req, res, next); error middleware takes four arguments."]],
        ["Production basics", ["Validate input, set timeouts, limit body size and return consistent error JSON.", "Structured logs (pino) with request ids; health and readiness endpoints."]],
        ["Reliability", ["Graceful shutdown on SIGTERM; run several instances behind a load balancer.", "Express 5 forwards rejected promises from async handlers to error middleware."]],
        ["Security headers", ["helmet sets common headers; configure CORS to allowed origins only; rate-limit public routes."]],
      ],
      tip: ["Never send stack traces to clients in production.", "Put a reverse proxy or CDN in front for TLS and compression.", "Fastify is a good choice when throughput and schemas matter."],
      q: [["How do you add a request id to every log line?", "Generate or read an id in middleware, store it in AsyncLocalStorage, and have the logger include it; return it in a response header too.", "senior"]],
    },
    "Security best practices": {
      n: [
        ["Input and injection", ["Validate every input with a schema; use parameterised queries, never string-built SQL.", "Avoid eval, new Function and shell commands built from input."]],
        ["Prototype pollution", ["Merging untrusted objects can set __proto__ and change every object.", "Use schema validation, Object.create(null) maps or Map, and safe merge libraries."]],
        ["Secrets and dependencies", ["Keep secrets in environment variables or a secret manager, never in code.", "Run npm audit, pin versions with a lockfile and review new dependencies."]],
        ["HTTP hardening", ["helmet headers, strict CORS, rate limiting, body size limits, HTTPS only, secure cookies."]],
      ],
      tip: ["Use the --permission model to restrict file and network access where possible.", "Hash passwords with bcrypt, scrypt or argon2, never plain hashes.", "Log security events without logging secrets or tokens."],
      c: [["Parameterised query and safe JSON merge", "javascript", `// SQL: values are sent separately, never concatenated
const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [email]);

// Reject dangerous keys before merging untrusted input
const BLOCKED = new Set(["__proto__", "constructor", "prototype"]);
function safeAssign(target, source) {
  for (const [key, value] of Object.entries(source)) {
    if (!BLOCKED.has(key)) target[key] = value;
  }
  return target;
}`]],
      m: [["Which prevents SQL injection?", ["Escaping quotes by hand", "Parameterised queries", "Using POST instead of GET", "Minifying SQL"], 1, "Parameters are sent separately from the SQL text, so input is never executed."],
        ["What does prototype pollution change?", ["One object", "Object.prototype, affecting every object", "Only arrays", "The file system"], 1, "Setting __proto__ properties adds them to the shared prototype."]],
      q: [["How do you keep dependencies safe in a Node project?", "Commit the lockfile, install with npm ci, run npm audit in CI, update regularly, review new packages and limit install scripts.", "mid"]],
    },
    "npm, package.json and semver": {
      n: [
        ["package.json", ["Declares name, version, scripts, dependencies, devDependencies and engines.", "\"type\": \"module\" makes .js files ES modules; exports controls what a package exposes."]],
        ["Semantic versioning", ["MAJOR.MINOR.PATCH: breaking, feature, fix.", "^1.2.3 allows <2.0.0; ~1.2.3 allows <1.3.0; an exact version allows only itself."]],
        ["Lockfiles", ["package-lock.json pins the exact tree; npm ci installs exactly that and fails if it does not match.", "Commit the lockfile for apps."]],
        ["Scripts", ["npm run build, npm test; pre and post hooks; npx runs package binaries."]],
      ],
      tip: ["Use npm ci in CI and Docker builds.", "Set engines to the Node version you support.", "Prefer few, well-maintained dependencies."],
      c: [["A typical package.json", "json", `{
  "name": "orders-api",
  "version": "1.4.0",
  "type": "module",
  "engines": { "node": ">=22" },
  "scripts": {
    "dev": "node --watch src/server.js",
    "test": "node --test",
    "start": "node src/server.js"
  },
  "dependencies": { "fastify": "^5.2.0" },
  "devDependencies": { "eslint": "^9.20.0" }
}`]],
      m: [["Which versions does ~1.4.2 accept?", ["1.4.2 only", ">=1.4.2 <1.5.0", ">=1.4.2 <2.0.0", "Any 1.x"], 1, "Tilde allows patch updates within the same minor version."],
        ["What does npm ci do differently from npm install?", ["It is slower", "Installs exactly the lockfile and fails on mismatch", "Updates all packages", "Skips devDependencies always"], 1, "It gives reproducible installs for CI."]],
      q: [["Should a library commit its lockfile?", "It may for its own development, but consumers ignore it; the library's package.json ranges decide what users install, so test against the ranges you declare.", "senior"]],
    },
    "Testing and debugging Node": {
      n: [
        ["Testing", ["node:test and node:assert are built in; Jest and Vitest are popular alternatives.", "Test HTTP handlers with a test client (supertest, or the framework's inject).", "Mock the network at its edge and use a real test database where possible."]],
        ["Debugging", ["node --inspect opens the Chrome DevTools debugger; breakpoints in VS Code work the same way.", "console.time and performance.now for quick timing."]],
        ["Memory leaks", ["Watch heap growth over time; take heap snapshots and compare them.", "Common causes: growing caches or maps, listeners never removed, closures holding large objects."]],
        ["Profiling", ["--cpu-prof writes a CPU profile; clinic or 0x visualise hot paths."]],
      ],
      tip: ["Run tests in parallel but isolate shared resources.", "Reproduce leaks under load in staging before changing code.", "Set a size limit and expiry on every in-memory cache."],
      c: [["A built-in test", "javascript", `import { test } from "node:test";
import assert from "node:assert/strict";
import { buildApp } from "../src/app.js";

test("GET /health returns ok", async () => {
  const app = buildApp();
  const res = await app.inject({ method: "GET", url: "/health" });   // Fastify inject, no real port
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.json(), { status: "ok" });
});`]],
      m: [["Which flag opens the debugger for a Node process?", ["--debug-brk only", "--inspect", "--trace", "--prof-process"], 1, "--inspect exposes the DevTools protocol; --inspect-brk also pauses on start."],
        ["A frequent cause of memory leaks in Node services is…", ["Using async/await", "An unbounded in-memory cache", "Using streams", "Using ES modules"], 1, "Caches without size limits or expiry grow forever."]],
      q: [["How do you test code that calls an external API?", "Wrap the call behind a small client module, intercept HTTP in tests (nock or MSW) with realistic responses, and cover success, timeout and error cases.", "mid"]],
    },
  },

  nestjs: {
    "Modules, controllers and providers": {
      n: [
        ["Modules", ["@Module({ imports, controllers, providers, exports }) groups a feature.", "Providers are private to their module unless exported; other modules import the module to use them."]],
        ["Controllers", ["Handle routes: @Controller(\"orders\") with @Get, @Post, @Param, @Body and @Query.", "Keep them thin: validate, call a service, return a result."]],
        ["Providers and DI", ["@Injectable() classes are created by Nest's container and injected through constructors.", "Default scope is a singleton; request and transient scopes exist but cost performance."]],
      ],
      tip: ["One module per feature (orders, users), not per technical layer.", "Put business logic in services, not controllers.", "Avoid circular module imports; extract shared code into its own module."],
      q: [["What happens if a module uses a provider another module does not export?", "Nest fails at start-up with a dependency resolution error: the provider must be exported by its module and that module imported.", "basic"]],
    },
    "Custom providers and dynamic modules": {
      n: [
        ["Custom providers", ["useValue: a constant or mock. useClass: choose an implementation. useFactory: build it with logic and injected dependencies. useExisting: an alias.", "Inject non-class tokens with @Inject(TOKEN)."]],
        ["Async factories", ["useFactory can be async, for example to connect to a database before the app starts.", "inject: [ConfigService] passes dependencies to the factory."]],
        ["Dynamic modules", ["Static methods such as forRoot(options) or register(options) return a module configured at import time.", "ConfigurableModuleBuilder generates forRoot and forRootAsync boilerplate."]],
      ],
      tip: ["Use Symbol or string constants for tokens and export them.", "forRoot once in the root module; forFeature in feature modules.", "Swap providers in tests with overrideProvider."],
      c: [["A factory provider with config", "typescript", `export const REDIS = Symbol("REDIS");

@Module({
  providers: [{
    provide: REDIS,
    useFactory: async (config: ConfigService) => {
      const client = createClient({ url: config.getOrThrow("REDIS_URL") });
      await client.connect();
      return client;
    },
    inject: [ConfigService],
  }],
  exports: [REDIS],
})
export class RedisModule {}

// Elsewhere
constructor(@Inject(REDIS) private readonly redis: RedisClientType) {}`]],
      m: [["Which provider type builds a value with logic and injected dependencies?", ["useValue", "useFactory", "useExisting", "useClass"], 1, "A factory function receives the injected dependencies listed in inject."],
        ["What does forRoot usually return?", ["A controller", "A dynamic module configured with options", "A guard", "A DTO"], 1, "Dynamic modules accept configuration when imported."]],
      q: [["How do you replace a real provider with a mock in a Nest test?", "Build the testing module with Test.createTestingModule and call overrideProvider(Token).useValue(mock) before compile().", "mid"]],
    },
    "Pipes, guards, interceptors and filters": {
      n: [
        ["The request pipeline", ["Middleware → guards → interceptors (before) → pipes → handler → interceptors (after) → exception filters on errors."]],
        ["Pipes", ["Transform and validate arguments: ParseIntPipe, ParseUUIDPipe, ValidationPipe."]],
        ["Guards", ["canActivate decides whether the request continues: authentication and roles.", "Read route metadata (roles) with Reflector."]],
        ["Interceptors and filters", ["Interceptors wrap the handler: logging, timing, caching, mapping responses.", "Exception filters turn errors into responses; HttpException subclasses map to status codes."]],
      ],
      tip: ["Apply ValidationPipe globally.", "Use guards for authorisation, not middleware: guards know which handler runs.", "Keep one global filter that formats every error the same way."],
      c: [["A roles guard", "typescript", `export const Roles = Reflector.createDecorator<string[]>();

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}
  canActivate(context: ExecutionContext): boolean {
    const roles = this.reflector.get(Roles, context.getHandler());
    if (!roles) return true;
    const { user } = context.switchToHttp().getRequest();
    return roles.some((role) => user?.roles?.includes(role));
  }
}

@Delete(":id") @Roles(["admin"]) @UseGuards(AuthGuard, RolesGuard)
remove(@Param("id", ParseUUIDPipe) id: string) { return this.orders.remove(id); }`]],
      q: [["Where would you measure how long each handler takes?", "In an interceptor: record the time before calling next.handle() and log when the returned observable completes.", "mid"]],
    },
    "DTOs and class-validator": {
      n: [
        ["DTOs", ["Classes that describe request bodies, with class-validator decorators: @IsEmail, @IsString, @Length, @IsOptional.", "ValidationPipe validates and (with transform: true) converts plain JSON into DTO instances."]],
        ["Key options", ["whitelist: true strips properties without decorators; forbidNonWhitelisted: true rejects them.", "transform: true converts types (\"5\" to 5 for numbers) using class-transformer."]],
        ["Reuse", ["PartialType, PickType, OmitType and IntersectionType from @nestjs/mapped-types (or @nestjs/swagger) derive update DTOs."]],
        ["Nested data", ["@ValidateNested() with @Type(() => ItemDto) validates nested objects and arrays."]],
      ],
      tip: ["Always enable whitelist to block mass assignment.", "Use PartialType for PATCH bodies.", "Return the validation messages in a consistent error format."],
      c: [["Create and update DTOs", "typescript", `export class CreateUserDto {
  @IsEmail() email!: string;
  @IsString() @Length(2, 50) name!: string;
  @IsOptional() @IsInt() @Min(13) age?: number;
}
export class UpdateUserDto extends PartialType(CreateUserDto) {}

// main.ts
app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));`]],
      m: [["What does whitelist: true do?", ["Allows all properties", "Strips properties that have no validation decorators", "Disables validation", "Logs requests"], 1, "Unknown fields are removed before the handler sees them."],
        ["Which helper makes every field of a DTO optional?", ["PickType", "PartialType", "OmitType", "IntersectionType"], 1, "PartialType derives a class with all properties optional."]],
      q: [["Why does validating nested arrays need @Type?", "class-transformer must know which class to instantiate for each element; without @Type(() => ItemDto) the items stay plain objects and their decorators never run.", "senior"]],
    },
    "Authentication with Passport and JWT": {
      n: [
        ["The pieces", ["@nestjs/passport wraps Passport strategies (local, jwt, OAuth); @nestjs/jwt signs and verifies tokens.", "A strategy's validate() returns the user, which Nest attaches to request.user."]],
        ["The flow", ["POST /auth/login checks the password (local strategy) and returns a signed JWT.", "Protected routes use AuthGuard(\"jwt\"), which verifies the token and loads the user."]],
        ["Authorisation", ["Add a roles or permissions guard after authentication.", "Check ownership in services: a user may only change their own records."]],
        ["Token hygiene", ["Short-lived access tokens plus rotating refresh tokens stored server-side (or in HttpOnly cookies)."]],
      ],
      tip: ["Never put sensitive data in a JWT payload; it is only encoded, not encrypted.", "Make authentication global and mark public routes with a @Public() decorator.", "Hash passwords with bcrypt or argon2."],
      c: [["A JWT strategy", "typescript", `@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(config: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: config.getOrThrow("JWT_SECRET"),
    });
  }
  validate(payload: { sub: string; roles: string[] }) {
    return { id: payload.sub, roles: payload.roles };   // becomes request.user
  }
}

@UseGuards(AuthGuard("jwt"))
@Get("me") me(@Req() req) { return req.user; }`]],
      m: [["What does a Passport strategy's validate() return?", ["A token", "The user object attached to request.user", "A boolean only", "The password"], 1, "Whatever validate returns becomes request.user."],
        ["Is data in a JWT payload secret?", ["Yes, it is encrypted", "No, it is only base64url-encoded and signed", "Only the email is hidden", "Only in production"], 1, "Anyone can decode the payload; the signature only prevents tampering."]],
      q: [["How do you log users out when JWTs are stateless?", "Keep access tokens short-lived and revoke refresh tokens server-side; for immediate revocation keep a denylist of token ids until they expire.", "senior"]],
    },
    "Data, config and testing in NestJS": {
      n: [
        ["Config", ["@nestjs/config loads .env files; validate them with a schema at start-up.", "Inject ConfigService and use getOrThrow for required values."]],
        ["Data", ["Use TypeORM, Prisma, MikroORM or Drizzle; wrap database access in repositories or services.", "Run migrations as a deployment step, not on application start."]],
        ["Testing", ["Unit test services with Test.createTestingModule and mocked providers.", "End-to-end test the HTTP app with supertest against a test database."]],
        ["Structure", ["Feature modules, a shared module for cross-cutting providers and a core module for global setup."]],
      ],
      tip: ["Use transactions for multi-step writes.", "Keep entity classes out of API responses; map them to response DTOs.", "Seed test databases per test run."],
      c: [["An end-to-end test", "typescript", `describe("Orders (e2e)", () => {
  let app: INestApplication;
  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PaymentsService).useValue({ charge: jest.fn().mockResolvedValue({ ok: true }) })
      .compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
  });
  afterAll(() => app.close());

  it("rejects an invalid order", () =>
    request(app.getHttpServer()).post("/orders").send({ quantity: -1 }).expect(400));
});`]],
      q: [["Why apply the same global pipes in e2e tests as in main.ts?", "createNestApplication does not run main.ts, so validation and other global setup must be applied again or the tests do not match production.", "mid"]],
    },
    "Microservices and events": {
      n: [
        ["Transports", ["@nestjs/microservices supports TCP, Redis, NATS, MQTT, RabbitMQ, Kafka and gRPC.", "A hybrid app can serve HTTP and listen to a message transport at once."]],
        ["Patterns", ["@MessagePattern: request-response; the caller uses client.send() and waits for a reply.", "@EventPattern: fire-and-forget; the caller uses client.emit() and gets no reply."]],
        ["In-process events", ["@nestjs/event-emitter (@OnEvent) decouples modules inside one app."]],
        ["Reliability", ["Make handlers idempotent; brokers can deliver twice.", "Use dead-letter queues and retries with backoff."]],
      ],
      tip: ["Prefer events for things that happened (order.created) and messages for questions (get price).", "Version message contracts.", "Add correlation ids to trace a request across services."],
      c: [["Request-response and events", "typescript", `// Pricing service
@MessagePattern({ cmd: "price" })
price(@Payload() data: { sku: string }) { return this.prices.forSku(data.sku); }

@EventPattern("order.created")
async onOrderCreated(@Payload() order: OrderCreated) { await this.stock.reserve(order); }

// Orders service
const price = await firstValueFrom(this.client.send({ cmd: "price" }, { sku }));
this.client.emit("order.created", order);`]],
      m: [["Which decorator handles fire-and-forget messages?", ["@MessagePattern", "@EventPattern", "@Get", "@Sse"], 1, "Event handlers return nothing to the sender."],
        ["Why must message handlers be idempotent?", ["For speed", "Brokers may redeliver the same message", "Nest requires it", "To use TCP"], 1, "At-least-once delivery means duplicates happen."]],
      q: [["How do you trace one user request across several Nest microservices?", "Generate a correlation id at the edge, pass it in message headers or payloads, log it everywhere and use OpenTelemetry to link spans.", "senior"]],
    },
  },
};
export default pack;
