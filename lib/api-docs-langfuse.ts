import type { ApiDetail } from "./api-docs-details";
import type { FieldGuide } from "./api-field-guides";

/**
 * Langfuse reference (user request 2026-12-08), written from the official documentation at https://langfuse.com/docs,
 * the Python reference (python.reference.langfuse.com), the JS/TS reference (js.reference.langfuse.com) and the
 * Public API's OpenAPI spec, read on 2026-12-08: Python SDK v5, JS/TS SDK v6, Public API v4.
 * Every `add` call creates one catalog row, its section on the API Docs page and its authored page, so the three
 * cannot drift. Entries are grouped into the sections of LANGFUSE_SECTIONS, in reading order.
 */
const DOCS = "https://langfuse.com/docs";
const PY_REF = "https://python.reference.langfuse.com/langfuse";
const lines = (...rows: string[]) => rows.join("\n");

export const LANGFUSE_SECTIONS = [
  "Getting started", "Python SDK: tracing", "TypeScript SDK: tracing", "Observation types & attributes", "Prompt management",
  "Scores & evaluation", "Datasets & experiments", "Integrations", "OpenTelemetry", "Public API: observations & metrics",
  "Public API: scores", "Public API: prompts", "Public API: datasets & experiments", "Public API: traces, media & more",
  "Public API: projects & administration", "Configuration & environment",
] as const;
type Section = (typeof LANGFUSE_SECTIONS)[number];

type Draft = {
  page: string; packageName?: string; description: string; signature: string; parameters?: [name: string, type: string, description: string][];
  returns: string; notes: string[]; useCases?: string[]; code: string; language?: ApiDetail["language"]; related?: string[];
};

/** Catalog rows for the package, in reading order: kind codes follow API_TYPES, status "s" stable, "d" deprecated, "x" experimental. */
export const LANGFUSE_ENTRIES: { name: string; kind: string; status: string }[] = [];
export const LANGFUSE_SECTION_OF = new Map<string, Section>();
const DETAILS: Record<string, ApiDetail> = {};

function add(section: Section, name: string, kind: string, status: string, { page, packageName = "langfuse", parameters = [], useCases = [], language = "python", related = [], ...rest }: Draft) {
  if (DETAILS[`langfuse:${name}`]) throw new Error(`Duplicate Langfuse entry: ${name}`);
  LANGFUSE_ENTRIES.push({ name, kind, status });
  LANGFUSE_SECTION_OF.set(name, section);
  DETAILS[`langfuse:${name}`] = {
    packageName, parameters: parameters.map(([n, type, description]) => ({ name: n, type, description })), useCases, language, related, ...rest,
    source: page.startsWith("http") ? page : `${DOCS}/${page}`,
  };
}

const AUTH = "-u \"$LANGFUSE_PUBLIC_KEY:$LANGFUSE_SECRET_KEY\"";
const HOST = "$LANGFUSE_BASE_URL";
const PUBLIC_API = "api-and-data-platform/features/public-api";
/** One Public API endpoint: method and path as its name, the curl call as its example. */
function endpoint(section: Section, name: string, status: string, draft: Omit<Draft, "page" | "language" | "packageName" | "signature"> & { page?: string }) {
  add(section, name, "SVC", status, { page: PUBLIC_API, packageName: "Langfuse Public API", language: "bash", signature: name, ...draft });
}
/** One environment variable: what it does, its default and an example .env line. */
function env(name: string, defaultValue: string, description: string, notes: string[], example: string, page = "observability/sdk/advanced-features", related: string[] = []) {
  add("Configuration & environment", name, "ENV", "s", {
    page, packageName: "Environment variables (Python & TypeScript SDKs)", description, signature: `${name}=${example.split("=").slice(1).join("=")}`,
    parameters: [["default", "value", defaultValue]], returns: "Read by the SDK when the client or span processor starts; a constructor argument with the same meaning wins.",
    notes, useCases: [], code: example, language: "bash", related,
  });
}

/* ══════════════════════════════ Getting started ══════════════════════════════ */

add("Getting started", "Tracing data model", "CON", "s", {
  page: "observability/data-model",
  packageName: "Langfuse concepts",
  description: "Langfuse records an LLM application as traces. A trace is one request or run; it holds nested observations (spans, generations, tools, agents...). Traces can be grouped into sessions and attributed to users, and scores attach evaluations to any of them.",
  signature: "Session ─▶ Trace ─▶ Observation (span | generation | agent | tool | ...) ─▶ child observations; Score ─▶ trace | observation | session | experiment",
  parameters: [
    ["Trace", "concept", "One end-to-end request. Its ID is 32 lowercase hex characters; it carries name, user, session, tags, metadata, version, release and environment."],
    ["Observation", "concept", "One step inside a trace with its own timing, input, output and level. Its ID is 16 hex characters."],
    ["Session", "concept", "Traces that share a session ID, such as the turns of one chat conversation."],
    ["Score", "concept", "A numeric, categorical, boolean or text evaluation attached to a trace, observation, session or experiment."],
  ],
  returns: "A tree per trace you can inspect in the Langfuse UI, query over the Public API and score.",
  notes: [
    "The SDKs are built on OpenTelemetry: a trace is an OTel trace and every observation is an OTel span with langfuse.* attributes.",
    "Since Langfuse v4, trace-level input and output are deprecated: set input and output on the root observation instead.",
    "Trace attributes (user, session, tags, metadata, version) should be on every observation; the SDK helpers propagate_attributes() and propagateAttributes() do this.",
  ],
  useCases: ["Debugging one bad answer step by step", "Following a whole chat conversation as a session", "Comparing cost and latency per user or release"],
  code: lines(
    "from langfuse import get_client, observe, propagate_attributes",
    "",
    "langfuse = get_client()",
    "",
    "@observe()  # the root observation of a new trace",
    "def answer(question: str) -> str:",
    "    with propagate_attributes(user_id=\"user_123\", session_id=\"chat_42\"):",
    "        return retrieve_and_generate(question)  # nested calls become child observations",
  ),
  related: ["observe", "propagate_attributes", "Observation types", "Sessions"],
});

add("Getting started", "Langfuse", "C", "s", {
  page: PY_REF,
  description: "The Python client. It sets up OpenTelemetry tracing to your Langfuse project and gives access to prompts, scores, datasets, experiments and the Public API. Arguments fall back to LANGFUSE_* environment variables.",
  signature: "Langfuse(*, public_key=None, secret_key=None, base_url=None, timeout=None, debug=False, tracing_enabled=True, flush_at=None, flush_interval=None, environment=None, release=None, media_upload_thread_count=None, sample_rate=None, mask=None, mask_otel_spans=None, should_export_span=None, additional_headers=None, tracer_provider=None, id_generator=None, span_exporter=None, otel_compression=None, httpx_client=None)",
  parameters: [
    ["public_key / secret_key", "str", "Project API keys (pk-lf-... / sk-lf-...). Default: LANGFUSE_PUBLIC_KEY and LANGFUSE_SECRET_KEY."],
    ["base_url", "str", "Langfuse host. Default https://cloud.langfuse.com (EU); US https://us.cloud.langfuse.com, Japan https://jp.cloud.langfuse.com, HIPAA https://hipaa.cloud.langfuse.com, or your self-hosted URL. Env LANGFUSE_BASE_URL."],
    ["timeout", "int", "Seconds for API requests. Default 5."],
    ["tracing_enabled", "bool", "Turns tracing off without code changes. Default True; env LANGFUSE_TRACING_ENABLED."],
    ["sample_rate", "float", "0.0–1.0 share of traces to keep. Default 1.0; env LANGFUSE_SAMPLE_RATE."],
    ["environment / release", "str", "Tags every trace with an environment (default \"default\"; env LANGFUSE_TRACING_ENVIRONMENT) and a release for grouping."],
    ["flush_at / flush_interval", "int / float", "Batch size (default 512 spans) and interval (default 5 s) of the exporter."],
    ["mask_otel_spans / mask", "callable", "Redaction hooks; mask_otel_spans is preferred, mask is the legacy hook."],
    ["should_export_span", "Callable[[ReadableSpan], bool]", "Replaces the default span filter."],
    ["tracer_provider / span_exporter", "OTel objects", "Use an isolated TracerProvider or a custom exporter."],
  ],
  returns: "A thread-safe client, a singleton per public key: creating another with the same key returns the existing one and ignores the new arguments.",
  notes: [
    "Python SDK v5 needs Python 3.11+ and Langfuse 4.59.0+ (Cloud or self-hosted).",
    "`host=` still works but is deprecated in favour of `base_url=`.",
    "`blocked_instrumentation_scopes` was removed in v5: express that rule in should_export_span.",
    "Most code uses get_client() after setting the environment variables instead of constructing the client by hand.",
  ],
  useCases: ["Explicit keys for one project", "A second client for multi-project setups", "Turning on debug logging in development"],
  code: lines(
    "from langfuse import Langfuse",
    "",
    "langfuse = Langfuse(",
    "    public_key=\"pk-lf-...\",",
    "    secret_key=\"sk-lf-...\",",
    "    base_url=\"https://cloud.langfuse.com\",",
    "    environment=\"production\",",
    "    sample_rate=0.5,",
    ")",
    "assert langfuse.auth_check()",
  ),
  related: ["get_client", "auth_check", "LANGFUSE_BASE_URL", "Multi-project setup"],
});

add("Getting started", "get_client", "F", "s", {
  page: PY_REF,
  description: "Returns the Langfuse client singleton, creating it from the environment variables on first use. Use it anywhere in your code instead of passing a client around.",
  signature: "get_client(*, public_key: Optional[str] = None) -> Langfuse",
  parameters: [["public_key", "str | None", "Which client to return when several projects are configured."]],
  returns: "The Langfuse client for that public key. With several clients and no key it returns a disabled client, so multi-project code must pass the key.",
  notes: ["Set LANGFUSE_PUBLIC_KEY, LANGFUSE_SECRET_KEY and LANGFUSE_BASE_URL before the first call.", "Every module can call get_client() and receives the same instance."],
  useCases: ["Reaching the client inside a decorated function", "Flushing before a script exits"],
  code: lines("from langfuse import get_client", "", "langfuse = get_client()", "langfuse.create_event(name=\"startup\")", "langfuse.flush()"),
  related: ["Langfuse", "flush", "observe"],
});

add("Getting started", "auth_check", "MTH", "s", {
  page: "observability/sdk/overview",
  description: "Checks the configured keys and host against the Langfuse API, so a wrong key or region fails loudly at start-up instead of silently dropping traces.",
  signature: "langfuse.auth_check() -> bool",
  returns: "True when the credentials are valid; raises an error that names the problem otherwise.",
  notes: ["It makes a network call: use it in setup scripts, health checks and tests, not on every request.", "A key from one region (EU, US, JP, HIPAA) does not work against another region's base URL."],
  useCases: ["Verifying a new deployment's environment", "Failing fast in CI"],
  code: lines("from langfuse import get_client", "", "langfuse = get_client()", "if langfuse.auth_check():", "    print(\"Langfuse client is authenticated and ready!\")"),
  related: ["get_client", "LANGFUSE_BASE_URL"],
});

add("Getting started", "LangfuseClient", "C", "s", {
  page: "observability/sdk/typescript/overview",
  packageName: "@langfuse/client",
  description: "The TypeScript client for everything that is not tracing: prompts, scores, datasets, experiments, media and the generated Public API. Tracing itself runs through @langfuse/tracing and the LangfuseSpanProcessor.",
  signature: "new LangfuseClient({ publicKey?, secretKey?, baseUrl? }?)",
  parameters: [
    ["publicKey / secretKey", "string", "Defaults to LANGFUSE_PUBLIC_KEY and LANGFUSE_SECRET_KEY."],
    ["baseUrl", "string", "Defaults to LANGFUSE_BASE_URL, then https://cloud.langfuse.com."],
  ],
  returns: "A client with sub-clients: prompt, score, dataset, experiment, media and api.",
  notes: [
    "SDK v6 removed the old top-level methods (getPrompt, createPrompt, getDataset, fetchTrace...). Use prompt.get, prompt.create, dataset.get and api.* instead.",
    "Call await langfuse.flush() at the end of short-lived scripts so queued scores are sent.",
    "v6 needs Node.js 22+ and Langfuse 4.59.0+.",
  ],
  useCases: ["Fetching prompts in a Next.js route", "Scoring traces from a background job", "Running experiments in CI"],
  code: lines(
    "import { LangfuseClient } from \"@langfuse/client\";",
    "",
    "const langfuse = new LangfuseClient();",
    "const prompt = await langfuse.prompt.get(\"movie-critic\");",
    "const text = prompt.compile({ criticlevel: \"expert\", movie: \"Dune 2\" });",
  ),
  language: "typescript",
  related: ["LangfuseClient.prompt.get", "LangfuseClient.score.create", "LangfuseClient.experiment.run", "LangfuseClient.api"],
});

add("Getting started", "Regions & base URLs", "CON", "s", {
  page: PUBLIC_API,
  packageName: "Langfuse Cloud",
  description: "Langfuse Cloud runs in separate regions; keys belong to one region, and the SDKs, the Public API and the OTLP endpoint must all use that region's host.",
  signature: "https://cloud.langfuse.com (EU) | https://us.cloud.langfuse.com | https://jp.cloud.langfuse.com | https://hipaa.cloud.langfuse.com | <self-hosted>",
  parameters: [
    ["EU (default)", "host", "https://cloud.langfuse.com"],
    ["US", "host", "https://us.cloud.langfuse.com"],
    ["Japan", "host", "https://jp.cloud.langfuse.com"],
    ["HIPAA (US)", "host", "https://hipaa.cloud.langfuse.com"],
    ["Self-hosted", "host", "Your own URL; v4.36.0+ also serves /api/openapi.yaml and an interactive reference at /api/docs."],
  ],
  returns: "The base for SDK traffic, /api/public/* REST calls and /api/public/otel.",
  notes: ["Set it once as LANGFUSE_BASE_URL; older snippets call it LANGFUSE_HOST.", "Self-hosted instances have no enforced API rate limits."],
  useCases: ["Pointing an app at the US region", "Using a self-hosted instance"],
  code: lines("LANGFUSE_PUBLIC_KEY=pk-lf-...", "LANGFUSE_SECRET_KEY=sk-lf-...", "LANGFUSE_BASE_URL=https://us.cloud.langfuse.com"),
  language: "bash",
  related: ["LANGFUSE_BASE_URL", "Public API authentication"],
});

/* ══════════════════════════════ Python SDK: tracing ══════════════════════════════ */

add("Python SDK: tracing", "observe", "@", "s", {
  page: "observability/sdk/instrumentation",
  description: "Decorator that traces a function: each call becomes an observation with its arguments as input, its return value as output, timing and errors. Nested decorated calls become children, and the outermost one starts the trace.",
  signature: "@observe(name=None, *, as_type=None, capture_input=None, capture_output=None, transform_to_string=None)",
  parameters: [
    ["name", "str", "Observation name. Default: the function name."],
    ["as_type", "\"span\" | \"generation\" | \"embedding\" | \"agent\" | \"tool\" | \"chain\" | \"retriever\" | \"evaluator\" | \"guardrail\"", "Observation type. Default span."],
    ["capture_input / capture_output", "bool", "Record arguments and return value. Default from LANGFUSE_OBSERVE_DECORATOR_IO_CAPTURE_ENABLED (True when unset)."],
    ["transform_to_string", "Callable[[Iterable], str]", "Joins the chunks a generator function yields into the output."],
  ],
  returns: "The wrapped function, sync or async, including generators.",
  notes: [
    "Works on sync and async functions and on generators; streamed chunks are collected into the output.",
    "Turn off input/output capture for large or sensitive payloads and set them yourself with update_current_span().",
    "Inside a decorated function, get_client().update_current_span() or update_current_generation() edits the current observation.",
    "For multi-project setups pass langfuse_public_key=... as a keyword argument to the top-most decorated function.",
  ],
  useCases: ["Tracing a RAG pipeline function by function", "Marking an LLM call as a generation", "Tracing a tool an agent calls"],
  code: lines(
    "from langfuse import observe, get_client",
    "",
    "@observe(as_type=\"retriever\")",
    "def search(query: str) -> list[str]:",
    "    return vector_store.similarity_search(query)",
    "",
    "@observe(name=\"llm-call\", as_type=\"generation\")",
    "def generate(prompt: str) -> str:",
    "    get_client().update_current_generation(model=\"gpt-4o\", usage_details={\"input\": 120, \"output\": 40})",
    "    return call_model(prompt)",
    "",
    "@observe()",
    "def rag(question: str) -> str:",
    "    return generate(f\"{search(question)}\\n\\n{question}\")",
  ),
  related: ["start_as_current_observation", "update_current_span", "update_current_generation", "Observation types"],
});

add("Python SDK: tracing", "start_as_current_observation", "MTH", "s", {
  page: "observability/sdk/instrumentation",
  description: "Context manager that opens an observation and makes it the current one: everything created inside the block, by hand, by @observe or by an integration, is nested under it. It ends on its own when the block exits.",
  signature: "langfuse.start_as_current_observation(*, name: str, as_type=\"span\", trace_context=None, input=None, output=None, metadata=None, version=None, level=None, status_message=None, completion_start_time=None, model=None, model_parameters=None, usage_details=None, cost_details=None, prompt=None, end_on_exit=None)",
  parameters: [
    ["name", "str", "Observation name."],
    ["as_type", "str", "span (default), generation, embedding, agent, tool, chain, retriever, evaluator or guardrail."],
    ["trace_context", "{ trace_id, parent_span_id? }", "Join an existing trace instead of starting a new one."],
    ["input / output / metadata", "Any", "Payloads shown in the UI."],
    ["level / status_message", "\"DEBUG\" | \"DEFAULT\" | \"WARNING\" | \"ERROR\", str", "Severity and a short status."],
    ["model, usage_details, cost_details, prompt", "generation fields", "Only for generation and embedding: model name, model_parameters, token usage, costs, completion_start_time (time to first token) and the linked prompt."],
    ["end_on_exit", "bool", "Default True. Set False to end it yourself with .end()."],
  ],
  returns: "The typed observation (LangfuseSpan, LangfuseGeneration, LangfuseAgent, ...), yielded by the with-statement.",
  notes: [
    "Context also crosses async boundaries inside the block.",
    "Use it for code you cannot decorate, or to wrap several calls in one parent.",
    "Children are created with span.start_observation(...) or by nesting another start_as_current_observation.",
  ],
  useCases: ["Wrapping a request handler", "A generation with token usage", "Grouping several tool calls under an agent"],
  code: lines(
    "from langfuse import get_client",
    "",
    "langfuse = get_client()",
    "",
    "with langfuse.start_as_current_observation(as_type=\"span\", name=\"handle-request\", input={\"q\": question}) as span:",
    "    with langfuse.start_as_current_observation(as_type=\"generation\", name=\"answer\", model=\"gpt-4o\") as gen:",
    "        text = call_model(question)",
    "        gen.update(output=text, usage_details={\"input\": 10, \"output\": 5})",
    "    span.update(output={\"answer\": text})",
  ),
  related: ["start_observation", "observe", "propagate_attributes", "trace_context"],
});

add("Python SDK: tracing", "start_observation", "MTH", "s", {
  page: "observability/sdk/instrumentation",
  description: "Creates an observation without making it current. You hold the object, create children from it and must call .end() yourself.",
  signature: "langfuse.start_observation(*, name: str, as_type=\"span\", trace_context=None, input=None, output=None, metadata=None, version=None, level=None, status_message=None, completion_start_time=None, model=None, model_parameters=None, usage_details=None, cost_details=None, prompt=None)",
  parameters: [["name", "str", "Observation name."], ["as_type", "str", "Observation type; default span."], ["...", "", "The same fields as start_as_current_observation."]],
  returns: "The typed observation. Its .trace_id and .id give the trace and observation IDs.",
  notes: ["An observation that is never ended is never exported.", "Use it when an operation starts and ends in different places, such as callbacks or long-lived streams.", "span.start_observation(name, as_type=...) creates a child of that observation."],
  useCases: ["Spans that outlive one function", "Manually timed background work"],
  code: lines(
    "span = langfuse.start_observation(name=\"manual-span\")",
    "child = span.start_observation(name=\"child\", as_type=\"generation\", model=\"gpt-4o\")",
    "child.update(output=\"done\")",
    "child.end()",
    "span.end()",
  ),
  related: ["start_as_current_observation", "observation.end"],
});

add("Python SDK: tracing", "propagate_attributes", "F", "s", {
  page: "observability/sdk/instrumentation",
  description: "Context manager that sets trace-level attributes (user, session, tags, metadata, version, trace name, environment) on the current observation and on every observation created inside it, so filters and aggregations see them everywhere.",
  signature: "propagate_attributes(*, user_id=None, session_id=None, metadata=None, version=None, tags=None, trace_name=None, environment=None, prompt=None, as_baggage=False)",
  parameters: [
    ["user_id / session_id", "str", "Attribute the trace to a user and group it into a session (max 200 US-ASCII characters)."],
    ["metadata", "dict[str, Any]", "Top-level keys become filterable."],
    ["tags", "list[str]", "Labels for filtering."],
    ["version / trace_name", "str", "Your app version and the trace name."],
    ["environment", "str", "Request-scoped environment (max 40 characters); wins over LANGFUSE_TRACING_ENVIRONMENT."],
    ["as_baggage", "bool", "Also send the values in OTel baggage headers to downstream services. Only for non-sensitive values."],
  ],
  returns: "A context manager; observations created inside carry the attributes.",
  notes: [
    "Call it as early as possible: observations created before the block are not updated.",
    "It replaces the older update_current_trace(user_id=..., session_id=...) pattern.",
    "Never put secrets in baggage: it travels in HTTP headers to every downstream service.",
  ],
  useCases: ["Per-user cost dashboards", "Grouping chat turns into a session", "Tagging A/B experiments"],
  code: lines(
    "from langfuse import get_client, propagate_attributes",
    "",
    "langfuse = get_client()",
    "with langfuse.start_as_current_observation(as_type=\"span\", name=\"workflow\"):",
    "    with propagate_attributes(user_id=\"user_123\", session_id=\"s1\", tags=[\"beta\"], metadata={\"exp\": \"a\"}):",
    "        with langfuse.start_as_current_observation(as_type=\"generation\", name=\"llm\", model=\"gpt-4o\"):",
    "            ...",
  ),
  related: ["Sessions", "Users, tags & metadata", "propagateAttributes", "observe"],
});

add("Python SDK: tracing", "update_current_span", "MTH", "s", {
  page: PY_REF,
  description: "Updates the observation that is current in context, without holding a reference to it: the usual way to add output or metadata from inside an @observe function.",
  signature: "langfuse.update_current_span(*, name=None, input=None, output=None, metadata=None, version=None, level=None, status_message=None) -> None",
  parameters: [["input / output / metadata", "Any", "Replace the recorded payloads."], ["level / status_message", "str", "Mark warnings and errors."], ["name / version", "str", "Rename or version the observation."]],
  returns: "None.",
  notes: ["Does nothing when no observation is current.", "Combine with capture_output=False to log a trimmed output instead of the raw return value."],
  useCases: ["Adding retrieval metadata", "Flagging a degraded answer with level=\"WARNING\""],
  code: lines("@observe(capture_output=False)", "def search(q):", "    hits = index.query(q)", "    get_client().update_current_span(output={\"count\": len(hits)}, metadata={\"index\": \"v2\"})", "    return hits"),
  related: ["update_current_generation", "observe", "observation.update"],
});

add("Python SDK: tracing", "update_current_generation", "MTH", "s", {
  page: PY_REF,
  description: "Updates the current generation with model details: model name and parameters, token usage, costs, time to first token and the prompt used.",
  signature: "langfuse.update_current_generation(*, name=None, input=None, output=None, metadata=None, version=None, level=None, status_message=None, completion_start_time=None, model=None, model_parameters=None, usage_details=None, cost_details=None, prompt=None) -> None",
  parameters: [
    ["model / model_parameters", "str / dict", "Model name and settings such as temperature."],
    ["usage_details", "dict[str, int]", "Token counts, e.g. {\"input\": 120, \"output\": 40}. Langfuse infers costs from them for known models."],
    ["cost_details", "dict[str, float]", "Explicit costs in USD when you know them."],
    ["completion_start_time", "datetime", "When the first token arrived, for time-to-first-token."],
    ["prompt", "TextPromptClient | ChatPromptClient", "Links the generation to a managed prompt version."],
  ],
  returns: "None.",
  notes: ["Only works when the current observation is a generation (or embedding).", "Without usage_details, cost tracking stays empty for custom models."],
  useCases: ["Recording usage from a raw HTTP model call", "Linking a prompt version"],
  code: lines(
    "@observe(as_type=\"generation\")",
    "def complete(prompt_text):",
    "    response = client.chat(prompt_text)",
    "    get_client().update_current_generation(",
    "        model=\"gpt-4o\", model_parameters={\"temperature\": 0.2},",
    "        usage_details={\"input\": response.usage.input, \"output\": response.usage.output},",
    "    )",
    "    return response.text",
  ),
  related: ["usage_details & cost_details", "Link prompts to traces", "update_current_span"],
});

add("Python SDK: tracing", "observation.update", "MTH", "s", {
  page: "observability/sdk/instrumentation",
  description: "Updates an observation object you hold (from start_observation or a with-statement): input, output, metadata, level and, for generations, model and usage fields.",
  signature: "observation.update(*, name=None, input=None, output=None, metadata=None, version=None, level=None, status_message=None, **generation_fields)",
  returns: "None. Events (LangfuseEvent) cannot be updated: the call logs a warning.",
  notes: ["Generation objects also accept completion_start_time, model, model_parameters, usage_details, cost_details and prompt.", "Set trace input/output on the root observation: trace-level input/output is deprecated."],
  useCases: ["Recording the final output", "Attaching retrieval stats"],
  code: lines("with langfuse.start_as_current_observation(name=\"process\") as span:", "    result = run()", "    span.update(output={\"result\": result}, metadata={\"step\": 1})"),
  related: ["update_current_span", "observation.end"],
});

add("Python SDK: tracing", "observation.end", "MTH", "s", {
  page: "observability/sdk/instrumentation",
  description: "Ends an observation created with start_observation (or with end_on_exit=False), fixing its end time so it can be exported.",
  signature: "observation.end()",
  returns: "None.",
  notes: ["Observations opened by a with-statement or @observe end automatically.", "An observation that is never ended is never sent."],
  useCases: ["Closing a manual span in a finally block"],
  code: lines("span = langfuse.start_observation(name=\"job\")", "try:", "    run_job()", "finally:", "    span.end()"),
  related: ["start_observation"],
});

add("Python SDK: tracing", "create_event", "MTH", "s", {
  page: PY_REF,
  description: "Records a point-in-time event (no duration) as a child of the current observation, such as a cache hit or a user action.",
  signature: "langfuse.create_event(*, name: str, trace_context=None, input=None, output=None, metadata=None, version=None, level=None, status_message=None) -> LangfuseEvent",
  returns: "A LangfuseEvent. It is ended immediately and cannot be updated.",
  notes: ["Events are the one observation type not created with as_type.", "Use level=\"ERROR\" to make an event stand out in the trace."],
  useCases: ["Cache hits", "Guard decisions", "User feedback clicks"],
  code: lines("langfuse.create_event(name=\"cache-hit\", metadata={\"key\": cache_key})"),
  related: ["Observation types"],
});

add("Python SDK: tracing", "trace_context", "OPT", "s", {
  page: "observability/sdk/advanced-features",
  description: "Argument of start_observation, start_as_current_observation and create_event that attaches the new observation to an existing trace (and optionally a parent observation), for example one started by another service.",
  signature: "trace_context={\"trace_id\": \"<32 hex>\", \"parent_span_id\": \"<16 hex>\"}",
  parameters: [["trace_id", "str", "The trace to join."], ["parent_span_id", "str", "Optional parent observation ID."]],
  returns: "The observation is created inside that trace.",
  notes: ["Pair it with create_trace_id(seed=...) to derive the trace ID from your own request ID.", "IDs must be lowercase hex: 32 characters for traces, 16 for observations."],
  useCases: ["Continuing a trace in a worker", "Correlating with an external request ID"],
  code: lines("trace_id = Langfuse.create_trace_id(seed=request_id)", "with langfuse.start_as_current_observation(name=\"worker\", trace_context={\"trace_id\": trace_id}):", "    process()"),
  related: ["create_trace_id", "get_current_trace_id"],
});

add("Python SDK: tracing", "create_trace_id", "MTH", "s", {
  page: PY_REF,
  description: "Static method that returns a valid trace ID: random, or derived deterministically from a seed such as your own request ID.",
  signature: "Langfuse.create_trace_id(*, seed: Optional[str] = None) -> str",
  parameters: [["seed", "str | None", "The same seed always gives the same ID."]],
  returns: "32 lowercase hex characters.",
  notes: ["Deterministic IDs let you score or link a trace later without storing its ID."],
  useCases: ["Scoring a trace from a feedback endpoint that only knows the request ID"],
  code: lines("from langfuse import Langfuse", "", "trace_id = Langfuse.create_trace_id(seed=\"order-1234\")", "langfuse.create_score(name=\"helpful\", value=1, trace_id=trace_id, data_type=\"BOOLEAN\")"),
  related: ["trace_context", "create_score", "createTraceId"],
});

add("Python SDK: tracing", "get_current_trace_id", "MTH", "s", {
  page: PY_REF,
  description: "Returns the ID of the trace active in the current context, for logging it or sending it to the frontend for feedback.",
  signature: "langfuse.get_current_trace_id() -> Optional[str]",
  returns: "The 32-character trace ID, or None outside a trace.",
  notes: ["get_current_observation_id() returns the current observation's 16-character ID the same way."],
  useCases: ["Returning the trace ID in an API response so the UI can send a score"],
  code: lines("@observe()", "def chat(msg):", "    answer = generate(msg)", "    return {\"answer\": answer, \"trace_id\": get_client().get_current_trace_id()}"),
  related: ["get_current_observation_id", "get_trace_url", "create_score"],
});

add("Python SDK: tracing", "get_current_observation_id", "MTH", "s", {
  page: PY_REF,
  description: "Returns the ID of the observation active in the current context.",
  signature: "langfuse.get_current_observation_id() -> Optional[str]",
  returns: "The 16-character observation ID, or None.",
  notes: ["Scores aimed at one observation need both its ID and its trace ID."],
  useCases: ["Scoring one generation of a multi-step trace"],
  code: lines("obs_id = langfuse.get_current_observation_id()", "trace_id = langfuse.get_current_trace_id()"),
  related: ["get_current_trace_id", "create_score"],
});

add("Python SDK: tracing", "get_trace_url", "MTH", "s", {
  page: PY_REF,
  description: "Builds the link to a trace in the Langfuse UI.",
  signature: "langfuse.get_trace_url(*, trace_id: Optional[str] = None) -> Optional[str]",
  parameters: [["trace_id", "str | None", "Defaults to the current trace."]],
  returns: "The URL, or None when no trace is active.",
  notes: ["Handy in logs and error reports; the trace stays private unless made public."],
  useCases: ["Linking a failing request from an error tracker"],
  code: lines("logger.error(\"bad answer\", extra={\"trace\": langfuse.get_trace_url()})"),
  related: ["get_current_trace_id", "set_current_trace_as_public"],
});

add("Python SDK: tracing", "set_current_trace_as_public", "MTH", "s", {
  page: PY_REF,
  description: "Makes the current trace viewable by anyone with its URL.",
  signature: "langfuse.set_current_trace_as_public() -> None",
  returns: "None.",
  notes: ["It cannot be undone from the SDK.", "Only use it for traces without personal or secret data."],
  useCases: ["Sharing a demo trace"],
  code: lines("with langfuse.start_as_current_observation(name=\"demo\"):", "    langfuse.set_current_trace_as_public()"),
  related: ["get_trace_url"],
});

add("Python SDK: tracing", "flush", "MTH", "s", {
  page: PY_REF,
  description: "Sends everything still queued (spans, scores, media) right away and waits for it.",
  signature: "langfuse.flush() -> None",
  returns: "None. Delivered data can still take 15–30 seconds to be queryable.",
  notes: ["Call it at the end of scripts, notebooks, CLI tools, serverless handlers and tests.", "Long-running servers do not need it: the exporter flushes in the background."],
  useCases: ["Before a Lambda returns", "At the end of an evaluation script"],
  code: lines("main()", "get_client().flush()"),
  related: ["shutdown", "LangfuseSpanProcessor.forceFlush"],
});

add("Python SDK: tracing", "shutdown", "MTH", "s", {
  page: PY_REF,
  description: "Flushes and stops the client's background threads.",
  signature: "langfuse.shutdown() -> None",
  returns: "None.",
  notes: ["An atexit hook calls it on a normal exit; call it yourself in daemons, serverless or forked workers where atexit may not run."],
  useCases: ["Graceful shutdown of a worker"],
  code: lines("import signal", "signal.signal(signal.SIGTERM, lambda *_: get_client().shutdown())"),
  related: ["flush"],
});

add("Python SDK: tracing", "langfuse.api", "M", "s", {
  page: PY_REF,
  description: "The generated low-level client for the Public API (async_api for asyncio): read observations, scores, metrics, datasets and prompts from Python.",
  signature: "langfuse.api.<resource>.<method>(...) | await langfuse.async_api.<resource>.<method>(...)",
  parameters: [["observations.get_many", "method", "Observations API v2."], ["scores.get_many", "method", "Scores API v3."], ["metrics.metrics", "method", "Metrics API v2."], ["experiments", "resource", "Experiment runs."]],
  returns: "Typed response models mirroring the REST responses.",
  notes: ["The legacy v2 reads (api.trace.list and friends) are deprecated; observations v2 and metrics v2 are the real-time read path.", "Other read endpoints can lag about 10 minutes behind ingestion."],
  useCases: ["Exporting observations for analysis", "Cost reports from the metrics API"],
  code: lines("page = langfuse.api.observations.get_many(trace_id=\"abcdef1234567890abcdef1234567890\", limit=50)", "for obs in page.data:", "    print(obs.name, obs.type)"),
  related: ["iter_observation_pages", "GET /api/public/v2/observations", "GET /api/public/v2/metrics"],
});

add("Python SDK: tracing", "iter_observation_pages", "MTH", "s", {
  page: PY_REF,
  description: "Iterates over the Observations API v2 and follows its cursors for you, page by page.",
  signature: "langfuse.iter_observation_pages(*, limit=50, cursor=None, max_items=None, fields=None, expand_metadata=None, name=None, user_id=None, session_id=None, type=None, trace_id=None, level=None, parent_observation_id=None, is_root_observation=None, environment=None, from_start_time=None, to_start_time=None, version=None, filter=None)",
  parameters: [["limit", "int", "Page size, max 1000."], ["max_items", "int", "Stop after this many observations."], ["fields", "str", "Field groups such as core,basic,usage."], ["from_start_time / to_start_time", "datetime", "Always bound the time range."]],
  returns: "An iterator of ObservationsV2Response pages; aiter_observation_pages is the async version.",
  notes: ["Without a lower time bound the server searches back to 2020-01-01, which is slow."],
  useCases: ["Exporting a day of generations"],
  code: lines("from datetime import datetime, timedelta, timezone", "since = datetime.now(timezone.utc) - timedelta(days=1)", "for page in langfuse.iter_observation_pages(type=\"GENERATION\", from_start_time=since, fields=\"core,basic,usage\"):", "    for obs in page.data:", "        print(obs.id)"),
  related: ["langfuse.api", "GET /api/public/v2/observations"],
});

/* ══════════════════════════════ TypeScript SDK: tracing ══════════════════════════════ */

add("TypeScript SDK: tracing", "LangfuseSpanProcessor", "C", "s", {
  page: "observability/sdk/typescript/overview",
  packageName: "@langfuse/otel",
  description: "The OpenTelemetry span processor that exports spans to Langfuse. Register it once with the OTel SDK; @langfuse/tracing and any OTel-instrumented library then report through it.",
  signature: "new LangfuseSpanProcessor({ publicKey?, secretKey?, baseUrl?, exportMode?, mask?, shouldExportSpan?, compression? }?)",
  parameters: [
    ["publicKey / secretKey / baseUrl", "string", "Default to LANGFUSE_PUBLIC_KEY, LANGFUSE_SECRET_KEY and LANGFUSE_BASE_URL."],
    ["exportMode", "\"immediate\"", "Export each span at once instead of batching, for serverless (pair with forceFlush)."],
    ["mask", "({ data }) => any", "Redacts data before export."],
    ["shouldExportSpan", "({ otelSpan }) => boolean", "Replaces the default filter (Langfuse spans, gen_ai.* spans and known LLM instrumentations)."],
    ["compression", "\"none\"", "Turns off gzip for span batches."],
  ],
  returns: "A SpanProcessor to pass in spanProcessors.",
  notes: [
    "Install @langfuse/tracing, @langfuse/otel and @opentelemetry/sdk-node (>=0.202.0 <0.300.0).",
    "Put the setup in instrumentation.ts and import it before anything else.",
    "Short-lived scripts must call await sdk.shutdown() (or processor.forceFlush()) before exiting.",
    "One processor per project, or a routing tracer provider with setLangfuseTracerProvider, for multi-project setups.",
  ],
  useCases: ["Node.js servers", "Next.js with @vercel/otel", "Serverless handlers with immediate export"],
  code: lines(
    "// instrumentation.ts",
    "import { NodeSDK } from \"@opentelemetry/sdk-node\";",
    "import { LangfuseSpanProcessor } from \"@langfuse/otel\";",
    "",
    "export const langfuseSpanProcessor = new LangfuseSpanProcessor();",
    "const sdk = new NodeSDK({ spanProcessors: [langfuseSpanProcessor] });",
    "sdk.start();",
  ),
  language: "typescript",
  related: ["startActiveObservation", "LangfuseSpanProcessor.forceFlush", "shouldExportSpan", "setLangfuseTracerProvider"],
});

add("TypeScript SDK: tracing", "LangfuseSpanProcessor.forceFlush", "MTH", "s", {
  page: "observability/sdk/typescript/overview",
  packageName: "@langfuse/otel",
  description: "Exports every span the processor still holds and waits for it: required at the end of serverless invocations.",
  signature: "await langfuseSpanProcessor.forceFlush(): Promise<void>",
  returns: "A promise that resolves once the spans are sent.",
  notes: ["In Next.js route handlers, schedule it with after() from next/server so the response is not delayed.", "Scripts can call await sdk.shutdown() on the NodeSDK instead."],
  useCases: ["Vercel and Lambda functions"],
  code: lines("import { after } from \"next/server\";", "import { langfuseSpanProcessor } from \"@/instrumentation\";", "", "export async function POST(req: Request) {", "  const result = await handle(req);", "  after(async () => await langfuseSpanProcessor.forceFlush());", "  return Response.json(result);", "}"),
  language: "typescript",
  related: ["LangfuseSpanProcessor", "flush"],
});

add("TypeScript SDK: tracing", "startActiveObservation", "F", "s", {
  page: "observability/sdk/typescript/instrumentation",
  packageName: "@langfuse/tracing",
  description: "Runs a callback inside a new observation that is the active context, so nested observations and instrumented libraries attach to it. The observation ends when the callback (sync or async) finishes.",
  signature: "startActiveObservation(name: string, fn: (observation) => T, options?: { asType?, parentSpanContext? }): T",
  parameters: [
    ["name", "string", "Observation name."],
    ["fn", "(observation) => T | Promise<T>", "Your code; receives the observation for update() calls."],
    ["options.asType", "\"span\" | \"generation\" | \"agent\" | \"tool\" | \"chain\" | \"retriever\" | \"evaluator\" | \"embedding\" | \"guardrail\" | \"event\"", "Observation type; default span."],
    ["options.parentSpanContext", "{ traceId, spanId, traceFlags }", "Attach to an existing trace."],
  ],
  returns: "Whatever the callback returns.",
  notes: ["The most common way to create a trace root in TypeScript.", "Ends automatically even across awaits; errors are recorded on the observation."],
  useCases: ["Tracing a request handler", "Wrapping an agent loop"],
  code: lines(
    "import { startActiveObservation } from \"@langfuse/tracing\";",
    "",
    "await startActiveObservation(\"user-request\", async (span) => {",
    "  span.update({ input: { query: \"What is the capital of France?\" } });",
    "  const answer = await startActiveObservation(\"llm-call\", async (gen) => {",
    "    gen.update({ model: \"gpt-4o\", usageDetails: { input: 10, output: 5 } });",
    "    return \"Paris\";",
    "  }, { asType: \"generation\" });",
    "  span.update({ output: { answer } });",
    "});",
  ),
  language: "typescript",
  related: ["startObservation", "observe (TypeScript)", "updateActiveObservation", "propagateAttributes"],
});

add("TypeScript SDK: tracing", "startObservation", "F", "s", {
  page: "observability/sdk/typescript/instrumentation",
  packageName: "@langfuse/tracing",
  description: "Creates an observation synchronously without making it active. You keep the object, create children from it and end it yourself.",
  signature: "startObservation(name: string, attributes?: ObservationAttributes, options?: { asType?, parentSpanContext? }): LangfuseObservation",
  returns: "The observation; update() returns it, so calls chain: span.update({...}).end().",
  notes: ["observation.startObservation(name, attrs, { asType }) creates a child.", "Spans you never end are never exported."],
  useCases: ["Callbacks and event emitters", "Manually timed work"],
  code: lines(
    "import { startObservation } from \"@langfuse/tracing\";",
    "",
    "const span = startObservation(\"batch-job\", { input: { size: 100 } });",
    "const gen = span.startObservation(\"summarize\", { model: \"gpt-4o\" }, { asType: \"generation\" });",
    "gen.update({ output: \"...\" }).end();",
    "span.update({ output: { ok: true } }).end();",
  ),
  language: "typescript",
  related: ["startActiveObservation", "observation.update (TypeScript)"],
});

add("TypeScript SDK: tracing", "observe (TypeScript)", "F", "s", {
  page: "observability/sdk/typescript/instrumentation",
  packageName: "@langfuse/tracing",
  description: "Wraps a function so every call is traced with its arguments, return value, timing and errors: the TypeScript counterpart of Python's @observe.",
  signature: "observe(fn, { name?, asType?, captureInput?, captureOutput?, endOnExit? }?)",
  parameters: [
    ["name", "string", "Observation name; defaults to the function name."],
    ["asType", "string", "Observation type; default span."],
    ["captureInput / captureOutput", "boolean", "Record arguments and result (on by default)."],
    ["endOnExit", "boolean", "Set false for streaming responses and end the observation yourself."],
  ],
  returns: "A function with the same signature.",
  notes: ["In Next.js, wrap route handlers with observe(handler, { name, endOnExit: false }) for streaming.", "LANGFUSE_OBSERVE_DECORATOR_IO_CAPTURE_ENABLED=false turns off input/output capture globally."],
  useCases: ["Tracing existing functions without changing their bodies"],
  code: lines("import { observe } from \"@langfuse/tracing\";", "", "const fetchData = async (id: string) => db.find(id);", "export const tracedFetch = observe(fetchData, { name: \"fetch-data\", asType: \"retriever\" });"),
  language: "typescript",
  related: ["startActiveObservation", "observe"],
});

add("TypeScript SDK: tracing", "observation.update (TypeScript)", "MTH", "s", {
  page: "observability/sdk/typescript/instrumentation",
  packageName: "@langfuse/tracing",
  description: "Sets fields on an observation you hold: input, output, metadata, level and, for generations, model, usage and time to first token.",
  signature: "observation.update({ input?, output?, metadata?, level?, model?, usageDetails?, completionStartTime? }): LangfuseObservation",
  parameters: [["usageDetails", "{ input: number; output: number }", "Token counts."], ["completionStartTime", "string (ISO)", "First-token time."]],
  returns: "The observation, for chaining .end().",
  notes: ["Trace input and output are set on the root observation (setActiveTraceIO and span.setTraceIO were removed in v6)."],
  useCases: ["Recording output after an LLM call"],
  code: lines("span.update({ output: { answer }, metadata: { cached: false } }).end();"),
  language: "typescript",
  related: ["updateActiveObservation", "startObservation"],
});

add("TypeScript SDK: tracing", "updateActiveObservation", "F", "s", {
  page: "observability/sdk/typescript/instrumentation",
  packageName: "@langfuse/tracing",
  description: "Updates whichever observation is active in the current context, without a reference to it.",
  signature: "updateActiveObservation(attributes, options?: { asType? }): void",
  returns: "void.",
  notes: ["Pass { asType: \"generation\" } to set generation-only fields like model and usageDetails."],
  useCases: ["Adding output inside a function wrapped with observe()"],
  code: lines("import { updateActiveObservation } from \"@langfuse/tracing\";", "", "updateActiveObservation({ output: result, metadata: { tokens } });"),
  language: "typescript",
  related: ["observe (TypeScript)", "observation.update (TypeScript)"],
});

add("TypeScript SDK: tracing", "propagateAttributes", "F", "s", {
  page: "observability/sdk/typescript/instrumentation",
  packageName: "@langfuse/tracing",
  description: "Runs a callback with trace attributes (userId, sessionId, tags, metadata, version, traceName) applied to every observation created inside it.",
  signature: "propagateAttributes({ userId?, sessionId?, metadata?, version?, tags?, traceName?, asBaggage? }, fn): ReturnType<fn>",
  parameters: [["userId / sessionId", "string", "Up to 200 characters each."], ["metadata", "Record<string, unknown>", "Propagated values are limited to 200 characters each."], ["asBaggage", "boolean", "Also send in outbound HTTP baggage headers; never for secrets."]],
  returns: "The callback's result.",
  notes: ["Start it as early as possible in the request so every observation gets the attributes."],
  useCases: ["Per-user and per-session filtering"],
  code: lines("import { propagateAttributes, startActiveObservation } from \"@langfuse/tracing\";", "", "await propagateAttributes({ userId: \"user_123\", sessionId: \"chat_42\", tags: [\"beta\"] }, async () => {", "  await startActiveObservation(\"chat-turn\", async () => runAgent());", "});"),
  language: "typescript",
  related: ["propagate_attributes", "Sessions"],
});

add("TypeScript SDK: tracing", "getActiveTraceId", "F", "s", {
  page: "observability/sdk/typescript/instrumentation",
  packageName: "@langfuse/tracing",
  description: "Returns the ID of the active trace; getActiveSpanId() returns the active observation's ID.",
  signature: "getActiveTraceId(): string | undefined",
  returns: "A 32-character hex trace ID.",
  notes: ["Send it to the browser so user feedback can be scored against the trace."],
  useCases: ["Feedback buttons"],
  code: lines("import { getActiveTraceId } from \"@langfuse/tracing\";", "", "return Response.json({ answer, traceId: getActiveTraceId() });"),
  language: "typescript",
  related: ["createTraceId", "LangfuseBrowserClient"],
});

add("TypeScript SDK: tracing", "createTraceId", "F", "s", {
  page: "observability/sdk/typescript/instrumentation",
  packageName: "@langfuse/tracing",
  description: "Generates a trace ID deterministically from a seed, so other systems can address the same trace.",
  signature: "await createTraceId(seed?: string): Promise<string>",
  returns: "32 lowercase hex characters.",
  notes: ["Pass it as parentSpanContext.traceId to start observations in that trace."],
  useCases: ["Using an order or request ID as the trace key"],
  code: lines("import { createTraceId, startActiveObservation } from \"@langfuse/tracing\";", "", "const traceId = await createTraceId(\"order-1234\");", "await startActiveObservation(\"process-order\", async () => {}, { parentSpanContext: { traceId, spanId: \"0123456789abcdef\", traceFlags: 1 } });"),
  language: "typescript",
  related: ["create_trace_id", "getActiveTraceId"],
});

add("TypeScript SDK: tracing", "setLangfuseTracerProvider", "F", "s", {
  page: "observability/sdk/advanced-features",
  packageName: "@langfuse/tracing",
  description: "Registers a dedicated TracerProvider for Langfuse, isolated from the global OpenTelemetry provider, or a routing provider for several projects.",
  signature: "setLangfuseTracerProvider(provider: TracerProvider): void",
  returns: "void.",
  notes: ["Use it when your app already exports OTel traces elsewhere and Langfuse should only receive its own spans.", "Pass credentials explicitly in per-request routing setups."],
  useCases: ["Separate Langfuse and APM pipelines", "Multi-tenant routing"],
  code: lines("import { NodeTracerProvider } from \"@opentelemetry/sdk-trace-node\";", "import { LangfuseSpanProcessor } from \"@langfuse/otel\";", "import { setLangfuseTracerProvider } from \"@langfuse/tracing\";", "", "setLangfuseTracerProvider(new NodeTracerProvider({ spanProcessors: [new LangfuseSpanProcessor()] }));"),
  language: "typescript",
  related: ["LangfuseSpanProcessor", "Multi-project setup"],
});

add("TypeScript SDK: tracing", "shouldExportSpan", "OPT", "s", {
  page: "observability/sdk/advanced-features",
  packageName: "@langfuse/otel",
  description: "Span filter option of LangfuseSpanProcessor. The default exports Langfuse SDK spans, spans with gen_ai.* attributes and known LLM instrumentations; passing your own function replaces it. Helpers: isDefaultExportSpan, isLangfuseSpan, isGenAISpan, isKnownLLMInstrumentor.",
  signature: "new LangfuseSpanProcessor({ shouldExportSpan: ({ otelSpan }) => boolean })",
  returns: "Only spans for which it returns true are exported.",
  notes: ["Compose with isDefaultExportSpan to extend rather than replace the default.", "Filtering out a parent can leave its children orphaned in the UI.", "Python's equivalent is should_export_span (with langfuse.span_filter helpers)."],
  useCases: ["Adding your framework's spans", "Dropping noisy HTTP spans"],
  code: lines("import { LangfuseSpanProcessor, isDefaultExportSpan } from \"@langfuse/otel\";", "", "new LangfuseSpanProcessor({", "  shouldExportSpan: ({ otelSpan }) =>", "    isDefaultExportSpan(otelSpan) || otelSpan.instrumentationScope.name.startsWith(\"my-framework\"),", "});"),
  language: "typescript",
  related: ["LangfuseSpanProcessor", "should_export_span"],
});

/* ══════════════════════════════ Observation types & attributes ══════════════════════════════ */

add("Observation types & attributes", "Observation types", "CON", "s", {
  page: "observability/features/observation-types",
  packageName: "Langfuse concepts",
  description: "Every observation has a type that tells the UI and analytics what the step is. Pick it with as_type (Python) or asType (TypeScript).",
  signature: "span | generation | embedding | agent | tool | chain | retriever | evaluator | guardrail | event",
  parameters: [
    ["span", "type", "Generic unit of work with a duration (the default)."],
    ["generation", "type", "An LLM call: model, parameters, token usage, cost, prompt link."],
    ["embedding", "type", "An embedding call; takes model and usage like a generation."],
    ["agent / tool / chain", "type", "An agent deciding the next step, a tool it calls, a fixed sequence of steps."],
    ["retriever", "type", "A read-only lookup such as a vector store query."],
    ["evaluator / guardrail", "type", "A step that judges output, or one that checks and blocks content."],
    ["event", "type", "A point in time with no duration (create_event in Python)."],
  ],
  returns: "Typed observations shown with their own icons and filterable by type in the UI and the Observations API.",
  notes: ["Agent graphs in the UI are built from agent and tool observations.", "Only generation and embedding record model, usage and cost."],
  useCases: ["Readable agent traces", "Cost per model"],
  code: lines("@observe(as_type=\"tool\")", "def get_weather(city: str) -> str:", "    return weather_api(city)", "", "@observe(as_type=\"agent\")", "def agent(task: str):", "    ..."),
  related: ["observe", "startActiveObservation", "create_event"],
});

add("Observation types & attributes", "usage_details & cost_details", "OPT", "s", {
  page: "observability/sdk/instrumentation",
  description: "Token usage and costs on a generation. Langfuse calculates costs from usage for models it knows (or models you define); explicit cost_details override that.",
  signature: "usage_details={\"input\": int, \"output\": int, ...}, cost_details={\"input\": float, \"output\": float, ...}",
  parameters: [["usage_details", "dict[str, int]", "Any usage keys, e.g. input, output, cache_read_input_tokens."], ["cost_details", "dict[str, float]", "USD costs per key."]],
  returns: "Usage and cost shown per generation and aggregated per trace, user, session and model.",
  notes: ["TypeScript uses usageDetails; OTel spans can send gen_ai.usage.* attributes.", "Custom models need a model definition (Public API /api/public/models) for automatic pricing."],
  useCases: ["Cost dashboards", "Budget alerts"],
  code: lines("gen.update(model=\"gpt-4o\", usage_details={\"input\": 1200, \"output\": 300}, cost_details={\"input\": 0.003, \"output\": 0.003})"),
  related: ["update_current_generation", "GET/POST /api/public/models"],
});

add("Observation types & attributes", "Sessions", "CON", "s", {
  page: "observability/features/sessions",
  packageName: "Langfuse concepts",
  description: "A session groups the traces that share a sessionId, such as the turns of one conversation, into one replayable view that can be bookmarked, shared and scored.",
  signature: "propagate_attributes(session_id=\"...\") | propagateAttributes({ sessionId }, fn)",
  parameters: [["session_id", "str", "Any US-ASCII string up to 200 characters; longer IDs are dropped."]],
  returns: "A session view in the UI and session-level filters and scores.",
  notes: ["Propagate the session ID to every observation, not just the root.", "Session-level scores take only session_id / sessionId."],
  useCases: ["Chatbots", "Multi-step agent conversations"],
  code: lines("with propagate_attributes(session_id=f\"chat-{conversation_id}\"):", "    answer = chat_turn(message)"),
  related: ["propagate_attributes", "create_score"],
});

add("Observation types & attributes", "Users, tags & metadata", "CON", "s", {
  page: "observability/features/sessions",
  packageName: "Langfuse concepts",
  description: "Trace attributes for slicing data: userId attributes usage and cost to your users, tags are free labels, and metadata holds key-value context whose top-level keys are filterable.",
  signature: "propagate_attributes(user_id=..., tags=[...], metadata={...}, version=...)",
  parameters: [["user_id", "str", "Your user ID; enables the Users view."], ["tags", "list[str]", "Filter with any of / all of / none of."], ["metadata", "dict", "Only top-level keys are filterable."], ["version / release", "str", "Compare app versions."]],
  returns: "Filters and breakdowns in the UI, the Observations API and the Metrics API.",
  notes: ["Over OTel these map to langfuse.user.id, langfuse.trace.tags and langfuse.trace.metadata.<key>.", "Attributes must reach every span for reliable filtering: use the propagation helpers."],
  useCases: ["Cost per customer", "Comparing prompt variants by tag"],
  code: lines("with propagate_attributes(user_id=user.id, tags=[\"rag\", \"v2\"], metadata={\"plan\": user.plan}):", "    run()"),
  related: ["propagate_attributes", "Environments", "OpenTelemetry attribute mapping"],
});

add("Observation types & attributes", "Environments", "CON", "s", {
  page: "observability/sdk/advanced-features",
  packageName: "Langfuse concepts",
  description: "Every trace and observation belongs to an environment (default \"default\"), so production, staging and development data stay separable in one project.",
  signature: "LANGFUSE_TRACING_ENVIRONMENT=production | Langfuse(environment=...) | propagate_attributes(environment=...)",
  returns: "An environment filter across the UI and APIs.",
  notes: ["Lowercase letters, digits, hyphens and underscores; must not start with \"langfuse\".", "The OTel attribute is langfuse.environment (deployment.environment is also read)."],
  useCases: ["Hiding test traffic from production dashboards"],
  code: lines("LANGFUSE_TRACING_ENVIRONMENT=staging"),
  language: "bash",
  related: ["LANGFUSE_TRACING_ENVIRONMENT", "Users, tags & metadata"],
});

add("Observation types & attributes", "LangfuseMedia", "C", "s", {
  page: PY_REF,
  description: "Wraps images, audio, PDFs and other files placed in inputs, outputs, metadata or dataset items. The SDK uploads them separately and stores a reference string in the trace; LangfuseMediaReference fetches them back.",
  signature: "LangfuseMedia(...) | LangfuseMediaReference(...).fetch_bytes() / fetch_base64() / fetch_data_uri()",
  returns: "A reference string such as @@@langfuseMedia:type=image/png|id=...|source=...@@@ in the stored payload.",
  notes: ["Base64 data URIs in payloads are also extracted automatically.", "Upload concurrency: media_upload_thread_count (env LANGFUSE_MEDIA_UPLOAD_THREAD_COUNT).", "resolve_media_references() (Python) and media.resolveReferences (TypeScript) turn references back into data."],
  useCases: ["Tracing vision models", "Multi-modal dataset items"],
  code: lines("from langfuse.media import LangfuseMedia", "", "with open(\"chart.png\", \"rb\") as f:", "    media = LangfuseMedia(content_bytes=f.read(), content_type=\"image/png\")", "span.update(input={\"question\": \"Explain this chart\", \"image\": media})"),
  related: ["POST /api/public/media", "LANGFUSE_MEDIA_UPLOAD_THREAD_COUNT"],
});

/* ══════════════════════════════ Prompt management ══════════════════════════════ */

const PROMPTS = "prompt-management/get-started";
add("Prompt management", "Prompt versions & labels", "CON", "s", {
  page: "prompt-and-skill-management/concepts",
  packageName: "Langfuse prompt management",
  description: "Every change to a prompt creates a new immutable version (1, 2, 3...). Labels point to versions: production is what the SDKs fetch by default, latest always moves to the newest version, and you can add your own (staging, tenant-a...).",
  signature: "prompt name ─▶ versions 1..n ─▶ labels { production, latest, <custom> }",
  parameters: [["production", "label", "Fetched when no label or version is given."], ["latest", "label", "Reserved; maintained by Langfuse."], ["tags", "string[]", "Group prompts for filtering; not used for selection."]],
  returns: "Deploying or rolling back is moving a label, with no code change.",
  notes: ["A prompt's type (text or chat) cannot change after creation.", "Use a \"/\" in a prompt name to put it in a folder (URL-encode it in API paths)."],
  useCases: ["Promoting a tested version to production", "Instant rollback"],
  code: lines("# Move the production label to version 3", "langfuse.update_prompt(name=\"movie-critic\", version=3, new_labels=[\"production\"])"),
  related: ["get_prompt", "update_prompt", "PATCH /api/public/v2/prompts/{name}/versions/{version}"],
});

add("Prompt management", "Text & chat prompts", "CON", "s", {
  page: "prompt-and-skill-management/concepts",
  packageName: "Langfuse prompt management",
  description: "A text prompt is a single string; a chat prompt is a list of messages with roles (system, user, assistant). Both can contain {{variables}} and a config object (model, temperature...).",
  signature: "type=\"text\": prompt=str | type=\"chat\": prompt=[{\"role\": ..., \"content\": ...}, ...]",
  parameters: [["{{variable}}", "placeholder", "Filled by compile()."], ["config", "dict", "Arbitrary JSON stored with the version, e.g. model and temperature."]],
  returns: "TextPromptClient or ChatPromptClient objects when fetched.",
  notes: ["Fetch chat prompts with type=\"chat\".", "Message placeholders insert a whole list of messages, such as chat history, at compile time."],
  useCases: ["System prompts for chat models", "Single-shot completion templates"],
  code: lines(
    "langfuse.create_prompt(",
    "    name=\"movie-critic-chat\", type=\"chat\",",
    "    prompt=[",
    "        {\"role\": \"system\", \"content\": \"You are an {{criticlevel}} movie critic\"},",
    "        {\"type\": \"placeholder\", \"name\": \"chat_history\"},",
    "        {\"role\": \"user\", \"content\": \"Do you like {{movie}}?\"},",
    "    ],",
    "    labels=[\"production\"], config={\"model\": \"gpt-4o\", \"temperature\": 0.7},",
    ")",
  ),
  related: ["create_prompt", "prompt.compile"],
});

add("Prompt management", "get_prompt", "MTH", "s", {
  page: PROMPTS,
  description: "Fetches a prompt version from Langfuse, by default the one labelled production. Prompts are cached in the SDK, so fetching adds no latency after the first call.",
  signature: "langfuse.get_prompt(name, *, version=None, label=None, type=\"text\", cache_ttl_seconds=None, fallback=None, max_retries=None, fetch_timeout_seconds=None)",
  parameters: [
    ["name", "str", "Prompt name (folders with \"/\")."],
    ["version / label", "int / str", "Pin a version or a label; default label production."],
    ["type", "\"text\" | \"chat\"", "Must match the prompt."],
    ["cache_ttl_seconds", "int", "How long the cached copy is fresh; 0 disables caching (useful in development)."],
    ["fallback", "str | list", "Used when Langfuse cannot be reached and nothing is cached, so the app keeps working."],
  ],
  returns: "TextPromptClient or ChatPromptClient with .compile(), .prompt, .config, .version and .labels.",
  notes: [
    "After the TTL the SDK returns the cached copy and refreshes it in the background, so a new version can take a moment to appear.",
    "Pass the prompt object to a generation (prompt=...) to see metrics per prompt version.",
  ],
  useCases: ["Loading the production system prompt", "Testing a staging label"],
  code: lines(
    "from langfuse import get_client",
    "",
    "langfuse = get_client()",
    "prompt = langfuse.get_prompt(\"movie-critic\")",
    "text = prompt.compile(criticlevel=\"expert\", movie=\"Dune 2\")",
    "# -> \"As an expert movie critic, do you like Dune 2?\"",
    "",
    "chat = langfuse.get_prompt(\"movie-critic-chat\", type=\"chat\", label=\"staging\")",
  ),
  related: ["prompt.compile", "Link prompts to traces", "LangfuseClient.prompt.get", "GET /api/public/v2/prompts/{promptName}"],
});

add("Prompt management", "prompt.compile", "MTH", "s", {
  page: PROMPTS,
  description: "Fills a fetched prompt's {{variables}} (and message placeholders) and returns text or chat messages ready to send to a model.",
  signature: "prompt.compile(**variables) -> str | list[dict]  // TypeScript: prompt.compile({ ...variables })",
  returns: "A string for text prompts; a list of {role, content} messages for chat prompts.",
  notes: ["Missing variables stay as {{name}} in the result, so test your templates.", "Placeholders take a list of messages: compile(chat_history=[...])."],
  useCases: ["Rendering a template per request"],
  code: lines("messages = chat.compile(criticlevel=\"expert\", movie=\"Dune 2\", chat_history=[{\"role\": \"user\", \"content\": \"Hi\"}])"),
  related: ["get_prompt", "Text & chat prompts"],
});

add("Prompt management", "create_prompt", "MTH", "s", {
  page: PROMPTS,
  description: "Creates a prompt, or a new version of an existing one with the same name.",
  signature: "langfuse.create_prompt(*, name, prompt, type=\"text\", labels=[], tags=None, config=None, commit_message=None)",
  parameters: [["name", "str", "Prompt name."], ["prompt", "str | list[dict]", "Template text or chat messages."], ["type", "\"text\" | \"chat\"", "Fixed at creation."], ["labels", "list[str]", "e.g. [\"production\"] to deploy at once."], ["config", "dict", "Model settings stored with the version."]],
  returns: "The created prompt client.",
  notes: ["Versions are immutable; creating again with the same name adds a version.", "Without the production label, get_prompt() keeps returning the previous production version."],
  useCases: ["Seeding prompts from code", "Prompt changes reviewed in Git and pushed by CI"],
  code: lines("langfuse.create_prompt(", "    name=\"movie-critic\", type=\"text\",", "    prompt=\"As a {{criticlevel}} movie critic, do you like {{movie}}?\",", "    labels=[\"production\"], config={\"model\": \"gpt-4o\"},", ")"),
  related: ["get_prompt", "update_prompt", "POST /api/public/v2/prompts"],
});

add("Prompt management", "update_prompt", "MTH", "s", {
  page: PROMPTS,
  description: "Changes the labels of an existing prompt version, for example to promote it to production. The prompt text itself is immutable.",
  signature: "langfuse.update_prompt(*, name: str, version: int, new_labels: list[str] = [])",
  returns: "The updated prompt version.",
  notes: ["The latest label is reserved and cannot be set.", "clear_prompt_cache() empties the SDK cache when you need the change immediately."],
  useCases: ["Promotion and rollback scripts"],
  code: lines("langfuse.update_prompt(name=\"movie-critic\", version=2, new_labels=[\"production\"])"),
  related: ["Prompt versions & labels", "PATCH /api/public/v2/prompts/{name}/versions/{version}"],
});

add("Prompt management", "Link prompts to traces", "CON", "s", {
  page: "prompt-management/features/link-to-traces",
  packageName: "Langfuse prompt management",
  description: "Passing the fetched prompt object to a generation records which prompt version produced it, so latency, cost and scores can be compared per version.",
  signature: "start_as_current_observation(as_type=\"generation\", prompt=prompt) | observeOpenAI(client, { langfusePrompt: prompt })",
  returns: "Generations grouped under the prompt version in the Prompts view.",
  notes: ["The OTel attributes are langfuse.observation.prompt.name and langfuse.observation.prompt.version.", "Vercel AI SDK: pass prompt.toJSON() as langfusePrompt in the telemetry metadata."],
  useCases: ["A/B testing prompt versions", "Seeing which version caused a regression"],
  code: lines("prompt = langfuse.get_prompt(\"movie-critic\")", "with langfuse.start_as_current_observation(as_type=\"generation\", name=\"critic\", model=\"gpt-4o\", prompt=prompt) as gen:", "    gen.update(output=call_model(prompt.compile(criticlevel=\"expert\", movie=\"Dune 2\")))"),
  related: ["get_prompt", "observeOpenAI", "LangfuseVercelAiSdkIntegration"],
});

add("Prompt management", "LangfuseClient.prompt.get", "MTH", "s", {
  page: PROMPTS,
  packageName: "@langfuse/client",
  description: "Fetches a prompt in TypeScript, the production label by default, with client-side caching.",
  signature: "await langfuse.prompt.get(name: string, options?: { type?: \"text\" | \"chat\"; label?: string; version?: number; ... })",
  returns: "A prompt object with compile(variables), getLangchainPrompt() and toJSON().",
  notes: ["getLangchainPrompt() converts {{var}} to LangChain's {var} syntax.", "Replaces the v5 getPrompt(), removed in v6."],
  useCases: ["Server-side prompt fetching in Next.js"],
  code: lines("const prompt = await langfuse.prompt.get(\"movie-critic-chat\", { type: \"chat\" });", "const messages = prompt.compile({ criticlevel: \"expert\", movie: \"Dune 2\" });"),
  language: "typescript",
  related: ["LangfuseClient.prompt.create", "get_prompt"],
});

add("Prompt management", "LangfuseClient.prompt.create", "MTH", "s", {
  page: PROMPTS,
  packageName: "@langfuse/client",
  description: "Creates a prompt or a new version of it from TypeScript; prompt.update changes a version's labels.",
  signature: "await langfuse.prompt.create({ name, type, prompt, labels?, config?, tags? })",
  returns: "The created prompt.",
  notes: ["Replaces createPrompt() and updatePrompt(), removed in v6."],
  useCases: ["Syncing prompts from a repository"],
  code: lines("await langfuse.prompt.create({", "  name: \"movie-critic\", type: \"text\",", "  prompt: \"As a {{criticlevel}} critic, do you like {{movie}}?\",", "  labels: [\"production\"],", "});"),
  language: "typescript",
  related: ["LangfuseClient.prompt.get", "create_prompt"],
});

/* ══════════════════════════════ Scores & evaluation ══════════════════════════════ */

const SCORES = "evaluation/evaluation-methods/scores-via-sdk";
add("Scores & evaluation", "Score data types", "CON", "s", {
  page: SCORES,
  packageName: "Langfuse evaluation",
  description: "Scores are how Langfuse stores evaluations, from users, annotators, LLM judges or your own code. Each has a name, a value and a data type, and attaches to a trace, an observation, a session or an experiment run.",
  signature: "NUMERIC | CATEGORICAL | BOOLEAN | TEXT",
  parameters: [["NUMERIC", "float", "e.g. 0.92 accuracy."], ["CATEGORICAL", "string", "e.g. \"correct\"; mapped to an index by a score config."], ["BOOLEAN", "0 | 1", "Sent as 0 or 1; read back as a boolean."], ["TEXT", "string", "1–500 characters of free-text feedback."]],
  returns: "Scores shown on traces and aggregated in dashboards and the Metrics API.",
  notes: ["A score is overwritten only when id, name and day match; send complete scores, not partial updates.", "The data type is inferred when omitted, but explicit is safer."],
  useCases: ["User thumbs up/down", "LLM-as-a-judge results", "Human annotation"],
  code: lines("langfuse.create_score(name=\"user-feedback\", value=1, trace_id=trace_id, data_type=\"BOOLEAN\", comment=\"Helpful\")"),
  related: ["create_score", "Score configs", "POST /api/public/scores"],
});

add("Scores & evaluation", "create_score", "MTH", "s", {
  page: SCORES,
  description: "Creates a score for any trace, observation, session or dataset run by ID, from anywhere in your code.",
  signature: "langfuse.create_score(*, name: str, value: float | str, trace_id=None, observation_id=None, session_id=None, dataset_run_id=None, score_id=None, data_type=None, comment=None, config_id=None, metadata=None, timestamp=None, environment=None) -> None",
  parameters: [
    ["name / value", "str / float | str", "What is measured and the result."],
    ["trace_id / observation_id / session_id / dataset_run_id", "str", "The target; observation_id also needs trace_id."],
    ["score_id", "str", "Idempotency key: the same id updates instead of duplicating."],
    ["data_type", "\"NUMERIC\" | \"CATEGORICAL\" | \"BOOLEAN\" | \"TEXT\"", "Explicit type."],
    ["config_id", "str", "Validate against a score config."],
  ],
  returns: "None; the score is sent in the background (flush() in scripts).",
  notes: ["Inside a traced context, score_current_span() and score_current_trace() need no IDs.", "Observation objects also have span.score(...) and span.score_trace(...)."],
  useCases: ["Feedback endpoint", "Offline evaluation jobs"],
  code: lines("langfuse.create_score(", "    name=\"correctness\", value=0.9,", "    trace_id=\"abcdef1234567890abcdef1234567890\",", "    data_type=\"NUMERIC\", comment=\"Factually correct\",", ")"),
  related: ["score_current_trace", "Score data types", "LangfuseClient.score.create"],
});

add("Scores & evaluation", "score_current_trace", "MTH", "s", {
  page: SCORES,
  description: "Scores the trace that is active in the current context; score_current_span() scores the current observation.",
  signature: "langfuse.score_current_trace(*, name, value, score_id=None, data_type=None, comment=None, config_id=None, metadata=None) -> None",
  returns: "None.",
  notes: ["Useful for inline checks such as guardrails or format validation while the trace runs."],
  useCases: ["Scoring JSON validity of an answer as it is produced"],
  code: lines("@observe()", "def answer(q):", "    out = generate(q)", "    get_client().score_current_trace(name=\"is_json\", value=1 if is_json(out) else 0, data_type=\"BOOLEAN\")", "    return out"),
  related: ["create_score", "score_current_span"],
});

add("Scores & evaluation", "score_current_span", "MTH", "s", {
  page: SCORES,
  description: "Scores the observation that is active in the current context.",
  signature: "langfuse.score_current_span(*, name, value, score_id=None, data_type=None, comment=None, config_id=None, metadata=None) -> None",
  returns: "None.",
  notes: ["Score one step (a retrieval, a tool call) rather than the whole trace."],
  useCases: ["Retrieval relevance per retriever call"],
  code: lines("get_client().score_current_span(name=\"relevance\", value=0.7)"),
  related: ["score_current_trace", "create_score"],
});

add("Scores & evaluation", "LangfuseClient.score.create", "MTH", "s", {
  page: SCORES,
  packageName: "@langfuse/client",
  description: "Creates a score from TypeScript. Scores are batched; the call never throws.",
  signature: "langfuse.score.create({ traceId?, observationId?, sessionId?, name, value, dataType?, comment?, id?, configId? })",
  returns: "void; await langfuse.flush() in short-lived code.",
  notes: ["id is an idempotency key.", "TEXT values must be 1–500 characters."],
  useCases: ["Scoring from a server action"],
  code: lines("langfuse.score.create({ traceId, name: \"helpfulness\", value: 0.8, dataType: \"NUMERIC\" });", "await langfuse.flush();"),
  language: "typescript",
  related: ["create_score", "LangfuseBrowserClient"],
});

add("Scores & evaluation", "LangfuseBrowserClient", "C", "s", {
  page: SCORES,
  packageName: "@langfuse/browser",
  description: "A tiny browser client that only sends scores, for feedback widgets. Use a public key limited to score ingestion; no secret key in the browser.",
  signature: "new LangfuseBrowserClient({ publicKey, baseUrl? }).score({ traceId, observationId?, id?, name, value, dataType, comment? })",
  returns: "A promise of { id }; no flush needed.",
  notes: ["Get the trace ID from your server response (getActiveTraceId())."],
  useCases: ["Thumbs up/down buttons in a chat UI"],
  code: lines("import { LangfuseBrowserClient } from \"@langfuse/browser\";", "", "const langfuse = new LangfuseBrowserClient({ publicKey: \"pk-lf-...\" });", "await langfuse.score({ traceId, name: \"user-feedback\", value: 1, dataType: \"BOOLEAN\" });"),
  language: "typescript",
  related: ["getActiveTraceId", "LangfuseClient.score.create"],
});

add("Scores & evaluation", "Score configs", "CON", "s", {
  page: SCORES,
  packageName: "Langfuse evaluation",
  description: "A score config fixes a score's name, data type and allowed values (numeric range, categories). Scores that reference it with configId are validated against it, and annotators get the right input controls.",
  signature: "config_id=\"...\" on create_score | POST /api/public/score-configs",
  returns: "Rejected scores when name, type, range or category don't match.",
  notes: ["Numeric min/max default to -∞/+∞; booleans must be 0 or 1; text must be 1–500 characters."],
  useCases: ["Consistent human annotation", "Shared rubrics across teams"],
  code: lines("langfuse.create_score(name=\"tone\", value=\"friendly\", trace_id=trace_id, data_type=\"CATEGORICAL\", config_id=\"cfg_123\")"),
  related: ["POST /api/public/score-configs", "Score data types"],
});

add("Scores & evaluation", "LLM-as-a-judge", "CON", "s", {
  page: "evaluation/overview",
  packageName: "Langfuse evaluation",
  description: "Managed evaluators that ask an LLM to grade traces, observations or experiment outputs against a rubric and write the result as a score. Evaluation rules decide what is evaluated and how much is sampled.",
  signature: "Evaluator (prompt + model) ─▶ Evaluation rule (target, filter, sampling) ─▶ scores",
  returns: "Scores written automatically as data arrives.",
  notes: ["Configure in the UI or through /api/public/v2/evaluators and /api/public/v2/evaluation-rules.", "Rules without a target evaluate observations; target=trace creates a trace rule that cannot be changed later."],
  useCases: ["Hallucination and relevance checks on production traffic", "Scoring every experiment run"],
  code: lines("curl " + AUTH + " \"" + HOST + "/api/public/v2/evaluation-rules?limit=50\""),
  language: "bash",
  related: ["GET/POST /api/public/v2/evaluation-rules", "Annotation queues"],
});

add("Scores & evaluation", "Annotation queues", "CON", "s", {
  page: "evaluation/overview",
  packageName: "Langfuse evaluation",
  description: "Queues of traces, observations or sessions for people to review and score with the queue's score configs: the human side of evaluation.",
  signature: "Annotation queue ─▶ items (status pending | completed) ─▶ scores by the reviewer",
  returns: "Human scores attached to the reviewed objects.",
  notes: ["Fill queues from the UI or the Public API (/api/public/annotation-queues/{queueId}/items)."],
  useCases: ["Expert review of edge cases", "Building gold datasets"],
  code: lines("curl -X POST " + AUTH + " -H \"Content-Type: application/json\" \\", "  \"" + HOST + "/api/public/annotation-queues/$QUEUE_ID/items\" \\", "  -d '{\"objectId\": \"'$TRACE_ID'\", \"objectType\": \"TRACE\"}'"),
  language: "bash",
  related: ["Annotation queues API", "Score configs"],
});

/* ══════════════════════════════ Datasets & experiments ══════════════════════════════ */

const DATASETS = "evaluation/experiments/datasets";
const EXPERIMENTS = "evaluation/experiments/experiments-via-sdk";
add("Datasets & experiments", "create_dataset", "MTH", "s", {
  page: DATASETS,
  description: "Creates a dataset: a named, versioned collection of test inputs with optional expected outputs.",
  signature: "langfuse.create_dataset(*, name: str, description=None, metadata=None, input_schema=None, expected_output_schema=None)",
  parameters: [["name", "str", "Unique per project; \"/\" creates folders."], ["input_schema / expected_output_schema", "JSON Schema", "Items that don't match are rejected."]],
  returns: "The dataset.",
  notes: ["Every add, update, delete or archive of an item creates a dataset version; reads return the latest unless you pass a version timestamp."],
  useCases: ["Regression test sets", "Golden question-answer pairs"],
  code: lines("langfuse.create_dataset(name=\"qa/capitals\", description=\"Country capitals\", metadata={\"owner\": \"ml-team\"})"),
  related: ["create_dataset_item", "get_dataset", "GET/POST /api/public/v2/datasets"],
});

add("Datasets & experiments", "create_dataset_item", "MTH", "s", {
  page: DATASETS,
  description: "Adds an item to a dataset, or updates it when the id exists. Items can be linked to the production trace they came from.",
  signature: "langfuse.create_dataset_item(*, dataset_name, input=None, expected_output=None, metadata=None, source_trace_id=None, source_observation_id=None, id=None, status=None)",
  parameters: [["input / expected_output", "Any", "The test case."], ["source_trace_id / source_observation_id", "str", "Link to a production trace."], ["id", "str", "Upsert key."], ["status", "\"ACTIVE\" | \"ARCHIVED\"", "Archived items are skipped by future runs."]],
  returns: "The dataset item.",
  notes: ["Wrap media in LangfuseMedia for multi-modal items (Python SDK 4.10+)."],
  useCases: ["Turning a bad production trace into a test case"],
  code: lines("langfuse.create_dataset_item(", "    dataset_name=\"qa/capitals\",", "    input={\"country\": \"France\"}, expected_output=\"Paris\",", "    source_trace_id=bad_trace_id,", ")"),
  related: ["create_dataset", "POST /api/public/dataset-items", "LangfuseClient.dataset.get"],
});

add("Datasets & experiments", "get_dataset", "MTH", "s", {
  page: EXPERIMENTS,
  description: "Fetches a dataset with its items, the latest version or a historical one.",
  signature: "langfuse.get_dataset(name: str, *, version=None)",
  returns: "A dataset object with .items and .run_experiment(...).",
  notes: ["Pin version= to rerun an experiment on exactly the data you used before."],
  useCases: ["Loading a test set for an experiment"],
  code: lines("dataset = langfuse.get_dataset(\"qa/capitals\")", "print(len(dataset.items))"),
  related: ["dataset.run_experiment", "run_experiment"],
});

add("Datasets & experiments", "run_experiment", "MTH", "s", {
  page: EXPERIMENTS,
  description: "Runs a task over every item of local data or a dataset, scores each output with your evaluators and records the whole run as an experiment, with one trace per item.",
  signature: "langfuse.run_experiment(*, name, data, task, evaluators=[], run_evaluators=[], run_name=None, description=None, max_concurrency=None, metadata=None)",
  parameters: [
    ["data", "list[dict] | dataset items", "Local items ({\"input\": ..., \"expected_output\": ...}) or a dataset's items."],
    ["task", "(*, item, **kwargs) -> Any", "Your application code for one item."],
    ["evaluators", "list[callable]", "Per-item: (*, input, output, expected_output, metadata, **kwargs) -> Evaluation."],
    ["run_evaluators", "list[callable]", "Whole-run: receive item_results and return an Evaluation (e.g. average accuracy)."],
    ["max_concurrency", "int", "Parallel items."],
  ],
  returns: "An experiment result; print(result.format()) for a summary.",
  notes: ["On a hosted dataset use dataset.run_experiment(...) so runs are compared in the UI.", "Local data runs appear without a hosted dataset."],
  useCases: ["Comparing two prompts or models", "CI regression gates"],
  code: lines(
    "from langfuse import get_client, Evaluation",
    "",
    "langfuse = get_client()",
    "",
    "def task(*, item, **kwargs):",
    "    return answer(item[\"input\"])",
    "",
    "def exact_match(*, input, output, expected_output, **kwargs):",
    "    return Evaluation(name=\"exact_match\", value=float(output == expected_output))",
    "",
    "result = langfuse.run_experiment(",
    "    name=\"Capitals\", data=[{\"input\": \"France\", \"expected_output\": \"Paris\"}],",
    "    task=task, evaluators=[exact_match],",
    ")",
    "print(result.format())",
  ),
  related: ["dataset.run_experiment", "Evaluation", "LangfuseClient.experiment.run"],
});

add("Datasets & experiments", "dataset.run_experiment", "MTH", "s", {
  page: EXPERIMENTS,
  description: "Runs an experiment on a hosted dataset; each run is stored as a dataset run you can compare side by side in the UI.",
  signature: "dataset.run_experiment(*, name, task, evaluators=[], run_evaluators=[], run_name=None, description=None, max_concurrency=None, metadata=None)",
  returns: "The experiment result.",
  notes: ["In the task, dataset items expose item.input and item.expected_output (attributes, not keys)."],
  useCases: ["Benchmarking a new model on the team's test set"],
  code: lines("dataset = langfuse.get_dataset(\"qa/capitals\")", "result = dataset.run_experiment(name=\"gpt-4o baseline\", task=lambda *, item, **kw: answer(item.input))"),
  related: ["run_experiment", "get_dataset"],
});

add("Datasets & experiments", "Evaluation", "C", "s", {
  page: EXPERIMENTS,
  description: "The value an experiment evaluator returns: one named score for an item, or for the whole run.",
  signature: "Evaluation(name: str, value: float | str | bool, comment: str | None = None, ...)",
  returns: "Stored as a score on the item's trace or on the dataset run.",
  notes: ["An evaluator may return a list of Evaluations to record several scores."],
  useCases: ["Accuracy, relevance or format checks"],
  code: lines("from langfuse import Evaluation", "", "def length_ok(*, output, **kwargs):", "    return Evaluation(name=\"length_ok\", value=len(output) < 500, comment=f\"{len(output)} chars\")"),
  related: ["run_experiment", "create_evaluator_from_autoevals"],
});

add("Datasets & experiments", "create_evaluator_from_autoevals", "F", "s", {
  page: EXPERIMENTS,
  packageName: "langfuse.experiment",
  description: "Turns an evaluator from the autoevals library (Factuality, Levenshtein...) into a Langfuse experiment evaluator.",
  signature: "create_evaluator_from_autoevals(evaluator, **params)",
  returns: "An evaluator function for run_experiment.",
  notes: ["The TypeScript equivalent is createEvaluatorFromAutoevals from @langfuse/client."],
  useCases: ["Reusing well-known metrics"],
  code: lines("from autoevals.llm import Factuality", "from langfuse.experiment import create_evaluator_from_autoevals", "", "factuality = create_evaluator_from_autoevals(Factuality())", "langfuse.run_experiment(name=\"facts\", data=data, task=task, evaluators=[factuality])"),
  related: ["run_experiment", "Evaluation"],
});

add("Datasets & experiments", "LangfuseClient.dataset.get", "MTH", "s", {
  page: EXPERIMENTS,
  packageName: "@langfuse/client",
  description: "Fetches a dataset in TypeScript (latest version, or a version timestamp). dataset.items is a plain array; dataset.runExperiment(...) runs an experiment on it; langfuse.dataset.createItem(...) adds items.",
  signature: "await langfuse.dataset.get(name: string, options?)",
  returns: "The dataset with items and runExperiment().",
  notes: ["Replaces getDataset() and createDatasetItem(), removed in v6; dataset item link() was replaced by runExperiment."],
  useCases: ["Experiments in a TypeScript codebase"],
  code: lines("const dataset = await langfuse.dataset.get(\"qa/capitals\");", "const result = await dataset.runExperiment({", "  name: \"baseline\",", "  task: async (item) => answer(item.input),", "  evaluators: [async ({ output, expectedOutput }) => ({ name: \"exact\", value: output === expectedOutput ? 1 : 0 })],", "});", "console.log(await result.format());"),
  language: "typescript",
  related: ["LangfuseClient.experiment.run", "get_dataset"],
});

add("Datasets & experiments", "LangfuseClient.experiment.run", "MTH", "s", {
  page: EXPERIMENTS,
  packageName: "@langfuse/client",
  description: "Runs an experiment in TypeScript on local data or a hosted dataset, with item-level and run-level evaluators.",
  signature: "await langfuse.experiment.run({ name, data, task, evaluators?, runEvaluators?, runName?, description?, maxConcurrency?, metadata? })",
  returns: "A result with an async format() and experimentUrl.",
  notes: ["Needs the OTel setup (LangfuseSpanProcessor) and await sdk.shutdown() at the end of the script."],
  useCases: ["Prompt comparisons in CI"],
  code: lines("const result = await langfuse.experiment.run({", "  name: \"Capitals\",", "  data: [{ input: \"France\", expectedOutput: \"Paris\" }],", "  task: async (item) => answer(item.input),", "});", "console.log(await result.format());"),
  language: "typescript",
  related: ["LangfuseClient.dataset.get", "run_experiment"],
});

/* ══════════════════════════════ Integrations ══════════════════════════════ */

add("Integrations", "langfuse.openai", "M", "s", {
  page: "https://langfuse.com/integrations/model-providers/openai-py",
  packageName: "langfuse.openai",
  description: "Drop-in replacement for the OpenAI Python SDK: change the import and every completion is traced as a generation with model, prompt, output, tokens, cost and latency.",
  signature: "from langfuse.openai import openai  # then use openai exactly as before",
  parameters: [["name", "str", "Extra keyword: the generation name."], ["metadata", "dict", "Extra keyword: metadata on the generation."], ["langfuse_prompt", "prompt client", "Links the call to a managed prompt version."]],
  returns: "The normal OpenAI response.",
  notes: ["Works inside @observe functions, nesting under them.", "Install with pip install langfuse openai."],
  useCases: ["Adding tracing to an existing OpenAI app in one line"],
  code: lines("from langfuse.openai import openai", "", "completion = openai.chat.completions.create(", "    name=\"test-chat\", model=\"gpt-4o\",", "    messages=[{\"role\": \"user\", \"content\": \"1 + 1 = \"}],", "    metadata={\"someMetadataKey\": \"someValue\"},", ")"),
  related: ["observeOpenAI", "observe", "Link prompts to traces"],
});

add("Integrations", "CallbackHandler", "C", "s", {
  page: "https://langfuse.com/integrations/frameworks/langchain",
  packageName: "langfuse.langchain",
  description: "LangChain and LangGraph callback handler: pass it in the run config and every chain, model, retriever and tool call is traced.",
  signature: "CallbackHandler(*, public_key: Optional[str] = None)",
  returns: "A LangChain callback handler.",
  notes: ["Set user and session with propagate_attributes around the call.", "Install with pip install langfuse langchain-openai."],
  useCases: ["Tracing LangGraph agents", "Tracing LCEL chains"],
  code: lines("from langfuse.langchain import CallbackHandler", "", "langfuse_handler = CallbackHandler()", "chain.invoke({\"topic\": \"cats\"}, config={\"callbacks\": [langfuse_handler]})"),
  related: ["CallbackHandler (TypeScript)", "propagate_attributes"],
});

add("Integrations", "observeOpenAI", "F", "s", {
  page: "https://langfuse.com/integrations/model-providers/openai-js",
  packageName: "@langfuse/openai",
  description: "Wraps an OpenAI JS client so chat completions, the Responses API and completions are traced as generations, including streams.",
  signature: "observeOpenAI(openai: OpenAI, { generationName?, langfusePrompt?, generationMetadata?, sessionId?, userId?, tags? }?)",
  returns: "The wrapped client with the same API.",
  notes: ["For streams, set stream_options: { include_usage: true } to record token usage.", "The Assistants API is not supported."],
  useCases: ["Tracing OpenAI calls in Node.js and Next.js"],
  code: lines("import OpenAI from \"openai\";", "import { observeOpenAI } from \"@langfuse/openai\";", "", "const openai = observeOpenAI(new OpenAI(), { generationName: \"chat\", userId: \"user_123\" });", "const res = await openai.chat.completions.create({ model: \"gpt-4o\", messages: [{ role: \"user\", content: \"Hi\" }] });"),
  language: "typescript",
  related: ["langfuse.openai", "LangfuseSpanProcessor"],
});

add("Integrations", "CallbackHandler (TypeScript)", "C", "s", {
  page: "https://langfuse.com/integrations/frameworks/langchain",
  packageName: "@langfuse/langchain",
  description: "LangChain.js callback handler that traces chains, models and tools through the OTel span processor.",
  signature: "new CallbackHandler({ sessionId?, userId?, tags? }?)",
  returns: "A handler for the callbacks option.",
  notes: ["Needs @langchain/core ^1 with SDK v6.", "In serverless set LANGCHAIN_CALLBACKS_BACKGROUND=false or await callbacks before returning."],
  useCases: ["LangGraph.js agents"],
  code: lines("import { CallbackHandler } from \"@langfuse/langchain\";", "", "const handler = new CallbackHandler({ sessionId: \"chat_42\", userId: \"user_123\" });", "await chain.invoke({ topic: \"cats\" }, { callbacks: [handler] });"),
  language: "typescript",
  related: ["CallbackHandler", "LangfuseSpanProcessor"],
});

add("Integrations", "LangfuseVercelAiSdkIntegration", "C", "s", {
  page: "https://langfuse.com/integrations/frameworks/vercel-ai-sdk",
  packageName: "@langfuse/vercel-ai-sdk",
  description: "Registers Langfuse as the telemetry integration of the Vercel AI SDK 7, so generateText, streamText and generateObject are traced.",
  signature: "registerTelemetry(new LangfuseVercelAiSdkIntegration())",
  returns: "AI SDK calls traced through the span processor.",
  notes: ["Per call: telemetry: { functionId, includeRuntimeContext } or { isEnabled: false }.", "AI SDK 6 (legacy) uses experimental_telemetry: { isEnabled: true } with the span processor instead.", "Link a prompt with runtimeContext.langfusePrompt (AI SDK 7) or experimental_telemetry.metadata.langfusePrompt = prompt.toJSON() (AI SDK 6)."],
  useCases: ["Next.js chat apps on the AI SDK"],
  code: lines("import { registerTelemetry, generateText } from \"ai\";", "import { openai } from \"@ai-sdk/openai\";", "import { LangfuseVercelAiSdkIntegration } from \"@langfuse/vercel-ai-sdk\";", "", "registerTelemetry(new LangfuseVercelAiSdkIntegration());", "const { text } = await generateText({ model: openai(\"gpt-4o\"), prompt: \"Hello\", telemetry: { functionId: \"greeting\" } });"),
  language: "typescript",
  related: ["LangfuseSpanProcessor", "Link prompts to traces"],
});

/* ══════════════════════════════ OpenTelemetry ══════════════════════════════ */

const OTEL = "https://langfuse.com/integrations/native/opentelemetry";
add("OpenTelemetry", "OTLP endpoint", "CON", "s", {
  page: OTEL,
  packageName: "Langfuse OpenTelemetry",
  description: "Langfuse accepts OpenTelemetry traces over OTLP/HTTP from any language or framework, so you can send data without a Langfuse SDK.",
  signature: "OTEL_EXPORTER_OTLP_ENDPOINT=<base_url>/api/public/otel  (traces: /api/public/otel/v1/traces)",
  parameters: [["Authorization", "header", "Basic base64(pk-lf-...:sk-lf-...)."], ["x-langfuse-ingestion-version", "header", "Send 4 for real-time availability."]],
  returns: "Spans stored as observations; langfuse.* and gen_ai.* attributes are mapped.",
  notes: ["HTTP JSON or protobuf only: gRPC is not supported.", "Self-hosted: http://localhost:3000/api/public/otel (v3.22.0+).", "The legacy /api/public/ingestion endpoint is being retired for traces: use OTLP."],
  useCases: ["Go, Java or Rust services", "An OpenTelemetry Collector forwarding to Langfuse"],
  code: lines(
    "AUTH_STRING=$(echo -n \"pk-lf-...:sk-lf-...\" | base64)",
    "export OTEL_EXPORTER_OTLP_ENDPOINT=\"https://cloud.langfuse.com/api/public/otel\"",
    "export OTEL_EXPORTER_OTLP_HEADERS=\"Authorization=Basic ${AUTH_STRING},x-langfuse-ingestion-version=4\"",
  ),
  language: "bash",
  related: ["POST /api/public/otel/v1/traces", "OpenTelemetry attribute mapping"],
});

add("OpenTelemetry", "OpenTelemetry attribute mapping", "CON", "s", {
  page: OTEL,
  packageName: "Langfuse OpenTelemetry",
  description: "The span attributes Langfuse reads to fill trace and observation fields when data comes from plain OpenTelemetry.",
  signature: "langfuse.trace.* | langfuse.observation.* | langfuse.user.id | langfuse.session.id | langfuse.environment | gen_ai.*",
  parameters: [
    ["langfuse.user.id / user.id", "trace", "userId."],
    ["langfuse.session.id / session.id / gen_ai.conversation.id", "trace", "sessionId."],
    ["langfuse.trace.name, .tags, .public, .metadata.<key>", "trace", "Name, tags, public flag, filterable metadata."],
    ["langfuse.release / langfuse.version", "trace", "Release and version."],
    ["langfuse.observation.type", "observation", "span, generation, event, embedding, agent, tool, chain, retriever, guardrail, evaluator."],
    ["langfuse.observation.input / .output", "observation", "JSON strings."],
    ["langfuse.observation.model.* / .usage_details / .cost_details", "observation", "Generation details: model.name, model.parameters, token usage and costs."],
    ["langfuse.observation.prompt.name / .prompt.version", "observation", "Linked prompt."],
    ["langfuse.observation.level / .status_message / .completion_start_time", "observation", "Severity, status and first-token time."],
    ["langfuse.environment / deployment.environment", "both", "Environment."],
  ],
  returns: "Correctly typed observations with usage, costs and trace attributes.",
  notes: ["GenAI semantic conventions (gen_ai.request.model, gen_ai.usage.*) and OpenInference (input.value, output.value) are mapped too.", "Unprefixed attributes land under metadata.attributes and are not filterable.", "Keys containing __proto__, constructor or prototype are dropped."],
  useCases: ["Hand-instrumented OTel services", "Third-party instrumentation"],
  code: lines("span.set_attribute(\"langfuse.observation.type\", \"generation\")", "span.set_attribute(\"langfuse.observation.model.name\", \"gpt-4o\")", "span.set_attribute(\"langfuse.user.id\", \"user_123\")", "span.set_attribute(\"langfuse.trace.tags\", [\"rag\"])"),
  related: ["OTLP endpoint", "Users, tags & metadata"],
});

/* ══════════════════════════════ Public API ══════════════════════════════ */

add("Public API: observations & metrics", "Public API authentication", "CON", "s", {
  page: PUBLIC_API,
  packageName: "Langfuse Public API",
  description: "The REST API at <base_url>/api/public uses HTTP Basic auth with the project's public key as username and secret key as password. Its OpenAPI spec is at https://cloud.langfuse.com/generated/api/openapi.yml and the reference at https://api.reference.langfuse.com.",
  signature: "Authorization: Basic base64(\"pk-lf-...:sk-lf-...\")",
  parameters: [["username", "public key", "pk-lf-..."], ["password", "secret key", "sk-lf-..."]],
  returns: "Access to the project the keys belong to; organization-scoped keys reach organization and SCIM endpoints.",
  notes: ["The SDKs expose the same API as langfuse.api (Python) and langfuse.api (TypeScript).", "Only OTLP ingestion plus the Observations v2 and Metrics v2 reads are real-time; other reads can lag about 10 minutes."],
  useCases: ["Exporting data", "Building internal dashboards", "Automation scripts"],
  code: lines("curl " + AUTH + " " + HOST + "/api/public/projects"),
  language: "bash",
  related: ["Pagination & rate limits", "GET /api/public/v2/observations"],
});

add("Public API: observations & metrics", "Pagination & rate limits", "CON", "s", {
  page: "https://langfuse.com/faq/all/api-limits",
  packageName: "Langfuse Public API",
  description: "Newer endpoints page with cursors (meta.cursor), older ones with page and limit. Langfuse Cloud rate-limits per organization and bucket; self-hosted has no enforced limits.",
  signature: "?limit=..&cursor=<meta.cursor>  |  ?page=1&limit=..  ·  429 + Retry-After",
  parameters: [
    ["Observations v2", "cursor", "limit default 50, max 1,000."],
    ["Scores v3", "cursor", "limit default 50, max 100."],
    ["Prompts v3 list", "cursor", "limit 1–100, default 10."],
    ["Tracing bucket", "limit", "Ingestion and OTLP: 1,000 / 4,000 / 20,000 requests per minute (Hobby / Core / Pro)."],
    ["General API bucket", "limit", "30 / 100 / 1,000 requests per minute."],
    ["Metrics API v2", "limit", "100 per day (Hobby), 100 per hour (Core), 500 per hour (Pro)."],
  ],
  returns: "A 429 with Retry-After (seconds) when a bucket is exhausted.",
  notes: ["Windows are fixed, starting with the first request.", "5 MB maximum per request and per response on Cloud.", "Keep paging while a cursor is returned, even after an empty page."],
  useCases: ["Writing a robust exporter"],
  code: lines("curl -G " + AUTH + " " + HOST + "/api/public/v2/observations \\", "  --data-urlencode \"limit=1000\" --data-urlencode \"cursor=$CURSOR\""),
  language: "bash",
  related: ["Public API authentication", "GET /api/public/v2/observations"],
});

endpoint("Public API: observations & metrics", "GET /api/public/v2/observations", "s", {
  description: "Lists observations row by row with filters and selectable field groups: the real-time read path for trace data.",
  parameters: [
    ["fromStartTime / toStartTime", "ISO 8601", "Time range (inclusive / exclusive); always bound it."],
    ["traceId, name, type, level, userId, sessionId, environment", "query", "Filters (also version, parentObservationId, isRootObservation); type is GENERATION, SPAN, EVENT, AGENT, TOOL, CHAIN, RETRIEVER, EVALUATOR, EMBEDDING or GUARDRAIL."],
    ["fields", "string", "Field groups: core, basic, time, io, metadata, model, usage, prompt, metrics, trace_context."],
    ["filter", "JSON array", "Advanced conditions {type, column, operator, value, key?}."],
    ["limit / cursor", "number / string", "Max 1,000; continue with meta.cursor."],
  ],
  returns: "{ data: Observation[], meta: { cursor? } }.",
  notes: ["There is no GET by ID: filter on id instead.", "It replaces the deprecated v1 observation, trace and session reads.", "input/output filters accept = or matches (full text)."],
  useCases: ["Exporting generations", "Building cost reports per user"],
  code: lines("curl -G " + AUTH + " " + HOST + "/api/public/v2/observations \\", "  --data-urlencode \"fromStartTime=2026-12-07T00:00:00Z\" \\", "  --data-urlencode \"toStartTime=2026-12-08T00:00:00Z\" \\", "  --data-urlencode \"type=GENERATION\" --data-urlencode \"fields=core,basic,usage\" --data-urlencode \"limit=100\""),
  related: ["iter_observation_pages", "Observations filter syntax", "GET /api/public/v2/metrics"],
});

add("Public API: observations & metrics", "Observations filter syntax", "CON", "s", {
  page: PUBLIC_API,
  packageName: "Langfuse Public API",
  description: "The filter parameter of the Observations v2 API: a URL-encoded JSON array of typed conditions that are combined with AND.",
  signature: "filter=[{\"type\": \"string\", \"column\": \"name\", \"operator\": \"contains\", \"value\": \"llm\"}, ...]",
  parameters: [
    ["string", "type", "=, contains, does not contain, starts with, ends with, is not empty."],
    ["stringOptions / arrayOptions", "type", "any of, none of (arrays also all of; used for tags)."],
    ["number / datetime", "type", "=, >, <, >=, <= (numbers as JSON numbers)."],
    ["stringObject / numberObject", "type", "Metadata conditions; add key."],
    ["boolean / null", "type", "=, <> / is null, is not null."],
  ],
  returns: "Only matching observations.",
  notes: ["Substring operators on input/output need a companion = or matches condition on that column."],
  useCases: ["Generations over a cost threshold", "Observations with a metadata flag"],
  code: lines("curl -G " + AUTH + " " + HOST + "/api/public/v2/observations \\", "  --data-urlencode 'filter=[{\"type\":\"stringObject\",\"column\":\"metadata\",\"key\":\"plan\",\"operator\":\"=\",\"value\":\"pro\"}]' \\", "  --data-urlencode \"fromStartTime=2026-12-01T00:00:00Z\""),
  language: "bash",
  related: ["GET /api/public/v2/observations"],
});

endpoint("Public API: observations & metrics", "GET /api/public/v2/metrics", "s", {
  page: "metrics/features/metrics-api",
  description: "Aggregated analytics over observations and scores: costs, tokens, latency and counts, grouped by any dimension and over time. The query is one URL-encoded JSON object.",
  parameters: [
    ["view", "string", "observations, scores-numeric, scores-categorical, scores-boolean or billable-units."],
    ["metrics", "[{ measure, aggregation }]", "e.g. { measure: \"totalCost\", aggregation: \"sum\" }."],
    ["dimensions", "[{ field }]", "Group by, e.g. providedModelName, userId (high-cardinality fields only for top-N)."],
    ["filters", "[{ column, operator, value, type }]", "Conditions."],
    ["fromTimestamp / toTimestamp", "ISO 8601", "Time range."],
    ["timeDimension, orderBy, config.row_limit", "objects", "Time buckets, ordering by {aggregation}_{measure}, and up to 1,000 rows (default 100)."],
  ],
  returns: "{ data: rows } with one column per dimension and metric.",
  notes: ["The traces view was removed in v2; use observations with isRootObservation.", "GET /api/public/metrics and /metrics/daily are deprecated.", "Rate-limited separately (see Pagination & rate limits)."],
  useCases: ["Cost per model", "Daily token usage", "Average score per prompt version"],
  code: lines("curl -G " + AUTH + " " + HOST + "/api/public/v2/metrics --data-urlencode 'query={", "  \"view\":\"observations\",", "  \"metrics\":[{\"measure\":\"totalCost\",\"aggregation\":\"sum\"}],", "  \"dimensions\":[{\"field\":\"providedModelName\"}],", "  \"filters\":[],", "  \"fromTimestamp\":\"2026-12-01T00:00:00Z\",\"toTimestamp\":\"2026-12-08T00:00:00Z\",", "  \"orderBy\":[{\"field\":\"sum_totalCost\",\"direction\":\"desc\"}]}'"),
  related: ["GET /api/public/v2/observations", "langfuse.api"],
});

endpoint("Public API: scores", "POST /api/public/scores", "s", {
  description: "Creates scores. The body is a JSON array of score objects.",
  parameters: [["traceId / observationId / sessionId", "string", "The target."], ["name / value", "string / number | string", "The score."], ["dataType", "string", "NUMERIC, CATEGORICAL, BOOLEAN or TEXT."], ["id", "string", "Idempotency key."], ["comment / configId", "string", "Optional."]],
  returns: "The created score IDs.",
  notes: ["Score helpers in the SDKs call this endpoint.", "Send complete scores: partial-update merges are deprecated."],
  useCases: ["Feedback from systems without an SDK"],
  code: lines("curl -X POST " + AUTH + " " + HOST + "/api/public/scores \\", "  -H \"Content-Type: application/json\" \\", "  -d '[{\"traceId\":\"'$TRACE_ID'\",\"name\":\"correctness\",\"value\":0.9,\"dataType\":\"NUMERIC\",\"comment\":\"Factually correct\"}]'"),
  related: ["create_score", "GET /api/public/v3/scores"],
});

endpoint("Public API: scores", "GET /api/public/v3/scores", "s", {
  description: "Lists scores with filters and cursor pagination.",
  parameters: [["name, source, dataType, value, valueMin, valueMax", "query", "Score filters."], ["traceId, observationId, sessionId, experimentId", "query", "Target filters; also configId, queueId, authorUserId and environment."], ["fromTimestamp / toTimestamp", "ISO 8601", "Time range."], ["fields", "string", "details, subject, annotation."], ["limit / cursor", "", "Max 100."]],
  returns: "{ data: Score[], meta: { cursor? } }.",
  notes: ["v2 score reads are deprecated; the SDKs expose this as api.scores.get_many / getMany."],
  useCases: ["Finding low-scored traces"],
  code: lines("curl " + AUTH + " \"" + HOST + "/api/public/v3/scores?name=hallucination&dataType=NUMERIC&valueMax=0.5&limit=50\""),
  related: ["POST /api/public/scores", "DELETE /api/public/scores/{scoreId}"],
});

endpoint("Public API: scores", "DELETE /api/public/scores/{scoreId}", "s", {
  description: "Deletes one score.",
  returns: "Success status.",
  notes: ["Deletion is permanent."],
  useCases: ["Removing a mistaken annotation"],
  code: lines("curl -X DELETE " + AUTH + " " + HOST + "/api/public/scores/$SCORE_ID"),
  related: ["GET /api/public/v3/scores"],
});

endpoint("Public API: scores", "GET/POST /api/public/score-configs", "s", {
  description: "Creates and lists score configs; GET and PATCH /api/public/score-configs/{configId} read and update one.",
  parameters: [["name / dataType", "string", "The score this config governs."], ["minValue / maxValue", "number", "Numeric range."], ["categories", "[{ label, value }]", "Allowed categories."], ["page / limit", "query", "Page-based listing."]],
  returns: "The score config(s).",
  notes: ["There is no delete; archive configs instead of removing them."],
  useCases: ["Defining rubrics as code"],
  code: lines("curl -X POST " + AUTH + " " + HOST + "/api/public/score-configs \\", "  -H \"Content-Type: application/json\" \\", "  -d '{\"name\":\"tone\",\"dataType\":\"CATEGORICAL\",\"categories\":[{\"label\":\"friendly\",\"value\":1},{\"label\":\"rude\",\"value\":0}]}'"),
  related: ["Score configs", "POST /api/public/scores"],
});

endpoint("Public API: scores", "GET/POST /api/public/v2/evaluation-rules", "s", {
  description: "Creates and lists the rules that run LLM-as-a-judge evaluators on new data; GET, PATCH and DELETE /api/public/v2/evaluation-rules/{id} manage one. Evaluators themselves live under /api/public/v2/evaluators.",
  parameters: [["target", "observation | trace", "Rules without target evaluate observations; trace rules cannot be changed later."], ["sampling / filter", "object", "How much and which data to evaluate."], ["limit / cursor", "", "Newest first; max 100."]],
  returns: "The rule(s).",
  notes: ["datasetId on observation rules limits them to experiment datasets."],
  useCases: ["Managing evaluators as code"],
  code: lines("curl " + AUTH + " \"" + HOST + "/api/public/v2/evaluation-rules?target=observation&limit=50\""),
  related: ["LLM-as-a-judge"],
});

endpoint("Public API: prompts", "GET /api/public/v2/prompts/{promptName}", "s", {
  description: "Fetches one prompt version, the production label by default.",
  parameters: [["version", "integer", "A specific version."], ["label", "string", "A label; default production."], ["resolve", "boolean", "Default true; false skips resolving prompt references (debugging)."]],
  returns: "The prompt with type, prompt, config, version, labels and tags.",
  notes: ["The prompts bucket is not rate-limited, but the SDK cache is still the better way to read prompts in an app.", "URL-encode folder names (a/b → a%2Fb)."],
  useCases: ["Reading prompts from any language"],
  code: lines("curl " + AUTH + " \"" + HOST + "/api/public/v2/prompts/movie-critic?label=production\""),
  related: ["get_prompt", "POST /api/public/v2/prompts"],
});

endpoint("Public API: prompts", "POST /api/public/v2/prompts", "s", {
  description: "Creates a prompt, or a new version of it when the name exists.",
  parameters: [["name / type", "string", "text or chat."], ["prompt", "string | message[]", "Template."], ["labels / tags / config / commitMessage", "", "Optional."]],
  returns: "The created prompt version.",
  notes: ["Versions are immutable; labels move with PATCH .../versions/{version}."],
  useCases: ["Pushing prompts from CI"],
  code: lines("curl -X POST " + AUTH + " " + HOST + "/api/public/v2/prompts \\", "  -H \"Content-Type: application/json\" \\", "  -d '{\"type\":\"chat\",\"name\":\"movie-critic\",\"prompt\":[{\"role\":\"system\",\"content\":\"You are an {{criticlevel}} movie critic\"},{\"role\":\"user\",\"content\":\"Do you like {{movie}}?\"}]}'"),
  related: ["create_prompt", "PATCH /api/public/v2/prompts/{name}/versions/{version}"],
});

endpoint("Public API: prompts", "PATCH /api/public/v2/prompts/{name}/versions/{version}", "s", {
  description: "Adds or removes labels on one prompt version: deploy, promote or roll back.",
  parameters: [["newLabels", "string[]", "Labels to set."], ["removeLabels", "string[]", "Labels to remove."]],
  returns: "The updated version.",
  notes: ["latest is reserved.", "A version can carry up to 4,000 labels."],
  useCases: ["Promotion from a deployment pipeline"],
  code: lines("curl -X PATCH " + AUTH + " \"" + HOST + "/api/public/v2/prompts/movie-critic/versions/2\" \\", "  -H \"Content-Type: application/json\" -d '{\"newLabels\":[\"production\"]}'"),
  related: ["update_prompt", "Prompt versions & labels"],
});

endpoint("Public API: prompts", "GET /api/public/v3/prompts", "s", {
  description: "Lists prompts with their latest and production versions and shared tags.",
  parameters: [["name, label, tag, version", "query", "Filters."], ["fromUpdatedAt / toUpdatedAt", "ISO 8601", "Change window."], ["limit / cursor", "", "1–100, default 10."]],
  returns: "{ data, meta: { cursor? } }.",
  notes: ["GET /api/public/v2/prompts (page-based) is deprecated in favour of this endpoint."],
  useCases: ["Auditing prompts across a project"],
  code: lines("curl " + AUTH + " \"" + HOST + "/api/public/v3/prompts?label=production&limit=100\""),
  related: ["GET /api/public/v2/prompts/{promptName}"],
});

endpoint("Public API: prompts", "DELETE /api/public/v2/prompts/{promptName}", "s", {
  description: "Deletes prompt versions: those with a label or a version number, or every version when neither is given.",
  parameters: [["label / version", "query", "Limit what is deleted."]],
  returns: "204 No Content.",
  notes: ["Deleting all versions removes the prompt; apps fetching it fall back to their cached copy or fallback."],
  useCases: ["Cleaning up experiments"],
  code: lines("curl -X DELETE " + AUTH + " \"" + HOST + "/api/public/v2/prompts/old-prompt?version=1\""),
  related: ["GET /api/public/v3/prompts"],
});

endpoint("Public API: datasets & experiments", "GET/POST /api/public/v2/datasets", "s", {
  description: "Lists datasets (page-based) and creates them; GET /api/public/v2/datasets/{datasetName} reads one.",
  parameters: [["name", "string", "Unique; \"/\" makes folders (URL-encode in paths)."], ["description / metadata / inputSchema / expectedOutputSchema", "", "Optional."]],
  returns: "The dataset(s).",
  notes: ["Dataset and experiment APIs have their own rate-limit bucket."],
  useCases: ["Creating datasets from scripts"],
  code: lines("curl -X POST " + AUTH + " " + HOST + "/api/public/v2/datasets \\", "  -H \"Content-Type: application/json\" -d '{\"name\":\"my-dataset\",\"description\":\"My first dataset\"}'"),
  related: ["create_dataset", "POST /api/public/dataset-items"],
});

endpoint("Public API: datasets & experiments", "POST /api/public/dataset-items", "s", {
  description: "Creates or upserts (by id) a dataset item.",
  parameters: [["datasetName", "string", "Target dataset."], ["input / expectedOutput / metadata", "JSON", "The test case."], ["sourceTraceId / sourceObservationId", "string", "Origin trace."], ["id / status", "string", "Upsert key; ACTIVE or ARCHIVED."]],
  returns: "The dataset item.",
  notes: ["Each change creates a new dataset version."],
  useCases: ["Importing test cases"],
  code: lines("curl -X POST " + AUTH + " " + HOST + "/api/public/dataset-items \\", "  -H \"Content-Type: application/json\" \\", "  -d '{\"datasetName\":\"my-dataset\",\"input\":{\"country\":\"France\"},\"expectedOutput\":\"Paris\"}'"),
  related: ["create_dataset_item", "GET /api/public/dataset-items"],
});

endpoint("Public API: datasets & experiments", "GET /api/public/dataset-items", "s", {
  description: "Lists dataset items; GET /api/public/dataset-items/{id} reads one and DELETE removes it (with its run items, irreversibly).",
  parameters: [["datasetName", "string", "Filter by dataset."], ["sourceTraceId / sourceObservationId", "string", "Items created from a trace."], ["version", "ISO 8601", "The dataset as it was at that time (needs datasetName)."], ["page / limit", "", "Page-based."]],
  returns: "{ data: DatasetItem[], meta }.",
  notes: ["Archive items (status ARCHIVED) instead of deleting them to keep past runs intact."],
  useCases: ["Exporting a dataset"],
  code: lines("curl " + AUTH + " \"" + HOST + "/api/public/dataset-items?datasetName=my-dataset&page=1&limit=50\""),
  related: ["POST /api/public/dataset-items"],
});

endpoint("Public API: datasets & experiments", "GET /api/public/experiments", "s", {
  description: "Lists experiment runs with their summaries; GET /api/public/experiment-items lists each item with input, expected output, metadata and scores.",
  parameters: [["fromStartTime", "ISO 8601", "Only runs started after this time."], ["datasetId", "string", "Runs of one dataset (SDK: api.experiments.list)."]],
  returns: "Experiment runs or experiment items.",
  notes: ["Replaces the removed dataset run (getDatasetRun(s)) helpers of older SDKs."],
  useCases: ["Collecting experiment results into a report"],
  code: lines("curl " + AUTH + " \"" + HOST + "/api/public/experiments?fromStartTime=2026-12-01T00:00:00Z\""),
  related: ["run_experiment"],
});

endpoint("Public API: traces, media & more", "POST /api/public/otel/v1/traces", "s", {
  page: OTEL,
  description: "OTLP/HTTP trace ingestion, JSON or protobuf. This is what the SDKs and any OpenTelemetry exporter send to.",
  parameters: [["Authorization", "header", "Basic auth."], ["x-langfuse-ingestion-version", "header", "4 for real-time."], ["Content-Type", "header", "application/json or application/x-protobuf."]],
  returns: "OTLP export response.",
  notes: ["gRPC is not supported.", "Counts against the tracing rate-limit bucket."],
  useCases: ["Sending traces without an SDK"],
  code: lines("curl -X POST " + HOST + "/api/public/otel/v1/traces \\", "  -H \"Authorization: Basic $(printf 'pk-lf-...:sk-lf-...' | base64 | tr -d '\\n')\" \\", "  -H \"x-langfuse-ingestion-version: 4\" -H \"Content-Type: application/json\" \\", "  -d @otlp-trace.json"),
  related: ["OTLP endpoint", "POST /api/public/ingestion"],
});

endpoint("Public API: traces, media & more", "POST /api/public/ingestion", "d", {
  description: "Legacy batch ingestion of trace, observation and score events. For traces it was sunset on Langfuse Cloud on 16 November 2026 and is unavailable in self-hosted v4's default write mode; score-create events are still accepted.",
  parameters: [["batch", "event[]", "Events with id, type and body."]],
  returns: "207 Multi-Status with per-event results.",
  notes: ["Migrate trace ingestion to OTLP (/api/public/otel).", "The SDKs' score helpers still use this endpoint for scores."],
  useCases: ["Only existing integrations that send scores"],
  code: lines("curl -X POST " + AUTH + " " + HOST + "/api/public/ingestion \\", "  -H \"Content-Type: application/json\" \\", "  -d '{\"batch\":[{\"id\":\"evt-1\",\"type\":\"score-create\",\"timestamp\":\"2026-12-08T10:00:00Z\",\"body\":{\"traceId\":\"'$TRACE_ID'\",\"name\":\"quality\",\"value\":1}}]}'"),
  related: ["POST /api/public/otel/v1/traces", "POST /api/public/scores"],
});

endpoint("Public API: traces, media & more", "DELETE /api/public/traces", "s", {
  description: "Deletes up to 1,000 traces in one request; DELETE /api/public/traces/{traceId} deletes one.",
  parameters: [["traceIds", "string[]", "Up to 1,000 IDs."]],
  returns: "Accepted; deletion runs asynchronously.",
  notes: ["Its own daily rate limit: 50 / 200 / 1,000 requests per day (Hobby / Core / Pro).", "Use it for data-subject deletion requests."],
  useCases: ["GDPR deletion", "Removing test data"],
  code: lines("curl -X DELETE " + AUTH + " " + HOST + "/api/public/traces \\", "  -H \"Content-Type: application/json\" -d '{\"traceIds\":[\"trace-id-1\",\"trace-id-2\"]}'"),
  related: ["Pagination & rate limits"],
});

endpoint("Public API: traces, media & more", "POST /api/public/media", "s", {
  description: "Requests an upload URL for a media file attached to a trace or observation; GET and PATCH /api/public/media/{mediaId} read its metadata and record the upload status.",
  parameters: [["traceId / observationId / field", "string", "Where the media belongs (input, output or metadata)."], ["contentType / contentLength / sha256Hash", "", "File details."]],
  returns: "{ mediaId, uploadUrl } (no uploadUrl when the file already exists).",
  notes: ["The SDKs do this for you with LangfuseMedia."],
  useCases: ["Custom uploaders"],
  code: lines("curl " + AUTH + " " + HOST + "/api/public/media/$MEDIA_ID"),
  related: ["LangfuseMedia"],
});

endpoint("Public API: traces, media & more", "GET/POST /api/public/comments", "s", {
  description: "Creates and lists comments on traces, observations, sessions and prompts; GET /api/public/comments/{commentId} reads one.",
  parameters: [["objectType / objectId", "string", "TRACE, OBSERVATION, SESSION or PROMPT and its ID."], ["content", "string", "Comment text."], ["authorUserId", "string", "Filter by author."]],
  returns: "The comment(s).",
  notes: ["Page-based listing."],
  useCases: ["Syncing review notes from another tool"],
  code: lines("curl -X POST " + AUTH + " " + HOST + "/api/public/comments \\", "  -H \"Content-Type: application/json\" \\", "  -d '{\"objectType\":\"TRACE\",\"objectId\":\"'$TRACE_ID'\",\"content\":\"Wrong citation here\"}'"),
  related: ["Annotation queues API"],
});

endpoint("Public API: traces, media & more", "Annotation queues API", "s", {
  description: "Manages annotation queues: GET/POST /api/public/annotation-queues, GET .../{queueId}, GET/POST .../{queueId}/items, GET/PATCH/DELETE .../items/{itemId}, POST/DELETE .../{queueId}/assignments.",
  parameters: [["objectId / objectType", "string", "The trace, observation or session to review."], ["status", "PENDING | COMPLETED", "Item state."]],
  returns: "Queues, items and assignments.",
  notes: ["Page-based listing."],
  useCases: ["Routing flagged traces to reviewers"],
  code: lines("curl " + AUTH + " \"" + HOST + "/api/public/annotation-queues/$QUEUE_ID/items?status=PENDING\""),
  related: ["Annotation queues"],
});

endpoint("Public API: traces, media & more", "GET/POST /api/public/models", "s", {
  description: "Lists and defines model definitions (name pattern, prices per usage type, tokenizer) used to calculate costs; GET, PUT and DELETE /api/public/models/{id} manage one.",
  parameters: [["modelName / matchPattern", "string", "Which model names it applies to (regex)."], ["prices", "object", "Prices per usage key."], ["unit / tokenizerId", "string", "Usage unit and tokenizer."]],
  returns: "The model definition(s).",
  notes: ["Needed for automatic costs on self-hosted or fine-tuned models.", "Organization-wide variants live under /api/public/organizations/models."],
  useCases: ["Pricing a fine-tuned model"],
  code: lines("curl " + AUTH + " " + HOST + "/api/public/models"),
  related: ["usage_details & cost_details"],
});

endpoint("Public API: traces, media & more", "GET /api/public/health", "s", {
  description: "Health check of the Langfuse API.",
  returns: "{ status, version }.",
  notes: ["Useful in uptime checks of self-hosted instances."],
  useCases: ["Monitoring a self-hosted deployment"],
  code: lines("curl " + HOST + "/api/public/health"),
  related: ["Public API authentication"],
});

endpoint("Public API: projects & administration", "GET/POST /api/public/projects", "s", {
  description: "Reads the project of the current key (GET) and, with an organization key, creates projects; PUT and DELETE /api/public/projects/{projectId} update and delete one (deletion is asynchronous).",
  parameters: [["name", "string", "Project name."], ["retention", "integer", "Data retention in days: 0 (forever) or at least 3."]],
  returns: "Project(s).",
  notes: ["GET with a project key is a simple way to check credentials."],
  useCases: ["Provisioning projects per customer"],
  code: lines("curl " + AUTH + " " + HOST + "/api/public/projects"),
  related: ["GET/POST /api/public/projects/{projectId}/apiKeys"],
});

endpoint("Public API: projects & administration", "GET/POST /api/public/projects/{projectId}/apiKeys", "s", {
  description: "Lists and creates a project's API keys with an organization key; DELETE .../apiKeys/{apiKeyId} revokes one.",
  parameters: [["name", "string", "Key name."], ["expiresAt", "ISO 8601", "Optional expiry."], ["publicKey / secretKey", "string", "Optional: provide both or neither."]],
  returns: "The keys (the secret only once, at creation).",
  notes: ["Rotate keys by creating a new one, deploying it and deleting the old one."],
  useCases: ["Automated key rotation"],
  code: lines("curl -X POST -u \"$ORG_PUBLIC_KEY:$ORG_SECRET_KEY\" " + HOST + "/api/public/projects/$PROJECT_ID/apiKeys \\", "  -H \"Content-Type: application/json\" -d '{\"name\":\"ci\"}'"),
  related: ["GET/POST /api/public/projects"],
});

endpoint("Public API: projects & administration", "GET/PUT /api/public/llm-connections", "s", {
  description: "Lists and upserts the LLM provider connections (keys and settings) Langfuse uses for LLM-as-a-judge and the Playground; DELETE /api/public/llm-connections/{id} removes one.",
  parameters: [["provider / adapter", "string", "e.g. openai, anthropic."], ["secretKey", "string", "Provider key (never returned)."], ["baseURL / customModels", "", "Optional."]],
  returns: "The connections, with masked secrets.",
  notes: ["Organization variants live under /api/public/organizations/llm-connections."],
  useCases: ["Configuring evaluators as code"],
  code: lines("curl " + AUTH + " " + HOST + "/api/public/llm-connections"),
  related: ["LLM-as-a-judge"],
});

endpoint("Public API: projects & administration", "Organizations & SCIM API", "s", {
  description: "Organization-scoped endpoints for administration: memberships (/api/public/organizations/memberships, /api/public/projects/{projectId}/memberships), projects and API keys of the organization, and SCIM user provisioning under /api/public/scim/*.",
  parameters: [["Users / Groups", "SCIM resources", "Provision and deprovision members from your identity provider."]],
  returns: "Organization resources.",
  notes: ["Needs an organization-level API key.", "Self-hosted instances also offer an Instance Management API."],
  useCases: ["Onboarding and offboarding with Okta or Entra ID"],
  code: lines("curl -u \"$ORG_PUBLIC_KEY:$ORG_SECRET_KEY\" " + HOST + "/api/public/organizations/memberships"),
  related: ["GET/POST /api/public/projects"],
});

endpoint("Public API: projects & administration", "GET/PUT /api/public/integrations/blob-storage", "s", {
  description: "Configures scheduled exports of Langfuse data to S3, GCS or Azure Blob Storage; GET and DELETE .../blob-storage/{id} manage one integration.",
  returns: "The integration settings.",
  notes: ["Needs an organization-scoped key."],
  useCases: ["Feeding a data warehouse"],
  code: lines("curl -u \"$ORG_PUBLIC_KEY:$ORG_SECRET_KEY\" " + HOST + "/api/public/integrations/blob-storage"),
  related: ["Organizations & SCIM API"],
});

/* ══════════════════════════════ Configuration & environment ══════════════════════════════ */

env("LANGFUSE_PUBLIC_KEY", "none (required)", "The project's public API key (pk-lf-...), read by the Python client, the span processor and LangfuseClient.", ["Pair it with LANGFUSE_SECRET_KEY from the same project and region."], "LANGFUSE_PUBLIC_KEY=pk-lf-...", "observability/sdk/overview", ["LANGFUSE_SECRET_KEY", "LANGFUSE_BASE_URL"]);
env("LANGFUSE_SECRET_KEY", "none (required)", "The project's secret API key (sk-lf-...). Keep it on the server.", ["Never ship it to the browser: use a score-only public key with LangfuseBrowserClient there."], "LANGFUSE_SECRET_KEY=sk-lf-...", "observability/sdk/overview", ["LANGFUSE_PUBLIC_KEY"]);
env("LANGFUSE_BASE_URL", "https://cloud.langfuse.com", "The Langfuse host: the EU region by default, or https://us.cloud.langfuse.com, https://jp.cloud.langfuse.com, https://hipaa.cloud.langfuse.com or your self-hosted URL.", ["Older snippets call it LANGFUSE_HOST.", "A key from another region is rejected."], "LANGFUSE_BASE_URL=https://us.cloud.langfuse.com", "observability/sdk/overview", ["Regions & base URLs"]);
env("LANGFUSE_TRACING_ENABLED", "true", "Turns tracing on or off without code changes.", ["Prompts, scores and datasets keep working when tracing is off."], "LANGFUSE_TRACING_ENABLED=false");
env("LANGFUSE_SAMPLE_RATE", "1.0", "Share of traces to keep, from 0.0 to 1.0. A trace that is not sampled sends none of its observations or scores.", ["Sampling is per trace, so traces are never half-recorded.", "In TypeScript, sampling is usually configured as an OpenTelemetry sampler."], "LANGFUSE_SAMPLE_RATE=0.2");
env("LANGFUSE_TRACING_ENVIRONMENT", "default", "The environment every trace is tagged with.", ["Lowercase letters, digits, - and _; must not start with \"langfuse\"."], "LANGFUSE_TRACING_ENVIRONMENT=production", "observability/sdk/advanced-features", ["Environments"]);
env("LANGFUSE_DEBUG", "false", "Turns on debug logging of the SDK (the \"langfuse\" logger; default level WARNING).", ["TypeScript also has LANGFUSE_LOG_LEVEL (DEBUG, INFO, WARN, ERROR)."], "LANGFUSE_DEBUG=true");
env("LANGFUSE_FLUSH_AT", "512", "How many spans the exporter batches before sending.", ["Lower it for near-real-time traces in development."], "LANGFUSE_FLUSH_AT=50");
env("LANGFUSE_FLUSH_INTERVAL", "5", "Seconds between background flushes.", ["Scripts should still call flush() before exiting."], "LANGFUSE_FLUSH_INTERVAL=1");
env("LANGFUSE_OBSERVE_DECORATOR_IO_CAPTURE_ENABLED", "true", "Whether @observe / observe() record function arguments and return values.", ["Per function, capture_input / capture_output (captureInput / captureOutput) override it."], "LANGFUSE_OBSERVE_DECORATOR_IO_CAPTURE_ENABLED=false", "observability/sdk/instrumentation", ["observe"]);
env("LANGFUSE_OTEL_COMPRESSION", "gzip", "Compression of OTLP span batches: gzip or none.", ["Falls back to OTEL_EXPORTER_OTLP_TRACES_COMPRESSION, then OTEL_EXPORTER_OTLP_COMPRESSION."], "LANGFUSE_OTEL_COMPRESSION=none");
env("LANGFUSE_MEDIA_UPLOAD_THREAD_COUNT", "1", "Number of background threads uploading media files (Python).", ["Raise it for image-heavy workloads."], "LANGFUSE_MEDIA_UPLOAD_THREAD_COUNT=4", PY_REF, ["LangfuseMedia"]);

add("Configuration & environment", "mask_otel_spans", "OPT", "s", {
  page: "observability/sdk/advanced-features",
  description: "Export-stage redaction hook of the Python client: it sees the raw OTel attributes of every span in a batch, including third-party spans, and returns patches that set or delete attributes.",
  signature: "Langfuse(mask_otel_spans=fn)  # fn(*, params: MaskOtelSpansParams) -> Optional[MaskOtelSpansResult]",
  returns: "None to leave the batch unchanged, or MaskOtelSpansResult(span_patches={span_id: OtelSpanPatch(set_attributes=..., delete_attributes=...)}).",
  notes: ["It must be fast and synchronous; if it raises, the whole batch is dropped.", "Metadata attribute values are JSON-encoded strings: decode with json.loads.", "The older mask= hook only covers data set through Langfuse SDK calls. TypeScript uses LangfuseSpanProcessor({ mask })."],
  useCases: ["Removing emails and card numbers before export"],
  code: lines("from langfuse import Langfuse", "", "def redact(*, params):", "    return None  # or a MaskOtelSpansResult with span patches", "", "langfuse = Langfuse(mask_otel_spans=redact)"),
  related: ["Langfuse", "should_export_span"],
});

add("Configuration & environment", "should_export_span", "OPT", "s", {
  page: "observability/sdk/advanced-features",
  description: "Span filter of the Python client. The default (is_default_export_span) exports Langfuse spans, spans with gen_ai.* attributes and known LLM instrumentations; your function replaces it.",
  signature: "Langfuse(should_export_span=lambda span: bool)",
  returns: "Only spans for which it returns True are exported.",
  notes: ["Helpers live in langfuse.span_filter: is_default_export_span, is_langfuse_span, is_genai_span, is_known_llm_instrumentor.", "should_export_span=lambda span: True exports everything.", "It replaces blocked_instrumentation_scopes, removed in v5."],
  useCases: ["Keeping database spans out of Langfuse"],
  code: lines("from langfuse import Langfuse", "from langfuse.span_filter import is_default_export_span", "", "langfuse = Langfuse(should_export_span=lambda span: is_default_export_span(span) or span.instrumentation_scope.name == \"my_app\")"),
  related: ["shouldExportSpan", "Langfuse"],
});

add("Configuration & environment", "Multi-project setup", "CON", "x", {
  page: "observability/sdk/advanced-features",
  packageName: "Langfuse SDKs",
  description: "Sending traces from one process to several Langfuse projects. Python (experimental): create one client per public key and pass langfuse_public_key to the top-most @observe call and to integrations. TypeScript: one span processor per project, or per-request routing with setLangfuseTracerProvider.",
  signature: "Langfuse(public_key=\"pk-a\", ...); Langfuse(public_key=\"pk-b\", ...); @observe() fn(..., langfuse_public_key=\"pk-a\")",
  returns: "Each trace in the project whose key started it.",
  notes: ["get_client() without a key returns a disabled client once several clients exist.", "Third-party spans without a key may be sent to every project."],
  useCases: ["Multi-tenant SaaS keeping customers in separate projects"],
  code: lines("from langfuse import Langfuse, observe", "", "Langfuse(public_key=\"pk-lf-a\", secret_key=\"sk-lf-a\")", "Langfuse(public_key=\"pk-lf-b\", secret_key=\"sk-lf-b\")", "", "@observe()", "def handle(req): ...", "", "handle(req, langfuse_public_key=\"pk-lf-a\")"),
  related: ["get_client", "setLangfuseTracerProvider"],
});

/* ══════════════════════════════ More reference (user request 2026-12-08: "add more API details") ══════════════════════════════ */

// Python: the typed observation classes.
for (const [cls, type, what] of [
  ["LangfuseSpan", "span", "a generic unit of work with a duration"],
  ["LangfuseGeneration", "generation", "an LLM call, with model, model_parameters, usage_details, cost_details, completion_start_time and prompt"],
  ["LangfuseEmbedding", "embedding", "an embedding call, with model and usage like a generation"],
  ["LangfuseAgent", "agent", "an agent step that decides what to do next"],
  ["LangfuseTool", "tool", "a tool an agent calls, such as a search or an API"],
  ["LangfuseChain", "chain", "a fixed sequence of steps"],
  ["LangfuseRetriever", "retriever", "a read-only lookup such as a vector store query"],
  ["LangfuseEvaluator", "evaluator", "a step that judges an output"],
  ["LangfuseGuardrail", "guardrail", "a step that checks content and may block it"],
] as const) add("Observation types & attributes", cls, "C", "s", {
  page: PY_REF,
  description: `The Python object for an observation of type ${type}: ${what}. start_observation and start_as_current_observation return it when as_type="${type}".`,
  signature: `langfuse.start_observation(name=..., as_type="${type}") -> ${cls}`,
  returns: `A ${cls} with .id, .trace_id, .update(...), .end(), .start_observation(...), .start_as_current_observation(...), .score(...) and .score_trace(...).`,
  notes: ["Its children are created from it with .start_observation(name=..., as_type=...).", type === "generation" || type === "embedding" ? "update() also takes the model and usage fields." : "update() takes input, output, metadata, version, level and status_message."],
  code: lines(`with langfuse.start_as_current_observation(as_type="${type}", name="my-${type}") as obs:`, `    obs.update(output="done")  # obs is a ${cls}`),
  related: ["Observation types", "observation.update", "span.start_observation"],
});
add("Observation types & attributes", "LangfuseEvent", "C", "s", {
  page: PY_REF, description: "The Python object for an event: a point in time without duration, returned by create_event.",
  signature: "langfuse.create_event(name=...) -> LangfuseEvent", returns: "An already-ended observation.",
  notes: ["update() is not supported on events: it logs a warning and returns the event unchanged."], code: lines("event = langfuse.create_event(name=\"cache-hit\", metadata={\"key\": \"q:42\"})"),
  related: ["create_event", "Observation types"],
});

add("Python SDK: tracing", "span.start_observation", "MTH", "s", {
  page: "observability/sdk/instrumentation", description: "Creates a child of an observation you hold, without making it current; end it yourself.",
  signature: "observation.start_observation(*, name: str, as_type=\"span\", input=None, output=None, metadata=None, ...)", returns: "The typed child observation.",
  notes: ["span.start_as_current_observation(...) does the same as a context manager that makes the child current."],
  code: lines("parent = langfuse.start_observation(name=\"pipeline\")", "step = parent.start_observation(name=\"embed\", as_type=\"embedding\", model=\"text-embedding-3-small\")", "step.end(); parent.end()"),
  related: ["start_observation", "span.start_as_current_observation"],
});
add("Python SDK: tracing", "span.start_as_current_observation", "MTH", "s", {
  page: "observability/sdk/instrumentation", description: "Context manager on an observation that opens a child and makes it current for the block.",
  signature: "with observation.start_as_current_observation(*, name: str, as_type=\"span\", ...) as child:", returns: "The typed child, ended when the block exits.",
  notes: ["Useful when you hold a parent object (for example from start_observation) and want nested code to attach under a new child."],
  code: lines("root = langfuse.start_observation(name=\"job\")", "with root.start_as_current_observation(name=\"llm\", as_type=\"generation\", model=\"gpt-4o\") as gen:", "    gen.update(output=\"...\")", "root.end()"),
  related: ["span.start_observation", "start_as_current_observation"],
});
add("Scores & evaluation", "span.score", "MTH", "s", {
  page: SCORES, description: "Scores the observation object itself; span.score_trace(...) scores the trace it belongs to.",
  signature: "observation.score(*, name: str, value: float | str, score_id=None, data_type=None, comment=None, config_id=None)", returns: "None.",
  notes: ["No IDs needed: they come from the object."],
  code: lines("with langfuse.start_as_current_observation(as_type=\"generation\", name=\"answer\") as gen:", "    gen.update(output=out)", "    gen.score(name=\"format_ok\", value=1, data_type=\"BOOLEAN\")", "    gen.score_trace(name=\"overall\", value=0.8)"),
  related: ["score_current_span", "create_score"],
});
add("Scores & evaluation", "run_batched_evaluation", "MTH", "s", {
  page: PY_REF, description: "Evaluates existing traces or observations in bulk after the fact: fetches them in batches, runs your evaluators and writes the results as scores.",
  signature: "langfuse.run_batched_evaluation(*, scope, mapper, evaluators, filter=None, max_items=None, ...)", returns: "A summary of evaluated items and created scores.",
  notes: ["Use it to backfill a new metric over historical production data.", "Check the Python reference for the full parameter list of your SDK version."],
  code: lines("result = langfuse.run_batched_evaluation(", "    scope=\"observations\",", "    mapper=lambda obs: {\"input\": obs.input, \"output\": obs.output},", "    evaluators=[my_evaluator],", "    max_items=500,", ")"),
  related: ["Evaluation", "create_score"],
});

// Python: prompts.
add("Prompt management", "TextPromptClient", "C", "s", {
  page: PROMPTS, description: "What get_prompt returns for a text prompt: the template, its version, labels and config, and compile().",
  signature: "TextPromptClient: .name .version .prompt .config .labels .tags .compile(**vars) .get_langchain_prompt()", returns: "compile() returns a string.",
  notes: ["get_langchain_prompt() converts {{var}} to LangChain's {var} for PromptTemplate.from_template."],
  code: lines("prompt = langfuse.get_prompt(\"movie-critic\")", "print(prompt.version, prompt.config.get(\"model\"))", "text = prompt.compile(criticlevel=\"expert\", movie=\"Dune 2\")"),
  related: ["ChatPromptClient", "get_prompt", "prompt.get_langchain_prompt"],
});
add("Prompt management", "ChatPromptClient", "C", "s", {
  page: PROMPTS, description: "What get_prompt(type=\"chat\") returns: a list of messages (and placeholders), its version, labels and config, and compile().",
  signature: "ChatPromptClient: .prompt (messages) .config .version .compile(**vars) .get_langchain_prompt()", returns: "compile() returns a list of {role, content} messages.",
  notes: ["Placeholders are filled by passing a list of messages under the placeholder's name to compile()."],
  code: lines("chat = langfuse.get_prompt(\"support-bot\", type=\"chat\")", "messages = chat.compile(product=\"Acme\", history=[{\"role\": \"user\", \"content\": \"Hi\"}])"),
  related: ["TextPromptClient", "Message placeholders"],
});
add("Prompt management", "prompt.get_langchain_prompt", "MTH", "s", {
  page: PROMPTS, description: "Returns the prompt in LangChain's format ({var} instead of {{var}}), ready for PromptTemplate or ChatPromptTemplate.",
  signature: "prompt.get_langchain_prompt() -> str | list  // TypeScript: prompt.getLangchainPrompt()", returns: "A template string or a list of (role, content) messages.",
  notes: ["Attach the prompt object as metadata {\"langfuse_prompt\": prompt} on the LangChain template to link generations to it."],
  code: lines("from langchain_core.prompts import ChatPromptTemplate", "", "chat = langfuse.get_prompt(\"support-bot\", type=\"chat\")", "template = ChatPromptTemplate.from_messages(chat.get_langchain_prompt())", "template.metadata = {\"langfuse_prompt\": chat}"),
  related: ["CallbackHandler", "TextPromptClient"],
});
add("Prompt management", "Prompt caching & fallback", "CON", "s", {
  page: "prompt-management/features/caching", packageName: "Langfuse prompt management",
  description: "The SDKs keep fetched prompts in memory, so get_prompt is instant after the first call; stale entries are refreshed in the background. A fallback prompt keeps the app running if Langfuse cannot be reached on a cold start.",
  signature: "get_prompt(name, cache_ttl_seconds=60, fallback=\"...\")", returns: "The cached, fresh or fallback prompt.",
  notes: ["cache_ttl_seconds=0 disables caching, handy in development.", "When the fallback is used, prompt.is_fallback is True and generations are not linked to a version.", "clear_prompt_cache() empties the cache in Python."],
  code: lines("prompt = langfuse.get_prompt(", "    \"movie-critic\", cache_ttl_seconds=300,", "    fallback=\"Do you like {{movie}}?\",", ")"),
  related: ["get_prompt", "clear_prompt_cache"],
});
add("Prompt management", "clear_prompt_cache", "MTH", "s", {
  page: PY_REF, description: "Empties the Python SDK's in-memory prompt cache so the next get_prompt fetches from Langfuse.",
  signature: "langfuse.clear_prompt_cache() -> None", returns: "None.",
  notes: ["Use it in tests or right after changing labels when you need the new version immediately."],
  code: lines("langfuse.update_prompt(name=\"movie-critic\", version=4, new_labels=[\"production\"])", "langfuse.clear_prompt_cache()"),
  related: ["Prompt caching & fallback"],
});
add("Prompt management", "Message placeholders", "CON", "s", {
  page: "prompt-and-skill-management/concepts", packageName: "Langfuse prompt management",
  description: "A chat prompt message of type placeholder reserves a slot for a whole list of messages, such as conversation history or few-shot examples, filled at compile time.",
  signature: "{\"type\": \"placeholder\", \"name\": \"chat_history\"}", returns: "compile(chat_history=[...]) expands the slot into those messages.",
  notes: ["Pass the list under the placeholder's name; check what an unfilled placeholder compiles to in your SDK version."],
  code: lines("messages = prompt.compile(chat_history=[", "    {\"role\": \"user\", \"content\": \"Hi\"},", "    {\"role\": \"assistant\", \"content\": \"Hello! How can I help?\"},", "])"),
  related: ["Text & chat prompts", "ChatPromptClient"],
});
add("Prompt management", "Prompt references", "CON", "s", {
  page: "prompt-and-skill-management/concepts", packageName: "Langfuse prompt management",
  description: "Prompts can include other prompts by reference, so shared pieces (a safety policy, a persona) are written once and resolved into every prompt that uses them.",
  signature: "@@@langfusePrompt:name=<name>|label=<label>@@@", returns: "Resolved text when the prompt is fetched (resolve=true by default on the API).",
  notes: ["Referenced prompts are resolved by label or version at fetch time.", "Fetch with resolve=false over the API to see the raw references."],
  code: lines("You are a support agent.", "@@@langfusePrompt:name=safety-policy|label=production@@@", "Answer the question about {{product}}."),
  language: "text",
  related: ["GET /api/public/v2/prompts/{promptName}", "Text & chat prompts"],
});
add("Prompt management", "LangfuseClient.prompt.update", "MTH", "s", {
  page: PROMPTS, packageName: "@langfuse/client", language: "typescript",
  description: "Changes the labels of a prompt version from TypeScript (the v6 replacement of updatePrompt).",
  signature: "await langfuse.prompt.update({ name, version, newLabels })", returns: "The updated prompt version.",
  notes: ["The latest label is reserved."],
  code: lines("await langfuse.prompt.update({ name: \"movie-critic\", version: 3, newLabels: [\"production\"] });"),
  related: ["LangfuseClient.prompt.create", "update_prompt"],
});
add("Prompt management", "prompt.toJSON", "MTH", "s", {
  page: "https://langfuse.com/integrations/frameworks/vercel-ai-sdk", packageName: "@langfuse/client", language: "typescript",
  description: "Serialises a fetched prompt so it can travel in telemetry metadata, which is how the Vercel AI SDK integration links generations to a prompt version.",
  signature: "prompt.toJSON(): string", returns: "A JSON string with the prompt's name, version and content.",
  notes: ["AI SDK 6: experimental_telemetry.metadata.langfusePrompt = prompt.toJSON()."],
  code: lines("const prompt = await langfuse.prompt.get(\"movie-critic\");", "await generateText({ model, prompt: prompt.compile({ movie: \"Dune 2\" }),", "  experimental_telemetry: { isEnabled: true, metadata: { langfusePrompt: prompt.toJSON() } } });"),
  related: ["experimental_telemetry", "Link prompts to traces"],
});

// TypeScript client and tracing extras.
add("TypeScript SDK: tracing", "getActiveSpanId", "F", "s", {
  page: "observability/sdk/typescript/instrumentation", packageName: "@langfuse/tracing", language: "typescript",
  description: "Returns the ID of the observation that is active in the current context.", signature: "getActiveSpanId(): string | undefined",
  returns: "A 16-character hex observation ID.", notes: ["Scores aimed at one observation need it together with the trace ID."],
  code: lines("import { getActiveSpanId, getActiveTraceId } from \"@langfuse/tracing\";", "", "const ids = { traceId: getActiveTraceId(), observationId: getActiveSpanId() };"),
  related: ["getActiveTraceId", "LangfuseClient.score.create"],
});
add("TypeScript SDK: tracing", "isDefaultExportSpan", "F", "s", {
  page: "observability/sdk/advanced-features", packageName: "@langfuse/otel", language: "typescript",
  description: "The default span filter of LangfuseSpanProcessor, exported so a custom shouldExportSpan can extend it. Siblings: isLangfuseSpan, isGenAISpan, isKnownLLMInstrumentor and KNOWN_LLM_INSTRUMENTATION_SCOPE_PREFIXES.",
  signature: "isDefaultExportSpan(span: ReadableSpan): boolean", returns: "True for Langfuse SDK spans, gen_ai.* spans and known LLM instrumentation scopes.",
  notes: ["Python has the same helpers in langfuse.span_filter (is_default_export_span...)."],
  code: lines("import { isDefaultExportSpan, isGenAISpan } from \"@langfuse/otel\";", "", "const keep = (span) => isDefaultExportSpan(span) || isGenAISpan(span);"),
  related: ["shouldExportSpan", "should_export_span"],
});
add("TypeScript SDK: tracing", "configureGlobalLogger", "F", "s", {
  page: "observability/sdk/typescript/overview", packageName: "@langfuse/core", language: "typescript",
  description: "Sets the log level of every Langfuse JS package, for debugging setup problems.",
  signature: "configureGlobalLogger({ level: LogLevel.DEBUG | INFO | WARN | ERROR })", returns: "void.",
  notes: ["Equivalent to LANGFUSE_LOG_LEVEL=DEBUG; LANGFUSE_DEBUG=true also works."],
  code: lines("import { configureGlobalLogger, LogLevel } from \"@langfuse/core\";", "", "configureGlobalLogger({ level: LogLevel.DEBUG });"),
  related: ["LANGFUSE_LOG_LEVEL"],
});
add("TypeScript SDK: tracing", "registerOTel (Next.js)", "CON", "s", {
  page: "observability/sdk/typescript/overview", packageName: "@vercel/otel", language: "typescript",
  description: "In Next.js the span processor can be registered through @vercel/otel (v2 or later) in instrumentation.ts instead of a NodeSDK.",
  signature: "registerOTel({ serviceName, spanProcessors: [new LangfuseSpanProcessor()] })", returns: "Tracing set up for the Next.js server runtime.",
  notes: ["Flush with forceFlush in after() for serverless routes.", "A NodeSDK setup works too."],
  code: lines("// instrumentation.ts", "import { registerOTel } from \"@vercel/otel\";", "import { LangfuseSpanProcessor } from \"@langfuse/otel\";", "", "export const langfuseSpanProcessor = new LangfuseSpanProcessor();", "export function register() {", "  registerOTel({ serviceName: \"my-app\", spanProcessors: [langfuseSpanProcessor] });", "}"),
  related: ["LangfuseSpanProcessor", "LangfuseSpanProcessor.forceFlush"],
});
add("Getting started", "LangfuseClient.api", "M", "s", {
  page: PUBLIC_API, packageName: "@langfuse/client", language: "typescript",
  description: "The generated TypeScript client of the Public API, for reads and admin calls not covered by the higher-level sub-clients.",
  signature: "langfuse.api.observations.getMany(...) | api.scores.getMany(...) | api.scores.create([...]) | api.experiments.list(...) | api.datasets.create(...) | api.metrics.metrics(...)",
  returns: "Typed responses mirroring the REST API.",
  notes: ["v6 removed api.trace.get/list, api.sessions.*, api.datasetRunItems.*, api.ingestion.batch and api.legacy.*.", "api.scores.create now takes an array."],
  code: lines("const page = await langfuse.api.observations.getMany({ traceId, limit: 50 });", "for (const obs of page.data) console.log(obs.name, obs.type);"),
  related: ["langfuse.api", "GET /api/public/v2/observations"],
});
add("Getting started", "LangfuseClient.flush", "MTH", "s", {
  page: SCORES, packageName: "@langfuse/client", language: "typescript",
  description: "Sends queued scores and other client events now; shutdown() also stops the client.",
  signature: "await langfuse.flush(): Promise<void>  ·  await langfuse.shutdown()", returns: "A promise resolved when the queue is empty.",
  notes: ["Spans are flushed by the span processor (forceFlush / sdk.shutdown), not by this client."],
  code: lines("langfuse.score.create({ traceId, name: \"quality\", value: 1 });", "await langfuse.flush();"),
  related: ["LangfuseSpanProcessor.forceFlush", "flush"],
});
add("Observation types & attributes", "resolve_media_references", "MTH", "s", {
  page: PY_REF, description: "Replaces media reference strings in data fetched from Langfuse with the media itself (base64 data URIs), for example before replaying a trace's input. TypeScript: langfuse.media.resolveReferences(...).",
  signature: "langfuse.resolve_media_references(*, obj, resolve_with=\"base64_data_uri\", ...)", returns: "A copy of the object with references resolved.",
  notes: ["LangfuseMediaReference also exposes fetch_bytes(), fetch_base64() and fetch_data_uri() for single references."],
  code: lines("trace_input = langfuse.api.observations.get_many(trace_id=tid, limit=1).data[0].input", "resolved = langfuse.resolve_media_references(obj=trace_input)"),
  related: ["LangfuseMedia"],
});
add("Python SDK: tracing", "async_api", "M", "s", {
  page: PY_REF, description: "The asyncio version of langfuse.api, for reading data from async applications without blocking.",
  signature: "await langfuse.async_api.<resource>.<method>(...)", returns: "The same models as langfuse.api.",
  notes: ["aiter_observation_pages() is the async cursor iterator over observations."],
  code: lines("page = await langfuse.async_api.observations.get_many(trace_id=tid, limit=50)"),
  related: ["langfuse.api", "iter_observation_pages"],
});
add("Integrations", "experimental_telemetry", "OPT", "s", {
  page: "https://langfuse.com/integrations/frameworks/vercel-ai-sdk", packageName: "ai (AI SDK 6)", language: "typescript",
  description: "The AI SDK 6 option that emits OpenTelemetry spans for generateText, streamText and generateObject; with LangfuseSpanProcessor registered they appear in Langfuse.",
  signature: "experimental_telemetry: { isEnabled: true, functionId?, metadata?: { langfusePrompt?, ... } }", returns: "Traced AI SDK calls.",
  notes: ["AI SDK 7 replaces it with registerTelemetry(new LangfuseVercelAiSdkIntegration()).", "Wrap the handler in propagateAttributes to set userId and sessionId."],
  code: lines("const { text } = await generateText({", "  model: openai(\"gpt-4o\"), prompt: \"Hello\",", "  experimental_telemetry: { isEnabled: true, functionId: \"greeting\" },", "});"),
  related: ["LangfuseVercelAiSdkIntegration", "prompt.toJSON"],
});
add("Integrations", "CallbackHandler.flushAsync", "MTH", "s", {
  page: "https://langfuse.com/integrations/frameworks/langchain", packageName: "@langfuse/langchain", language: "typescript",
  description: "Waits until the LangChain.js handler has sent its data; shutdownAsync() also closes it.",
  signature: "await handler.flushAsync()  ·  await handler.shutdownAsync()", returns: "A promise.",
  notes: ["In serverless functions also set LANGCHAIN_CALLBACKS_BACKGROUND=false."],
  code: lines("await chain.invoke(input, { callbacks: [handler] });", "await handler.flushAsync();"),
  related: ["CallbackHandler (TypeScript)", "LANGCHAIN_CALLBACKS_BACKGROUND"],
});
add("Datasets & experiments", "LangfuseClient.dataset.createItem", "MTH", "s", {
  page: DATASETS, packageName: "@langfuse/client", language: "typescript",
  description: "Adds or upserts (by id) a dataset item from TypeScript.",
  signature: "await langfuse.dataset.createItem({ datasetName, input, expectedOutput?, metadata?, sourceTraceId?, sourceObservationId?, id?, status? })",
  returns: "The dataset item.", notes: ["Replaces createDatasetItem(), removed in v6; datasets themselves are created with langfuse.api.datasets.create."],
  code: lines("await langfuse.dataset.createItem({ datasetName: \"qa/capitals\", input: { country: \"Japan\" }, expectedOutput: \"Tokyo\" });"),
  related: ["create_dataset_item", "LangfuseClient.dataset.get"],
});
add("Datasets & experiments", "Dataset versions", "CON", "s", {
  page: DATASETS, packageName: "Langfuse evaluation",
  description: "Every add, update, delete or archive of a dataset item creates a dataset version. Reads return the latest version unless you pass a timestamp, so experiments can be rerun on exactly the data they used.",
  signature: "get_dataset(name, version=<datetime>) | GET /api/public/dataset-items?datasetName=...&version=<ISO 8601>", returns: "The items as they were at that time.",
  notes: ["Schema changes do not create versions.", "Archived items stay in old versions but are skipped by new runs."],
  code: lines("from datetime import datetime, timezone", "dataset = langfuse.get_dataset(\"qa/capitals\", version=datetime(2026, 12, 1, tzinfo=timezone.utc))"),
  related: ["get_dataset", "GET /api/public/dataset-items"],
});
add("Datasets & experiments", "Experiments in CI", "CON", "s", {
  page: "evaluation/overview", packageName: "Langfuse evaluation",
  description: "Experiments can gate a pull request: a run-level evaluator flags a regression (RegressionError), and the langfuse/experiment-action GitHub Action runs the experiment and fails the check.",
  signature: "run_evaluators=[...]  ·  uses: langfuse/experiment-action", returns: "A failing CI check on regression.",
  notes: ["Datasets can also trigger a remote experiment through a webhook from the UI; requests are HMAC-signed in x-langfuse-signature."],
  code: lines("def accuracy(*, item_results, **kwargs):", "    values = [e.value for r in item_results for e in r.evaluations if e.name == \"exact_match\"]", "    return Evaluation(name=\"accuracy\", value=sum(values) / len(values))"),
  related: ["run_experiment", "Evaluation"],
});

// More environment variables.
env("LANGFUSE_LOG_LEVEL", "WARN", "Log level of the TypeScript SDK packages: DEBUG, INFO, WARN or ERROR.", ["configureGlobalLogger sets the same in code."], "LANGFUSE_LOG_LEVEL=DEBUG", "observability/sdk/typescript/overview", ["configureGlobalLogger"]);
env("LANGFUSE_OTEL_MAX_BATCH_SIZE_BYTES", "SDK default", "Upper size of one OTLP export batch in bytes (Python).", ["Lower it if a proxy rejects large requests; Langfuse Cloud accepts up to 5 MB per request."], "LANGFUSE_OTEL_MAX_BATCH_SIZE_BYTES=2000000");
env("OTEL_EXPORTER_OTLP_TRACES_CERTIFICATE", "system CA store", "Path to a CA certificate for a self-hosted Langfuse with a self-signed TLS certificate (standard OpenTelemetry variable).", ["Prefer a certificate from a trusted CA in production."], "OTEL_EXPORTER_OTLP_TRACES_CERTIFICATE=/etc/ssl/langfuse-ca.pem");
env("LANGCHAIN_CALLBACKS_BACKGROUND", "true", "When false, LangChain.js runs callbacks (including Langfuse's) before returning, so nothing is lost when a serverless function freezes.", ["Alternatively await LangChain's awaitAllCallbacks() before returning."], "LANGCHAIN_CALLBACKS_BACKGROUND=false", "https://langfuse.com/integrations/frameworks/langchain", ["CallbackHandler (TypeScript)"]);
env("OTEL_EXPORTER_OTLP_ENDPOINT", "none", "Where a plain OpenTelemetry exporter sends traces: your Langfuse host plus /api/public/otel.", ["Use OTEL_EXPORTER_OTLP_TRACES_ENDPOINT with /api/public/otel/v1/traces for a traces-only endpoint."], "OTEL_EXPORTER_OTLP_ENDPOINT=https://cloud.langfuse.com/api/public/otel", OTEL, ["OTLP endpoint", "OTEL_EXPORTER_OTLP_HEADERS"]);
env("OTEL_EXPORTER_OTLP_HEADERS", "none", "Headers for a plain OpenTelemetry exporter: Basic auth with your keys and the ingestion version.", ["AUTH_STRING is base64 of pk-lf-...:sk-lf-... (use base64 -w 0 on GNU for long keys)."], "OTEL_EXPORTER_OTLP_HEADERS=Authorization=Basic ${AUTH_STRING},x-langfuse-ingestion-version=4", OTEL, ["OTLP endpoint"]);
env("LANGFUSE_HOST", "https://cloud.langfuse.com", "Older name of LANGFUSE_BASE_URL, still seen in snippets.", ["Prefer LANGFUSE_BASE_URL; the Python host= argument is deprecated too."], "LANGFUSE_HOST=https://cloud.langfuse.com", "observability/sdk/overview", ["LANGFUSE_BASE_URL"]);
LANGFUSE_ENTRIES[LANGFUSE_ENTRIES.length - 1].status = "d";

add("Configuration & environment", "Sampling", "CON", "s", {
  page: "observability/sdk/advanced-features", packageName: "Langfuse SDKs",
  description: "Keeps only a share of traces to cut volume and cost. Sampling decides per trace, so a kept trace is always complete and a dropped one sends nothing, not even its scores.",
  signature: "Langfuse(sample_rate=0.2) | LANGFUSE_SAMPLE_RATE=0.2 | an OpenTelemetry sampler in TypeScript", returns: "About that share of traces stored.",
  notes: ["Scores for a trace that was not sampled are not sent either.", "Use environments instead of sampling to separate test traffic."],
  code: lines("from langfuse import Langfuse", "langfuse = Langfuse(sample_rate=0.2)  # keep 20% of traces"),
  related: ["LANGFUSE_SAMPLE_RATE", "Langfuse"],
});
add("Configuration & environment", "Masking", "CON", "s", {
  page: "observability/sdk/advanced-features", packageName: "Langfuse SDKs",
  description: "Redacts sensitive data before it leaves your process: Python's mask_otel_spans (all spans, export stage) or mask (SDK data only), TypeScript's LangfuseSpanProcessor({ mask }).",
  signature: "Langfuse(mask_otel_spans=fn) | Langfuse(mask=fn) | new LangfuseSpanProcessor({ mask: ({ data }) => ... })", returns: "Masked inputs, outputs and metadata in Langfuse.",
  notes: ["Masking runs on every export: keep it fast.", "From JS v6 the mask also receives decoded metadata values (numbers, booleans, objects), not only strings."],
  code: lines("new LangfuseSpanProcessor({", "  mask: ({ data }) => typeof data === \"string\" ? data.replace(/\\b\\d{16}\\b/g, \"[CARD]\") : data,", "});"),
  language: "typescript",
  related: ["mask_otel_spans", "LangfuseSpanProcessor"],
});
add("Observation types & attributes", "Agent graphs", "CON", "s", {
  page: "observability/features/observation-types", packageName: "Langfuse concepts",
  description: "For traces built from agent, tool, chain and generation observations, Langfuse draws the agent's steps as a graph next to the timeline, showing loops and tool calls at a glance.",
  signature: "as_type=\"agent\" | \"tool\" | \"chain\" | \"generation\"", returns: "A graph view of the trace.",
  notes: ["Typed observations are what the graph is built from: untyped spans show as plain steps."],
  code: lines("@observe(as_type=\"agent\")", "def agent(task):", "    while not done(task):", "        plan = decide(task)      # a generation", "        result = run_tool(plan)  # a tool"),
  related: ["Observation types", "CallbackHandler"],
});
add("Observation types & attributes", "Time to first token", "CON", "s", {
  page: "observability/sdk/advanced-features", packageName: "Langfuse concepts",
  description: "For streamed generations, completion_start_time (completionStartTime in TypeScript) records when the first token arrived, so Langfuse shows time to first token next to total latency.",
  signature: "gen.update(completion_start_time=datetime.now(timezone.utc))", returns: "A time-to-first-token metric per generation.",
  notes: ["The OpenAI integrations record it for streams."],
  code: lines("from datetime import datetime, timezone", "", "first = True", "for chunk in stream:", "    if first:", "        gen.update(completion_start_time=datetime.now(timezone.utc))", "        first = False"),
  related: ["update_current_generation", "observeOpenAI"],
});
add("Prompt management", "Skills", "CON", "s", {
  page: "prompt-and-skill-management/concepts", packageName: "Langfuse prompt & skill management",
  description: "Skills are versioned bundles of agent instructions (a SKILL.md with name and description frontmatter, plus files) managed like prompts; agents fetch them by manifest with per-file content hashes.",
  signature: "GET /api/public/skills · GET /api/public/skills/{skillName}", returns: "The skill's manifest and files.",
  notes: ["A skill is versioned as a whole.", "The Python client takes skills= (SkillsConfig) and propagate_attributes(attach_skills=True) to record available skills on traces."],
  code: lines("curl " + AUTH + " " + HOST + "/api/public/skills"),
  language: "bash",
  related: ["Prompt versions & labels", "GET/POST /api/public/skills"],
});

// More Public API endpoints.
endpoint("Public API: datasets & experiments", "GET /api/public/v2/datasets/{datasetName}", "s", {
  description: "Reads one dataset by name.", returns: "The dataset with name, description, metadata and schemas.",
  notes: ["URL-encode names with folders: qa/capitals → qa%2Fcapitals."],
  code: lines("curl " + AUTH + " " + HOST + "/api/public/v2/datasets/qa%2Fcapitals"), related: ["GET/POST /api/public/v2/datasets"],
});
endpoint("Public API: datasets & experiments", "DELETE /api/public/dataset-items/{id}", "s", {
  description: "Deletes a dataset item together with its run items. Irreversible.", returns: "Success status.",
  notes: ["Prefer status ARCHIVED to keep past experiment runs intact."],
  code: lines("curl -X DELETE " + AUTH + " " + HOST + "/api/public/dataset-items/$ITEM_ID"), related: ["POST /api/public/dataset-items"],
});
endpoint("Public API: datasets & experiments", "GET /api/public/experiment-items", "s", {
  description: "Lists the items of experiment runs with input, expected output, metadata and scores.", parameters: [["fromStartTime", "ISO 8601", "Only items of runs started after this time."]],
  returns: "Experiment items.", notes: ["Use it to export experiment results into a notebook or warehouse."],
  code: lines("curl " + AUTH + " \"" + HOST + "/api/public/experiment-items?fromStartTime=2026-12-01T00:00:00Z\""), related: ["GET /api/public/experiments"],
});
endpoint("Public API: traces, media & more", "DELETE /api/public/traces/{traceId}", "s", {
  description: "Deletes one trace and its observations.", returns: "Accepted; deletion runs asynchronously.",
  notes: ["Shares the daily trace-deletion rate limit with the bulk endpoint."],
  code: lines("curl -X DELETE " + AUTH + " " + HOST + "/api/public/traces/$TRACE_ID"), related: ["DELETE /api/public/traces"],
});
endpoint("Public API: scores", "GET/PATCH /api/public/score-configs/{configId}", "s", {
  description: "Reads or updates one score config (for example to archive it).", returns: "The score config.",
  notes: ["Changing a config does not rewrite scores that already reference it."],
  code: lines("curl -X PATCH " + AUTH + " " + HOST + "/api/public/score-configs/$CONFIG_ID \\", "  -H \"Content-Type: application/json\" -d '{\"isArchived\": true}'"), related: ["GET/POST /api/public/score-configs"],
});
endpoint("Public API: scores", "GET/POST /api/public/v2/evaluators", "s", {
  description: "Lists and creates LLM-as-a-judge evaluators; GET, PATCH and DELETE /api/public/v2/evaluators/{evaluatorId} manage one, and .../versions lists its versions.",
  returns: "The evaluator(s).", notes: ["Evaluation rules decide which data an evaluator runs on."],
  code: lines("curl " + AUTH + " " + HOST + "/api/public/v2/evaluators"), related: ["GET/POST /api/public/v2/evaluation-rules", "LLM-as-a-judge"],
});
endpoint("Public API: traces, media & more", "GET/PATCH /api/public/media/{mediaId}", "s", {
  description: "Reads a media record (content type, size, a short-lived download URL) or reports the result of its upload.", returns: "The media record.",
  notes: ["Download URLs expire: fetch a fresh one when needed."],
  code: lines("curl " + AUTH + " " + HOST + "/api/public/media/$MEDIA_ID"), related: ["POST /api/public/media", "LangfuseMedia"],
});
endpoint("Public API: traces, media & more", "GET/POST /api/public/skills", "s", {
  description: "Lists and creates skills; GET and PATCH /api/public/skills/{skillName} read and update one, PATCH and DELETE .../versions/{skillVersion} manage versions, and GET /api/public/skills/files/content returns file content.",
  returns: "Skills, versions and files.", notes: ["Skills are versioned as a whole, like prompts."],
  code: lines("curl " + AUTH + " " + HOST + "/api/public/skills"), related: ["Skills"],
});
endpoint("Public API: traces, media & more", "Langfuse MCP server (/api/public/mcp)", "s", {
  description: "Langfuse's MCP server endpoint, so MCP clients such as coding assistants and agents can work with project data (prompts and more) using your API keys.",
  returns: "MCP protocol responses.", notes: ["Counts against the General API rate-limit bucket.", "Authenticate with Basic auth like the rest of the Public API."],
  code: lines("{", "  \"mcpServers\": {", "    \"langfuse\": { \"url\": \"https://cloud.langfuse.com/api/public/mcp\", \"headers\": { \"Authorization\": \"Basic <base64 pk:sk>\" } }", "  }", "}"),
  related: ["Public API authentication"],
});
endpoint("Public API: projects & administration", "Unstable dashboards & topics API", "x", {
  description: "Endpoints marked unstable and subject to change: /api/public/unstable/dashboards (with widgets and placements), topic maps and topics (/unstable/topic-maps, topic-facets, topics, topic-summaries, topic-assignments) and /unstable/organizations/billable-units.",
  returns: "Dashboard, topic and billing data.", notes: ["Do not build long-lived integrations on unstable endpoints."],
  code: lines("curl " + AUTH + " " + HOST + "/api/public/unstable/dashboards"), related: ["GET /api/public/v2/metrics"],
});
for (const [name, replacement, note] of [
  ["GET /api/public/traces", "GET /api/public/v2/observations", "Trace reads can lag about 10 minutes and were removed from the v6 JS client (api.trace.get/list)."],
  ["GET /api/public/sessions", "GET /api/public/v2/observations", "Filter observations by sessionId instead; api.sessions.* was removed from the v6 JS client."],
  ["GET /api/public/observations", "GET /api/public/v2/observations", "The v1 endpoint returns whole objects with page-based pagination; v2 has field groups and cursors."],
  ["GET /api/public/metrics/daily", "GET /api/public/v2/metrics", "GET /api/public/metrics (the v1 query API) is deprecated too."],
  ["GET /api/public/v2/prompts", "GET /api/public/v3/prompts", "The page-based list is replaced by the cursor-based v3 list."],
] as const) endpoint("Public API: traces, media & more", name, "d", {
  description: `Deprecated read endpoint. Use ${replacement} instead.`, returns: "The legacy response shape.",
  notes: [note, "See the deprecated API migration guide on langfuse.com for field-by-field mappings."],
  code: lines("# Deprecated: prefer " + replacement, "curl " + AUTH + " \"" + HOST + name.replace("GET ", "") + "?limit=50\""), related: [replacement],
});

/* ══════════════ More Public API v4 endpoints (cloud.langfuse.com/generated/api/openapi.yml, user request 2026-12-08) ══════════════ */

const ORG_AUTH = "-u \"$ORG_PUBLIC_KEY:$ORG_SECRET_KEY\"";
const JSON_BODY = "  -H \"Content-Type: application/json\" \\";

endpoint("Public API: traces, media & more", "GET/POST /api/public/annotation-queues", "s", {
  description: "Lists the project's annotation queues (page-based) and creates a queue with the score configs its reviewers fill in.",
  parameters: [["page / limit", "integer", "Page number (from 1) and page size."], ["name", "string", "Queue name (create, required)."], ["scoreConfigIds", "string[]", "Score configs reviewers fill in (create, required)."], ["description", "string", "Optional description."]],
  returns: "PaginatedAnnotationQueues ({ data, meta }) for GET; the created AnnotationQueue (id, name, description, scoreConfigIds, createdAt, updatedAt) for POST.",
  notes: ["Queues reference score configs by ID: create the configs first (GET/POST /api/public/score-configs).", "GET /api/public/annotation-queues/{queueId} reads one queue."],
  useCases: ["Setting up a review queue per product area from a script"],
  code: lines("curl -X POST " + AUTH + " " + HOST + "/api/public/annotation-queues \\", JSON_BODY, "  -d '{\"name\":\"Support answers\",\"scoreConfigIds\":[\"'$CONFIG_ID'\"]}'"),
  related: ["Annotation queues API", "GET/POST /api/public/score-configs"],
});

endpoint("Public API: traces, media & more", "GET/POST /api/public/annotation-queues/{queueId}/items", "s", {
  description: "Lists a queue's items, filtered by status, and adds a trace, observation or session to the queue for review.",
  parameters: [["queueId", "path string", "The queue."], ["status", "PENDING | COMPLETED", "Filter (GET) or initial status (POST, default PENDING)."], ["objectId", "string", "ID of the trace, observation or session (POST)."], ["objectType", "TRACE | OBSERVATION | SESSION", "What the object is (POST)."], ["page / limit", "integer", "Pagination (GET)."]],
  returns: "PaginatedAnnotationQueueItems for GET; the created AnnotationQueueItem for POST.",
  notes: ["Pair with GET /api/public/v2/observations or score filters to enqueue only the traces that need a human look."],
  useCases: ["Sending every low-scored trace to reviewers each night"],
  code: lines("curl -X POST " + AUTH + " " + HOST + "/api/public/annotation-queues/$QUEUE_ID/items \\", JSON_BODY, "  -d '{\"objectId\":\"'$TRACE_ID'\",\"objectType\":\"TRACE\"}'"),
  related: ["Annotation queues API", "GET /api/public/v3/scores"],
});

endpoint("Public API: traces, media & more", "GET/PATCH/DELETE /api/public/annotation-queues/{queueId}/items/{itemId}", "s", {
  description: "Reads one queue item, updates its status (for example to COMPLETED) or removes it from the queue.",
  parameters: [["queueId / itemId", "path string", "The queue and the item."], ["status", "PENDING | COMPLETED", "New status (PATCH)."]],
  returns: "AnnotationQueueItem for GET and PATCH; { success, message } for DELETE.",
  notes: ["Deleting an item removes it from the queue only; the trace and its scores stay."],
  useCases: ["Closing items reviewed in an external tool"],
  code: lines("curl -X PATCH " + AUTH + " " + HOST + "/api/public/annotation-queues/$QUEUE_ID/items/$ITEM_ID \\", JSON_BODY, "  -d '{\"status\":\"COMPLETED\"}'"),
  related: ["GET/POST /api/public/annotation-queues/{queueId}/items"],
});

endpoint("Public API: traces, media & more", "POST/DELETE /api/public/annotation-queues/{queueId}/assignments", "s", {
  description: "Assigns a user to a queue or removes the assignment, so the queue shows in that reviewer's list.",
  parameters: [["queueId", "path string", "The queue."], ["userId", "string", "The Langfuse user to assign or unassign (body)."]],
  returns: "{ userId, queueId, projectId } for POST; { success } for DELETE.",
  notes: ["There is no GET for assignments in the v4 spec."],
  useCases: ["Rotating reviewers weekly"],
  code: lines("curl -X POST " + AUTH + " " + HOST + "/api/public/annotation-queues/$QUEUE_ID/assignments \\", JSON_BODY, "  -d '{\"userId\":\"'$USER_ID'\"}'"),
  related: ["GET/POST /api/public/annotation-queues"],
});

endpoint("Public API: traces, media & more", "GET /api/public/comments/{commentId}", "s", {
  description: "Reads one comment by its ID.",
  parameters: [["commentId", "path string", "The comment."]],
  returns: "The comment: objectType, objectId, content, authorUserId and timestamps.",
  notes: ["List and create with GET/POST /api/public/comments."],
  code: lines("curl " + AUTH + " " + HOST + "/api/public/comments/$COMMENT_ID"),
  related: ["GET/POST /api/public/comments"],
});

endpoint("Public API: traces, media & more", "POST /api/public/feedback", "s", {
  description: "Sends product feedback to the Langfuse team from your deployment.",
  parameters: [["body", "object", "The feedback payload."]],
  returns: "An acknowledgement.",
  notes: ["Not available in the HIPAA region."],
  code: lines("curl -X POST " + AUTH + " " + HOST + "/api/public/feedback \\", JSON_BODY, "  -d '{\"message\":\"…\"}'"),
});

endpoint("Public API: projects & administration", "GET/PUT/DELETE /api/public/organizations/memberships", "s", {
  description: "Lists every membership of the organization, adds or changes a member's organization role, or removes a member.",
  parameters: [["userId", "string", "The member (PUT and DELETE body)."], ["role", "OWNER | ADMIN | MEMBER | VIEWER | NONE", "Organization role (PUT)."]],
  returns: "MembershipsResponse for GET; MembershipResponse for PUT; MembershipDeletionResponse for DELETE.",
  notes: ["Needs an organization-scoped API key.", "Use SCIM when your identity provider should own membership."],
  useCases: ["Granting access to new hires from an onboarding script"],
  code: lines("curl -X PUT " + ORG_AUTH + " " + HOST + "/api/public/organizations/memberships \\", JSON_BODY, "  -d '{\"userId\":\"'$USER_ID'\",\"role\":\"MEMBER\"}'"),
  related: ["Organizations & SCIM API", "GET/PUT/DELETE /api/public/projects/{projectId}/memberships"],
});

endpoint("Public API: projects & administration", "GET/PUT/DELETE /api/public/projects/{projectId}/memberships", "s", {
  description: "Lists, sets or removes project-level roles, which override the member's organization role in that project.",
  parameters: [["projectId", "path string", "The project."], ["userId", "string", "The member (body)."], ["role", "string", "Project role (PUT)."]],
  returns: "MembershipsResponse, MembershipResponse or MembershipDeletionResponse.",
  notes: ["The user must already be a member of the organization.", "Organization-scoped API key."],
  useCases: ["Giving a contractor viewer access to one project only"],
  code: lines("curl -X PUT " + ORG_AUTH + " " + HOST + "/api/public/projects/$PROJECT_ID/memberships \\", JSON_BODY, "  -d '{\"userId\":\"'$USER_ID'\",\"role\":\"VIEWER\"}'"),
  related: ["GET/PUT/DELETE /api/public/organizations/memberships"],
});

endpoint("Public API: projects & administration", "GET /api/public/organizations/projects", "s", {
  description: "Lists every project of the organization the key belongs to.",
  parameters: [],
  returns: "OrganizationProjectsResponse: the projects with id, name, metadata and timestamps.",
  notes: ["Organization-scoped key; GET /api/public/projects with a project key returns only that key's project."],
  code: lines("curl " + ORG_AUTH + " " + HOST + "/api/public/organizations/projects"),
  related: ["GET/POST /api/public/projects", "PUT/DELETE /api/public/projects/{projectId}"],
});

endpoint("Public API: projects & administration", "PUT/DELETE /api/public/projects/{projectId}", "s", {
  description: "Renames a project, changes its data retention or metadata, or deletes it.",
  parameters: [["projectId", "path string", "The project."], ["name", "string", "New name (PUT)."], ["retention", "integer (days)", "Data retention; 0 keeps data indefinitely (PUT)."], ["metadata", "object", "Free-form project metadata."]],
  returns: "The project for PUT; 202 Accepted for DELETE, which runs asynchronously.",
  notes: ["Organization-scoped key.", "Deletion removes the project's traces, prompts and datasets; it cannot be undone."],
  code: lines("curl -X PUT " + ORG_AUTH + " " + HOST + "/api/public/projects/$PROJECT_ID \\", JSON_BODY, "  -d '{\"name\":\"support-bot-prod\",\"retention\":90}'"),
  related: ["GET/POST /api/public/projects"],
});

endpoint("Public API: projects & administration", "DELETE /api/public/projects/{projectId}/apiKeys/{apiKeyId}", "s", {
  description: "Revokes one API key of a project.",
  parameters: [["projectId / apiKeyId", "path string", "The project and the key."]],
  returns: "{ success }.",
  notes: ["Create the replacement key first (POST .../apiKeys), roll it out, then revoke the old one."],
  useCases: ["Rotating keys after a leak"],
  code: lines("curl -X DELETE " + ORG_AUTH + " " + HOST + "/api/public/projects/$PROJECT_ID/apiKeys/$API_KEY_ID"),
  related: ["GET/POST /api/public/projects/{projectId}/apiKeys", "GET /api/public/organizations/apiKeys"],
});

endpoint("Public API: projects & administration", "GET /api/public/organizations/apiKeys", "s", {
  description: "Lists the organization-level API keys (their public keys and display names, never the secrets).",
  parameters: [],
  returns: "The organization's API keys.",
  notes: ["Organization-scoped key."],
  code: lines("curl " + ORG_AUTH + " " + HOST + "/api/public/organizations/apiKeys"),
  related: ["DELETE /api/public/projects/{projectId}/apiKeys/{apiKeyId}"],
});

endpoint("Public API: projects & administration", "GET/PUT/DELETE /api/public/organizations/llm-connections", "s", {
  description: "Manages LLM provider connections shared by every project of the organization (used by the playground and LLM-as-a-judge); DELETE takes /{id}.",
  parameters: [["provider", "string", "Connection name, unique in the organization."], ["adapter", "openai | anthropic | azure | bedrock | google-vertex-ai | google-ai-studio", "Provider API shape."], ["secretKey", "string", "Provider key; stored encrypted and never returned."], ["baseURL / customModels", "string / string[]", "Optional endpoint override and extra model names."]],
  returns: "The connections (secrets masked).",
  notes: ["Project-level connections (GET/PUT /api/public/llm-connections) work the same way for one project."],
  code: lines("curl -X PUT " + ORG_AUTH + " " + HOST + "/api/public/organizations/llm-connections \\", JSON_BODY, "  -d '{\"provider\":\"openai-shared\",\"adapter\":\"openai\",\"secretKey\":\"'$OPENAI_API_KEY'\"}'"),
  related: ["GET/PUT /api/public/llm-connections", "LLM-as-a-judge"],
});

endpoint("Public API: projects & administration", "GET/PUT/DELETE /api/public/organizations/models", "s", {
  description: "Organization-wide model price definitions, applied to every project's cost calculation unless a project defines its own; GET and DELETE /{id} read and remove one.",
  parameters: [["modelName / matchPattern", "string", "Model and the regex its names match."], ["prices / pricingTiers", "object", "Prices per usage key."], ["tokenizerId", "string", "Tokenizer for usage inference."]],
  returns: "The model definitions.",
  notes: ["The flat inputPrice, outputPrice and totalPrice fields are deprecated: use prices."],
  code: lines("curl " + ORG_AUTH + " " + HOST + "/api/public/organizations/models"),
  related: ["GET/POST /api/public/models", "usage_details & cost_details"],
});

endpoint("Public API: traces, media & more", "GET/PUT/DELETE /api/public/models/{id}", "s", {
  description: "Reads, replaces or deletes one project model definition.",
  parameters: [["id", "path string", "The model definition."]],
  returns: "The model definition (GET and PUT); empty on DELETE.",
  notes: ["Langfuse-managed definitions cannot be changed; add your own with a more specific matchPattern instead."],
  code: lines("curl -X DELETE " + AUTH + " " + HOST + "/api/public/models/$MODEL_ID"),
  related: ["GET/POST /api/public/models"],
});

endpoint("Public API: scores", "GET/PATCH/DELETE /api/public/v2/evaluation-rules/{evaluationRuleId}", "s", {
  description: "Reads, updates (filters, sampling, variable mapping, enabled state) or deletes one evaluation rule.",
  parameters: [["evaluationRuleId", "path string", "The rule."], ["enabled", "boolean", "Pause or resume the rule (PATCH)."], ["sampling", "number 0–1", "Share of matching observations evaluated."]],
  returns: "The evaluation rule; empty on DELETE.",
  notes: ["Disabling stops new evaluations; existing scores stay."],
  code: lines("curl -X PATCH " + AUTH + " " + HOST + "/api/public/v2/evaluation-rules/$RULE_ID \\", JSON_BODY, "  -d '{\"enabled\":false}'"),
  related: ["GET/POST /api/public/v2/evaluation-rules"],
});

endpoint("Public API: scores", "GET/PATCH/DELETE /api/public/v2/evaluators/{evaluatorId}", "s", {
  description: "Reads, updates or deletes one evaluator (the judge prompt, model and output score); GET .../{evaluatorId}/versions lists its versions.",
  parameters: [["evaluatorId", "path string", "The evaluator."]],
  returns: "The evaluator, or its versions.",
  notes: ["Updating creates a new version; rules keep pointing at the evaluator."],
  code: lines("curl " + AUTH + " " + HOST + "/api/public/v2/evaluators/$EVALUATOR_ID/versions"),
  related: ["GET/POST /api/public/v2/evaluators"],
});

endpoint("Public API: projects & administration", "GET/DELETE /api/public/integrations/blob-storage/{id}", "s", {
  description: "Reads the sync status of one blob-storage export integration (last sync, next sync, errors) or deletes it.",
  parameters: [["id", "path string", "The integration."]],
  returns: "The integration with its sync status; empty on DELETE.",
  notes: ["Create or update with PUT /api/public/integrations/blob-storage, which validates the bucket with a test upload."],
  code: lines("curl " + ORG_AUTH + " " + HOST + "/api/public/integrations/blob-storage/$INTEGRATION_ID"),
  related: ["GET/PUT /api/public/integrations/blob-storage"],
});

endpoint("Public API: projects & administration", "SCIM /api/public/scim/Users", "s", {
  description: "SCIM 2.0 user provisioning: GET and POST /Users, and GET, PUT, PATCH and DELETE /Users/{userId}; discovery at /scim/ServiceProviderConfig, /ResourceTypes and /Schemas.",
  parameters: [["userName", "string", "The user's e-mail."], ["name / emails", "SCIM objects", "Display name and e-mails."], ["active", "boolean", "false deprovisions."]],
  returns: "SCIM User resources.",
  notes: ["password on POST is deprecated and ignored: users sign in with SSO.", "Organization-scoped key."],
  useCases: ["Okta or Entra ID provisioning"],
  code: lines("curl " + ORG_AUTH + " \"" + HOST + "/api/public/scim/Users?filter=userName%20eq%20%22ada@example.com%22\""),
  related: ["Organizations & SCIM API", "SCIM /api/public/scim/Groups"],
});

endpoint("Public API: projects & administration", "SCIM /api/public/scim/Groups", "s", {
  description: "SCIM 2.0 groups: GET and POST /Groups, and GET, PUT, PATCH and DELETE /Groups/{groupId}, to manage members in bulk from the identity provider.",
  parameters: [["displayName", "string", "Group name."], ["members", "{ value: userId }[]", "Group members."]],
  returns: "SCIM Group resources.",
  notes: ["Organization-scoped key."],
  code: lines("curl " + ORG_AUTH + " " + HOST + "/api/public/scim/Groups"),
  related: ["SCIM /api/public/scim/Users"],
});

endpoint("Public API: projects & administration", "GET /api/public/unstable/organizations/billable-units", "x", {
  description: "Reports the organization's billable units (ingested events) over time, for usage dashboards and alerts.",
  parameters: [["fromTimestamp / toTimestamp", "ISO 8601", "Time window."]],
  returns: "Billable units per period.",
  notes: ["Unstable: may change without notice.", "GET /api/public/v2/metrics with the billable-units view gives the same numbers per project."],
  code: lines("curl " + ORG_AUTH + " \"" + HOST + "/api/public/unstable/organizations/billable-units\""),
  related: ["GET /api/public/v2/metrics", "Unstable dashboards & topics API"],
});

endpoint("Public API: traces, media & more", "GET /api/public/skills/files/content", "s", {
  description: "Downloads the content of skill files by their SHA-256 hashes, as listed in a skill version.",
  parameters: [["hashes", "string[]", "SHA-256 hashes of the files."]],
  returns: "The file contents keyed by hash.",
  notes: ["GET and PATCH /api/public/skills/{skillName} and PATCH and DELETE .../versions/{skillVersion} manage skills and their versions."],
  code: lines("curl " + AUTH + " \"" + HOST + "/api/public/skills/files/content?hashes=$SHA256\""),
  related: ["GET/POST /api/public/skills", "Skills"],
});

export const LANGFUSE_DETAILS = DETAILS;

/** Catalog card for the package. */
export const LANGFUSE_PACKAGE = {
  id: "langfuse",
  name: "Langfuse",
  icon: "🪢",
  description: "open-source LLM engineering platform: tracing on OpenTelemetry, prompt management, evaluation, datasets and experiments, with Python and TypeScript SDKs and a Public REST API",
  docs: DOCS,
  accent: "#E11312",
  topics: ["Tracing (Python & TypeScript)", "Observation types", "Prompt management", "Scores & LLM-as-a-judge", "Datasets & experiments", "Integrations", "OpenTelemetry", "Public API", "Configuration"],
  entries: LANGFUSE_ENTRIES,
};

/** The landing page's API Docs field guide for Langfuse (lib/api-field-guides.ts). */
export const LANGFUSE_FIELD_GUIDE: FieldGuide = {
  id: "langfuse", name: "Langfuse", logo: "/images/tech/langfuse.svg", version: "Python SDK v5 · JS/TS SDK v6", install: "pip install langfuse  ·  npm i @langfuse/tracing @langfuse/otel @langfuse/client",
  source: "Sourced from the official Langfuse documentation (langfuse.com/docs)",
  tagline: "Trace, evaluate and improve LLM apps, open source and OpenTelemetry-native.",
  idea: "Langfuse records every LLM call, tool and agent step as a trace, versions your prompts outside the code, and turns feedback, judges and experiments into scores you can compare across releases.",
  mentalModel: [
    "A trace is one request; observations (spans, generations, agents, tools...) nest inside it, and sessions group traces.",
    "The SDKs are OpenTelemetry under the hood: @observe / startActiveObservation create spans that export to Langfuse.",
    "Prompts live in Langfuse with versions and labels; apps fetch the production label and cache it.",
    "Scores attach evaluations to traces, observations, sessions or experiment runs, from users, annotators, LLM judges or code.",
  ],
  essentials: [
    { name: "observe", summary: "Decorates a Python function so each call becomes a traced observation.", signature: "@observe(as_type=\"generation\")" },
    { name: "startActiveObservation", summary: "Runs TypeScript code inside a new active observation.", signature: "startActiveObservation(\"request\", async (span) => {...})" },
    { name: "get_prompt", summary: "Fetches the production version of a managed prompt, cached.", signature: "langfuse.get_prompt(\"movie-critic\").compile(movie=\"Dune 2\")" },
    { name: "create_score", summary: "Records an evaluation on a trace, observation or session.", signature: "langfuse.create_score(name=\"correctness\", value=0.9, trace_id=tid)" },
    { name: "run_experiment", summary: "Runs your app over a dataset and scores every output.", signature: "langfuse.run_experiment(name=..., data=..., task=..., evaluators=[...])" },
  ],
  pitfalls: [
    "Short-lived scripts and serverless functions must call flush() (or forceFlush / sdk.shutdown) or the last traces are lost.",
    "Keys belong to one region: set LANGFUSE_BASE_URL to the US, JP or HIPAA host when your project lives there.",
    "Set user and session with propagate_attributes as early as possible: observations created before it are not updated.",
    "Trace-level input/output is deprecated: set input and output on the root observation.",
  ],
};
