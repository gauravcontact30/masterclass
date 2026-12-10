import type { EnrichPack } from "./source";

/** Redis, Upstash, Neon and Supabase: in-depth study notes for every syllabus topic (user request 2026-12-10). */
const pack: EnrichPack = {
  redis: {
    "Data structures and commands": {
      n: [
        ["Keys and strings", ["Every value lives under a key; strings hold text, numbers or bytes (up to 512 MB).", "SET with EX or PX sets an expiry; INCR and INCRBY are atomic counters."]],
        ["Collections", ["Hashes (HSET, HGETALL) for objects; lists (LPUSH, RPOP, LRANGE) for queues; sets (SADD, SISMEMBER) for unique members.", "Sorted sets (ZADD, ZRANGE, ZREVRANK) keep members ordered by score: leaderboards and time indexes."]],
        ["More types", ["Streams (append-only logs), bitmaps, HyperLogLog (approximate unique counts), geospatial indexes and JSON."]],
        ["Naming", ["Use namespaced keys such as user:42:profile, and scan with SCAN, never KEYS, in production."]],
      ],
      tip: ["Set an expiry on cache keys so memory does not grow forever.", "Avoid huge keys (very large hashes or lists); split them.", "Use pipelining to send many commands in one round trip."],
      q: [["Why is KEYS * dangerous in production?", "It scans every key in one blocking call; on a large database it freezes Redis for all clients. SCAN walks the keyspace in small batches instead.", "mid"]],
    },
    "Caching patterns and eviction": {
      n: [
        ["Cache-aside", ["Read: check the cache; on a miss load from the database and store with a TTL.", "Write: update the database, then delete (not update) the cache key."]],
        ["Other patterns", ["Write-through writes cache and database together; write-behind writes the cache first and the database later (risk of loss)."]],
        ["Eviction", ["maxmemory sets a limit; maxmemory-policy chooses what to drop: allkeys-lru, allkeys-lfu, volatile-ttl or noeviction.", "For a pure cache, allkeys-lru or allkeys-lfu is typical."]],
        ["Stampedes", ["When a hot key expires, many requests hit the database at once; use a lock, early refresh or jittered TTLs."]],
      ],
      tip: ["Add random jitter to TTLs so keys do not expire together.", "Cache serialised results, not live objects.", "Monitor hit rate; a low one means the cache is not helping."],
      c: [["Cache-aside with a TTL", "typescript", `async function getProduct(id: string) {
  const key = "product:" + id;
  const cached = await redis.get(key);
  if (cached) return JSON.parse(cached);                // hit

  const product = await db.product.findUnique({ where: { id } });   // miss
  const ttl = 300 + Math.floor(Math.random() * 60);     // jitter avoids mass expiry
  await redis.set(key, JSON.stringify(product), { EX: ttl });
  return product;
}

async function updateProduct(id: string, data: Partial<Product>) {
  await db.product.update({ where: { id }, data });
  await redis.del("product:" + id);                     // invalidate, do not rewrite
}`]],
      q: [["Why delete the cache key on update instead of writing the new value?", "Two concurrent writers could write cache values in a different order from the database writes, leaving stale data; deleting forces the next read to load the current value.", "senior"]],
    },
    "Sessions, queues and counters": {
      n: [
        ["Sessions", ["Store session data under session:<id> with a TTL; every app server reads the same store.", "Refresh the TTL on activity (sliding expiry)."]],
        ["Queues", ["Simple queues: LPUSH to add, BRPOP to wait for work.", "Reliable queues: LMOVE into a processing list, or Streams with consumer groups and acknowledgements.", "Libraries such as BullMQ add retries, delays and scheduling."]],
        ["Counters and rate limits", ["INCR is atomic, so counters never lose updates.", "Fixed window: INCR key, EXPIRE key 60 on first hit; sliding windows use sorted sets."]],
      ],
      tip: ["Never keep sessions only in one server's memory.", "Use BullMQ or Streams rather than hand-built list queues for important jobs.", "Set TTLs on counter keys."],
      c: [["A fixed-window rate limiter", "typescript", `async function allow(ip: string, limit = 100) {
  const key = "rate:" + ip + ":" + Math.floor(Date.now() / 60_000);   // one key per minute
  const [count] = await redis.multi().incr(key).expire(key, 60).exec() as [number, number];
  return count <= limit;
}`]],
      m: [["Why is INCR safe for counters under concurrency?", ["It is slow", "Each INCR is atomic in Redis", "It uses locks in the client", "It writes to disk first"], 1, "Redis runs commands one at a time, so increments never overwrite each other."],
        ["Which command waits for an item on a list?", ["LPOP", "BRPOP", "LRANGE", "LLEN"], 1, "Blocking pops wait until an item arrives or a timeout passes."]],
      q: [["How do you avoid losing a job when a worker crashes mid-task?", "Move the job to a processing list atomically (LMOVE) or read it through a Stream consumer group, and acknowledge only after success; recover unacknowledged jobs after a timeout.", "senior"]],
    },
    "Redis as a vector database": {
      n: [
        ["Vector search", ["Redis Query Engine indexes vectors stored in hashes or JSON (FT.CREATE … VECTOR with FLAT or HNSW).", "KNN queries return the nearest documents by cosine, L2 or inner product."]],
        ["Hybrid queries", ["Combine vector similarity with filters on tags, numbers or text in one query."]],
        ["Semantic caching", ["Store LLM answers with the embedding of their question; reuse an answer when a new question is close enough.", "Saves cost and latency for repeated questions."]],
        ["When to use it", ["When Redis is already in the stack and data fits in memory; a dedicated vector database suits very large collections."]],
      ],
      tip: ["Normalise embeddings when using cosine similarity.", "Tune the similarity threshold for a semantic cache carefully: too loose returns wrong answers.", "Store the model name with each vector; mixing models breaks similarity."],
      c: [["A vector index and KNN query", "bash", `FT.CREATE docs ON HASH PREFIX 1 doc: SCHEMA
  title TEXT
  category TAG
  embedding VECTOR HNSW 6 TYPE FLOAT32 DIM 1536 DISTANCE_METRIC COSINE

# Top 5 nearest documents in the "billing" category
FT.SEARCH docs "(@category:{billing})=>[KNN 5 @embedding $vec AS score]"
  PARAMS 2 vec "<1536 float32 bytes>" SORTBY score DIALECT 2`]],
      m: [["What is a semantic cache?", ["A cache keyed by exact text", "Reusing answers for questions with similar embeddings", "A cache in the browser", "A Redis backup"], 1, "Similar questions map to a stored answer even if worded differently."],
        ["Which index type gives approximate, fast vector search?", ["FLAT", "HNSW", "TAG", "TEXT"], 1, "HNSW is a graph index trading a little accuracy for speed."]],
      q: [["What risks come with a semantic cache?", "A loose threshold returns answers to different questions, and cached answers can be stale or user-specific; scope keys by user or tenant and expire them.", "senior"]],
    },
    "Persistence, pub/sub, streams and scaling": {
      n: [
        ["Persistence", ["RDB snapshots save the dataset periodically; AOF logs every write (fsync every second is typical).", "Use both for durability; a pure cache can run without persistence."]],
        ["Pub/sub and Streams", ["Pub/sub delivers messages to connected subscribers only, with no history.", "Streams (XADD, XREADGROUP, XACK) keep history, support consumer groups and replay."]],
        ["Scaling", ["Replicas serve reads and take over through Sentinel or managed failover.", "Redis Cluster shards keys across 16,384 hash slots; multi-key commands need keys in the same slot (hash tags {user42})."]],
      ],
      tip: ["Replication is asynchronous; a failover can lose the latest writes.", "Use Streams, not pub/sub, when messages must not be lost.", "Plan key design for cluster mode from the start."],
      q: [["Pub/sub or Streams for order events?", "Streams: events are stored, consumer groups share work, acknowledgements track progress and a restarted consumer can catch up. Pub/sub drops messages when no one listens.", "mid"]],
    },
    "Transactions, Lua and distributed locks": {
      n: [
        ["Transactions", ["MULTI … EXEC queues commands and runs them together without interleaving.", "WATCH key makes EXEC fail if the key changed: optimistic locking."]],
        ["Scripts", ["Lua scripts (EVAL) or Redis Functions run atomically on the server: read, decide and write in one step."]],
        ["Distributed locks", ["Acquire: SET lock:name <token> NX PX 30000 (only if absent, with expiry).", "Release: a script that deletes the key only if it still holds your token.", "Locks with expiry can still expire mid-work; protect critical writes with fencing tokens."]],
      ],
      tip: ["Keep scripts short; they block Redis while running.", "Always give locks an expiry.", "Prefer database constraints over Redis locks when correctness is critical."],
      c: [["A safe lock with token release", "typescript", `const token = crypto.randomUUID();
const ok = await redis.set("lock:report", token, { NX: true, PX: 30_000 });
if (!ok) return;                                    // someone else holds it

try {
  await buildReport();
} finally {
  // Delete only if the lock is still ours
  await redis.eval(
    "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end",
    { keys: ["lock:report"], arguments: [token] },
  );
}`]],
      m: [["What does SET key value NX PX 30000 do?", ["Always overwrites", "Sets only if the key does not exist, expiring in 30 seconds", "Deletes the key", "Sets without expiry"], 1, "NX makes the set conditional; PX adds an expiry in milliseconds."],
        ["Why release a lock with a script that checks the token?", ["Speed", "So you never delete a lock another client acquired after yours expired", "Redis requires scripts", "To log the release"], 1, "Deleting blindly could free someone else's lock."]],
      q: [["What does WATCH add to MULTI/EXEC?", "Optimistic concurrency: if a watched key changes before EXEC, the transaction is aborted and the client retries.", "mid"]],
    },
  },

  upstash: {
    "Serverless Redis over HTTP": {
      n: [
        ["Why HTTP", ["Serverless and edge functions start often and live briefly; TCP connection pools do not survive.", "Upstash exposes Redis over a REST API, so each call is a plain HTTPS request."]],
        ["The SDK", ["@upstash/redis: Redis.fromEnv() reads the URL and token; commands mirror Redis (get, set, incr, zadd).", "Pipelines and transactions batch commands into one request."]],
        ["Billing model", ["Pay per request (with fixed-price plans), so idle databases cost little."]],
      ],
      tip: ["Batch commands with a pipeline to cut round trips.", "Put the database in the same region as your functions.", "Keep the REST token secret; use read-only tokens where possible."],
      q: [["Why not use a normal TCP Redis client from an edge function?", "Edge runtimes may not allow raw TCP and functions are short-lived, so connections cannot be reused; HTTP works everywhere with no connection setup.", "mid"]],
    },
    "Pricing, limits and global databases": {
      n: [
        ["Plans", ["Pay-as-you-go charges per command and storage; fixed plans give a monthly price with limits.", "Check limits on request size, maximum database size and commands per second for your plan."]],
        ["Global databases", ["A primary region handles writes; read regions replicate data close to users.", "Reads are fast everywhere; writes travel to the primary, and replicas are eventually consistent."]],
        ["Cost control", ["Avoid commands in tight loops; use pipelines, TTLs and smaller values."]],
      ],
      tip: ["Estimate commands per request before choosing a plan.", "Use global replication only for read-heavy data.", "Set budget alerts in the console."],
      c: [["Counting commands with a pipeline", "typescript", `import { Redis } from "@upstash/redis";
const redis = Redis.fromEnv();

// One HTTP request instead of three
const p = redis.pipeline();
p.incr("views:home");
p.zincrby("popular", 1, "home");
p.expire("views:home", 86_400);
const [views] = await p.exec<[number, number, number]>();`]],
      m: [["Where do writes go in an Upstash global database?", ["To every region at once", "To the primary region", "To the nearest read region", "Nowhere, it is read-only"], 1, "Replicas serve reads; writes are applied in the primary and replicated."],
        ["Why use a pipeline with Upstash?", ["It is required", "Several commands share one HTTP request, cutting latency and requests", "It enables transactions only", "It encrypts data"], 1, "Each separate command would be its own round trip."]],
      q: [["What can go wrong reading from a global replica right after a write?", "Replication lag: the replica may not have the write yet, so the user sees old data; read from the primary for read-your-own-writes paths.", "senior"]],
    },
    "Ratelimit, QStash and Workflow": {
      n: [
        ["Ratelimit", ["@upstash/ratelimit offers fixed window, sliding window and token bucket algorithms on Upstash Redis.", "ratelimit.limit(identifier) returns success, remaining and reset for headers."]],
        ["QStash", ["An HTTP message queue: publish a message to a URL and QStash delivers it with retries.", "Supports delays, schedules (cron) and signature verification on the receiver."]],
        ["Workflow", ["Builds durable multi-step functions on QStash: each step's result is stored and failed steps retry."]],
      ],
      tip: ["Rate-limit by user id when signed in and by IP otherwise.", "Always verify QStash signatures in the receiving endpoint.", "Make receivers idempotent; deliveries can repeat."],
      q: [["Which rate-limit algorithm smooths bursts best?", "Sliding window or token bucket: a fixed window allows a burst at the edge of two windows, while sliding windows and token buckets spread allowance evenly.", "mid"]],
    },
    "Upstash Vector and Search": {
      n: [
        ["Upstash Vector", ["A serverless vector database over HTTP: upsert vectors with metadata, then query by similarity.", "Can embed text for you with a built-in embedding model, or accept your own vectors."]],
        ["Querying", ["index.query({ data or vector, topK, includeMetadata, filter }) returns the nearest items with scores.", "Metadata filters narrow results (category = 'billing')."]],
        ["Uses", ["Retrieval for RAG, semantic search, recommendations and semantic caching, priced per request."]],
      ],
      tip: ["Pick the dimension and metric to match your embedding model.", "Store a short text and the source id in metadata for showing results.", "Use namespaces to separate tenants or environments."],
      c: [["Upsert and query", "typescript", `import { Index } from "@upstash/vector";
const index = Index.fromEnv();

await index.upsert([
  { id: "doc-1", data: "How to reset your password", metadata: { category: "account" } },
  { id: "doc-2", data: "Refunds take 5 to 7 days", metadata: { category: "billing" } },
]);

const results = await index.query({
  data: "I want my money back",
  topK: 3,
  includeMetadata: true,
  filter: "category = 'billing'",
});`]],
      m: [["What does topK control?", ["The embedding size", "How many nearest results are returned", "The similarity threshold", "The number of namespaces"], 1, "It returns the K most similar items."],
        ["Why use a serverless vector database for a small app?", ["It is always faster", "No servers to run and you pay per request", "It needs no embeddings", "It replaces Postgres"], 1, "It suits spiky or low traffic without fixed infrastructure."]],
      q: [["How would you keep tenants' documents apart in a vector index?", "Use a namespace per tenant (or a tenant filter on every query) and enforce it on the server, never from client input.", "mid"]],
    },
    "Workflow: durable steps on QStash": {
      n: [
        ["The model", ["A workflow is an HTTP endpoint; each context.run(\"step\", fn) runs once and its result is saved.", "On retry or resume, completed steps are skipped and their saved results reused."]],
        ["Waiting", ["context.sleep(\"name\", seconds) or sleepUntil pauses without holding a server.", "context.waitForEvent waits for an external notification; context.call makes long HTTP calls."]],
        ["When it fits", ["Onboarding sequences, multi-step AI pipelines, payment follow-ups: work that outlives one request."]],
      ],
      tip: ["Keep non-deterministic work inside steps so replays are consistent.", "Give steps stable, unique names.", "Keep step results small; they are stored."],
      c: [["An onboarding workflow", "typescript", `import { serve } from "@upstash/workflow/nextjs";

export const { POST } = serve<{ userId: string }>(async (context) => {
  const { userId } = context.requestPayload;

  await context.run("send-welcome", () => sendEmail(userId, "welcome"));
  await context.sleep("wait-3-days", 3 * 24 * 60 * 60);

  const active = await context.run("check-activity", () => isActive(userId));
  if (!active) await context.run("send-nudge", () => sendEmail(userId, "nudge"));
});`]],
      m: [["What happens to completed steps when a workflow retries?", ["They run again", "They are skipped and their saved results reused", "The workflow restarts from zero", "They are deleted"], 1, "Durable execution replays from stored results."],
        ["Why put a random value inside context.run?", ["It is faster", "So the value is saved and stays the same on replays", "It is required by QStash", "To encrypt it"], 1, "Code outside steps runs again on every replay."]],
      q: [["Upstash Workflow or a cron job for a 3-day email sequence?", "Workflow: each user gets their own durable timeline with sleeps and retries, while a cron job must scan and track state for every user itself.", "mid"]],
    },
  },

  neon: {
    "Serverless Postgres architecture": {
      n: [
        ["Separated storage and compute", ["Storage keeps the data and its history; compute endpoints run Postgres and can start, stop and scale independently.", "Several computes (read replicas) can read the same storage."]],
        ["Branches", ["A branch is a copy-on-write copy of the database at a point in time, created in seconds without copying data.", "Changes on a branch do not affect its parent."]],
        ["Point-in-time restore", ["History lets you restore or branch from any moment within the retention window."]],
      ],
      tip: ["Use a branch per developer or pull request instead of a shared dev database.", "Keep the main branch for production only.", "Set history retention to match your recovery needs."],
      q: [["Why are Neon branches cheap to create?", "They are copy-on-write: a branch points to the parent's existing data and stores only the changes made on it.", "mid"]],
    },
    "Autoscaling, cold starts and limits": {
      n: [
        ["Autoscaling", ["Compute scales between a minimum and maximum size (compute units) with load."]],
        ["Scale to zero", ["An idle compute suspends after a few minutes (5 by default) and wakes on the next connection.", "Waking adds a short delay (a cold start, typically a few hundred milliseconds)."]],
        ["Avoiding cold starts", ["Disable scale to zero for production, or set a minimum compute size.", "Use retries with short timeouts in clients."]],
        ["Limits", ["Plans limit compute hours, storage, branches and connections; pooling raises the connection limit."]],
      ],
      tip: ["Keep scale to zero for development and preview branches to save cost.", "Set the minimum compute high enough for production's steady load.", "Monitor connection counts and query latency."],
      c: [["Tolerating a wake-up", "typescript", `import { neon } from "@neondatabase/serverless";
const sql = neon(process.env.DATABASE_URL!);

async function queryWithRetry<T>(run: () => Promise<T>, attempts = 3): Promise<T> {
  for (let i = 1; ; i++) {
    try { return await run(); }
    catch (err) { if (i >= attempts) throw err; await new Promise((r) => setTimeout(r, 200 * i)); }
  }
}

const users = await queryWithRetry(() => sql\`select id, name from users limit 10\`);`]],
      m: [["What happens to an idle compute with scale to zero?", ["It is deleted", "It suspends and wakes on the next connection", "Its data is lost", "It moves region"], 1, "Storage stays; only compute stops."],
        ["How do you avoid cold starts in production?", ["Use more branches", "Disable scale to zero or keep a minimum compute running", "Use the HTTP driver", "Turn off pooling"], 1, "A compute that never suspends never needs to wake."]],
      q: [["Why can scale to zero be fine for preview environments?", "They are used rarely and briefly, so saving compute matters more than a sub-second delay on the first query.", "basic"]],
    },
    "Drivers, pooling and integrations": {
      n: [
        ["Drivers", ["Any Postgres driver works over TCP (pg, psycopg, Prisma, Drizzle).", "@neondatabase/serverless adds HTTP queries (neon()) and WebSockets (Pool) for edge and serverless runtimes."]],
        ["Pooling", ["The pooled connection string (-pooler in the host) goes through PgBouncer in transaction mode, allowing thousands of client connections.", "Use the direct string for migrations and session features (prepared statements, LISTEN)."]],
        ["Integrations", ["ORMs (Prisma, Drizzle), hosting platforms with preview-branch integrations and the Neon CLI."]],
      ],
      tip: ["Use the HTTP driver for single queries in edge functions.", "Use pooled connections for app traffic and direct ones for migrations.", "Keep connection strings in environment variables."],
      q: [["Why must migrations use the direct connection rather than the pooler?", "Transaction-mode pooling does not keep session state between transactions, which breaks some migration tools' locks and prepared statements.", "senior"]],
    },
    "Branching workflows for CI and previews": {
      n: [
        ["Preview branches", ["Create a branch for each pull request, run migrations on it and point the preview deployment at it.", "Delete the branch when the pull request closes."]],
        ["CI", ["Tests run against a fresh branch of production-like data (anonymised), then the branch is deleted."]],
        ["Safe migrations", ["Apply migrations to a branch of production first to measure time and catch errors, then to production."]],
        ["Resetting", ["Reset a branch to its parent to start over with current data."]],
      ],
      tip: ["Anonymise personal data before branching for developers.", "Automate branch create and delete in CI.", "Name branches after the pull request."],
      c: [["Branch per pull request in CI", "bash", `# Create a branch for this pull request and get its connection string
neon branches create --name "pr-$PR_NUMBER" --parent main
DATABASE_URL=$(neon connection-string "pr-$PR_NUMBER" --pooled)

npx prisma migrate deploy          # migrate the branch, not production
npm test

# When the pull request closes
neon branches delete "pr-$PR_NUMBER"`]],
      m: [["Why test migrations on a branch of production first?", ["Branches are faster", "You see real timing and errors without touching production", "Production cannot run migrations", "It is required by Postgres"], 1, "The branch has the same data and schema."],
        ["When should a preview branch be deleted?", ["Never", "When its pull request closes", "Every hour", "Before tests"], 1, "Cleaning up keeps costs and limits under control."]],
      q: [["How do you give developers realistic data without exposing personal data?", "Branch from an anonymised copy (masking or replacing personal fields) rather than raw production, and restrict who can branch production.", "senior"]],
    },
    "Postgres features: extensions and pgvector": {
      n: [
        ["Extensions", ["Neon supports many Postgres extensions: pgvector, PostGIS, pg_trgm, uuid-ossp and more.", "Enable one per database with CREATE EXTENSION."]],
        ["pgvector", ["The vector(n) column type stores embeddings; operators <-> (L2), <=> (cosine) and <#> (inner product) compare them.", "HNSW or IVFFlat indexes make nearest-neighbour search fast."]],
        ["Hybrid search", ["Combine vector similarity with SQL filters and full-text search (tsvector) in one query."]],
      ],
      tip: ["Create the vector index after loading data for faster builds.", "Use the same distance operator as the index's operator class.", "Store embeddings next to the rows they describe."],
      c: [["Vector search in Postgres", "text", `CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE documents (
  id bigserial PRIMARY KEY,
  content text,
  embedding vector(1536)
);
CREATE INDEX ON documents USING hnsw (embedding vector_cosine_ops);

-- 5 nearest documents to a query embedding
SELECT id, content, 1 - (embedding <=> $1) AS similarity
FROM documents
ORDER BY embedding <=> $1
LIMIT 5;`]],
      m: [["Which pgvector operator measures cosine distance?", ["<->", "<=>", "<#>", "@@"], 1, "<=> is cosine distance; <-> is L2; <#> is negative inner product."],
        ["What makes vector search fast on large tables?", ["A B-tree index", "An HNSW or IVFFlat index", "VACUUM", "A foreign key"], 1, "Approximate nearest-neighbour indexes avoid scanning every row."]],
      q: [["Why keep vectors in Postgres instead of a separate vector database?", "One system: joins and filters with your data, transactions, backups and permissions together; a dedicated store suits very large or specialised workloads.", "mid"]],
    },
  },

  supabase: {
    "Supabase platform and the client": {
      n: [
        ["The platform", ["A Postgres database with auth, storage, realtime, edge functions and auto-generated APIs (PostgREST).", "Every project is a real Postgres database you can query with SQL."]],
        ["The client", ["createClient(url, publishable key) gives supabase.from(table).select(), insert, update, delete and rpc.", "Queries go through the API and are filtered by Row Level Security."]],
        ["Keys", ["The publishable (anon) key is safe in the browser only because RLS protects tables.", "The secret (service role) key bypasses RLS and must stay on the server."]],
      ],
      tip: ["Enable RLS on every table in an exposed schema.", "Never ship the service role key to the browser.", "Select only the columns you need."],
      q: [["Why is it safe to put the anon key in a browser app?", "It only grants what RLS policies allow for the anon or authenticated roles; with RLS on every table, the key alone cannot read or change other users' data.", "mid"]],
    },
    "Database functions, triggers and RPC": {
      n: [
        ["Functions", ["Postgres functions (SQL or PL/pgSQL) run logic next to the data; call them from the client with supabase.rpc(\"name\", args).", "security invoker (default) runs with the caller's permissions; security definer runs with the owner's, so use it carefully."]],
        ["Triggers", ["Run a function automatically on insert, update or delete.", "A common one creates a profile row when a user signs up (on auth.users)."]],
        ["When to use them", ["Multi-step writes that must be atomic, aggregates and checks best done in the database."]],
      ],
      tip: ["Set search_path = '' in security definer functions and use schema-qualified names.", "Keep business rules in one place: the database or the API, not both.", "Test functions with real RLS roles."],
      c: [["Create a profile on sign-up", "text", `create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text
);

create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name)
  values (new.id, new.raw_user_meta_data ->> 'name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();`]],
      m: [["How does the client call a Postgres function?", ["supabase.from(\"fn\")", "supabase.rpc(\"fn\", args)", "supabase.call(\"fn\")", "It cannot"], 1, "rpc calls the function through the API."],
        ["Why is security definer risky?", ["It is slow", "It runs with the owner's rights, bypassing the caller's limits", "It disables triggers", "It cannot return rows"], 1, "Keep such functions small, set search_path and validate inputs."]],
      q: [["When would you use an RPC function instead of several client queries?", "When the steps must succeed or fail together, or when logic needs data the user cannot read directly: one function runs atomically in the database.", "mid"]],
    },
    "Row Level Security and auth": {
      n: [
        ["RLS", ["alter table … enable row level security; then policies decide which rows each role can select, insert, update or delete.", "using (…) filters existing rows; with check (…) validates new or changed rows."]],
        ["Auth helpers", ["auth.uid() returns the signed-in user's id; auth.jwt() exposes claims such as roles.", "Policies like using ((select auth.uid()) = user_id) scope rows to their owner."]],
        ["Performance", ["Wrap auth.uid() in (select …) so it is evaluated once per query, and index columns used in policies."]],
      ],
      tip: ["Write separate policies per operation for clarity.", "Test policies as different users, including anonymous.", "Do not store roles in user-editable metadata."],
      q: [["What is the difference between using and with check in a policy?", "using decides which existing rows are visible or changeable; with check validates the row values being inserted or written, such as forcing user_id to the caller's id.", "senior"]],
    },
    "Supabase with Next.js SSR": {
      n: [
        ["@supabase/ssr", ["createServerClient reads and writes the auth session in cookies, for Server Components, Server Actions and route handlers.", "createBrowserClient for Client Components."]],
        ["Refreshing sessions", ["A proxy (middleware) step refreshes expired tokens and writes updated cookies on each request."]],
        ["Trusting the user", ["On the server, verify the user with supabase.auth.getUser() (a call to Supabase Auth) or getClaims() (verifies the JWT signature).", "getSession() reads the cookie without verifying it, so do not use it alone for authorisation on the server."]],
      ],
      tip: ["Create a new server client per request.", "Protect pages by checking the verified user, not just a cookie's presence.", "Keep RLS as the final guard regardless of checks in Next.js."],
      c: [["A server client with cookies", "typescript", `import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();
  return createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (list) => { try { list.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); } catch { /* called from a Server Component */ } },
    },
  });
}

// In a Server Component
const supabase = await createClient();
const { data: { user } } = await supabase.auth.getUser();   // verified with Supabase Auth`]],
      m: [["Why not trust getSession() alone on the server?", ["It is slow", "It reads the cookie without verifying it with Supabase Auth", "It only works in the browser", "It returns no user id"], 1, "A tampered cookie could pass; getUser or getClaims verifies it."],
        ["Which package provides cookie-based Supabase clients for SSR?", ["@supabase/auth-helpers only", "@supabase/ssr", "supabase-js/server", "@supabase/next"], 1, "@supabase/ssr is the current package for server-side rendering."]],
      q: [["Why refresh the session in proxy?", "Server Components cannot write cookies, so proxy refreshes expired access tokens and sets the new cookies before rendering.", "senior"]],
    },
    "Storage, realtime, edge functions and vectors": {
      n: [
        ["Storage", ["Buckets hold files; access is controlled by RLS policies on storage.objects.", "Public buckets serve files by URL; private ones use signed URLs with an expiry."]],
        ["Realtime", ["Postgres Changes stream inserts, updates and deletes (respecting RLS).", "Broadcast sends low-latency messages between clients; Presence tracks who is online."]],
        ["Edge functions", ["TypeScript functions on Deno at the edge, for webhooks, third-party APIs and secrets."]],
        ["Vectors", ["pgvector in the same database for embeddings and similarity search."]],
      ],
      tip: ["Use Broadcast for high-frequency events like cursors instead of database writes.", "Keep secrets in edge function environment variables.", "Set file size and type limits on buckets."],
      q: [["Postgres Changes or Broadcast for live cursor positions?", "Broadcast: cursors change many times a second and need no storage; writing them to a table for Postgres Changes would be slow and costly.", "mid"]],
    },
    "Migrations, CLI and local development": {
      n: [
        ["Local stack", ["supabase init and supabase start run Postgres, auth, storage and the dashboard locally in Docker."]],
        ["Migrations", ["supabase migration new name creates a SQL file; supabase db diff can generate one from local changes.", "supabase db reset rebuilds the local database from migrations and seed.sql.", "supabase db push applies migrations to a linked remote project."]],
        ["Types", ["supabase gen types typescript generates database types for supabase-js, so queries are typed."]],
      ],
      tip: ["Commit migrations and run them in CI, not by hand in the dashboard.", "Regenerate types after every migration.", "Keep seed data small and free of personal data."],
      c: [["Local development loop", "bash", `supabase start                                   # local Postgres, auth, storage
supabase migration new add_projects              # write SQL in the new file
supabase db reset                                # rebuild from migrations + seed.sql
supabase gen types typescript --local > src/database.types.ts
supabase link --project-ref <ref>
supabase db push                                 # apply migrations to the remote project`]],
      m: [["Which command rebuilds the local database from migrations?", ["supabase start", "supabase db reset", "supabase db push", "supabase link"], 1, "db reset drops and recreates it from migrations and seed."],
        ["Why generate types?", ["To speed up Postgres", "So supabase-js queries and results are typed from the schema", "To create migrations", "To seed data"], 1, "Typed tables catch column typos at build time."]],
      q: [["Why avoid changing production schema in the dashboard?", "The change is not in version control, other environments drift and it cannot be reviewed or replayed; write a migration instead.", "basic"]],
    },
  },
};
export default pack;
