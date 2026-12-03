import "server-only";

/*
 * Core features of each API Studio deep dive (user request 2026-12-03: "Core features in pointwise"), four or five
 * short points per API, written from the same official documentation as the rest of the deep dive. Kept beside the
 * content and merged in by ./content.ts, so a locked deep dive (lib/server/api-studio-access.ts) never carries them.
 */
export const STUDIO_FEATURES: Record<string, Record<string, string[]>> = {
  langchain: {
    create_agent: [
      "Builds a production-ready agent loop: the model reasons, calls tools, reads their results and repeats until it answers.",
      "Takes a model as a \"provider:model\" string or a chat model instance, and tools as plain functions or @tool objects.",
      "A system prompt, structured output (response_format) and middleware shape every step without a custom graph.",
      "Runs on LangGraph, so checkpointers give it memory, human-in-the-loop interrupts and streaming out of the box.",
    ],
    init_chat_model: [
      "One function opens a chat model from any supported provider by name, such as \"openai:gpt-5\" or \"anthropic:claude-sonnet-5-5\".",
      "Infers the provider from well-known model names, or takes it explicitly with model_provider.",
      "Passes common settings (temperature, max_tokens, timeout, max_retries) through to the provider class.",
      "configurable_fields lets you switch model or provider per call at runtime, without rebuilding the chain.",
    ],
  },
  langgraph: {
    StateGraph: [
      "Models an application as a graph of nodes (functions) that read and update one shared, typed state.",
      "Reducers such as add_messages decide how each node's update merges into the state.",
      "Normal and conditional edges express sequences, branches and loops, from START to END.",
      "compile() adds checkpointing, streaming, interrupts and time travel to the finished graph.",
    ],
    interrupt: [
      "Pauses a running graph inside a node and hands a value to the caller, such as a draft to approve.",
      "The graph's state is saved by the checkpointer, so the pause can last seconds or days.",
      "Resumes with Command(resume=...), and that value becomes interrupt()'s return value.",
      "Builds human-in-the-loop steps: approvals, edits to tool calls and answers to follow-up questions.",
    ],
  },
  langsmith: {
    traceable: [
      "A decorator that records each call of a function as a run in LangSmith: inputs, outputs, errors and timing.",
      "Nested traceable calls become a tree, so a whole pipeline appears as one trace with its steps.",
      "run_type, name, tags and metadata label runs for filtering and dashboards.",
      "Works with sync and async functions and generators, and turns on with the LANGSMITH_TRACING environment variable.",
    ],
    evaluate: [
      "Runs your application over every example in a LangSmith dataset and scores each result.",
      "Evaluators can be plain functions, LLM-as-judge checks or built-in scorers, and each one returns a score and a comment.",
      "Each run becomes a named experiment, so versions can be compared side by side in the UI.",
      "max_concurrency, repetitions and summary evaluators cover fast, repeatable and aggregate checks.",
    ],
  },
  langflow: {
    "POST /api/v1/run/{flow_id}": [
      "Runs a saved Langflow flow over HTTP from any language or backend.",
      "Sends the user's message as input_value, with input_type and output_type choosing the chat or text ends.",
      "tweaks override any component's settings for a single request without editing the flow.",
      "Supports session_id for conversation memory and stream=true for token-by-token responses.",
    ],
    Component: [
      "The base class for custom Langflow components written in Python.",
      "Declares the fields shown in the visual editor with typed inputs (MessageTextInput, IntInput, DropdownInput and others).",
      "outputs map each output port to a method that returns Data, Message or a DataFrame.",
      "Loads from a folder set by LANGFLOW_COMPONENTS_PATH and appears in the sidebar next to the built-in components.",
    ],
  },
  nextjs: {
    "use cache": [
      "Caches the result of a function, component or whole file, with the arguments as part of the cache key.",
      "cacheLife sets how long an entry is fresh, revalidates in the background and expires.",
      "cacheTag labels entries so updateTag or revalidateTag can expire them on demand.",
      "With cacheComponents, cached parts are prerendered into the static shell while dynamic parts stream in.",
    ],
    proxy: [
      "Runs before a request is completed, on every matched route (formerly called middleware).",
      "Can redirect, rewrite, set headers and cookies, or answer directly with a NextResponse.",
      "config.matcher limits it to the paths that need it, so static files and images skip it.",
      "Suited to quick checks such as locale detection, A/B buckets and optimistic auth redirects, not heavy data work.",
    ],
  },
  react: {
    useActionState: [
      "Wraps an action function and keeps the state it returns between submissions.",
      "Returns [state, formAction, isPending], so a form can show results, errors and a pending state.",
      "The action receives the previous state and the submitted FormData, and works with Server Functions.",
      "Forms submitted through it work before JavaScript loads when used with a Server Function and a permalink.",
    ],
    use: [
      "Reads the value of a Promise or a Context during render.",
      "Suspends the component while the promise is pending, so the nearest Suspense boundary shows its fallback.",
      "Unlike other Hooks, it can be called inside conditions and loops.",
      "Pairs with a Server Component that starts a fetch and passes the promise down, streaming the data to the client.",
    ],
  },
  zustand: {
    create: [
      "Creates a store hook from one function that returns the initial state and the actions that change it.",
      "Components subscribe with selectors and re-render only when the selected slice changes.",
      "set merges updates shallowly, and get reads the current state inside actions.",
      "Needs no provider; the store can also be read and changed outside React with getState and setState.",
    ],
    persist: [
      "A middleware that saves the store to storage and restores it when the app loads.",
      "Uses localStorage by default, or any storage through createJSONStorage (sessionStorage, AsyncStorage, IndexedDB).",
      "partialize chooses which fields to save; version and migrate upgrade data saved by older versions.",
      "skipHydration and rehydrate() control when saved data loads, which avoids hydration mismatches in server-rendered apps.",
    ],
  },
  tanstack: {
    useQuery: [
      "Fetches, caches and shares server data under a queryKey.",
      "Returns data, error and status flags (isPending, isError, isFetching) for every state of the request.",
      "Refetches stale data on focus, on reconnect and on an interval, governed by staleTime and gcTime.",
      "Deduplicates identical requests and retries failures with backoff by default.",
    ],
    useMutation: [
      "Runs create, update and delete requests with mutate or mutateAsync.",
      "Tracks the request with isPending, isError, isSuccess and the returned data.",
      "onMutate, onError, onSuccess and onSettled handle optimistic updates and rollbacks.",
      "Usually ends by invalidating related queries, so lists refetch fresh data.",
    ],
  },
  playwright: {
    "page.getByRole": [
      "Finds elements the way assistive technology does: by ARIA role and accessible name.",
      "The recommended locator: it survives markup and class name changes and checks accessibility as it goes.",
      "Options such as name, exact, checked, pressed, expanded and level narrow the match.",
      "Returns a Locator that auto-waits and retries, so actions and assertions avoid flaky timing.",
    ],
    "page.route": [
      "Intercepts network requests that match a URL pattern, glob or predicate.",
      "route.fulfill mocks a response, route.abort blocks one, and route.continue lets it through with changes.",
      "route.fetch calls the real server, so a test can modify a live response before the page sees it.",
      "Makes tests fast and repeatable by removing slow or unstable back ends.",
    ],
  },
  fastapi: {
    "@app.get": [
      "Declares a GET path operation; the decorated function handles requests to that path.",
      "Path and query parameters are read from the function's type hints, validated and converted automatically.",
      "response_model filters and documents the response, and invalid input returns a clear 422 error.",
      "Every route appears in the interactive OpenAPI docs at /docs, with summary, tags and status codes.",
    ],
    Depends: [
      "Declares a dependency: a function whose result FastAPI computes and passes into your path operation.",
      "Shares logic such as database sessions, authentication and pagination across many routes.",
      "Dependencies can depend on others, and results are cached once per request by default.",
      "yield dependencies run cleanup after the response, and app.dependency_overrides swaps them out in tests.",
    ],
  },
  pydantic: {
    BaseModel: [
      "Defines data with Python type hints, then validates and converts input when a model is created.",
      "Gives clear ValidationError messages that list each failing field and the reason.",
      "model_dump and model_dump_json serialize models; model_validate and model_validate_json parse input.",
      "model_config controls strictness, extra fields, aliases and immutability, and model_json_schema exports a JSON Schema.",
    ],
    field_validator: [
      "Adds custom validation or normalisation to one or more fields of a model.",
      "mode=\"after\" (the default) runs on the parsed value; \"before\" sees raw input; \"wrap\" surrounds the built-in validator.",
      "Defined as a classmethod that returns the value to keep or raises ValueError to reject it.",
      "ValidationInfo gives access to already validated fields and context for cross-field rules.",
    ],
  },
  pandas: {
    "df.groupby": [
      "Splits a DataFrame into groups by one or more keys, applies a function and combines the results.",
      "agg with named aggregations computes several summaries in one pass, for example sum, mean and count.",
      "transform returns a result aligned to the original rows, for example each row's share of its group total.",
      "Options such as as_index, dropna, sort and observed control the shape and speed of the output.",
    ],
    "pd.merge": [
      "Joins two DataFrames on columns or indexes, like a SQL join.",
      "how chooses inner, left, right, outer or cross joins.",
      "validate checks one-to-one or many-to-one keys, and indicator shows where each row came from.",
      "suffixes keeps overlapping column names apart in the result.",
    ],
  },
  numpy: {
    "np.where": [
      "Chooses values element by element: from x where the condition is True, from y where it is False.",
      "Works on whole arrays without Python loops, so it is much faster than an if inside a loop.",
      "Broadcasts scalars and arrays of different shapes to one result shape.",
      "Called with only a condition, it returns the indices of the True elements, like np.nonzero.",
    ],
    "np.random.default_rng": [
      "Creates a Generator, NumPy's recommended random number API (in place of the legacy np.random functions).",
      "A seed makes results reproducible; with no seed, fresh entropy comes from the operating system.",
      "Methods include integers, random, normal, choice, shuffle and permutation, all vectorised.",
      "spawn() gives independent child generators for parallel work without overlapping streams.",
    ],
  },
};
