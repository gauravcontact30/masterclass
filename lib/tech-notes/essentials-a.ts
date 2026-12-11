import type { Essentials } from "./essentials";

/*
 * Technology-wide learning content shown in every topic (user request 2026-12-11: more core features, worth
 * remembering and key takeaways), part one: agentic AI, languages, frontend and backend. Written from each
 * technology's official documentation and the points popular learning platforms stress most.
 * f: core features [name, what it does]; r: facts worth remembering [question, answer, stars]; k: takeaways.
 */
export const ESSENTIALS_A: Record<string, Essentials> = {
  langchain: {
    f: [["LCEL and Runnables", "Compose prompts, models, retrievers and parsers with the | operator; every chain gets invoke, batch, stream and async for free."], ["Chat models and tools", "One interface over many providers, with bind_tools for tool calling and with_structured_output for typed results."], ["Retrieval building blocks", "Document loaders, text splitters, embeddings, vector stores and retrievers for RAG pipelines."], ["Agents via LangGraph", "create_agent builds a tool-calling agent on LangGraph, with middleware, memory and streaming."]],
    r: [["What does `|` do between two runnables?", "It creates a RunnableSequence: the output of the left side becomes the input of the right side.", 5], ["How do you get typed output from a model?", "Call with_structured_output with a Pydantic model, TypedDict or JSON schema; the result is validated.", 5], ["Why split documents before embedding?", "Smaller, coherent chunks retrieve more precisely and fit in the context window; overlap keeps context across boundaries.", 4], ["Which call streams tokens?", "stream() (or astream()) on any runnable; astream_events gives fine-grained events from every step.", 4]],
    k: ["Keep chains small and composable; test each runnable on its own.", "Return sources with every RAG answer so users can verify it.", "Trace runs with LangSmith or Langfuse before tuning prompts."],
  },
  langgraph: {
    f: [["StateGraph", "Define a typed state, add nodes (functions) and edges, then compile into a runnable graph."], ["Conditional edges", "Route to the next node from the state, enabling loops, branches and tool calling."], ["Checkpointers", "Persist state per thread for memory, time travel, fault tolerance and human-in-the-loop."], ["interrupt and Command", "Pause a run for human input and resume it, or jump to a node while updating state."]],
    r: [["What is a reducer in LangGraph state?", "A function (like add_messages) that decides how a node's update merges into a state key instead of overwriting it.", 5], ["What does a checkpointer need to resume?", "The same thread_id in the config; state is saved after every super-step.", 5], ["How do you stop infinite loops?", "Set recursion_limit in the config and give conditional edges a clear exit to END.", 4], ["Graph vs prebuilt agent?", "Prebuilt agents are quick to start; a custom StateGraph gives full control over steps, state and routing.", 4]],
    k: ["Design the state first: it is the contract between nodes.", "Add a human approval interrupt before irreversible actions.", "Use a persistent checkpointer (Postgres/SQLite) in production, not in-memory."],
  },
  langserve: {
    f: [["add_routes", "Mounts a runnable on FastAPI with invoke, batch, stream and stream_events endpoints."], ["Schemas", "Input and output schemas are inferred from the runnable and published in OpenAPI docs."], ["Playground", "A browser UI at /playground to try a chain with streaming output."], ["RemoteRunnable", "A client that calls a served chain as if it were local."]],
    r: [["Which endpoints does add_routes create?", "/invoke, /batch, /stream, /stream_log, /stream_events, /input_schema, /output_schema and /playground.", 5], ["What web framework does LangServe use?", "FastAPI, so you add auth, CORS and middleware the FastAPI way.", 4], ["What is the recommended path for new projects?", "LangGraph Platform/Server for agents; LangServe remains fine for simple chains.", 4], ["How do you pass per-request config?", "Through the config field (and per_req_config_modifier) to set things like user id or model.", 3]],
    k: ["Protect served chains with authentication and rate limits.", "Validate inputs with explicit schemas instead of relying on inference.", "Stream responses: perceived latency matters more than total time."],
  },
  langflow: {
    f: [["Visual builder", "Drag components onto a canvas and connect them to build chat, RAG and agent flows."], ["Components", "Models, prompts, vector stores, tools and agents as configurable nodes; write custom ones in Python."], ["API and embedding", "Every flow is callable through REST and can be embedded as a chat widget."], ["Playground", "Test a flow with chat, inspect each component's output and iterate quickly."]],
    r: [["How do you run a flow from code?", "POST to /api/v1/run/{flow_id} with input_value and an API key header.", 5], ["How do you create a custom component?", "Subclass Component, declare inputs and outputs, and implement the output method.", 4], ["What does session_id control?", "Which conversation memory a run uses, so separate users don't share history.", 4], ["Where do API keys for models go?", "In global variables or environment settings, never hard-coded in the flow.", 4]],
    k: ["Prototype visually, then version and export flows like code.", "Give each component a clear name so traces are readable.", "Test flows with real user questions before exposing the API."],
  },
  langfuse: {
    f: [["Tracing", "Nested traces, spans and generations for every request, with inputs, outputs, latency and cost."], ["Prompt management", "Versioned prompts with labels such as production, fetched and cached at runtime."], ["Evaluation", "Scores from users, rules or LLM judges, datasets and experiments to compare versions."], ["Integrations", "Decorators, OpenAI wrapper, LangChain/LangGraph callbacks and OpenTelemetry."]],
    r: [["What does @observe do?", "Creates a span for the function (a trace for the outermost call) with inputs, outputs and timing.", 5], ["Why call flush() in scripts?", "Events are sent in the background; short scripts must flush before exiting or data is lost.", 5], ["What is a dataset in Langfuse?", "A set of inputs and expected outputs to run experiments against and compare scores.", 4], ["How do prompt labels help?", "Deploy a new prompt by moving the production label, with instant rollback.", 4]],
    k: ["Tag traces with user and session ids to debug real conversations.", "Track cost per feature, not just per model.", "Turn bad production traces into dataset items for regression tests."],
  },
  crewai: {
    f: [["Agents", "Role, goal and backstory define each agent's behaviour, with tools and an LLM."], ["Tasks", "A description and expected output, assigned to an agent, with context from other tasks."], ["Crews and processes", "Sequential or hierarchical execution of tasks by a team of agents."], ["Flows", "Event-driven, stateful workflows that combine crews with regular Python code."]],
    r: [["What does expected_output do?", "Tells the agent what a finished result looks like, which strongly improves quality.", 5], ["Sequential vs hierarchical process?", "Sequential runs tasks in order; hierarchical adds a manager that delegates and reviews.", 5], ["How does one task use another's result?", "List the earlier task in context=[...].", 4], ["When should you use Flows?", "When you need precise control, state and branching around crews.", 4]],
    k: ["Write specific goals and expected outputs: vague roles give vague work.", "Keep crews small; more agents add cost and latency.", "Give agents only the tools their task needs."],
  },
  autogen: {
    f: [["AgentChat", "High-level agents such as AssistantAgent with tools, memory and streaming."], ["Teams", "RoundRobinGroupChat, SelectorGroupChat and Swarm coordinate several agents."], ["Termination conditions", "Stop on text, message count, tokens or custom logic, combined with | and &."], ["Core and extensions", "An event-driven runtime underneath, with model clients and tools in autogen-ext."]],
    r: [["How do you give an agent a tool?", "Pass Python functions (with type hints and docstrings) in tools=[...].", 5], ["Why add termination conditions?", "Without them a team can loop forever; combine a success condition with a max-message cap.", 5], ["What does reflect_on_tool_use do?", "Makes the agent summarise the tool result into a natural-language reply.", 4], ["How do you watch a run live?", "Wrap run_stream() in Console() or iterate the stream yourself.", 3]],
    k: ["Start with one assistant agent; add a team only when roles truly differ.", "Close model clients when done to release connections.", "Log every message in multi-agent runs to debug who said what."],
  },
  "browser-use": {
    f: [["Agent", "Give a task in plain language and an LLM; the agent plans and acts in a real browser."], ["DOM understanding", "Pages are turned into interactive element lists (and screenshots) the model can act on."], ["Custom tools", "Register Python functions the agent can call, such as saving results or asking a human."], ["Structured output", "Validate the final answer against a Pydantic model."]],
    r: [["How do you cap cost and loops?", "Pass max_steps to run() and keep tasks narrow.", 5], ["How do you get typed results?", "Set output_model_schema and parse final_result() with the model.", 4], ["How do you reuse a login?", "Use a persistent browser profile or saved storage state.", 4], ["What should never be automated blindly?", "Payments, irreversible actions and anything behind terms that forbid automation.", 4]],
    k: ["Describe the goal and the stopping point precisely.", "Run headless in CI but watch runs headed while developing.", "Respect site terms and rate limits."],
  },
  javascript: {
    f: [["Event loop", "Single-threaded execution with a call stack, microtasks (promises) and macrotasks (timers, I/O)."], ["Closures and scope", "Functions keep access to the variables where they were created; let/const are block-scoped."], ["Promises and async/await", "Readable asynchronous code with try/catch, Promise.all and AbortController."], ["Modules", "import/export with static structure for tree-shaking and clear dependencies."]],
    r: [["Order: setTimeout(fn, 0) vs Promise.then?", "Promise callbacks (microtasks) run first, after the current task; timers run later.", 5], ["== vs ===?", "=== compares without type coercion; prefer it always.", 5], ["What is hoisting?", "Declarations are processed before code runs; var is initialised to undefined, let/const are in the temporal dead zone.", 5], ["How does `this` get its value?", "From how a function is called; arrow functions take `this` from the surrounding scope.", 4]],
    k: ["Prefer const, then let; avoid var.", "Always handle promise rejections.", "Use structuredClone or spread carefully: spread copies only one level."],
  },
  typescript: {
    f: [["Structural typing", "Types are compatible when their shapes match, not their names."], ["Generics", "Reusable functions and types that keep type information."], ["Narrowing", "typeof, in, instanceof, discriminants and type guards refine types in branches."], ["Utility and mapped types", "Partial, Pick, Omit, Record and custom mapped types derive new types."]],
    r: [["any vs unknown?", "unknown forces you to narrow before use; any turns checking off.", 5], ["type vs interface?", "Both describe shapes; interfaces merge and extend, types handle unions and mapped types.", 5], ["What does `satisfies` do?", "Checks a value against a type while keeping its narrower inferred type.", 4], ["Does TypeScript validate at runtime?", "No, types are erased; validate external data with a schema library.", 5]],
    k: ["Turn on strict mode from day one.", "Model states with discriminated unions instead of optional flags.", "Let inference work; annotate public function boundaries."],
  },
  python: {
    f: [["Readable syntax", "Indentation-based blocks and a rich standard library."], ["Data model", "Dunder methods let your classes behave like built-ins (len, iteration, comparison)."], ["Comprehensions and generators", "Concise transformations and lazy sequences."], ["Type hints", "Optional static typing checked by tools such as mypy or pyright."]],
    r: [["Mutable default argument pitfall?", "Defaults are evaluated once; use None and create the list inside the function.", 5], ["List vs tuple?", "Lists are mutable; tuples are immutable and hashable if their items are.", 5], ["What does the GIL limit?", "Parallel execution of Python bytecode in threads (CPython); use processes or async for many tasks.", 4], ["is vs ==?", "is checks identity; == checks equality.", 5]],
    k: ["Use virtual environments for every project.", "Prefer f-strings, pathlib and dataclasses.", "Write tests with pytest early."],
  },
  rust: {
    f: [["Ownership", "Each value has one owner; memory is freed when the owner goes out of scope."], ["Borrowing", "Many shared references or one mutable reference, checked at compile time."], ["Result and Option", "Errors and absence are values; the ? operator propagates them."], ["Traits", "Shared behaviour with static or dynamic dispatch, like interfaces."]],
    r: [["String vs &str?", "String is owned and growable; &str is a borrowed string slice.", 5], ["What does ? do?", "Returns the error early from a function that returns Result (or None for Option).", 5], ["Why does the borrow checker reject code?", "It prevents data races and dangling references at compile time.", 4], ["Box vs Rc vs Arc?", "Box owns heap data; Rc shares ownership in one thread; Arc shares across threads.", 4]],
    k: ["Read compiler errors fully: they usually suggest the fix.", "Use clippy and rustfmt in every project.", "Avoid unwrap in library code; return Result."],
  },
  react: {
    f: [["Components and JSX", "UI as functions of props and state, composed into trees."], ["Hooks", "useState, useEffect, useMemo, useRef and custom hooks for stateful logic."], ["Server Components", "Render on the server with direct data access and zero client JavaScript."], ["Actions", "useActionState, useFormStatus and useOptimistic for forms and mutations."]],
    r: [["Why do list items need keys?", "Keys let React match items between renders and keep their state.", 5], ["When does useEffect run?", "After the commit; with dependencies, only when they change; cleanup runs before the next effect.", 5], ["Why not mutate state?", "React compares references; mutation skips re-renders and breaks assumptions.", 5], ["What does the React Compiler do?", "Memoises components and values automatically, reducing manual useMemo/useCallback.", 4]],
    k: ["Derive values during render instead of syncing state with effects.", "Lift state only as high as needed.", "Every async UI needs loading, error and empty states."],
  },
  nextjs: {
    f: [["App Router", "File-system routes with layouts, loading and error files, and nested segments."], ["Cache Components", "'use cache' with cacheLife and cacheTag, plus Suspense for dynamic parts."], ["Server Functions", "Server Actions for mutations, callable from forms and client code."], ["proxy.ts", "Request-time logic (redirects, rewrites, headers) that replaced middleware in version 16."]],
    r: [["Are components server or client by default?", "Server Components; add 'use client' only where you need state, effects or browser APIs.", 5], ["revalidateTag vs updateTag?", "revalidateTag serves stale while refreshing; updateTag (Server Actions only) expires immediately for read-your-own-writes.", 5], ["Where should auth be enforced?", "Next to the data (in Server Components, actions and route handlers); proxy only for optimistic checks.", 5], ["What does Suspense add?", "Streams the static shell first and fills dynamic parts as they resolve.", 4]],
    k: ["Push 'use client' to the leaves of the tree.", "Cache data with tags you can invalidate after mutations.", "Read the docs in node_modules/next for your exact version."],
  },
  vue: {
    f: [["Reactivity", "ref and reactive track dependencies and update the DOM efficiently."], ["Composition API", "script setup with composables for reusable logic."], ["Single-File Components", "Template, script and scoped styles in one .vue file."], ["Ecosystem", "Vue Router, Pinia for state and Vite for tooling."]],
    r: [["ref vs reactive?", "ref wraps any value (.value in script); reactive makes an object deeply reactive.", 5], ["computed vs watch?", "computed derives cached values; watch runs side effects when sources change.", 5], ["Why use :key in v-for?", "To track item identity and preserve state between renders.", 4], ["How do children talk to parents?", "Props down, events up with defineEmits (or v-model).", 4]],
    k: ["Keep components small and logic in composables.", "Don't destructure reactive objects without toRefs.", "Use Pinia for shared state, not a global reactive object."],
  },
  zustand: {
    f: [["Tiny store", "create() returns a hook; state and actions live together."], ["Selectors", "Subscribe to slices so components re-render only when they change."], ["Middleware", "persist, devtools, immer and subscribeWithSelector."], ["Outside React", "getState, setState and subscribe work anywhere."]],
    r: [["How do you avoid extra re-renders?", "Select only the fields you need; use useShallow for objects or arrays.", 5], ["Does set merge state?", "Yes, shallowly at the top level; nested objects must be copied.", 5], ["How do you reset between tests?", "Call setState with the initial state in beforeEach.", 4], ["Where should server data live?", "In a data-fetching cache (TanStack Query), not in the store.", 4]],
    k: ["One store per domain beats one giant store.", "Put actions in the store, not in components.", "Persist only what must survive a reload."],
  },
  "redux-toolkit": {
    f: [["configureStore", "Store setup with good defaults: DevTools, thunk and safety checks."], ["createSlice", "Reducers and actions together, with Immer for simple updates."], ["createAsyncThunk", "Async logic with pending, fulfilled and rejected actions."], ["RTK Query", "Data fetching and caching with tags, polling and optimistic updates."]],
    r: [["Why can reducers 'mutate' in createSlice?", "Immer turns mutations of a draft into immutable updates.", 5], ["What do tags do in RTK Query?", "providesTags marks cached data; invalidatesTags refetches it after mutations.", 5], ["Where should non-serialisable values go?", "Not in the store; keep state serialisable for DevTools and persistence.", 4], ["How do you type hooks?", "useDispatch.withTypes and useSelector.withTypes with your store types.", 4]],
    k: ["Use RTK Query before writing manual fetch thunks.", "Normalise large collections with createEntityAdapter.", "Keep components unaware of store shape via selectors."],
  },
  tanstack: {
    f: [["TanStack Query", "Server-state caching, deduplication, background refetch and mutations."], ["TanStack Router", "Type-safe routing with search-param validation and loaders."], ["TanStack Table", "Headless tables with sorting, filtering and pagination."], ["TanStack Virtual", "Render only visible rows for huge lists."]],
    r: [["What is a query key?", "An array that identifies cached data; include every input the query depends on.", 5], ["staleTime vs gcTime?", "staleTime: how long data is fresh; gcTime: how long unused data stays in memory.", 5], ["How do you refresh after a mutation?", "invalidateQueries with the related key, or update the cache with setQueryData.", 5], ["What does 'headless' mean?", "The library provides state and logic; you render the markup and styles.", 4]],
    k: ["Never copy query data into local state.", "Set a sensible default staleTime to cut refetches.", "Prefetch on hover for snappy navigation."],
  },
  t3: {
    f: [["Next.js + TypeScript", "The App Router foundation with strict typing."], ["tRPC", "End-to-end type-safe APIs without code generation."], ["Prisma or Drizzle", "Typed database access and migrations."], ["Auth.js and Tailwind", "Authentication and utility-first styling, chosen at create time."]],
    r: [["What makes tRPC type-safe end to end?", "The client infers types directly from the router definition.", 5], ["publicProcedure vs protectedProcedure?", "Protected checks the session in middleware and throws UNAUTHORIZED otherwise.", 5], ["Where is input validated?", "In .input() with a Zod schema, on the server.", 5], ["Where are env vars validated?", "In src/env.js with Zod at build and start time.", 4]],
    k: ["Keep routers small and grouped by feature.", "Invalidate queries through api.useUtils() after mutations.", "Only pick the stack pieces you actually need."],
  },
  nodejs: {
    f: [["Event-driven I/O", "Non-blocking I/O on a single thread, scaled with the event loop and libuv."], ["Core modules", "http, fs, stream, crypto, path and more, with node: prefixes."], ["Streams", "Process data in chunks with backpressure using pipeline."], ["Worker threads and clusters", "Use more CPU cores for CPU-heavy work."]],
    r: [["Why avoid CPU-heavy code on the main thread?", "It blocks the event loop, so every request waits.", 5], ["process.nextTick vs setImmediate?", "nextTick runs before other queued work; setImmediate runs in the check phase after I/O.", 4], ["CommonJS vs ES modules?", "require/module.exports vs import/export; set \"type\": \"module\" for ESM.", 5], ["How do you shut down gracefully?", "On SIGTERM stop accepting connections, finish in-flight requests, close resources.", 4]],
    k: ["Use async APIs, never the Sync versions in servers.", "Validate env vars and inputs at start-up and boundaries.", "Run the LTS version in production."],
  },
  nestjs: {
    f: [["Modules", "Organise features into modules with providers, controllers and exports."], ["Dependency injection", "Providers are injected by the IoC container, easy to swap in tests."], ["Pipes, guards, interceptors", "Validation, authorisation and cross-cutting logic around handlers."], ["Adapters", "Express or Fastify, plus GraphQL, WebSockets and microservices."]],
    r: [["Order of the request lifecycle?", "Middleware → guards → interceptors (before) → pipes → handler → interceptors (after) → filters on errors.", 5], ["What does ValidationPipe with whitelist do?", "Strips properties not in the DTO; forbidNonWhitelisted rejects them.", 5], ["How do you share a provider?", "Export it from its module and import that module.", 4], ["How do you test with DI?", "Test.createTestingModule with real or mocked providers.", 4]],
    k: ["Keep controllers thin and logic in services.", "Use DTOs with class-validator on every input.", "Use ConfigModule with validation for settings."],
  },
  fastapi: {
    f: [["Type-driven endpoints", "Path, query and body parameters from type hints, validated by Pydantic."], ["Automatic docs", "OpenAPI with Swagger UI at /docs and ReDoc."], ["Dependencies", "Depends() for auth, database sessions and shared logic."], ["Async support", "async def endpoints on an ASGI server for high concurrency."]],
    r: [["def vs async def endpoints?", "async def for awaitable I/O; plain def runs in a thread pool for blocking code.", 5], ["How are errors returned?", "Raise HTTPException; validation errors return 422 automatically.", 5], ["What does response_model do?", "Validates and filters the response, hiding fields not in the model.", 5], ["How do you override dependencies in tests?", "app.dependency_overrides[original] = replacement.", 4]],
    k: ["Never call blocking libraries inside async def.", "Separate input and output models.", "Use lifespan for start-up and shutdown resources."],
  },
  graphql: {
    f: [["Schema and types", "A strongly typed contract of queries, mutations and subscriptions."], ["Client-chosen fields", "Clients request exactly the data they need."], ["Resolvers", "Functions that fetch each field's data."], ["Introspection", "Tools generate docs and types from the schema."]],
    r: [["What is the N+1 problem in GraphQL?", "Resolving a field per item issues one query each; batch with DataLoader.", 5], ["How do you protect a GraphQL API?", "Depth and complexity limits, persisted queries, auth in resolvers and rate limits.", 5], ["Query vs mutation?", "Queries read; mutations change data and run serially.", 4], ["How do you paginate?", "Cursor connections with edges, nodes and pageInfo.", 4]],
    k: ["Design the schema around client needs, not tables.", "Create a new DataLoader per request.", "Evolve by adding fields and deprecating, not breaking."],
  },
  pydantic: {
    f: [["Models", "BaseModel classes validate and convert input data using type hints."], ["Validators", "field_validator and model_validator for custom rules."], ["Serialisation", "model_dump and model_dump_json with aliases and exclusions."], ["Settings", "pydantic-settings loads typed config from env vars and .env files."]],
    r: [["model_validate vs constructor?", "Both validate; model_validate takes a dict/object, model_validate_json parses JSON directly.", 5], ["How do you forbid unknown fields?", "model_config = ConfigDict(extra=\"forbid\").", 4], ["What is strict mode?", "Disables type coercion, so '1' is not accepted for int.", 4], ["What is Pydantic v2's core written in?", "Rust (pydantic-core), which makes validation much faster.", 3]],
    k: ["Validate at the edges and pass models inside.", "Use SecretStr for secrets.", "Generate JSON Schema from models for API docs."],
  },
  zod: {
    f: [["Schemas", "Declare shapes with z.object, z.string, z.array and more."], ["Type inference", "z.infer gives the TypeScript type from the schema."], ["Refinements and transforms", "Custom checks and value conversions."], ["safeParse", "Validate without throwing and handle issues explicitly."]],
    r: [["parse vs safeParse?", "parse throws on invalid data; safeParse returns { success, data | error }.", 5], ["How do you coerce form strings?", "z.coerce.number() and similar convert before validating.", 4], ["How do you check two fields together?", "refine or superRefine on the object, with path for the error.", 4], ["Why validate API responses?", "Types are erased at runtime; external data can be anything.", 5]],
    k: ["Define a schema once and infer the type.", "Share schemas between client and server.", "Validate env vars at start-up."],
  },
  conform: {
    f: [["Progressive enhancement", "Forms work without JavaScript and improve when it loads."], ["Schema integration", "parseWithZod/Valibot validates on client and server with the same schema."], ["Accessible fields", "getInputProps wires ids, names and aria attributes."], ["Server errors", "submission.reply() returns errors to the right fields."]],
    r: [["What does lastResult do?", "Feeds the server's submission result back so errors show on fields.", 5], ["shouldValidate vs shouldRevalidate?", "When to validate first (e.g. onBlur) and when to re-check after errors (e.g. onInput).", 4], ["How do you add a server-only error?", "submission.reply({ fieldErrors: { email: [\"...\"] } }).", 4], ["Why native form data?", "It keeps forms working with Server Actions and without client state.", 3]],
    k: ["Validate on the server even when the client validates.", "Show errors next to fields with aria-describedby.", "Keep one schema per form."],
  },
};
