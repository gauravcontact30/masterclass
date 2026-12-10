import type { EnrichPack } from "./source";

/** Workflows & jobs: every topic of n8n, Inngest and Celery (user request 2026-12-10). */
const pack: EnrichPack = {
  n8n: {
    "Workflows, nodes and triggers": {
      n: [
        ["The model", ["A workflow is a graph of nodes on a canvas; each node receives items, does one job and passes items on.", "An item is a JSON object ({ json, binary }); most nodes run once per item, so 10 incoming items mean 10 API calls."]],
        ["Triggers", ["Every workflow starts with exactly one active trigger: Webhook, Schedule (cron), an app trigger (new row, new email), Form, Chat, Manual or Execute Workflow Trigger.", "A workflow only reacts to production triggers once it is activated; the test URL works only while you listen in the editor."]],
        ["Building and testing", ["Run a single node or the whole workflow and inspect its input and output panels.", "Pin data on a node to keep a sample output while you build the rest without calling the API again."]],
        ["Executions", ["Each run is stored as an execution with its data per node, so you can debug a failed run step by step.", "Prune old executions (EXECUTIONS_DATA_MAX_AGE) so the database does not grow forever."]],
      ],
      tip: ["Name nodes by what they do (\"Fetch open invoices\"), because expressions refer to them by name.", "Use pinned data while building to avoid hitting rate limits.", "Remember the difference between the test and production webhook URLs."],
      c: [["A minimal workflow as exported JSON", "json", `{
  "name": "New signup to Slack",
  "nodes": [
    { "name": "Webhook", "type": "n8n-nodes-base.webhook",
      "parameters": { "path": "signup", "httpMethod": "POST" } },
    { "name": "Post to Slack", "type": "n8n-nodes-base.slack",
      "parameters": { "text": "=New signup: {{ $json.body.email }}" } }
  ],
  "connections": {
    "Webhook": { "main": [[{ "node": "Post to Slack", "type": "main", "index": 0 }]] }
  }
}`]],
      q: [["Why does a node sometimes run many times in one execution?", "Nodes run once per incoming item. If the previous node outputs 50 items, the next node processes all 50; use Aggregate or Execute Once when you need a single call.", "mid"]],
    },
    "Expressions, Code node and logic": {
      n: [
        ["Expressions", ["{{ $json.email }} reads the current item; $('Fetch user').item.json.id reads the paired item from another node.", "Built-ins: $now and $today (Luxon dates), $env, $execution.id, $workflow.name, plus JavaScript methods on values."]],
        ["The Code node", ["Run Once for All Items gets $input.all() and returns an array of { json } objects; Run Once for Each Item gets $json.", "Use it for transformations the visual nodes make awkward; keep business logic small and readable."]],
        ["Control flow", ["IF and Switch route items to branches; Merge joins branches by position, key or SQL-like matching.", "Loop Over Items (Split in Batches) processes items in chunks; Wait pauses for time or a webhook resume."]],
        ["Errors", ["Per node: Retry On Fail with tries and wait, and On Error: stop, continue, or continue with an error output.", "An Error Workflow (set in workflow settings) starts with Error Trigger and alerts you with the failing node and message."]],
      ],
      tip: ["Prefer Set/Edit Fields over Code for simple mapping; it is easier for others to read.", "Use the error output branch to handle expected failures instead of failing the whole run.", "Attach one shared Error Workflow to every production workflow."],
      m: [["What must a Code node in \"Run Once for All Items\" mode return?", ["A string", "An array of objects shaped { json: {...} }", "A single object", "Nothing; it mutates $json"], 1, "n8n expects a list of items, each with a json property."],
        ["How do you read the id output by a node called \"Fetch user\"?", ["{{ $json.Fetch_user.id }}", "{{ $('Fetch user').item.json.id }}", "{{ node.FetchUser.id }}", "{{ $prev.id }}"], 1, "$('Node name') references another node's output; .item follows item pairing."]],
      q: [["How do you alert the team when any production workflow fails?", "Create an error workflow starting with the Error Trigger node that posts the workflow name, failing node and message to Slack or email, then select it as the Error Workflow in each workflow's settings.", "mid"]],
    },
    "Credentials, webhooks and security": {
      n: [
        ["Credentials", ["Credentials are stored encrypted with N8N_ENCRYPTION_KEY; back that key up, or credentials cannot be decrypted after a migration.", "Share credentials with specific users or projects instead of copying secrets into nodes."]],
        ["Securing webhooks", ["Set Authentication on the Webhook node: Basic, Header (a shared secret) or JWT.", "For providers that sign payloads (Stripe, GitHub), verify the HMAC signature in a Code node before acting.", "Respond quickly (Respond to Webhook) and process heavy work after responding."]],
        ["Hardening the instance", ["Run behind HTTPS with a reverse proxy; enable user management and SSO/2FA.", "Restrict or disable risky nodes (Execute Command, SSH) with NODES_EXCLUDE on shared instances.", "Use external secrets (Vault, AWS Secrets Manager) on enterprise plans; avoid hard-coding keys in expressions."]],
      ],
      tip: ["Never paste API keys into HTTP Request headers directly; use a credential.", "Rotate webhook secrets and treat webhook URLs as private.", "Keep n8n updated: security fixes ship often."],
      c: [["Verifying a GitHub signature in a Code node", "javascript", `const crypto = require("crypto");   // allow with NODE_FUNCTION_ALLOW_BUILTIN=crypto
const secret = $env.GITHUB_WEBHOOK_SECRET;
const body = JSON.stringify($json.body);
const expected = "sha256=" + crypto.createHmac("sha256", secret).update(body).digest("hex");
const got = $json.headers["x-hub-signature-256"] ?? "";

if (got.length !== expected.length ||
    !crypto.timingSafeEqual(Buffer.from(got), Buffer.from(expected))) {
  throw new Error("Invalid signature");
}
return [{ json: $json.body }];`]],
      m: [["What happens if you lose N8N_ENCRYPTION_KEY when moving servers?", ["Nothing, it regenerates", "Stored credentials can no longer be decrypted", "Workflows are deleted", "Webhooks stop working only"], 1, "Credentials are encrypted with that key."],
        ["Which option protects a webhook with a shared secret header?", ["Respond to Webhook", "Header Auth on the Webhook node", "Pin data", "Execute Once"], 1, "Header Auth rejects requests without the right header value."]],
      q: [["Why disable the Execute Command node on a shared n8n instance?", "It runs shell commands on the server with n8n's permissions; any editor could read secrets or attack the host. Exclude it with NODES_EXCLUDE unless it is truly needed.", "senior"]],
    },
    "Sub-workflows and reuse": {
      n: [
        ["Calling a sub-workflow", ["The parent uses Execute Workflow (by database id or from a list); the child starts with Execute Workflow Trigger.", "Define the child's input fields so callers know what to pass; the child's last node output returns to the parent."]],
        ["Modes", ["Run once with all items or once per item; choose whether the parent waits for the child to finish.", "Not waiting turns the call into fire-and-forget background work."]],
        ["Why reuse", ["One place to fix shared logic (enrich a contact, send a templated email, look up a customer).", "Smaller workflows are easier to test and keep executions readable; sub-workflows can also be AI agent tools."]],
      ],
      tip: ["Keep sub-workflows focused on one job with clear inputs and outputs.", "Version or tag shared workflows so changes don't surprise callers.", "Give the child its own error handling; failures surface in the parent."],
      c: [["Parent and child contract (pseudo-config)", "text", `Child: "Enrich contact"
  Execute Workflow Trigger  -> inputs: email (string)
  HTTP Request (Clearbit)   -> GET /people?email={{ $json.email }}
  Set                       -> { name, company, role }   // returned to the caller

Parent: "New lead"
  Webhook -> Execute Workflow ("Enrich contact", email={{ $json.body.email }}, wait=true)
          -> HubSpot: create contact with {{ $json.company }}`]],
      m: [["Which node must a sub-workflow start with to be called by Execute Workflow?", ["Webhook", "Execute Workflow Trigger", "Manual Trigger", "Schedule Trigger"], 1, "That trigger receives the parent's items."],
        ["What does turning off \"wait for sub-workflow completion\" do?", ["Fails the parent", "Runs the child in the background; the parent continues immediately", "Runs the child twice", "Disables the child"], 1, "The parent no longer gets the child's output."]],
      q: [["How would you share logic between twenty workflows that all look up a customer?", "Put the lookup in one sub-workflow with a defined input (email or id) and output, call it via Execute Workflow everywhere, and handle errors inside it so fixes happen once.", "mid"]],
    },
    "AI agents and self-hosting": {
      n: [
        ["The AI Agent node", ["Attach a chat model (OpenAI, Anthropic, Ollama…), memory (window buffer, Postgres, Redis) and tools.", "Tools can be HTTP requests, code, other workflows (Call n8n Workflow tool) or MCP Client tools; a system message sets behaviour."]],
        ["RAG", ["Ingest: load documents, split text, embed and insert into a vector store (Pinecone, Qdrant, PGVector, Supabase).", "Answer: a Vector Store tool retrieves relevant chunks for the agent."]],
        ["Self-hosting", ["Docker with Postgres for production; set N8N_ENCRYPTION_KEY, WEBHOOK_URL and a timezone (GENERIC_TIMEZONE).", "Queue mode: EXECUTIONS_MODE=queue with Redis; a main instance receives triggers and workers run executions, scaled horizontally."]],
      ],
      tip: ["Give the agent few, well-described tools; descriptions decide when they are called.", "Add a human approval step (Wait for webhook or a form) before agents send emails or spend money.", "Back up the database and the encryption key together."],
      c: [["Queue mode with Docker Compose (excerpt)", "yaml", `services:
  n8n:
    image: n8nio/n8n
    environment:
      - DB_TYPE=postgresdb
      - DB_POSTGRESDB_HOST=postgres
      - EXECUTIONS_MODE=queue
      - QUEUE_BULL_REDIS_HOST=redis
      - N8N_ENCRYPTION_KEY=\${N8N_ENCRYPTION_KEY}
      - WEBHOOK_URL=https://n8n.example.com/
  worker:
    image: n8nio/n8n
    command: worker
    environment:   # same DB, Redis and encryption key as the main instance
      - EXECUTIONS_MODE=queue
      - QUEUE_BULL_REDIS_HOST=redis
      - N8N_ENCRYPTION_KEY=\${N8N_ENCRYPTION_KEY}`]],
      q: [["How do you scale n8n when executions start queuing?", "Switch to queue mode with Redis and Postgres, keep one main instance for the editor and triggers, add worker containers (and webhook processors for heavy webhook traffic), and tune worker concurrency.", "senior"]],
    },
  },
  inngest: {
    "Event-driven durable functions": {
      n: [
        ["The model", ["You send events (inngest.send({ name, data })); functions subscribe to events or a cron and run in steps.", "Your app exposes one endpoint with serve(); Inngest calls it over HTTP for each step, so it runs on serverless platforms."]],
        ["Durable steps", ["step.run(\"id\", fn) runs once and memoises its result; if a later step fails, the function re-runs but completed steps return their saved results.", "Each step retries on its own, so a failing email call does not redo the payment step."]],
        ["Code outside steps", ["The function body re-executes for each step, so code outside step.run runs many times; keep side effects inside steps.", "Step ids must be stable and unique within a function."]],
      ],
      tip: ["Put every side effect (DB write, API call) inside step.run.", "Type your events with EventSchemas so send() and handlers agree.", "Keep step outputs small and serialisable; they are stored."],
      m: [["What happens to completed steps when a later step fails and the function retries?", ["They run again", "Their memoised results are reused", "The function starts from a new event", "They are rolled back"], 1, "Memoisation is what makes Inngest functions durable."],
        ["Why does Inngest work on serverless platforms?", ["It keeps a socket open", "It calls your serve() endpoint over HTTP for each step", "It runs your code on its own servers only", "It needs a long-running worker"], 1, "Each step is a short HTTP request."]],
      q: [["Why must side effects live inside step.run?", "The function body re-runs from the top for every step; code outside steps would repeat (double emails, double writes). Inside steps it runs once and later replays use the stored result.", "mid"]],
    },
    "Errors, retries and idempotency": {
      n: [
        ["Retries", ["Functions retry failed steps with exponential backoff (default 4 retries); set retries per function.", "Throw NonRetriableError for permanent failures (bad input, missing record) and RetryAfterError to wait a specific time."]],
        ["When everything fails", ["onFailure runs after retries are exhausted: alert, refund, or mark the record failed.", "Failed runs stay visible and can be replayed in bulk after a fix."]],
        ["Idempotency", ["Send events with an id: duplicates with the same id within 24 hours are ignored.", "Function-level idempotency (an expression such as event.data.orderId) runs once per key in 24 hours."]],
      ],
      tip: ["Distinguish permanent and temporary errors explicitly.", "Use the order or payment id as the event id.", "Keep onFailure handlers simple and safe to run twice."],
      c: [["Retries, permanent errors and onFailure", "typescript", `import { inngest } from "./client";
import { NonRetriableError } from "inngest";

export const chargeOrder = inngest.createFunction(
  {
    id: "charge-order",
    retries: 5,
    idempotency: "event.data.orderId",
    onFailure: async ({ event, step }) => {
      await step.run("mark-failed", () => markOrderFailed(event.data.event.data.orderId));
    },
  },
  { event: "order/placed" },
  async ({ event, step }) => {
    const order = await step.run("load", () => getOrder(event.data.orderId));
    if (!order) throw new NonRetriableError("Order not found");
    await step.run("charge", () => charge(order.id, order.total));
  },
);`]],
      m: [["Which error stops retries immediately?", ["Error", "NonRetriableError", "TimeoutError", "RetryAfterError"], 1, "It marks the failure as permanent."],
        ["Two events arrive with the same id within 24 hours. What happens?", ["Both run", "The second is ignored", "Both fail", "They are merged"], 1, "Event ids deduplicate sends."]],
      q: [["How do you make sure an order is charged only once even if the event is sent twice?", "Send the event with the order id as its id, set function idempotency on event.data.orderId, and make the charge itself idempotent with a payment provider idempotency key.", "senior"]],
    },
    "Local dev server and observability": {
      n: [
        ["Dev server", ["npx inngest-cli@latest dev -u http://localhost:3000/api/inngest discovers your functions and gives a dashboard at localhost:8288.", "Send test events from the dashboard and watch each step's input, output and timing."]],
        ["Production visibility", ["Runs are searchable by function, event and status; each shows step timeline, logs and errors.", "Replay re-runs failed runs over a time range once the bug is fixed."]],
        ["Deploying", ["Set INNGEST_EVENT_KEY and INNGEST_SIGNING_KEY; sync the app URL after deploys (integrations do it automatically).", "The signing key verifies that requests to serve() come from Inngest."]],
      ],
      tip: ["Run the dev server alongside next dev during development.", "Log with the provided logger so logs attach to runs.", "Use Replay instead of writing one-off scripts to reprocess failures."],
      c: [["Serving functions in Next.js", "typescript", `// app/api/inngest/route.ts
import { serve } from "inngest/next";
import { inngest } from "@/inngest/client";
import { chargeOrder, sendWelcome } from "@/inngest/functions";

export const { GET, POST, PUT } = serve({
  client: inngest,
  functions: [chargeOrder, sendWelcome],
});`]],
      m: [["What does INNGEST_SIGNING_KEY do?", ["Encrypts events", "Lets your endpoint verify requests come from Inngest", "Names the app", "Enables the dev server"], 1, "Unsigned requests to serve() are rejected in production."],
        ["How do you reprocess runs that failed during an outage?", ["Resend every event by hand", "Use Replay for the failed runs", "Restart the server", "Delete and recreate the function"], 1, "Replay re-runs failed runs in bulk."]],
      q: [["What would you check first when a function never runs in production?", "That the app is synced with the right URL, the signing and event keys are set, the serve route exports the function, and the event name matches exactly; the dashboard shows whether the event arrived.", "mid"]],
    },
    "Sleeps, waits, concurrency and AI steps": {
      n: [
        ["Pausing", ["step.sleep(\"wait\", \"3d\") and step.sleepUntil(\"until\", date) pause without holding a server; the function resumes later.", "step.waitForEvent(\"paid\", { event: \"invoice/paid\", timeout: \"7d\", if: \"async.data.invoiceId == event.data.invoiceId\" }) returns the event or null on timeout."]],
        ["Flow control", ["concurrency: { limit: 5, key: \"event.data.userId\" } caps parallel runs per key.", "throttle and rateLimit protect APIs; debounce waits for quiet; priority reorders; batchEvents groups events."]],
        ["AI steps", ["step.ai.infer calls a model with Inngest tracking the request (and offloading the wait); step.ai.wrap wraps an SDK call as a step.", "AgentKit builds multi-agent networks on top of steps."]],
      ],
      tip: ["Use concurrency keys per tenant so one customer cannot starve others.", "Always handle the null result of waitForEvent.", "Prefer debounce for noisy events like document edits."],
      c: [["Trial reminder with a wait", "typescript", `export const trialFlow = inngest.createFunction(
  { id: "trial-flow", concurrency: { limit: 10 } },
  { event: "user/trial.started" },
  async ({ event, step }) => {
    await step.sleep("wait-11-days", "11d");
    const upgraded = await step.waitForEvent("upgrade", {
      event: "billing/subscribed",
      timeout: "3d",
      if: "async.data.userId == event.data.userId",
    });
    if (!upgraded) {
      await step.run("send-reminder", () => sendTrialEndingEmail(event.data.userId));
    }
  },
);`]],
      q: [["How do you stop one large customer from using all your function capacity?", "Set concurrency with a key such as event.data.accountId so each account gets its own limit, optionally plus a global limit, and add throttling for downstream APIs.", "senior"]],
    },
    "Fan-out and batching": {
      n: [
        ["Fan-out", ["Several functions can listen to the same event: on user/signup, one sends email, one creates a CRM record, one starts onboarding.", "Each function retries independently, so one failing does not block the others."]],
        ["Sending many events", ["inngest.send([...]) or step.sendEvent(\"id\", events) inside a function fans work out to many runs.", "Use it to split a large job into one run per item for parallelism and isolation."]],
        ["Batching", ["batchEvents: { maxSize: 100, timeout: \"5s\" } delivers up to 100 events in one run (event list in events).", "Good for bulk inserts or APIs with batch endpoints."]],
      ],
      tip: ["Prefer fan-out over one giant function that does everything.", "Use step.sendEvent inside functions so sends are durable.", "Combine batching with a key to batch per tenant."],
      c: [["Fan-out from a cron job", "typescript", `export const nightly = inngest.createFunction(
  { id: "nightly-reports" },
  { cron: "0 2 * * *" },
  async ({ step }) => {
    const accounts = await step.run("list", () => listActiveAccountIds());
    await step.sendEvent("fan-out", accounts.map(id => ({
      name: "report/generate",
      data: { accountId: id },
    })));
  },
);

export const generate = inngest.createFunction(
  { id: "generate-report", concurrency: { limit: 20 } },
  { event: "report/generate" },
  async ({ event, step }) => { await step.run("build", () => buildReport(event.data.accountId)); },
);`]],
      m: [["Two functions listen to user/signup and one fails. What happens to the other?", ["It also fails", "It runs and succeeds independently", "It waits for the first", "Both retry together"], 1, "Each function is its own run."],
        ["What does batchEvents give a function?", ["Higher retries", "Up to maxSize events in a single run", "Priority", "Exactly-once delivery"], 1, "Events arrive as a list in the handler."]],
      q: [["Why fan out a nightly job into one run per account?", "Each account runs, retries and fails independently with its own logs; concurrency limits control load; a bug in one account does not stop the rest.", "mid"]],
    },
  },
  celery: {
    "Celery architecture": {
      n: [
        ["The pieces", ["Producer: your app calls a task, which serialises a message.", "Broker: a queue (RabbitMQ or Redis) holds messages.", "Worker: processes that fetch and execute tasks.", "Result backend (optional): Redis, a database or RPC stores return values and states."]],
        ["The flow", ["send_task.delay(...) → message in broker → worker reserves it → runs it → acknowledges → stores result.", "Producers and workers share the task code but scale independently."]],
        ["Configuration", ["One Celery app (Celery(\"proj\", broker=..., backend=...)) loaded by both web and workers.", "Serialiser defaults to JSON, so arguments must be JSON-serialisable."]],
      ],
      tip: ["Leave the result backend off if you never read results.", "Keep task arguments small: ids, not objects.", "Run workers under a process manager (systemd, Kubernetes) so they restart."],
      c: [["A minimal Celery app", "python", `# proj/celery_app.py
from celery import Celery

app = Celery(
    "proj",
    broker="redis://localhost:6379/0",
    backend="redis://localhost:6379/1",
)
app.conf.update(task_serializer="json", accept_content=["json"], timezone="UTC")

@app.task
def add(x, y):
    return x + y

# Start a worker:  celery -A proj.celery_app worker -l info`]],
      m: [["Which component stores task return values?", ["Broker", "Result backend", "Beat", "Flower"], 1, "The broker only carries messages."]],
      q: [["Why use Celery instead of a background thread in the web process?", "Work survives web restarts, runs on separate scalable workers, gets retries, scheduling and monitoring, and does not compete with request handling for CPU.", "basic"]],
    },
    "Defining and calling tasks": {
      n: [
        ["Defining", ["@app.task in the app module; @shared_task in reusable apps (Django) so they bind to whatever app is current.", "bind=True passes self (the task instance) for retries and request info (self.request.id)."]],
        ["Calling", ["task.delay(a, b) is apply_async(args=(a, b)).", "apply_async(args, kwargs, countdown=60, eta=datetime, expires=..., queue=\"emails\", priority=...) adds options."]],
        ["Signatures", ["task.s(a) builds a signature you can pass around, link or compose later.", "Calling task(a) directly runs it inline, not on a worker."]],
      ],
      tip: ["Call tasks after the database transaction commits (transaction.on_commit in Django).", "Name tasks explicitly (name=\"emails.send_welcome\") to survive refactors.", "Use countdown for short delays, beat or eta for schedules."],
      m: [["What does add(2, 3) (without delay) do?", ["Queues the task", "Runs it inline in the current process", "Fails", "Schedules it for later"], 1, "Only delay/apply_async send a message."],
        ["Which option sends a task to a named queue?", ["countdown", "queue", "expires", "link"], 1, "apply_async(queue=\"emails\")."]],
      q: [["A task can't find a row that the view just created. Why?", "The task was sent before the transaction committed, so the worker read the database first. Send it in transaction.on_commit (or after commit) instead.", "senior"]],
    },
    "Brokers: Redis vs RabbitMQ": {
      n: [
        ["RabbitMQ", ["A real AMQP broker: acknowledgements, durable queues, routing exchanges, priorities and quorum queues.", "The most battle-tested Celery broker for reliability."]],
        ["Redis", ["Simple to run and often already present; very fast.", "Uses a visibility timeout: an unacknowledged task is re-delivered after it (default 1 hour), which matters for long or eta tasks."]],
        ["Choosing", ["Pick RabbitMQ when delivery guarantees and complex routing matter; Redis when simplicity and speed matter and you accept its trade-offs.", "Managed options (Amazon MQ, Cloud Redis) reduce operational load; SQS is supported with limitations."]],
      ],
      tip: ["Set Redis visibility_timeout above your longest task or eta.", "Make RabbitMQ queues durable and messages persistent.", "Keep the broker separate from your cache Redis if you can, so evictions never drop tasks."],
      c: [["Broker configuration", "python", `# RabbitMQ
app.conf.broker_url = "amqp://user:pass@rabbit:5672//"

# Redis, with a visibility timeout longer than the longest task / eta
app.conf.broker_url = "redis://redis:6379/0"
app.conf.broker_transport_options = {"visibility_timeout": 4 * 3600}`]],
      m: [["What happens with Redis when a task's eta is longer than the visibility timeout?", ["Nothing", "It can be delivered again to another worker", "It is deleted", "It runs faster"], 1, "Unacknowledged messages are re-delivered after the timeout."],
        ["Why avoid using an evicting cache Redis as the broker?", ["It is slower", "Memory evictions can drop queued tasks", "Celery refuses it", "It disables retries"], 1, "maxmemory policies may delete keys."]],
      q: [["What is Redis's visibility timeout and why does it matter?", "Reserved but unacknowledged tasks go back to the queue after the timeout. If tasks (or eta countdowns) run longer, they run twice, so set the timeout above the longest task.", "senior"]],
    },
    "Results and AsyncResult": {
      n: [
        ["States", ["PENDING (unknown or waiting), STARTED (if task_track_started), RETRY, SUCCESS, FAILURE.", "PENDING is also returned for ids that never existed."]],
        ["Reading", ["result = task.delay(...); result.id; AsyncResult(id).status, .ready(), .get(timeout=10).", ".get() re-raises the task's exception unless propagate=False."]],
        ["In web apps", ["Return the task id to the client, then poll a status endpoint or push updates over WebSockets.", "Set result_expires so old results are cleaned up."]],
      ],
      tip: ["Never call .get() inside another task (can deadlock); use chains instead.", "Use ignore_result=True for fire-and-forget tasks.", "Store meaningful progress with self.update_state(state=\"PROGRESS\", meta=...)."],
      c: [["Status endpoint for a long task", "python", `from celery.result import AsyncResult
from fastapi import FastAPI

api = FastAPI()

@api.post("/reports")
def start():
    r = build_report.delay(user_id=42)
    return {"task_id": r.id}

@api.get("/reports/{task_id}")
def status(task_id: str):
    r = AsyncResult(task_id, app=celery_app)
    return {"state": r.state, "info": r.info if r.state == "PROGRESS" else None,
            "result": r.result if r.successful() else None}`]],
      m: [["What does AsyncResult return for an id that never existed?", ["FAILURE", "PENDING", "An exception", "None"], 1, "Celery cannot tell unknown from waiting."],
        ["Why not call result.get() inside a task?", ["It is slow only", "It can deadlock workers waiting on each other", "It is not allowed in Python", "It clears the result"], 1, "Use chains or chords to depend on results."]],
      q: [["How do you show progress of a long Celery task in a UI?", "Call self.update_state(state=\"PROGRESS\", meta={\"done\": n, \"total\": t}) inside the task, return the task id to the client and poll a status endpoint (or push updates).", "mid"]],
    },
    "Retries and backoff": {
      n: [
        ["Manual retry", ["bind=True, then raise self.retry(exc=e, countdown=30) inside except.", "max_retries limits attempts; after that the exception is raised and the task fails."]],
        ["Automatic retry", ["autoretry_for=(RequestException,) with retry_backoff=True, retry_backoff_max=600 and retry_jitter=True.", "Jitter spreads retries so many failing tasks don't hit the API at once."]],
        ["What to retry", ["Retry temporary failures (timeouts, 429, 5xx); fail fast on bad input (4xx).", "Make retried tasks idempotent: a retry may follow a partial success."]],
      ],
      tip: ["Respect Retry-After headers by passing countdown.", "Log the attempt number (self.request.retries).", "Don't retry forever: alert after the final failure."],
      c: [["Exponential backoff with jitter", "python", `import requests

@app.task(
    bind=True,
    autoretry_for=(requests.Timeout, requests.ConnectionError),
    retry_backoff=True, retry_backoff_max=600, retry_jitter=True,
    max_retries=6,
)
def sync_customer(self, customer_id: int):
    resp = requests.post(CRM_URL, json=load(customer_id), timeout=10)
    if resp.status_code == 429:
        raise self.retry(countdown=int(resp.headers.get("Retry-After", 60)))
    resp.raise_for_status()`]],
      m: [["What does retry_jitter add?", ["More retries", "Randomness to delays so retries spread out", "A timeout", "Logging"], 1, "It avoids thundering herds."],
        ["Which error should usually not be retried?", ["Timeout", "HTTP 503", "HTTP 400 Bad Request", "Connection reset"], 2, "Bad input will fail again."]],
      q: [["How do you handle an API that rate-limits your tasks?", "Retry on 429 with the Retry-After delay, add backoff and jitter, and limit throughput with rate_limit on the task or a dedicated queue with fewer workers.", "mid"]],
    },
    "Idempotency and acks_late": {
      n: [
        ["Acknowledgement timing", ["Default: a task is acknowledged when a worker receives it; if the worker dies mid-task, the task is lost.", "acks_late=True acknowledges after it finishes, so a crash re-delivers it: at-least-once."]],
        ["Making tasks idempotent", ["Check state before acting (\"already sent?\"), use unique constraints, upserts and provider idempotency keys.", "Design for a task running twice, partially or concurrently."]],
        ["Related settings", ["task_reject_on_worker_lost=True re-queues tasks when a worker process is killed (use with care: poison tasks loop).", "worker_prefetch_multiplier=1 with acks_late avoids holding many unacknowledged tasks."]],
      ],
      tip: ["Use acks_late for important tasks and make them idempotent.", "Record processed message ids in a table with a unique key.", "Watch for poison tasks that crash workers repeatedly."],
      c: [["An idempotent, late-acknowledged task", "python", `@app.task(acks_late=True, bind=True)
def send_invoice_email(self, invoice_id: int):
    inv = Invoice.objects.get(pk=invoice_id)
    if inv.email_sent_at:          # already done by an earlier attempt
        return "skipped"
    mailer.send(inv.customer_email, render(inv),
                idempotency_key=f"invoice-email-{invoice_id}")
    Invoice.objects.filter(pk=invoice_id, email_sent_at__isnull=True)\\
                   .update(email_sent_at=now())`]],
      m: [["With acks_late=True and a worker crash mid-task, what happens?", ["The task is lost", "The task is re-delivered and runs again", "The broker deletes the queue", "Beat restarts it"], 1, "It was never acknowledged."]],
      q: [["Can Celery guarantee exactly-once execution?", "No. It gives at-most-once (early ack) or at-least-once (acks_late). Exactly-once effects come from idempotent tasks: dedupe keys, unique constraints and idempotent external calls.", "senior"]],
    },
    "Time limits and expiry": {
      n: [
        ["Soft and hard limits", ["soft_time_limit raises SoftTimeLimitExceeded inside the task so it can clean up.", "time_limit kills the worker process after the hard limit; no cleanup runs."]],
        ["Expiry", ["expires=300 (seconds or a datetime) revokes a task that has not started in time.", "Useful for notifications or cache warms that are pointless when late."]],
        ["Global defaults", ["task_soft_time_limit and task_time_limit in config; override per task.", "Set the soft limit a little below the hard one."]],
      ],
      tip: ["Always set limits; a hung HTTP call can block a worker forever.", "Set timeouts on network calls inside tasks too.", "Use expires on time-sensitive tasks."],
      c: [["Soft limit with cleanup", "python", `from celery.exceptions import SoftTimeLimitExceeded

@app.task(soft_time_limit=50, time_limit=60)
def render_video(job_id: int):
    tmp = start_render(job_id)
    try:
        return finish_render(tmp)
    except SoftTimeLimitExceeded:
        cleanup(tmp)
        mark_timed_out(job_id)
        raise

# A reminder that is useless after 5 minutes
send_push.apply_async(args=[user_id], expires=300)`]],
      m: [["What happens at the soft time limit?", ["The process is killed", "SoftTimeLimitExceeded is raised in the task", "The task is retried", "Nothing"], 1, "The task can catch it and clean up."],
        ["What does expires do?", ["Deletes results", "Revokes the task if it hasn't started in time", "Sets a hard limit", "Delays the task"], 1, "Late tasks are dropped."]],
      q: [["Why set both soft and hard time limits?", "The soft limit lets the task clean up and record failure; the hard limit guarantees the worker is freed if the task ignores or cannot handle the soft signal.", "mid"]],
    },
    "Canvas: chain, group and chord": {
      n: [
        ["Building blocks", ["Signature: task.s(args) (receives the previous result) or task.si(args) (immutable, ignores it).", "chain(a.s(), b.s(), c.s()) or a.s() | b.s(): each result feeds the next."]],
        ["Parallel work", ["group(task.s(i) for i in items) runs in parallel and returns a GroupResult.", "chord(group, callback.s()) runs the callback with the list of results once all finish; it needs a result backend."]],
        ["Errors", ["If a task in a chain fails, the rest don't run; link_error attaches an error callback.", "A failing member makes the chord callback fail too."]],
      ],
      tip: ["Keep chord groups reasonably sized; huge chords strain the backend.", "Use si() when a step doesn't need the previous result.", "Avoid waiting on results inside tasks; let canvas pass them."],
      c: [["Thumbnail pipeline with a chord", "python", `from celery import chain, chord, group

workflow = chain(
    fetch_album.s(album_id),                    # -> list of photo ids
    split_photos.s(),
)

# Resize every photo in parallel, then publish once all are done
job = chord(
    group(make_thumbnail.s(pid) for pid in photo_ids),
    publish_album.si(album_id),
)
job.apply_async()`]],
      m: [["What does a chord need that a group does not?", ["A beat process", "A result backend", "RabbitMQ", "acks_late"], 1, "The callback waits on stored results."],
        ["Which signature ignores the previous task's result?", [".s()", ".si()", ".delay()", ".map()"], 1, "Immutable signatures."]],
      q: [["How would you process 10,000 images and email a summary at the end?", "Use a chord of resize tasks (or chunks/batches of ids to keep it manageable) with a summary callback; make each task idempotent and use a result backend.", "senior"]],
    },
    "Periodic tasks with Celery beat": {
      n: [
        ["Schedules", ["beat_schedule maps names to a task, schedule (seconds, timedelta or crontab(...)) and args.", "crontab(minute=0, hour=\"*/6\") runs every six hours; set timezone in config."]],
        ["Running beat", ["celery -A proj beat; exactly one beat process, or every schedule fires twice.", "django-celery-beat stores schedules in the database so admins can edit them."]],
        ["Reliability", ["If beat is down, schedules are missed; tasks themselves should handle catching up.", "Make periodic tasks idempotent and short; fan out heavy work to normal tasks."]],
      ],
      tip: ["Run beat as a single replica (or with a lock-based scheduler).", "Use expires on periodic tasks so a backlog does not pile up.", "Log each run to detect missed schedules."],
      c: [["A beat schedule", "python", `from celery.schedules import crontab

app.conf.timezone = "UTC"
app.conf.beat_schedule = {
    "cleanup-sessions-hourly": {
        "task": "accounts.tasks.cleanup_sessions",
        "schedule": crontab(minute=0),
    },
    "daily-digest": {
        "task": "emails.tasks.send_digest",
        "schedule": crontab(hour=7, minute=30),
        "options": {"expires": 3600},
    },
}`]],
      m: [["What happens if you run two beat processes?", ["Load is shared", "Every scheduled task is sent twice", "Beat refuses to start", "Nothing"], 1, "Each beat sends every schedule."],
        ["Which library stores beat schedules in the Django database?", ["django-celery-results", "django-celery-beat", "flower", "kombu"], 1, "Schedules become editable models."]],
      q: [["How do you make a daily report robust if beat was down at the scheduled time?", "Make the task compute what is missing (last successful run date) rather than assume \"today\", keep it idempotent, and alert when a run is missing.", "senior"]],
    },
    "Routing and queues": {
      n: [
        ["Routing", ["task_routes = {\"emails.*\": {\"queue\": \"emails\"}, \"reports.*\": {\"queue\": \"reports\"}}.", "Or per call: apply_async(queue=\"high\")."]],
        ["Workers per queue", ["celery -A proj worker -Q emails -c 8 and another worker -Q reports -c 2.", "Separate pools stop slow work from blocking fast, user-facing work."]],
        ["Priorities", ["RabbitMQ supports message priorities (x-max-priority); Redis priority is emulated.", "Separate queues are usually clearer than priorities."]],
      ],
      tip: ["Name queues by latency needs (high, default, bulk).", "Monitor queue length per queue.", "Make sure some worker consumes every queue you route to."],
      c: [["Routes and dedicated workers", "python", `app.conf.task_default_queue = "default"
app.conf.task_routes = {
    "emails.tasks.*": {"queue": "emails"},
    "reports.tasks.*": {"queue": "bulk"},
}

# Shell:
#   celery -A proj worker -Q emails,default -c 8 -n fast@%h
#   celery -A proj worker -Q bulk -c 2 --prefetch-multiplier=1 -n bulk@%h`]],
      m: [["Why might tasks sit in a queue forever?", ["They are too small", "No worker consumes that queue", "Beat is off", "acks_late is on"], 1, "Workers only consume queues given with -Q."],
        ["What is the main benefit of separate queues?", ["Fewer tasks", "Isolating slow work from latency-sensitive work", "Exactly-once delivery", "Smaller messages"], 1, "Each queue gets its own workers."]],
      q: [["How would you design queues for an app with emails, reports and ML jobs?", "Separate queues (emails high, reports bulk, ml with GPU workers), route by task name, size each worker pool for its workload, and monitor each queue's depth and latency.", "senior"]],
    },
    "Concurrency, prefetch and pools": {
      n: [
        ["Pools", ["prefork (default): processes, good for CPU work and isolation.", "threads, gevent or eventlet: many concurrent I/O-bound tasks; solo: one at a time (debugging)."]],
        ["Concurrency", ["-c sets processes or greenlets; default is the number of CPUs.", "max_tasks_per_child recycles processes to contain memory leaks."]],
        ["Prefetch", ["Each process reserves worker_prefetch_multiplier tasks (default 4) ahead.", "For long tasks set it to 1 (with acks_late) so tasks are not stuck behind a busy process."]],
      ],
      tip: ["Use gevent only if your libraries are gevent-friendly.", "Set max_memory_per_child or max_tasks_per_child for leaky tasks.", "Measure: more concurrency is not always faster."],
      c: [["Worker settings for long tasks", "python", `app.conf.update(
    worker_prefetch_multiplier=1,     # reserve one task at a time
    task_acks_late=True,
    worker_max_tasks_per_child=200,   # recycle processes
)

# I/O heavy worker:  celery -A proj worker -P gevent -c 200 -Q webhooks`]],
      m: [["Which pool suits thousands of I/O-bound HTTP calls?", ["prefork", "gevent", "solo", "beat"], 1, "Greenlets handle many waiting connections."],
        ["Why set prefetch multiplier to 1 for long tasks?", ["To save memory only", "So a busy process does not hold tasks other workers could run", "To enable retries", "To disable acks"], 1, "Prefetched tasks wait behind the running one."]],
      q: [["Workers are idle while tasks wait. What could cause it?", "Prefetching: one process reserved several long tasks. Set worker_prefetch_multiplier=1 with acks_late, and check that idle workers consume that queue.", "senior"]],
    },
    "Monitoring with Flower": {
      n: [
        ["Flower", ["celery -A proj flower gives a web UI: workers, active and failed tasks, task details and rates.", "It can also revoke tasks, change pool size and restart workers; protect it with auth."]],
        ["Metrics", ["Flower exposes Prometheus metrics; celery-exporter is another option.", "Track queue length, task latency (queued to started), runtime, failure rate and worker count."]],
        ["Events", ["Monitoring relies on worker events (-E or worker_send_task_events=True).", "Use celery inspect active/reserved and celery events for quick checks."]],
      ],
      tip: ["Alert on queue depth and age, not only on failures.", "Never expose Flower publicly without authentication.", "Send task exceptions to an error tracker (Sentry has a Celery integration)."],
      c: [["Inspect commands and Flower", "bash", `celery -A proj worker -l info -E          # send events for monitoring
celery -A proj flower --port=5555 --basic-auth=admin:$FLOWER_PASS

celery -A proj inspect active             # tasks running now
celery -A proj inspect reserved           # prefetched tasks
celery -A proj control revoke <task-id>   # cancel a task`]],
      m: [["What must be on for Flower to see task details?", ["Result backend only", "Worker events (-E)", "Beat", "acks_late"], 1, "Flower listens to events."],
        ["Which metric best shows users are waiting on background work?", ["CPU", "Time from queued to started (queue latency)", "Number of tasks defined", "Broker version"], 1, "Latency reflects backlog."]],
      q: [["How would you know Celery is falling behind before users complain?", "Alert on queue depth and the age of the oldest message (or queue latency), plus worker count and failure rate, exported to Prometheus/Grafana or your APM.", "mid"]],
    },
    "Celery with Django and FastAPI": {
      n: [
        ["Django", ["proj/celery.py: set DJANGO_SETTINGS_MODULE, app.config_from_object(\"django.conf:settings\", namespace=\"CELERY\"), app.autodiscover_tasks().", "Import the app in proj/__init__.py; tasks live in each app's tasks.py with @shared_task."]],
        ["FastAPI", ["Import the Celery app and call task.delay() in endpoints; return 202 with the task id.", "For light work, BackgroundTasks may be enough; use Celery for heavy, retried or scheduled work."]],
        ["Data passing", ["Pass ids, not ORM objects or sessions; reload inside the task.", "Use transaction.on_commit so tasks see committed data."]],
      ],
      tip: ["Use separate settings for the worker if it needs different resources.", "Close database connections properly in long-running workers.", "Reuse the same Docker image for web and worker."],
      c: [["Django wiring", "python", `# proj/celery.py
import os
from celery import Celery

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "proj.settings")
app = Celery("proj")
app.config_from_object("django.conf:settings", namespace="CELERY")
app.autodiscover_tasks()

# proj/__init__.py
from .celery import app as celery_app
__all__ = ("celery_app",)

# orders/views.py
from django.db import transaction
transaction.on_commit(lambda: send_receipt.delay(order.id))`]],
      m: [["What does namespace=\"CELERY\" mean in Django config?", ["Tasks must start with CELERY", "Celery reads settings prefixed CELERY_ (CELERY_BROKER_URL)", "It names the queue", "It enables beat"], 1, "Settings like CELERY_BROKER_URL map to broker_url."],
        ["When is FastAPI BackgroundTasks enough?", ["Heavy CPU jobs", "Small work that can be lost if the process restarts", "Scheduled jobs", "Jobs needing retries across machines"], 1, "It runs in the same process after the response."]],
      q: [["BackgroundTasks or Celery in FastAPI?", "BackgroundTasks for quick, non-critical work after a response (logging, a small email). Celery for heavy, long, retried, scheduled or distributed work that must survive restarts.", "mid"]],
    },
    "Testing Celery tasks": {
      n: [
        ["Unit tests", ["Call the task function directly (task(args) or task.run(args)) and assert on effects; mock external APIs.", "Test retry logic by mocking self.retry or using apply() which runs locally."]],
        ["Eager mode", ["task_always_eager=True runs tasks inline on delay(); handy but hides serialisation and transaction issues.", "task_eager_propagates=True raises task exceptions in tests."]],
        ["Integration tests", ["The pytest plugin (celery.contrib.pytest) gives celery_app and celery_worker fixtures running a real worker in a thread.", "Assert that views enqueue tasks by mocking .delay."]],
      ],
      tip: ["Test the task body, then separately test that the right task was enqueued.", "Keep business logic in plain functions the task calls.", "Run at least one test with a real worker and broker in CI."],
      c: [["pytest examples", "python", `from unittest.mock import patch

def test_send_invoice_email_skips_when_sent(invoice_factory):
    inv = invoice_factory(email_sent_at=now())
    assert send_invoice_email(inv.id) == "skipped"

def test_checkout_enqueues_receipt(client):
    with patch("orders.views.send_receipt.delay") as delay:
        client.post("/checkout", {...})
    delay.assert_called_once()

def test_with_real_worker(celery_app, celery_worker):
    assert add.delay(2, 3).get(timeout=10) == 5`]],
      m: [["What does task_always_eager hide?", ["Task logic bugs", "Serialisation and broker or transaction timing issues", "Syntax errors", "Return values"], 1, "Nothing is serialised or sent."],
        ["How do you check a view queued a task without running it?", ["Run a worker", "Mock task.delay and assert it was called", "Read Flower", "Use beat"], 1, "Mocking isolates the view."]],
      q: [["Why is eager mode risky as your only testing approach?", "Arguments are never serialised, tasks run inside the request's transaction, and no broker or worker is involved, so bugs like non-JSON arguments or reading uncommitted data pass tests and fail in production.", "senior"]],
    },
    "Celery interview questions": {
      n: [
        ["Core concepts to explain", ["Producer, broker, worker, result backend; delay vs apply_async; signatures and canvas.", "At-least-once delivery with acks_late, so tasks must be idempotent."]],
        ["Operations", ["Routing to queues, concurrency pools, prefetch, time limits, beat as a single instance.", "Monitoring with Flower and metrics; error tracking."]],
        ["Alternatives", ["RQ (simple Redis queue), Dramatiq (simpler, reliable defaults), Huey, arq (asyncio).", "Cloud queues (SQS, Pub/Sub) or durable workflow engines (Temporal, Inngest) for long workflows."]],
      ],
      tip: ["Answer with a real incident: a duplicate email, a stuck queue, a memory leak.", "Mention transaction.on_commit; it shows practical experience.", "Know when Celery is overkill."],
      c: [["A production-ready task checklist in code", "python", `@app.task(
    bind=True,
    name="billing.charge_invoice",      # stable name
    acks_late=True,                     # at-least-once
    autoretry_for=(TransientError,),
    retry_backoff=True, retry_jitter=True, max_retries=5,
    soft_time_limit=30, time_limit=40,
    queue="billing",
)
def charge_invoice(self, invoice_id: int):   # ids, not objects
    if already_charged(invoice_id):            # idempotent
        return
    charge(invoice_id, idempotency_key=f"inv-{invoice_id}")`]],
      m: [["Which guarantee does Celery with acks_late give?", ["Exactly once", "At least once", "At most once", "None"], 1, "Crashes cause re-delivery."],
        ["Which tool is a durable workflow engine rather than a task queue?", ["RQ", "Temporal", "Dramatiq", "Huey"], 1, "Temporal persists workflow state across steps."]],
      q: [["When would you choose something other than Celery?", "For a tiny app with simple jobs, RQ or BackgroundTasks; for asyncio apps, arq; for long multi-step workflows with waits and state, a durable engine like Temporal or Inngest; for serverless, a managed queue.", "senior"]],
    },
  },
};

export default pack;
