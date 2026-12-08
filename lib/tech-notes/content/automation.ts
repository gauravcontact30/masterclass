import type { ContentPack } from "../source";

/** Workflows & jobs: n8n, Inngest. */
const pack: ContentPack = {
  n8n: [
    { t: "Workflows, nodes and triggers", u: "Basics", s: 5,
      i: ["n8n is a fair-code workflow automation tool: build workflows from nodes on a canvas, self-hosted or in the cloud.", "Every workflow starts with a trigger: Webhook, Schedule (cron), app events, manual, chat, form or another workflow.", "Nodes pass items (arrays of JSON) to the next node; each node runs once per item by default.", "Credentials are stored encrypted and reused across nodes."],
      k: [["What flows between nodes?", "Items: an array of { json, binary } objects.", 5], ["Start a workflow from HTTP?", "Webhook trigger (test and production URLs).", 5]],
      q: [["n8n vs Zapier?", "n8n can be self-hosted, has code nodes, branching and AI agent nodes, and prices by execution not task; Zapier is hosted-only with a simpler builder.", "basic"]],
      m: [["Data between nodes is…", ["Items of JSON", "CSV only", "Strings", "XML"], 0, "Items."], ["Time-based start?", ["Schedule Trigger", "Webhook", "Wait", "Merge"], 0, "Schedule/cron."]] },
    { t: "Expressions, Code node and logic", u: "Building", s: 4,
      i: ["Expressions {{ $json.field }} read data from the current item; $('Node name').item reads other nodes.", "The Code node runs JavaScript or Python over items.", "IF, Switch, Merge, Loop Over Items and Wait shape control flow.", "Error workflows and retry settings handle failures."],
      k: [["Current item's field?", "{{ $json.email }}.", 5], ["Process in batches?", "Loop Over Items (Split in Batches).", 4]],
      c: [["Code node (JavaScript)", "javascript", "return $input.all().map(item => ({\n  json: { ...item.json, total: item.json.price * item.json.qty },\n}));"]],
      q: [["How do you handle a flaky API step?", "Enable Retry On Fail with wait between tries, set Continue On Fail where safe, and attach an error workflow that alerts and logs.", "mid"]],
      m: [["Branch by condition?", ["IF/Switch", "Merge", "Set", "Wait"], 0, "IF or Switch."], ["Custom code node languages?", ["JavaScript and Python", "Java", "Go", "Ruby"], 0, "JS and Python."]] },
    { t: "AI agents and self-hosting", u: "Advanced", s: 4,
      i: ["The AI Agent node (LangChain-based) connects a chat model, memory and tools, including other workflows and MCP.", "Vector store nodes support RAG with embeddings.", "Self-host with Docker and Postgres; queue mode with Redis and workers scales executions.", "Set N8N_ENCRYPTION_KEY and back it up: credentials depend on it."],
      k: [["Scale n8n?", "Queue mode: main + Redis + workers.", 4], ["Lose the encryption key?", "Stored credentials can't be decrypted.", 5]],
      q: [["Design an n8n workflow that answers support emails.", "Email trigger → classify with an AI node → if FAQ, AI Agent with a RAG vector store drafts a reply → human approval via Slack/Wait → send; else create a ticket.", "senior"]],
      m: [["Scaling mode?", ["Queue mode", "Single mode", "Dev mode", "Edge mode"], 0, "Queue mode."], ["Must back up?", ["N8N_ENCRYPTION_KEY", "PORT", "TZ", "NODE_ENV"], 0, "Encryption key."]] },
  ],

  inngest: [
    { t: "Event-driven durable functions", u: "Basics", s: 5,
      i: ["Inngest runs background jobs and workflows as durable functions triggered by events, cron or invocations.", "You serve functions from your app at an endpoint (serve()); Inngest calls them over HTTP, so it works on serverless.", "step.run wraps work: each step's result is saved and retried independently, so a crash resumes where it stopped.", "inngest.send({ name, data }) emits events."],
      k: [["Why steps?", "Each step is retried alone and its result memoised.", 5], ["Runs on serverless?", "Yes: Inngest invokes your endpoint per step.", 5]],
      c: [["A function", "ts", "import { Inngest } from \"inngest\";\nexport const inngest = new Inngest({ id: \"my-app\" });\n\nexport const onSignup = inngest.createFunction(\n  { id: \"welcome-email\" },\n  { event: \"user/signed.up\" },\n  async ({ event, step }) => {\n    await step.run(\"send-email\", () => sendWelcome(event.data.email));\n    await step.sleep(\"wait-a-day\", \"1d\");\n    await step.run(\"send-tips\", () => sendTips(event.data.email));\n  },\n);"]],
      q: [["Why not just a queue and a worker?", "Inngest adds durable multi-step state, sleeps, waits for events, retries per step, concurrency control and observability without running workers.", "mid"]],
      m: [["Memoised retryable unit?", ["step.run", "event", "serve", "cron"], 0, "step.run."], ["Emit an event?", ["inngest.send", "emit()", "publish()", "trigger()"], 0, "send."]] },
    { t: "Sleeps, waits, concurrency and AI steps", u: "Advanced", s: 4,
      i: ["step.sleep and step.sleepUntil pause for minutes or months without holding a server.", "step.waitForEvent pauses until a matching event arrives (or times out).", "Flow control: concurrency, throttle, rate limit, debounce, priority and batching per function or key.", "step.ai.infer and AgentKit run LLM calls and agents as durable steps."],
      k: [["Wait for user action?", "step.waitForEvent with match and timeout.", 5], ["Limit per customer?", "concurrency: { limit: 1, key: \"event.data.customerId\" }.", 4]],
      q: [["Build a trial-ending reminder.", "On trial.started: sleepUntil 3 days before end, waitForEvent subscription.created with a timeout; if none arrived, send the reminder.", "senior"]],
      m: [["Pause until an event?", ["step.waitForEvent", "step.sleep", "step.run", "step.send"], 0, "waitForEvent."], ["Per-key concurrency uses…", ["key expression", "a mutex", "Redis lock", "cron"], 0, "concurrency.key."]] },
  ],
};
export default pack;
