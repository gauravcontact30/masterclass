import type { EnrichPack } from "./source";

/** CS foundations: every topic of system design and DSA (user request 2026-12-10). */
const pack: EnrichPack = {
  "system-design": {
    "Approach to a design interview": {
      n: [
        ["1. Requirements (5 minutes)", ["Functional: the 3–5 features in scope (\"shorten a URL, redirect, see click counts\").", "Non-functional: scale, latency, availability vs consistency, durability, cost; say what is out of scope."]],
        ["2. Estimates (3 minutes)", ["Daily users → requests per second (1 million per day ≈ 12 per second; peak ×2–5).", "Storage per item × items per day × retention; read:write ratio decides caching and replicas."]],
        ["3. API and data model", ["List the main endpoints or events and the core entities with their keys.", "The access pattern (by id, by user, by time) chooses the database and indexes."]],
        ["4. High-level design, then deep dives", ["Draw clients, load balancer, services, cache, database, queue, object storage.", "Pick 2–3 hard parts (hot keys, fan-out, consistency) and discuss trade-offs and failures; finish with monitoring and scaling next steps."]],
      ],
      tip: ["Drive the conversation: state assumptions and check them with the interviewer.", "Name trade-offs explicitly (\"I choose eventual consistency here because…\").", "Keep numbers round; the point is orders of magnitude."],
      c: [["Back-of-the-envelope cheat sheet", "text", `Seconds per day        ≈ 86,400  (≈ 10^5)
1M requests/day        ≈ 12 RPS   (peak ≈ 3x → ~40 RPS)
100M requests/day      ≈ 1,200 RPS
1 KB x 100M items      ≈ 100 GB
Read from memory 1 MB  ≈ 0.01 ms    SSD random read ≈ 0.1 ms
Same-region round trip ≈ 0.5 ms     Cross-continent ≈ 100–150 ms
Availability 99.9%     ≈ 8.8 h/year down   99.99% ≈ 53 min/year`]],
      q: [["How do you decide what to deep-dive into?", "Pick the parts that are hardest at the stated scale or most likely to fail: the hot path (redirects), data growth (sharding), consistency-sensitive flows (payments), and ask the interviewer which they care about.", "mid"]],
    },
    "Scaling: load balancing, caching, CDNs": {
      n: [
        ["Load balancing", ["L4 (TCP) balancers are fast; L7 (HTTP) can route by path, header or cookie and terminate TLS.", "Algorithms: round robin, least connections, consistent hashing for sticky data; health checks remove bad nodes."]],
        ["Caching patterns", ["Cache-aside: read cache, on miss read DB and fill cache (most common).", "Write-through writes both; write-back writes cache first (fast, risk of loss).", "Invalidate on write or use short TTLs; protect against stampedes with locks or request coalescing."]],
        ["CDNs and edge", ["Cache static assets and cacheable pages near users; use versioned file names for long TTLs.", "Edge functions can personalise or authenticate before the origin."]],
      ],
      tip: ["Cache only data that tolerates being slightly stale, or invalidate precisely.", "Watch hot keys: one celebrity key can overload a cache node.", "Measure hit ratio; a low hit ratio cache only adds latency."],
      c: [["Cache-aside with stampede protection", "python", `def get_product(pid):
    key = f"product:{pid}"
    if (hit := redis.get(key)) is not None:
        return json.loads(hit)
    # only one request rebuilds; others wait briefly and retry
    if redis.set(f"lock:{key}", 1, nx=True, ex=5):
        try:
            product = db.fetch_product(pid)
            redis.set(key, json.dumps(product), ex=300)
            return product
        finally:
            redis.delete(f"lock:{key}")
    time.sleep(0.05)
    return get_product(pid)`]],
      q: [["What is a cache stampede and how do you prevent it?", "When a popular key expires, many requests miss at once and hit the database together. Prevent it with a rebuild lock, request coalescing, early (probabilistic) refresh, or serving stale data while one worker refreshes.", "senior"]],
    },
    "Databases: SQL vs NoSQL, replication, sharding": {
      n: [
        ["Choosing a store", ["Relational (Postgres, MySQL) by default: transactions, joins, constraints.", "Key-value (Redis, DynamoDB) for simple fast lookups; document (MongoDB) for nested records; wide-column (Cassandra) for huge write-heavy time series; graph for relationships."]],
        ["Replication", ["Leader-follower: writes to the leader, reads from followers; asynchronous replication means lag.", "Read-your-writes: read from the leader right after a user's own write.", "Multi-leader and leaderless (quorum reads/writes, R + W > N) trade consistency for availability."]],
        ["Partitioning (sharding)", ["Hash of the key spreads load evenly; ranges keep ordered scans but risk hot spots.", "Consistent hashing minimises moved data when nodes change.", "Cross-shard joins and transactions get hard: choose the shard key from the main access pattern."]],
      ],
      tip: ["Scale up, add indexes and read replicas before sharding.", "Pick a shard key with high cardinality and even traffic.", "Plan re-sharding from day one (logical shards mapped to physical nodes)."],
      c: [["Consistent hashing ring", "python", `import bisect, hashlib

class Ring:
    def __init__(self, nodes, vnodes=100):
        self.ring = sorted((self._h(f"{n}#{i}"), n) for n in nodes for i in range(vnodes))
        self.keys = [h for h, _ in self.ring]

    def _h(self, s):
        return int(hashlib.md5(s.encode()).hexdigest(), 16)

    def node_for(self, key):
        i = bisect.bisect(self.keys, self._h(key)) % len(self.ring)
        return self.ring[i][1]

ring = Ring(["db-a", "db-b", "db-c"])
ring.node_for("user:42")   # adding db-d moves only ~1/4 of keys`]],
      q: [["Why use virtual nodes in consistent hashing?", "Each physical node owns many small ranges, so load spreads evenly and, when a node joins or leaves, its data moves to many nodes instead of one.", "senior"]],
    },
    "Queues, events and async processing": {
      n: [
        ["Queues vs logs", ["A queue (SQS, RabbitMQ) delivers each message to one consumer and deletes it after acknowledgement.", "A log (Kafka, Kinesis) keeps messages in ordered partitions; many consumer groups read at their own offsets and can replay."]],
        ["Delivery semantics", ["At-most-once (may lose), at-least-once (may duplicate, the usual), effectively-once (idempotent consumers or transactions).", "Dead-letter queues hold messages that keep failing."]],
        ["Patterns", ["Transactional outbox: write the event to an outbox table in the same DB transaction, then publish it.", "Saga: a chain of local transactions with compensations; CQRS separates write and read models.", "Backpressure: bounded queues, consumer autoscaling on lag."]],
      ],
      tip: ["Order is guaranteed only within a partition: key by entity id.", "Make every consumer idempotent with a processed-ids table or upserts.", "Alert on consumer lag and DLQ size."],
      c: [["Transactional outbox", "sql", `BEGIN;
  INSERT INTO orders (id, user_id, total) VALUES ($1, $2, $3);
  INSERT INTO outbox (id, topic, payload)
  VALUES (gen_random_uuid(), 'order.placed', json_build_object('orderId', $1));
COMMIT;

-- A relay process (or CDC such as Debezium) publishes unsent rows:
SELECT * FROM outbox WHERE sent_at IS NULL ORDER BY created_at LIMIT 100 FOR UPDATE SKIP LOCKED;
-- publish to the broker, then: UPDATE outbox SET sent_at = now() WHERE id = ANY($ids);`]],
      q: [["Why is publishing an event right after a DB commit not reliable?", "The process can crash between the commit and the publish (event lost) or publish then fail the commit (event for nothing). The outbox puts both in one transaction and publishes afterwards with retries.", "senior"]],
    },
    "Consistency models and transactions": {
      n: [
        ["Consistency models", ["Strong (linearisable): every read sees the latest write.", "Eventual: replicas converge; causal and read-your-writes are useful middle grounds.", "CAP: during a network partition choose consistency or availability; PACELC adds latency vs consistency otherwise."]],
        ["Isolation levels", ["Read committed (no dirty reads), repeatable read / snapshot (stable reads), serializable (as if one at a time).", "Anomalies: lost updates, write skew, phantoms; use SELECT … FOR UPDATE or optimistic version checks."]],
        ["Distributed transactions", ["Two-phase commit: a coordinator prepares then commits all; blocks if it fails, rarely used across services.", "Sagas: local transactions plus compensating actions, orchestrated by a coordinator or choreographed by events."]],
      ],
      tip: ["Use optimistic locking (version column) for low-contention edits.", "Keep strong consistency where money or inventory is involved.", "Design compensations that are themselves idempotent."],
      c: [["Optimistic locking with a version column", "sql", `-- Read: SELECT id, balance, version FROM accounts WHERE id = 7;  -- version = 12
UPDATE accounts
   SET balance = balance - 50, version = version + 1
 WHERE id = 7 AND version = 12;
-- 0 rows updated => someone else changed it: reload and retry`]],
      m: [["During a network partition a system keeps answering with possibly stale data. Which did it choose?", ["Consistency", "Availability", "Partition tolerance only", "Durability"], 1, "AP systems stay available and reconcile later."],
        ["What does a saga use instead of a global rollback?", ["Two-phase commit", "Compensating transactions", "Serializable isolation", "Snapshots"], 1, "Each step has an undo action."]],
      q: [["What is write skew? Give an example.", "Two transactions read the same data, each makes a valid decision and writes different rows, together breaking a rule. Example: two doctors both go off call because each saw another on call. Prevent with serializable isolation or locking the rows read.", "senior"]],
    },
    "API design: REST, gRPC, GraphQL, pagination": {
      n: [
        ["REST", ["Resources and nouns (/orders/42), HTTP methods with meaning; GET, PUT and DELETE are idempotent, POST is not.", "Status codes: 201 created, 204 no content, 400 / 422 invalid, 401 / 403 auth, 404, 409 conflict, 429 rate limited."]],
        ["gRPC and GraphQL", ["gRPC: Protobuf contracts, HTTP/2, streaming, fast; ideal between internal services.", "GraphQL: clients ask for exactly the fields they need; watch N+1 queries (use DataLoader) and query cost."]],
        ["Pagination and evolution", ["Offset pagination is simple but slow and unstable on large or changing lists.", "Cursor pagination: return an opaque cursor (last id/timestamp) and filter WHERE (created_at, id) < cursor.", "Version with /v2 or headers; add fields freely, never change their meaning."]],
        ["Idempotency", ["Accept an Idempotency-Key header on POST for payments; store the result per key and return it on retries."]],
      ],
      tip: ["Return consistent error bodies (code, message, details).", "Document APIs with OpenAPI or Protobuf as the source of truth.", "Rate-limit and paginate every list endpoint from the start."],
      c: [["Keyset (cursor) pagination", "sql", `-- First page
SELECT id, created_at, title FROM posts
ORDER BY created_at DESC, id DESC
LIMIT 20;

-- Next page: cursor = (created_at, id) of the last row, base64-encoded for clients
SELECT id, created_at, title FROM posts
WHERE (created_at, id) < ($1, $2)
ORDER BY created_at DESC, id DESC
LIMIT 20;`]],
      m: [["Which HTTP method is not idempotent?", ["GET", "PUT", "DELETE", "POST"], 3, "Repeating a POST can create duplicates."],
        ["Why is offset pagination a problem on large tables?", ["It cannot sort", "The database still scans and skips all earlier rows, and inserts shift pages", "It needs GraphQL", "It returns no total"], 1, "OFFSET 100000 reads 100000 rows first."]],
      q: [["How do you make a payment POST safe to retry?", "Require an Idempotency-Key header, store the key with the request hash and the response, and return the stored response for repeats; reject the same key with a different body.", "senior"]],
    },
    "Reliability, rate limiting and observability": {
      n: [
        ["Failure handling", ["Timeouts on every call; retries only for idempotent operations, with exponential backoff and jitter.", "Circuit breakers stop calling a failing dependency; bulkheads isolate resources; graceful degradation serves partial results."]],
        ["Rate limiting", ["Token bucket allows bursts up to capacity; leaky bucket smooths; fixed windows are simple but bursty at edges; sliding windows are fairer.", "Store counters in Redis for a distributed limiter; return 429 with Retry-After."]],
        ["Observability", ["Metrics (RED: rate, errors, duration; USE for resources), logs with correlation ids, distributed traces.", "SLIs and SLOs with error budgets decide when to slow releases."]],
      ],
      tip: ["Set timeouts shorter than the caller's timeout.", "Alert on symptoms users feel (latency, errors), not on every CPU spike.", "Test failure: kill instances and inject latency in staging."],
      c: [["Token bucket rate limiter", "python", `import time

class TokenBucket:
    def __init__(self, rate: float, capacity: int):
        self.rate, self.capacity = rate, capacity
        self.tokens, self.last = capacity, time.monotonic()

    def allow(self) -> bool:
        now = time.monotonic()
        self.tokens = min(self.capacity, self.tokens + (now - self.last) * self.rate)
        self.last = now
        if self.tokens >= 1:
            self.tokens -= 1
            return True
        return False

limiter = TokenBucket(rate=10, capacity=20)   # 10 req/s, bursts of 20`]],
      q: [["Why add jitter to retries?", "Without it, many clients retry at the same moments and hit the recovering service in synchronised waves; random delays spread the load.", "mid"]],
    },
    "Classic designs: chat, feed, rate limiter, notifications": {
      n: [
        ["Chat", ["Clients hold WebSocket connections to gateway servers; a presence service tracks who is online and where.", "Messages are stored per conversation (partition key = conversation id) with ordered ids; undelivered messages wait for the user to reconnect; push notifications for offline users."]],
        ["News feed", ["Fan-out on write: push post ids into followers' feed caches (fast reads).", "Fan-out on read: build the feed when requested (cheap writes).", "Hybrid: push for normal users, pull for celebrities with millions of followers."]],
        ["Notifications", ["An API enqueues notification jobs; workers per channel (email, SMS, push) call providers with retries.", "Respect user preferences, deduplicate, rate-limit and track delivery status."]],
        ["Rate limiter", ["A gateway checks a Redis counter or token bucket per user/API key; rules come from config.", "Fail open or closed deliberately if Redis is down."]],
      ],
      tip: ["Start from the read and write paths and their volumes.", "Call out the celebrity / hot-key problem yourself.", "Use ids (snowflake-style) that sort by time."],
      c: [["Hybrid feed fan-out (pseudo-code)", "python", `CELEBRITY = 100_000

def on_new_post(post):
    author = users.get(post.author_id)
    if author.followers < CELEBRITY:
        for follower_id in followers.of(author.id):        # via a queue in practice
            feed_cache.lpush(f"feed:{follower_id}", post.id)
            feed_cache.ltrim(f"feed:{follower_id}", 0, 999)

def get_feed(user_id):
    ids = feed_cache.lrange(f"feed:{user_id}", 0, 199)
    for celeb in followed_celebrities(user_id):            # pull at read time
        ids += recent_posts(celeb, limit=20)
    return rank(ids)[:50]`]],
      m: [["Why not fan-out on write for celebrities?", ["It is slower to read", "One post would trigger millions of writes", "Celebrities have no followers", "It loses posts"], 1, "Pull their posts at read time instead."],
        ["What keeps chat messages in order within a conversation?", ["Random ids", "Partitioning by conversation id with sequential or time-ordered message ids", "Sorting on the client only", "One global lock"], 1, "Order matters only inside a conversation."]],
      q: [["How does a message reach a user connected to a different chat server?", "The presence/session service maps the user to their gateway server; the sender's server publishes the message (via pub/sub or a direct call) to that server, which pushes it down the WebSocket; if offline, store it and send a push notification.", "senior"]],
    },
    "Search and storage systems": {
      n: [
        ["Full-text search", ["An inverted index maps each term to the documents containing it; analyzers tokenise, lowercase and stem.", "Relevance by BM25; filters and facets; near-real-time index refresh."]],
        ["Keeping search in sync", ["The database is the source of truth; stream changes (CDC or events) into Elasticsearch/OpenSearch.", "Re-index into a new index and swap an alias for schema changes."]],
        ["Object storage", ["S3-style storage for files: cheap, durable, unlimited; serve via CDN.", "Uploads go straight from the client with presigned URLs; large files use multipart upload.", "Process after upload (virus scan, thumbnails) through events."]],
      ],
      tip: ["Never make the search index the source of truth.", "Store file metadata in the database, bytes in object storage.", "Use lifecycle rules to move old files to cheaper storage."],
      c: [["Presigned upload URL (Node, AWS SDK v3)", "typescript", `import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

const s3 = new S3Client({ region: "eu-west-1" });

export async function uploadUrl(userId: string, contentType: string) {
  const key = \`uploads/\${userId}/\${crypto.randomUUID()}\`;
  const url = await getSignedUrl(s3, new PutObjectCommand({
    Bucket: "app-uploads", Key: key, ContentType: contentType,
  }), { expiresIn: 300 });
  return { url, key };       // client PUTs the file to url directly
}`]],
      m: [["What does an inverted index map?", ["Documents to their size", "Terms to the documents that contain them", "Users to queries", "Shards to nodes"], 1, "That is how search finds documents by word."],
        ["Why use presigned URLs for uploads?", ["Files are encrypted", "Clients upload directly to storage without passing bytes through your servers", "They make files public", "They compress files"], 1, "Your API only signs a short-lived permission."]],
      q: [["How do you change the mapping of a live search index without downtime?", "Create a new index with the new mapping, backfill it from the source of truth while dual-writing new changes, then switch the read alias to the new index and delete the old one.", "senior"]],
    },
    "Designing LLM-powered systems": {
      n: [
        ["Architecture", ["An LLM gateway handles keys, rate limits, retries, model routing (small model first, larger on demand) and cost tracking.", "Retrieval (RAG): chunk documents, embed, store in a vector database, retrieve top-k (plus keyword search, then rerank) and cite sources."]],
        ["Latency and cost", ["Stream tokens to the client; cache identical prompts and use prompt caching for long shared prefixes.", "Queue long agent jobs and report progress; set token budgets per request and user."]],
        ["Quality and safety", ["Offline evaluation sets and LLM-as-judge for regressions; tracing of prompts, tool calls and outputs.", "Guardrails: input filtering for prompt injection, output validation (schemas), permission checks on tools, human approval for risky actions."]],
      ],
      tip: ["Treat retrieved text as untrusted input.", "Log prompts and responses with privacy controls for debugging.", "Have a fallback model or provider for outages."],
      c: [["RAG request flow", "text", `client ──► API ──► auth + rate limit
                 ├─► embed(query) ──► vector DB top-20 ─┐
                 ├─► keyword search top-20 ─────────────┤
                 │                                     ▼
                 │                          rerank → top-5 chunks
                 ▼
           LLM gateway (model routing, retries, cost)
                 │  prompt = system + chunks (with ids) + question
                 ▼
           stream tokens ──► client (with cited chunk ids)
                 └─► trace store (prompt, chunks, answer, latency, tokens)`]],
      m: [["Why stream tokens to the client?", ["It lowers cost", "Users see output quickly instead of waiting for the full answer", "It improves accuracy", "It avoids rate limits"], 1, "Time to first token matters for perceived speed."],
        ["Why combine keyword search with vector search?", ["Vectors cannot be stored", "Exact terms like error codes and names are matched better by keywords", "Keywords are always better", "To avoid reranking"], 1, "Hybrid retrieval improves recall."]],
      q: [["How would you evaluate a RAG chatbot before release?", "Build a test set of real questions with expected answers and sources, measure retrieval recall and answer faithfulness/correctness (human review plus LLM-as-judge), track latency and cost, and rerun it on every prompt or model change.", "senior"]],
    },
  },
  dsa: {
    "Big-O and complexity analysis": {
      n: [
        ["What Big-O measures", ["The growth rate of time or memory as input n grows, dropping constants and smaller terms: 3n² + 5n → O(n²).", "Big-O is an upper bound; Θ is tight; usually state the worst case and mention average when it differs."]],
        ["Reading code", ["Sequential blocks add; nested loops multiply; halving the input each step gives log n.", "Recursion: count calls × work per call (T(n) = 2T(n/2) + n → O(n log n))."]],
        ["Space and amortised cost", ["Count extra memory: arrays, hash maps, recursion stack depth.", "Amortised: an occasional expensive operation spread over many cheap ones (dynamic array resize)."]],
      ],
      tip: ["Always state both time and space.", "Give the complexity of each candidate solution before coding.", "Know typical limits: n ≤ 10⁵ usually needs O(n log n) or better."],
      c: [["Recognising complexities", "python", `def contains(a, x):            # O(n)
    return any(v == x for v in a)

def has_pair(a):                # O(n^2) time, O(1) space
    return any(a[i] == a[j] for i in range(len(a)) for j in range(i + 1, len(a)))

def has_pair_fast(a):           # O(n) time, O(n) space
    seen = set()
    for v in a:
        if v in seen: return True
        seen.add(v)
    return False

def binary_search(a, x):        # O(log n)
    lo, hi = 0, len(a) - 1
    while lo <= hi:
        mid = (lo + hi) // 2
        if a[mid] == x: return mid
        lo, hi = (mid + 1, hi) if a[mid] < x else (lo, mid - 1)
    return -1`]],
      q: [["What is the space complexity of a recursive DFS on a skewed tree?", "O(n): the call stack grows with the depth, and a skewed tree is n deep. On a balanced tree it is O(log n).", "mid"]],
    },
    "Interview strategy for coding rounds": {
      n: [
        ["The framework", ["Restate the problem and ask about input size, ranges, duplicates, empty input and expected output.", "Work through 1–2 examples by hand, including an edge case."]],
        ["From brute force to optimal", ["Say the brute force and its complexity first; then look for repeated work.", "Pattern prompts: sorted → two pointers / binary search; subarray → sliding window or prefix sums; \"top k\" → heap; dependencies → graph; choices → DP or backtracking."]],
        ["Coding and testing", ["Write clean code with good names; narrate decisions.", "Dry-run your examples, then test edge cases: empty, one element, duplicates, negatives, large values."]],
      ],
      tip: ["Ask before assuming; interviewers reward clarification.", "If stuck, solve a smaller version or simplify a constraint aloud.", "Leave a few minutes to state complexity and possible improvements."],
      c: [["A pattern-matching checklist", "text", `Input sorted?                     → two pointers, binary search
Contiguous subarray / substring?  → sliding window, prefix sums
Need fast lookups / counts?       → hash map / set
"k largest / smallest / closest"? → heap of size k
Grid or relationships?            → BFS / DFS, union-find
Shortest path, unweighted?        → BFS;  weighted → Dijkstra
All combinations / permutations?  → backtracking
"Number of ways", "min cost"?     → dynamic programming
Intervals?                        → sort by start, sweep`]],
      m: [["What should you do first after hearing the problem?", ["Start coding", "Clarify inputs, constraints and edge cases", "State the optimal solution", "Write tests"], 1, "Clarifying avoids solving the wrong problem."],
        ["A problem asks for the k most frequent elements. Which tool fits?", ["Stack", "Hash map plus a heap (or bucket sort)", "Trie", "Union-find"], 1, "Count, then keep the top k."]],
      q: [["Why state the brute-force solution before optimising?", "It shows you understand the problem, gives a correct baseline and its complexity, and reveals the repeated work that the optimisation must remove.", "basic"]],
    },
    "Arrays, strings, hashing and two pointers": {
      n: [
        ["Hashing", ["Hash maps/sets give average O(1) insert and lookup: counting, grouping (anagrams), complements (two-sum).", "Keys must be hashable; use tuples or sorted strings as composite keys."]],
        ["Two pointers", ["Opposite ends on sorted data (pair sum, container with most water).", "Same direction (fast/slow) to remove duplicates or partition in place."]],
        ["Sliding window", ["Expand the right edge, shrink the left while the window is invalid; track the best answer.", "Fixed-size windows add the new element and remove the old one."]],
        ["Prefix sums", ["prefix[i] = sum of the first i elements; any range sum is prefix[r+1] − prefix[l].", "Count subarrays summing to k with a map of prefix sums seen."]],
      ],
      tip: ["Strings are immutable in Python/Java: build with a list or StringBuilder.", "For sliding windows, write down when the window is valid.", "Watch off-by-one errors on window boundaries."],
      c: [["Longest substring without repeating characters", "python", `def longest_unique(s: str) -> int:
    last = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1          # shrink past the repeat
        last[ch] = right
        best = max(best, right - left + 1)
    return best

assert longest_unique("abcabcbb") == 3`]],
      q: [["Count subarrays whose sum equals k (with negative numbers).", "Walk the array keeping a running prefix sum and a map from prefix sum to count (starting {0: 1}); at each step add count[prefix − k] to the answer. O(n) time and space; sliding windows fail because of negatives.", "senior"]],
    },
    "Linked lists, stacks, queues and heaps": {
      n: [
        ["Linked lists", ["A dummy head node simplifies inserts and deletes at the front.", "Fast/slow pointers: find the middle, detect cycles (Floyd), find the k-th from the end.", "Reverse in place with prev/curr/next pointers."]],
        ["Stacks and queues", ["Stacks: matching brackets, undo, evaluating expressions, DFS iteratively.", "Monotonic stack: next greater/smaller element in O(n).", "Queues (deque) for BFS and sliding window maximum."]],
        ["Heaps", ["Python heapq is a min-heap; push negatives for a max-heap.", "Top-k with a size-k heap: O(n log k); merge k sorted lists; two heaps for a running median."]],
      ],
      tip: ["Draw pointers on paper for linked list problems.", "Use collections.deque, not list.pop(0), for queues.", "Store (priority, tie_breaker, item) tuples in heaps."],
      c: [["Reverse a linked list and find the k largest", "python", `def reverse(head):
    prev = None
    while head:
        head.next, prev, head = prev, head, head.next
    return prev

import heapq
def k_largest(nums, k):
    heap = []
    for n in nums:
        heapq.heappush(heap, n)
        if len(heap) > k:
            heapq.heappop(heap)      # drop the smallest
    return sorted(heap, reverse=True)   # O(n log k)`]],
      q: [["How do you find the running median of a stream?", "Keep a max-heap for the lower half and a min-heap for the upper half, balanced so sizes differ by at most one; the median is the top of the larger heap or the average of both tops. O(log n) per insert.", "senior"]],
    },
    "Trees, graphs, BFS and DFS": {
      n: [
        ["Trees", ["Most tree problems are recursion: solve for children, combine at the node (height, diameter, path sums).", "Pass bounds down for BST validation; level-order BFS for per-level answers."]],
        ["Graphs", ["Represent with adjacency lists; track visited to avoid cycles.", "BFS: shortest path in unweighted graphs, multi-source BFS (rotting oranges).", "DFS: connected components, cycle detection (colours), topological sort."]],
        ["Weighted and ordering", ["Dijkstra with a min-heap for non-negative weights: O((V + E) log V).", "Topological sort (Kahn's algorithm with in-degrees) for dependencies such as course schedules."]],
      ],
      tip: ["Mark nodes visited when enqueued in BFS, not when dequeued.", "Grids are graphs: neighbours are the 4 directions.", "Use iterative DFS if recursion might go too deep."],
      c: [["Topological sort (Kahn) for course schedule", "python", `from collections import deque, defaultdict

def can_finish(n, prereqs):
    graph, indeg = defaultdict(list), [0] * n
    for course, pre in prereqs:
        graph[pre].append(course)
        indeg[course] += 1
    q = deque(i for i in range(n) if indeg[i] == 0)
    order = []
    while q:
        c = q.popleft()
        order.append(c)
        for nxt in graph[c]:
            indeg[nxt] -= 1
            if indeg[nxt] == 0:
                q.append(nxt)
    return len(order) == n      # False => a cycle`]],
      q: [["How do you find the shortest path in a grid where some cells cost more?", "Use Dijkstra with a min-heap of (cost, cell) because edge weights differ; if weights are only 0 or 1, 0-1 BFS with a deque is faster.", "senior"]],
    },
    "Tries, intervals and union-find": {
      n: [
        ["Tries", ["A tree of characters; each node has children and an end-of-word flag.", "Insert and search in O(length of the word); great for prefix search, autocomplete and word games (with DFS)."]],
        ["Intervals", ["Sort by start, then merge when the next start ≤ current end.", "Meeting rooms: sort starts and ends, or a min-heap of end times to count rooms needed."]],
        ["Union-find (disjoint set)", ["find with path compression and union by rank give near O(1) operations.", "Counts components, detects cycles in undirected graphs, Kruskal's minimum spanning tree."]],
      ],
      tip: ["Clarify whether touching intervals ([1,2] and [2,3]) overlap.", "Store children in a dict for tries over large alphabets.", "Union-find works offline on edges; BFS/DFS when you need paths."],
      c: [["Merge intervals and union-find", "python", `def merge(intervals):
    out = []
    for s, e in sorted(intervals):
        if out and s <= out[-1][1]:
            out[-1][1] = max(out[-1][1], e)
        else:
            out.append([s, e])
    return out

class DSU:
    def __init__(self, n): self.p, self.r = list(range(n)), [0] * n
    def find(self, x):
        while self.p[x] != x:
            self.p[x] = self.p[self.p[x]]   # path compression
            x = self.p[x]
        return x
    def union(self, a, b):
        a, b = self.find(a), self.find(b)
        if a == b: return False             # already connected: a cycle
        if self.r[a] < self.r[b]: a, b = b, a
        self.p[b] = a; self.r[a] += self.r[a] == self.r[b]
        return True`]],
      m: [["What do path compression and union by rank give union-find?", ["O(n) per operation", "Nearly constant (inverse Ackermann) time per operation", "O(log² n)", "Sorted components"], 1, "Practically O(1)."],
        ["How many meeting rooms do [[0,30],[5,10],[15,20]] need?", ["1", "2", "3", "0"], 1, "At most two meetings overlap at once."]],
      q: [["Design autocomplete returning the top 3 words for a prefix.", "Build a trie; at each node store (or cache) the top 3 words by frequency below it, updated on insert, so a query walks the prefix in O(length) and returns the stored list.", "senior"]],
    },
    "Recursion, backtracking and dynamic programming": {
      n: [
        ["Backtracking template", ["choose → explore → un-choose; prune branches that cannot succeed.", "Subsets 2ⁿ, permutations n!, combinations; sort first to skip duplicates."]],
        ["Dynamic programming steps", ["Define the state (dp[i] = best answer for the first i items).", "Write the transition from smaller states, set base cases, choose the order of computation.", "Optimise space when a row depends only on the previous one."]],
        ["Classic families", ["1-D: climbing stairs, house robber, coin change.", "2-D: LCS, edit distance, grid paths; knapsack (0/1 and unbounded).", "Intervals and trees: burst balloons, tree DP."]],
      ],
      tip: ["Start top-down with memoisation (functools.cache), then convert if needed.", "Say the state in words before writing code.", "Check recursion depth limits for large inputs."],
      c: [["Coin change, bottom-up", "python", `def coin_change(coins, amount):
    INF = amount + 1
    dp = [0] + [INF] * amount          # dp[a] = fewest coins to make a
    for a in range(1, amount + 1):
        for c in coins:
            if c <= a:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != INF else -1

assert coin_change([1, 2, 5], 11) == 3`]],
      q: [["Why does greedy fail for coin change with coins [1, 3, 4] and amount 6?", "Greedy takes 4 + 1 + 1 (3 coins) but 3 + 3 uses 2; the locally largest coin is not always optimal, so DP must consider every coin at each amount.", "mid"]],
    },
    "Sorting and searching": {
      n: [
        ["Sorting algorithms", ["Merge sort: O(n log n), stable, O(n) extra space; quicksort: O(n log n) average, O(n²) worst, in place.", "Heap sort: O(n log n), in place, not stable; counting/radix sort: O(n + k) for small integer ranges.", "Built-ins (Timsort in Python and Java objects) are stable O(n log n)."]],
        ["Binary search", ["Use lo/hi with a clear invariant; find the first index where a condition becomes true.", "Works on any monotonic condition, not just arrays."]],
        ["Binary search on the answer", ["\"Minimum capacity to ship in D days\", \"Koko eating bananas\": search the answer range and test feasibility with a greedy check.", "Total cost O(n log range)."]],
      ],
      tip: ["Use bisect_left / bisect_right for first and last positions.", "Avoid overflow in other languages: mid = lo + (hi - lo) / 2.", "Quickselect finds the k-th element in O(n) average."],
      c: [["Lower bound and search on the answer", "python", `def first_true(lo, hi, ok):
    """Smallest x in [lo, hi] with ok(x) True (ok is monotonic)."""
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid): hi = mid
        else: lo = mid + 1
    return lo

def ship_within_days(weights, days):
    def ok(cap):
        need, load = 1, 0
        for w in weights:
            if load + w > cap: need, load = need + 1, 0
            load += w
        return need <= days
    return first_true(max(weights), sum(weights), ok)`]],
      m: [["Which sort is stable?", ["Quicksort", "Heap sort", "Merge sort", "Selection sort"], 2, "Merge sort keeps equal elements in order."],
        ["What is quicksort's worst case?", ["O(n log n)", "O(n²)", "O(n)", "O(log n)"], 1, "Bad pivots on sorted input; random pivots avoid it in practice."]],
      q: [["How do you find the k-th largest element faster than sorting?", "Use a min-heap of size k (O(n log k)) or quickselect, which partitions around a pivot and recurses into one side (O(n) average, O(n²) worst; random pivots make the worst case unlikely).", "mid"]],
    },
    "Greedy algorithms": {
      n: [
        ["The idea", ["At each step take the choice that looks best now and never revisit it.", "Correct only if the problem has the greedy-choice property and optimal substructure."]],
        ["Proving it", ["Exchange argument: swap an optimal solution's choice for the greedy one without making it worse.", "Or find a counter-example quickly; if one exists, switch to DP."]],
        ["Classic problems", ["Interval scheduling: sort by end time, take non-overlapping intervals.", "Jump game (track the farthest reach), gas station, task scheduler, Huffman coding, minimum spanning trees (Kruskal, Prim)."]],
      ],
      tip: ["Sorting is usually the first step of a greedy solution.", "Test greedy ideas on small tricky inputs.", "Explain why it works; interviewers ask."],
      c: [["Max non-overlapping intervals and jump game", "python", `def max_non_overlapping(intervals):
    count, end = 0, float("-inf")
    for s, e in sorted(intervals, key=lambda x: x[1]):   # earliest end first
        if s >= end:
            count, end = count + 1, e
    return count

def can_jump(nums):
    reach = 0
    for i, n in enumerate(nums):
        if i > reach: return False
        reach = max(reach, i + n)
    return True`]],
      m: [["For maximum non-overlapping intervals, sort by…", ["start time", "end time", "length", "random order"], 1, "Finishing earliest leaves the most room."],
        ["How do you show a greedy approach is wrong?", ["Run it on large input", "Find a small counter-example", "Measure its speed", "Prove it is O(n)"], 1, "One counter-example disproves it."]],
      q: [["Why does sorting by end time give the maximum number of non-overlapping meetings?", "Exchange argument: the meeting ending first can replace the first meeting of any optimal schedule without overlap, leaving at least as much time for the rest; repeat inductively.", "senior"]],
    },
    "Bit manipulation and math": {
      n: [
        ["Bit tricks", ["x & 1 tests odd; x & (x − 1) clears the lowest set bit (count bits, power of two check); x & −x isolates it.", "XOR: a ^ a = 0 and a ^ 0 = a, so XOR of all numbers cancels pairs."]],
        ["Bitmasks", ["Represent subsets of n ≤ 20 items as integers; iterate masks 0…2ⁿ − 1.", "Bitmask DP for problems like the travelling salesman on small n."]],
        ["Math essentials", ["GCD by Euclid (gcd(a, b) = gcd(b, a % b)); LCM = a·b / gcd.", "Modular arithmetic with 10⁹ + 7; fast power by squaring O(log n); Sieve of Eratosthenes O(n log log n)."]],
      ],
      tip: ["Python integers are unbounded; mask with 0xFFFFFFFF to simulate 32-bit.", "Mind operator precedence: wrap bit operations in parentheses.", "Reduce modulo after each multiplication."],
      c: [["Bits and number theory", "python", `def single_number(nums):          # every other number appears twice
    r = 0
    for n in nums: r ^= n
    return r

def is_power_of_two(x): return x > 0 and x & (x - 1) == 0

def count_bits(x):
    c = 0
    while x: x &= x - 1; c += 1
    return c

def mod_pow(base, exp, mod=10**9 + 7):
    result = 1
    while exp:
        if exp & 1: result = result * base % mod
        base, exp = base * base % mod, exp >> 1
    return result`]],
      m: [["What does x & (x - 1) do?", ["Doubles x", "Clears the lowest set bit", "Sets all bits", "Negates x"], 1, "Used to count bits and test powers of two."],
        ["What is the time complexity of fast exponentiation?", ["O(n)", "O(log n)", "O(√n)", "O(1)"], 1, "The exponent halves each step."]],
      q: [["How do you generate all subsets of a set of n items with bits?", "Loop mask from 0 to 2ⁿ − 1; item i is in the subset when (mask >> i) & 1 is 1. That gives 2ⁿ subsets in O(n·2ⁿ).", "mid"]],
    },
  },
};

export default pack;
