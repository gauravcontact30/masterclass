/**
 * The field guide for each headline technology on API Docs: what it is, how to think about it, the five APIs to learn
 * first and the mistakes its own documentation warns about. Everything here is free to read, on the landing page and
 * in the dashboard, so it holds short descriptions only; parameters, examples and practice stay on the member pages.
 * Facts come from each project's official documentation, checked on CHECKED_AT. The site does not link out, so
 * `source` is plain text (LangChain-family guides name the Docs by LangChain MCP servers they were checked against).
 */
import { AWS_FIELD_GUIDES } from "./api-field-guides-aws";
import { QA_FIELD_GUIDES } from "./api-field-guides-qa";
import { MORE_FIELD_GUIDES } from "./api-field-guides-more";
import { EXTRA_FIELD_GUIDES_A } from "./api-field-guides-extra-a";
import { EXTRA_FIELD_GUIDES_B } from "./api-field-guides-extra-b";
import { LANGFUSE_FIELD_GUIDE } from "./api-docs-langfuse";
import OFFICIAL_TEXT from "./api-field-guides-official.json";

export type GuideEssential = { name: string; summary: string; signature: string };
export type FieldGuide = {
  id: string; name: string; logo: string; tagline: string; version?: string; install: string; source: string;
  idea: string; mentalModel: string[]; essentials: GuideEssential[]; pitfalls: string[];
};

export const CHECKED_AT = "2026-11-03";
/** How many APIs a non-member can read, per technology. */
export const FREE_APIS = 5;

const CORE_GUIDES: FieldGuide[] = [
  {
    id: "langchain", name: "LangChain", logo: "/images/tech/langchain.png", version: "v1", install: "pip install -U langchain", source: "Sourced from Docs by LangChain (MCP)",
    tagline: "Build an agent from a model, tools and middleware.",
    idea: "LangChain is the quickest way to a working agent: pick a model, give it tools, and create_agent runs the loop until the job is done. Middleware adds the control you need in production.",
    mentalModel: [
      "An agent is a model in a loop: It calls the model, runs the tools the model picks, and stops when the model asks for no more tools.",
      "create_agent is the harness: Give it a model, tools and a system prompt, and it returns a ready-to-run agent.",
      "One interface for every model: init_chat_model and provider:model strings let you switch providers with minimal code changes.",
      "Middleware is where you customise: Hooks run before and after each model call and around each tool call, for guardrails, retries, summaries and approvals.",
      "Human review is built in: HumanInTheLoopMiddleware pauses before the tool calls you choose so a person can approve, edit or reject them.",
      "It runs on LangGraph: create_agent returns a compiled graph, so persistence, streaming and durable execution come with it, and the agent can be one node in a larger StateGraph.",
    ],
    essentials: [
      { name: "create_agent", summary: "Builds a ready-to-run agent from a model, tools, a prompt and middleware.", signature: "create_agent(model, tools=[...], system_prompt=\"...\")" },
      { name: "init_chat_model", summary: "Starts any provider's chat model through one function.", signature: "init_chat_model(\"provider:model\")" },
      { name: "tool", summary: "Turns a plain Python function into a tool the model can call.", signature: "@tool\ndef search(query: str) -> str: ..." },
      { name: "AgentMiddleware", summary: "Base class for your own hooks around model and tool calls.", signature: "class Audit(AgentMiddleware): ..." },
      { name: "ToolStrategy", summary: "Makes the agent return structured output through a tool call.", signature: "response_format=ToolStrategy(Schema)" },
    ],
    pitfalls: [
      "Move old agents from langgraph.prebuilt.create_react_agent to create_agent, or they miss the v1 middleware hooks that replaced pre- and post-model hooks.",
      "Import chains, hub and legacy retrievers from langchain-classic, or the imports fail because v1 trimmed the core langchain namespace.",
      "Pass a thread_id in the config when you use human review or memory, or the agent cannot pause and resume the same conversation.",
      "Key HumanInTheLoopMiddleware by each tool's name, or the interrupt never fires for that tool.",
      "Make tools that write data safe to run twice, or a retry or resume can repeat the write.",
    ],
  },
  {
    id: "langgraph", name: "LangGraph", logo: "/images/tech/langgraph.png", install: "pip install -U langgraph", source: "Sourced from Docs by LangChain (MCP)",
    tagline: "Run long, stateful agents you can pause and resume.",
    idea: "LangGraph is the low-level runtime for long-running, stateful agents. You decide every step, save progress after each one, and pause for a person whenever you need to.",
    mentalModel: [
      "State, nodes and edges: A StateGraph holds shared state, nodes are functions that update it, and edges decide what runs next.",
      "Reducers merge updates: A reducer decides how a node's output combines with existing state, for example appending messages instead of overwriting them.",
      "It runs in super-steps: Nodes in the same step run in parallel, and each step is all or nothing, so if one branch fails none of that step's updates apply.",
      "A checkpointer saves every step: State is stored per thread_id, which makes memory, resuming after a crash and time travel possible.",
      "interrupt pauses for a person: The graph saves its state and waits, and Command(resume=...) on the same thread_id supplies the answer.",
      "Two APIs, one runtime: The Graph API draws nodes and edges, while the Functional API uses @entrypoint and @task on plain functions.",
    ],
    essentials: [
      { name: "StateGraph", summary: "Defines a workflow as shared state, nodes and edges.", signature: "StateGraph(State)" },
      { name: "MessagesState", summary: "Ready-made state with a messages list, for chat agents.", signature: "StateGraph(MessagesState)" },
      { name: "InMemorySaver", summary: "Saves checkpoints in memory while you develop.", signature: "builder.compile(checkpointer=InMemorySaver())" },
      { name: "interrupt", summary: "Pauses a run for human input; Command(resume=...) continues it.", signature: "answer = interrupt(payload)" },
      { name: "entrypoint", summary: "Starts a Functional API workflow with no graph to draw.", signature: "@entrypoint(checkpointer=saver)" },
    ],
    pitfalls: [
      "Make side effects in a node idempotent, or a retry or resume repeats them because the node runs again from its start.",
      "Put code before interrupt only if it is safe to run twice, or it runs again when the node resumes.",
      "Resume with the same thread_id, or the graph starts a new, empty thread instead of continuing.",
      "Keep random values, timestamps and API calls inside @task in the Functional API, or the replay produces different values and can change the control flow.",
      "Do not add or reorder @task or interrupt calls before the resume point of runs in flight, or the wrong cached value is replayed into a different call.",
    ],
  },
  {
    id: "langsmith", name: "LangSmith", logo: "/images/tech/langsmith.png", install: "pip install -U langsmith", source: "Sourced from Docs by LangChain (MCP)",
    tagline: "See what your agents did, then measure if they improved.",
    idea: "LangSmith records every step of an agent run and lets you test changes against real examples, whichever framework you use.",
    mentalModel: [
      "A trace is the full record of one request, with nested spans for each model and tool call.",
      "For LangChain and LangGraph, tracing starts from environment variables alone.",
      "Traces belong to an agent and an environment: local, development, staging or production.",
      "Evaluation runs your app over a dataset and scores the results, so changes are measured.",
    ],
    essentials: [
      { name: "traceable", summary: "Wraps a Python function so its inputs, outputs and nested calls become a trace.", signature: "@traceable(run_type=\"tool\")" },
      { name: "wrap_openai", summary: "Wraps a provider client so each call is logged as a span.", signature: "client = wrap_openai(OpenAI())" },
      { name: "LANGSMITH_TRACING", summary: "Turns tracing on, together with your API key.", signature: "LANGSMITH_TRACING=true" },
      { name: "evaluate", summary: "Runs a target over a dataset and scores it with your evaluators.", signature: "evaluate(target, data=\"...\", evaluators=[...])" },
      { name: "Client", summary: "The SDK entry point for datasets, runs, prompts and feedback.", signature: "client = Client()" },
    ],
    pitfalls: [
      "Accounts outside the US must set LANGSMITH_ENDPOINT to their region, or the key is not recognised.",
      "Agent-based workspaces use LANGSMITH_AGENT_ID and LANGSMITH_AGENT_ENVIRONMENT. Remove LANGSMITH_PROJECT there.",
      "Register an agent once, not on every trace.",
    ],
  },
  {
    id: "langserve", name: "LangServe", logo: "/images/tech/langserve.svg", version: "0.3", install: "pip install \"langserve[all]\"", source: "Source: LangServe repository (langchain-ai/langserve)",
    tagline: "Turn any LangChain runnable into a REST API with streaming and a playground.",
    idea: "LangServe mounts a chain on FastAPI with one call. It generates invoke, batch and streaming endpoints, JSON schemas, OpenAPI docs and a playground, and RemoteRunnable lets Python or JavaScript call it like a local chain.",
    mentalModel: [
      "add_routes(app, runnable, path) creates /invoke, /batch, /stream, /stream_events and schema routes under path.",
      "Input and output schemas are inferred from the runnable; with_types() or input_type makes them explicit.",
      "Clients send only the config keys you allow; per_req_config_modifier adds trusted values from the request.",
      "It is in maintenance mode: new stateful agents are served with LangGraph on LangSmith Deployment.",
    ],
    essentials: [
      { name: "add_routes", summary: "Mounts a runnable on FastAPI as a REST API with streaming, schemas and a playground.", signature: "add_routes(app, runnable, path=\"/joke\")" },
      { name: "RemoteRunnable", summary: "Calls a LangServe route as if the chain were local: invoke, batch and stream.", signature: "RemoteRunnable(\"http://localhost:8000/joke/\")" },
      { name: "POST /invoke", summary: "Runs the runnable once on one input and returns its output.", signature: "POST /joke/invoke {\"input\": {...}}" },
      { name: "POST /stream_events", summary: "Streams typed events from every step of a run as server-sent events.", signature: "POST /joke/stream_events {\"input\": {...}}" },
      { name: "per_req_config_modifier", summary: "Adds trusted per-request values (user, tenant) to the runnable's config.", signature: "add_routes(..., per_req_config_modifier=with_user)" },
    ],
    pitfalls: [
      "LangServe receives bug fixes only; start new agent projects on LangGraph and LangSmith Deployment.",
      "Protect routes with FastAPI dependencies or a gateway: the playground and endpoints are public by default.",
      "Keep config_keys at configurable, or clients could change callbacks and other run internals.",
    ],
  },
  {
    id: "langflow", name: "LangFlow", logo: "/images/tech/langflow.png", version: "1.13", install: "uv pip install langflow", source: "Source: Langflow documentation",
    tagline: "Draw an AI workflow, then serve it as an API.",
    idea: "Langflow is a visual builder. You connect components into a flow, test it in the Playground, and call it from your app over REST.",
    mentalModel: [
      "A flow is a graph of components, and each component is one step.",
      "Any component setting can be fixed or a variable, and tweaks override settings at run time.",
      "The Playground tests a whole flow; you can also run one component at a time.",
      "Custom components are Python classes, so you can add what the catalogue lacks.",
    ],
    essentials: [
      { name: "Flow", summary: "The workflow itself: connected components you can run and share.", signature: "Flow = components + connections" },
      { name: "Tweaks", summary: "Override any component setting for a single API call.", signature: "\"tweaks\": { \"ChatOutput-6zcZt\": { ... } }" },
      { name: "POST /api/v1/run/{flow_id}", summary: "Runs a flow from your own code and returns its output.", signature: "POST /api/v1/run/{flow_id}?stream=false" },
      { name: "Component", summary: "Base class for writing your own Python component.", signature: "class MyTool(Component): ..." },
      { name: "langflow run", summary: "Starts the local server and visual editor on port 7860.", signature: "uv run langflow run" },
    ],
    pitfalls: [
      "Since 1.13 auto-login is off by default. Set LANGFLOW_SUPERUSER_PASSWORD before you upgrade.",
      "Back up first: export each project with GET /api/v1/projects/download/{project_id}.",
      "Use /health_check for service health, because /health can answer before Langflow is ready.",
    ],
  },
  {
    id: "nextjs", name: "Next.js", logo: "/images/tech/nextjs.png", version: "16", install: "npx create-next-app@latest", source: "Source: Next.js documentation",
    tagline: "Full-stack React with files as routes and caching you opt into.",
    idea: "Next.js turns folders into routes and renders React on the server by default, sending JavaScript to the browser only for the interactive parts you mark.",
    mentalModel: [
      "Folders are routes: Each folder in app/ is a URL segment, and a route becomes public only when it has a page or route file.",
      "Layouts wrap pages: They keep their state and do not re-render on navigation, and the root layout must contain html and body.",
      "Server Components by default: Layouts and pages render on the server, so they can read data directly and send less JavaScript.",
      "'use client' draws a boundary: Only interactive parts need it, and props that cross it must be serialisable.",
      "Fetch in async components: Await data where you render it, and wrap slow parts in Suspense or loading.js so the rest streams first.",
      "Cache on purpose: With Cache Components, 'use cache' caches a function or component's result, and cacheLife sets how long.",
      "Server Functions change data: A 'use server' function runs on the server from a form or event, then updateTag, revalidateTag or refresh updates what users see.",
      "Proxy runs before requests: proxy.ts replaces middleware in version 16 for redirects, rewrites and headers.",
    ],
    essentials: [
      { name: "use client", summary: "Marks where server code ends and browser code begins.", signature: "\"use client\";" },
      { name: "use cache", summary: "Caches a function, component or file's output.", signature: "\"use cache\";" },
      { name: "proxy", summary: "Runs code before a request completes, to redirect or rewrite it.", signature: "export function proxy(request) { ... }" },
      { name: "useRouter", summary: "Navigates from a Client Component in response to user actions.", signature: "const router = useRouter()" },
      { name: "generateMetadata", summary: "Builds a page's title and description from its data.", signature: "export async function generateMetadata({ params })" },
    ],
    pitfalls: [
      "Await params, searchParams, cookies() and headers() in version 16, or the code breaks because these APIs are now asynchronous only.",
      "Check authentication inside every Server Function, or any user can call it with a direct POST request.",
      "Import server-only in modules that hold secrets, or a client import can pull them into the browser bundle.",
      "Pass only plain, serialisable values to Client Components, or the render fails at the server and client boundary.",
      "Wrap slow uncached fetches in Suspense or add 'use cache', or the request blocks the whole page from rendering.",
      "Keep middleware if you need the Edge runtime, or the app breaks because proxy does not support Edge.",
      "Pass a cache profile to revalidateTag, like revalidateTag('posts', 'max'), or you use the deprecated one-argument form.",
    ],
  },
  {
    id: "react", name: "React", logo: "/images/tech/react.png", version: "19.2", install: "npm install react react-dom", source: "Source: react.dev",
    tagline: "Describe the screen for any state, and React keeps it in step.",
    idea: "React builds interfaces from components: functions that turn props and state into markup. You describe what the screen should show, and React updates only what changed.",
    mentalModel: [
      "Components are pure functions: Given the same props and state they return the same JSX, without changing anything outside.",
      "Render, then commit: React calls your components to work out the screen, applies the DOM changes, and only then runs Effects.",
      "State is a snapshot: Setting state does not change the value you already have, it asks React to render again with the new one.",
      "Data flows down: Parents pass props to children, and children ask for changes by calling functions the parent passed in.",
      "Effects sync with outside systems: Use them for things like subscriptions and network connections, not for values you can work out while rendering.",
      "Position and keys give identity: React keeps a component's state while it stays at the same place in the tree, and keys tell list items apart.",
      "Actions and Server Components in React 19: Async transitions handle pending states, errors and forms, and Server Components render ahead of time.",
      "The React Compiler memoises for you: It replaces most manual useMemo, useCallback and memo.",
    ],
    essentials: [
      { name: "useState", summary: "Adds a value to a component that triggers a render when it changes.", signature: "const [value, setValue] = useState(initial)" },
      { name: "useEffect", summary: "Keeps a component in sync with something outside React.", signature: "useEffect(setup, dependencies?)" },
      { name: "use", summary: "Reads a Promise or a context, and can be called conditionally.", signature: "const data = use(promise)" },
      { name: "useActionState", summary: "Tracks the result and pending state of a form action.", signature: "const [state, action, pending] = useActionState(fn, initial)" },
      { name: "Activity", summary: "Hides part of the screen without losing its state.", signature: "<Activity mode=\"hidden\">...</Activity>" },
    ],
    pitfalls: [
      "Compute derived values during render instead of in an Effect, or you get an extra render pass and code that is harder to follow.",
      "Give list items stable IDs as keys, not indexes, or the items mix up their state when the list is reordered.",
      "Never mutate props or state while rendering, or the component stops being pure and renders become unpredictable.",
      "Call Hooks only at the top level, before any early return, or the state gets matched to the wrong Hook.",
      "Use an updater like setCount(c => c + 1) to build on the previous value, or you keep reading the old snapshot.",
      "Return a cleanup function from Effects, or the extra development run in Strict Mode exposes leaks and duplicate connections.",
    ],
  },
  {
    id: "zustand", name: "Zustand", logo: "/images/tech/zustand.png", install: "npm install zustand", source: "Source: Zustand documentation",
    tagline: "Shared state in one small hook, with no provider.",
    idea: "Zustand keeps shared state in a store you call like a hook. Components subscribe to the pieces they use and re-render only when those change.",
    mentalModel: [
      "A store is a hook. Call it anywhere, with no provider around your app.",
      "Pass a selector and the component re-renders only when that value changes.",
      "Actions live in the store beside the state they change.",
      "The same store works outside React, through the vanilla API.",
    ],
    essentials: [
      { name: "create", summary: "Creates a store and returns the hook that reads it.", signature: "const useStore = create((set) => ({ ... }))" },
      { name: "useShallow", summary: "Stops re-renders when a selector returns a new object with equal values.", signature: "useStore(useShallow((s) => [s.a, s.b]))" },
      { name: "persist", summary: "Saves a store to storage and restores it on load.", signature: "create(persist(creator, { name: \"key\" }))" },
      { name: "createStore", summary: "Creates a store for use outside React.", signature: "const store = createStore((set) => ({ ... }))" },
      { name: "devtools", summary: "Connects a store to Redux DevTools for debugging.", signature: "create(devtools(creator))" },
    ],
    pitfalls: [
      "A selector that returns a new object or array re-renders every time. Wrap it in useShallow.",
      "set merges one level only, so spread nested objects yourself.",
      "On the server, create a store per request, so one user's data never reaches another.",
    ],
  },
  {
    id: "tanstack", name: "TanStack", logo: "/images/tech/tanstack.png", install: "npm install @tanstack/react-query", source: "Source: TanStack documentation",
    tagline: "Headless, type-safe tools for data, routes, tables and forms.",
    idea: "TanStack is a family of libraries. Query caches server data, Router handles type-safe routes, and Table, Form and Virtual handle the logic while you own the markup.",
    mentalModel: [
      "Server state is different: Data from an API is remote, shared and can go out of date, so Query caches it instead of copying it into local state.",
      "One QueryClient per app: Create it once, pass it to QueryClientProvider, and read it anywhere with useQueryClient.",
      "The query key is the cache identity: An array that holds every variable the fetch depends on, hashed so object key order does not matter.",
      "Query functions return or throw: Resolve with data or throw an error, and throw yourself on bad HTTP responses because fetch does not.",
      "staleTime and gcTime: Data is stale at once by default (staleTime 0), and unused data is removed after 5 minutes (gcTime).",
      "Mutations, then invalidation: useMutation changes data, and invalidateQueries in onSuccess refetches the queries it affected.",
      "status and fetchStatus differ: status says whether you have data, and fetchStatus says whether a fetch is running right now.",
      "The rest of the family: Router gives type-safe routes, and Table, Form and Virtual give headless logic while you own the markup.",
    ],
    essentials: [
      { name: "useQuery", summary: "Fetches, caches and refreshes server data for a component.", signature: "useQuery({ queryKey, queryFn })" },
      { name: "useMutation", summary: "Sends changes to the server and tracks their progress.", signature: "useMutation({ mutationFn })" },
      { name: "createFileRoute", summary: "Defines a type-safe route from a file in TanStack Router.", signature: "createFileRoute(\"/posts\")({ ... })" },
      { name: "useReactTable", summary: "Provides sorting, filtering and paging logic for your own table markup.", signature: "useReactTable({ data, columns, getCoreRowModel })" },
      { name: "useForm", summary: "Manages form state and validation, field by field.", signature: "useForm({ defaultValues, onSubmit })" },
    ],
    pitfalls: [
      "Set staleTime above 0 for data that changes slowly, or the queries refetch every time a component mounts.",
      "Include every variable the query function uses in the query key, or the cache serves the wrong data.",
      "Throw an error for failed HTTP responses inside the query function, or the error looks like success because fetch does not throw.",
      "Rename cacheTime to gcTime in v5, or the option does nothing.",
      "Return a value other than undefined from the query function, or the query is treated as failed.",
      "Create a new QueryClient for each request when rendering on the server, or the cache can be shared between requests.",
    ],
  },
  {
    id: "fastapi", name: "FastAPI", logo: "/images/brands/fastapi.svg", version: "0.162", install: "pip install \"fastapi[standard]\"", source: "Source: FastAPI documentation",
    tagline: "Python type hints become validation and live API docs.",
    idea: "FastAPI builds web APIs from typed Python functions. Your type hints validate requests and produce interactive documentation automatically.",
    mentalModel: [
      "Type hints do the work: Pydantic uses your parameter types to parse and validate requests and to build the docs.",
      "Path operations: A decorator such as @app.get on a path makes the function below handle that path and method.",
      "Where each value comes from: Names in the path are path parameters, other simple types are query parameters, and Pydantic models are the body.",
      "Depends injects shared logic: Pass the function itself to Depends, without calling it, for database sessions, auth and settings.",
      "Docs come free: FastAPI generates an OpenAPI schema and serves interactive docs at /docs and /redoc.",
      "Built on Starlette and ASGI: A FastAPI app is a Starlette app, served by an ASGI server such as Uvicorn.",
      "APIRouter splits big apps: Each router is a mini FastAPI that you add with include_router.",
      "Lifespan handles startup and shutdown: Create shared resources once when the app starts and close them when it stops.",
    ],
    essentials: [
      { name: "FastAPI", summary: "Creates the application that holds all your routes.", signature: "app = FastAPI()" },
      { name: "@app.get", summary: "Connects a function to a GET request on a path.", signature: "@app.get(\"/items/{item_id}\")" },
      { name: "Depends", summary: "Injects shared logic such as auth or a database session.", signature: "def read(user = Depends(get_user)): ..." },
      { name: "HTTPException", summary: "Stops a request and returns an HTTP error to the client.", signature: "raise HTTPException(status_code=404)" },
      { name: "BackgroundTasks", summary: "Runs work after the response has been sent.", signature: "tasks.add_task(send_email, address)" },
    ],
    pitfalls: [
      "Use plain def for blocking libraries, or an async def handler blocks the whole server while it waits.",
      "Return data through a response_model such as UserOut, or the response can leak fields like passwords.",
      "Declare fixed paths like /users/me before /users/{user_id}, or the parameter route catches the request first.",
      "Move heavy jobs to a tool like Celery, or the background work competes with requests in the same process.",
      "Use a lifespan handler instead of @app.on_event startup and shutdown hooks, or you rely on deprecated hooks that are skipped once lifespan is set.",
      "Serve production with fastapi run, not fastapi dev, or the auto-reloading development server handles real traffic.",
    ],
  },
  {
    id: "pydantic", name: "Pydantic", logo: "/images/brands/pydantic.svg", version: "2.14", install: "pip install pydantic", source: "Source: Pydantic documentation",
    tagline: "Type hints that check, convert and export your data.",
    idea: "Pydantic validates data using Python type hints. Describe the shape once, and it checks input, converts values and exports clean JSON.",
    mentalModel: [
      "Models are typed classes: Subclass BaseModel and declare each field with a type hint.",
      "Output is guaranteed, input is converted: In the default lax mode Pydantic converts compatible input, such as '123' to 123, so the result always matches the types.",
      "Strict mode stops conversion: Turn it on per call, per field or in config when input must already have the right type.",
      "Field adds constraints: Limits such as gt=0 or max_length, defaults and aliases go in Field() or Annotated.",
      "Validators add your own rules: Field validators run after, before, plain or wrap, and model validators check the whole object.",
      "Serialisation goes back out: model_dump() gives a dict, model_dump_json() gives JSON, and mode='json' makes every value JSON-safe.",
      "TypeAdapter for everything else: Validate and serialise lists, dicts or dataclasses without writing a model.",
      "A Rust core: pydantic-core, written in Rust, does the actual validation work.",
    ],
    essentials: [
      { name: "BaseModel", summary: "The base class for a validated data model.", signature: "class User(BaseModel): name: str" },
      { name: "Field", summary: "Adds defaults, limits and metadata to one field.", signature: "age: int = Field(gt=0)" },
      { name: "field_validator", summary: "Adds your own check or conversion to a field.", signature: "@field_validator(\"name\", mode=\"after\")" },
      { name: "model_dump", summary: "Exports a model as a dictionary.", signature: "user.model_dump(exclude_none=True)" },
      { name: "TypeAdapter", summary: "Validates any type without writing a model.", signature: "TypeAdapter(list[int]).validate_python(data)" },
    ],
    pitfalls: [
      "Use model_dump, model_validate and model_copy instead of v1's dict, parse_obj and copy, or you get DeprecationWarnings and code that will break.",
      "Set extra='forbid' or strict mode when input must be exact, or the model quietly ignores extra fields and converts values.",
      "Set validate_default=True when defaults need checking, or the default values skip validation.",
      "Use model_construct only with trusted data, or you can create invalid models because it skips validation.",
      "Replace class Config with model_config = ConfigDict(...), or you rely on a deprecated pattern.",
      "Replace @validator and @root_validator with @field_validator and @model_validator, or the old decorators raise deprecation warnings.",
    ],
  },
  {
    id: "pandas", name: "Pandas", logo: "/images/brands/pandas.svg", version: "3.1", install: "pip install pandas", source: "Source: pandas documentation",
    tagline: "Labelled tables for cleaning, joining and summarising data.",
    idea: "pandas gives Python a table called a DataFrame. You load data, select by label, group it, join it and summarise it in a few lines.",
    mentalModel: [
      "Everything has an index: A Series is one labelled column and a DataFrame is a table of them, each column with its own dtype.",
      "loc is labels, iloc is positions: Label slices include both ends, while position slices stop before the end.",
      "Work on whole columns: Vectorised operations replace loops and are much faster.",
      "Operations align on labels: Combining two objects matches rows by index, and labels missing on one side become NaN.",
      "Missing values are NA: pandas marks gaps with NaN, NaT or NA depending on the dtype, and isna() finds them.",
      "Group by is split, apply, combine: It splits rows into groups, runs a function on each, and joins the results.",
      "merge joins like SQL, concat stacks: merge matches rows on keys, and concat glues objects along an axis.",
      "pandas 3 changes defaults: Copy-on-Write is always on, and text columns use a dedicated string dtype instead of object.",
    ],
    essentials: [
      { name: "DataFrame", summary: "The two-dimensional table at the centre of pandas.", signature: "pd.DataFrame({\"a\": [1, 2]})" },
      { name: "pd.read_csv", summary: "Loads a CSV file into a DataFrame.", signature: "df = pd.read_csv(\"data.csv\")" },
      { name: "df.loc", summary: "Selects rows and columns by their labels.", signature: "df.loc[df[\"a\"] > 1, \"b\"]" },
      { name: "df.groupby", summary: "Splits rows into groups so you can summarise each one.", signature: "df.groupby(\"city\")[\"sales\"].sum()" },
      { name: "pd.merge", summary: "Joins two tables on shared columns.", signature: "pd.merge(left, right, on=\"id\")" },
    ],
    pitfalls: [
      "Assign with one .loc call like df.loc[mask, 'col'] = value, or the chained assignment never updates df under Copy-on-Write.",
      "Reassign the result, as in df['col'] = df['col'].replace(1, 5), instead of using inplace on a selected column, or the change is lost.",
      "Vectorise or use built-in groupby methods instead of looping over rows, or the code runs far slower.",
      "Check text columns with is_string_dtype() in pandas 3, or a test for object dtype quietly misses them.",
      "Pass validate='one_to_one' to merge when keys should be unique, or the duplicate keys can multiply rows and overflow memory.",
      "Test for missing values with isna(), or the equality checks against NaN and NA give misleading results.",
    ],
  },
  {
    id: "numpy", name: "NumPy", logo: "/images/brands/numpy.svg", version: "2.5", install: "pip install numpy", source: "Source: NumPy documentation",
    tagline: "Fast maths on whole arrays, without writing loops.",
    idea: "NumPy stores numbers in compact arrays and works on all of them at once, which is both faster and shorter than a Python loop.",
    mentalModel: [
      "An array has one data type and a rectangular shape, and its size cannot change.",
      "Slicing gives a view of the same data, not a copy.",
      "Broadcasting lets different shapes work together when sizes match or one of them is 1.",
      "axis names the dimension that gets collapsed in a calculation.",
    ],
    essentials: [
      { name: "np.array", summary: "Creates an array from a list or other sequence.", signature: "np.array([1, 2, 3])" },
      { name: "ndarray.reshape", summary: "Gives the same data a new shape.", signature: "a.reshape(2, 3)" },
      { name: "Broadcasting", summary: "How NumPy combines arrays of different shapes.", signature: "np.ones((3, 3)) + np.arange(3)" },
      { name: "np.where", summary: "Chooses values from two options using a condition.", signature: "np.where(a > 0, a, 0)" },
      { name: "np.random.default_rng", summary: "Creates the recommended random number generator.", signature: "rng = np.random.default_rng(42)" },
    ],
    pitfalls: [
      "Changing a slice changes the original array. Call .copy() when you need separate data.",
      "Incompatible shapes raise a ValueError. Check that sizes match or are 1.",
      "in1d and row_stack no longer appear in the routine lists. Use isin and vstack.",
    ],
  },
  {
    id: "playwright", name: "Playwright", logo: "/images/tech/playwright.png", version: "1.64", install: "npm init playwright@latest", source: "Source: Playwright documentation",
    tagline: "Browser tests that wait for the page, the way a user does.",
    idea: "Playwright drives real browsers to test your app. Locators find elements as a user would, and assertions keep retrying until the page is ready.",
    mentalModel: [
      "Test what users see, not how the code is built.",
      "Locators wait for elements automatically, so tests rarely need manual waits.",
      "Web-first assertions retry until they pass or time out, and must be awaited.",
      "Each test gets its own isolated browser context, with its own storage and cookies.",
    ],
    essentials: [
      { name: "test", summary: "Declares a test and gives it a fresh page.", signature: "test(\"title\", async ({ page }) => { ... })" },
      { name: "page.getByRole", summary: "Finds an element by its role and accessible name.", signature: "page.getByRole(\"button\", { name: \"Save\" })" },
      { name: "toBeVisible", summary: "Waits until an element is visible on the page.", signature: "await expect(locator).toBeVisible()" },
      { name: "page.route", summary: "Intercepts network requests so you can mock them.", signature: "await page.route(\"**/api/*\", handler)" },
      { name: "defineConfig", summary: "Sets browsers, retries, traces and projects for the suite.", signature: "export default defineConfig({ ... })" },
    ],
    pitfalls: [
      "Avoid expect(await x.isVisible()).toBe(true). It checks once and never retries.",
      "Avoid CSS and XPath chains tied to markup. Prefer getByRole and other user-facing locators.",
      "Do not set trace to on in config. Record traces on first retry and debug CI with the trace viewer.",
    ],
  },
  // 2026-12-05: field guides for the technologies added to API Docs that had none (Python, TypeScript, NestJS, DSA).
  {
    id: "python", name: "Python", logo: "/images/tech/python.png", version: "3.15", install: "python -m venv .venv", source: "Source: Python documentation (docs.python.org)",
    tagline: "A readable language with a large standard library.",
    idea: "Python is a general-purpose language that reads almost like plain English. Its standard library covers files, data formats, networking, testing and concurrency, so many tasks need no extra packages.",
    mentalModel: [
      "Everything is an object, and a variable is a name bound to one.",
      "Indentation marks code blocks. There are no braces.",
      "Lists and dicts can change in place. Strings, numbers and tuples cannot.",
      "A module is a file. Importing it runs it once and caches the result.",
    ],
    essentials: [
      { name: "list", summary: "An ordered sequence that grows as you append to it.", signature: "items = [1, 2, 3]" },
      { name: "dict", summary: "Maps keys to values with fast lookup.", signature: "ages = {\"ana\": 31}" },
      { name: "enumerate", summary: "Loops over items together with their index.", signature: "for i, item in enumerate(items): ..." },
      { name: "dataclass", summary: "Writes __init__, __repr__ and comparisons from annotated fields.", signature: "@dataclass\nclass Point:\n    x: int\n    y: int" },
      { name: "asyncio", summary: "Runs many waiting tasks at once with async and await.", signature: "asyncio.run(main())" },
    ],
    pitfalls: [
      "A mutable default argument such as def f(items=[]) is shared between calls. Default to None and create the list inside.",
      "is compares identity, not value. Use == to compare values.",
      "Changing a list while you loop over it skips items. Loop over a copy or build a new list.",
    ],
  },
  {
    id: "typescript", name: "TypeScript", logo: "/images/tech/typescript.png", version: "7.0", install: "npm install -D typescript", source: "Source: TypeScript documentation (typescriptlang.org)",
    tagline: "JavaScript with types checked before your code runs.",
    idea: "TypeScript adds static types to JavaScript. The compiler checks them and then removes them, so what runs is plain JavaScript.",
    mentalModel: [
      "Types are structural: two types with the same shape are compatible, whatever their names.",
      "Types exist only while compiling. None of them is left at runtime.",
      "Inference fills in most types. Annotate function boundaries and public APIs.",
      "tsconfig.json decides how strict the checks are and what JavaScript comes out.",
    ],
    essentials: [
      { name: "Partial", summary: "Makes every property of a type optional.", signature: "Partial<User>" },
      { name: "Pick", summary: "Builds a type from chosen properties of another type.", signature: "Pick<User, \"id\" | \"name\">" },
      { name: "keyof", summary: "Gives the union of a type's property names.", signature: "type Key = keyof User" },
      { name: "satisfies", summary: "Checks a value against a type but keeps the value's own, narrower type.", signature: "const config = { port: 3000 } satisfies Config" },
      { name: "strict", summary: "Turns on the whole family of strict type checks.", signature: "\"compilerOptions\": { \"strict\": true }" },
    ],
    pitfalls: [
      "An as assertion is not checked at runtime. A wrong one hides real bugs.",
      "any turns type checking off for that value and everything it reaches. Prefer unknown and narrow it.",
      "Types do not validate data at runtime. Check outside input, such as API responses, with a schema library.",
    ],
  },
  {
    id: "nestjs", name: "NestJS", logo: "/images/tech/nestjs.png", version: "12", install: "npm i -g @nestjs/cli && nest new my-app", source: "Source: NestJS documentation (docs.nestjs.com)",
    tagline: "Structured Node.js servers built from modules, controllers and providers.",
    idea: "NestJS organises a Node.js back end into modules. Controllers handle requests, providers hold the logic, and dependency injection connects them.",
    mentalModel: [
      "A module groups related controllers and providers. The root module starts the app.",
      "Classes marked @Injectable() are providers: the framework creates them and injects them where needed.",
      "Decorators describe routes, parameters and metadata.",
      "A request passes through middleware, guards, interceptors and pipes before the handler runs.",
    ],
    essentials: [
      { name: "@Module", summary: "Declares a module's controllers, providers, imports and exports.", signature: "@Module({ controllers: [CatsController], providers: [CatsService] })" },
      { name: "@Controller", summary: "Marks a class that handles requests under a route prefix.", signature: "@Controller(\"cats\")" },
      { name: "@Injectable", summary: "Marks a class as a provider the injector can create.", signature: "@Injectable()\nexport class CatsService {}" },
      { name: "ValidationPipe", summary: "Validates and transforms incoming data with class-validator rules.", signature: "app.useGlobalPipes(new ValidationPipe())" },
      { name: "NestFactory", summary: "Creates the application from the root module.", signature: "const app = await NestFactory.create(AppModule)" },
    ],
    pitfalls: [
      "A provider can only be injected where its module lists it, or imports a module that exports it.",
      "Modules that import each other need forwardRef() on both sides.",
      "Injecting @Res() means you must send the response yourself, unless you set passthrough: true.",
    ],
  },
  {
    id: "dsa", name: "DSA", logo: "/images/tech/dsa.svg", install: "Built in: C++ STL, Java (java.util), Python 3 and JavaScript", source: "Source: cppreference.com, the Java SE API docs, the Python documentation and MDN Web Docs",
    tagline: "The built-in structures behind most algorithm problems.",
    idea: "Most algorithm problems need only a few structures: arrays, hash maps, sets, queues and heaps. Python and JavaScript ship all of them, and knowing what each operation costs tells you how fast a solution will be.",
    mentalModel: [
      "Choose the structure by the operation you repeat most: lookup, insert, remove or ordered access.",
      "Hash maps and sets look items up in O(1) on average. Sorted data allows O(log n) binary search.",
      "A heap keeps the smallest item at the front, with O(log n) push and pop.",
      "Big-O describes how cost grows with the input size, not the exact time.",
    ],
    essentials: [
      { name: "deque", summary: "A double-ended queue with O(1) appends and pops at both ends.", signature: "q = deque(); q.append(x); q.popleft()" },
      { name: "heapq.heappush", summary: "Pushes onto a min-heap kept in a plain list, in O(log n).", signature: "heapq.heappush(heap, item)" },
      { name: "bisect.bisect_left", summary: "Binary-searches a sorted list for where a value belongs, in O(log n).", signature: "i = bisect.bisect_left(sorted_list, x)" },
      { name: "Counter", summary: "Counts hashable items in a single pass.", signature: "Counter(\"banana\").most_common(1)" },
      { name: "Map", summary: "A JavaScript key-value map that keeps insertion order and accepts any key type.", signature: "const seen = new Map(); seen.set(key, value)" },
    ],
    pitfalls: [
      "list.pop(0) and list.insert(0, x) are O(n) in Python. Use collections.deque for a queue.",
      "heapq is a min-heap. For a max-heap use its _max functions (Python 3.14 and later) or push negated values.",
      "JavaScript's Array.prototype.sort compares items as strings by default. Pass a comparator: arr.sort((a, b) => a - b).",
    ],
  },
];

/** The core guides, the eight added 2026-12-07 (lib/api-field-guides-more.ts), then the AWS technologies (lib/api-field-guides-aws.ts, 2026-12-02). */
/** The guides added 2026-12-09 for every technology that had only a preview; the landing rail's "Most popular" keeps the core set. */
/**
 * "How it works" and "Watch out", rewritten from each technology's official documentation (user request 2026-12-11): the
 * idea, six to eight "Heading: explanation" steps and five or six "Do this, or what goes wrong" rules per technology, kept
 * in one JSON file by id so every guide format above takes them the same way. Guides not in the file keep their text.
 */
type OfficialText = { idea: string; mentalModel: string[]; pitfalls: string[]; version?: string };
const OFFICIAL = OFFICIAL_TEXT as Record<string, OfficialText>;
const official = (guide: FieldGuide): FieldGuide => {
  const text = OFFICIAL[guide.id];
  return text ? { ...guide, idea: text.idea, mentalModel: text.mentalModel, pitfalls: text.pitfalls, version: text.version ?? guide.version } : guide;
};

export const EXTRA_FIELD_GUIDES: FieldGuide[] = [...EXTRA_FIELD_GUIDES_A, ...EXTRA_FIELD_GUIDES_B].map(official);
export const EXTRA_GUIDE_IDS = new Set(EXTRA_FIELD_GUIDES.map(guide => guide.id));
export const FIELD_GUIDES: FieldGuide[] = [...CORE_GUIDES, LANGFUSE_FIELD_GUIDE, ...MORE_FIELD_GUIDES, ...AWS_FIELD_GUIDES, ...QA_FIELD_GUIDES].map(official).concat(EXTRA_FIELD_GUIDES);

const BY_ID = new Map(FIELD_GUIDES.map(guide => [guide.id, guide]));
export const fieldGuide = (packageId: string) => BY_ID.get(packageId);
