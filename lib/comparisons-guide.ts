/*
 * The "How to choose" notes under each Tech Topics comparison (components/landing-comparisons.tsx): when to reach
 * for each technology (in the order of the comparison's `techs`), the mix-ups learners and candidates most often make,
 * and the one-line answer to give in an interview. Kept to stable, decision-level facts rather than version details,
 * so they stay true as the tools change.
 */
export type ComparisonGuide = {
  /** One point per compared technology, in the order of `Comparison.techs`: when it is the right pick. */
  choose: string[];
  /** Three common mix-ups or mistakes. */
  mixups: string[];
  /** The short answer to give when asked in an interview. */
  answer: string;
};

export const COMPARISON_GUIDES: Record<string, ComparisonGuide> = {
  "langchain-langgraph-langsmith": {
    choose: ["You need models, prompts, tools and retrievers behind one interface, or a ready-made agent in a few lines.", "Your agent needs explicit steps, loops, branching, saved state or a human approval in the middle.", "You need to trace, debug, evaluate and monitor any LLM app, whichever framework built it."],
    mixups: ["Treating them as rivals: they are layers that are often used together.", "Thinking LangSmith only works with LangChain; it traces other frameworks and plain code too.", "Reaching for LangGraph for a single prompt-and-answer call that needs no state."],
    answer: "LangChain builds the parts, LangGraph orchestrates them as a stateful graph, and LangSmith observes and evaluates the result.",
  },
  "redux-zustand-rtk": {
    choose: ["You maintain an existing Redux codebase and need to understand or extend its patterns.", "You start a new Redux app: it is the official, recommended way to write Redux today.", "You want small, hook-based global state with almost no boilerplate and no provider."],
    mixups: ["Writing new code in hand-written Redux instead of Redux Toolkit.", "Putting server data in a global store instead of a data-fetching cache such as RTK Query or TanStack Query.", "Selecting the whole store in Zustand, which re-renders on every change; select only the fields you use."],
    answer: "Redux is the pattern, Redux Toolkit is the modern way to write it, and Zustand is a lighter store for apps that do not need Redux's structure.",
  },
  "nextjs-tanstack": {
    choose: ["You want a full-stack React framework with file routes, Server Components, caching and easy Vercel deployment.", "You want a full-stack framework built on fully type-safe routing, with server functions and less framework magic.", "You only need type-safe client routing and server-state caching inside an existing React app."],
    mixups: ["Comparing TanStack Query with Next.js: Query is a data-fetching library and works inside Next.js too.", "Assuming TanStack Start uses React Server Components the same way Next.js does.", "Picking a framework for a small single-page app that only needs a router."],
    answer: "Next.js is a full framework centred on Server Components; TanStack offers composable, type-safe pieces, with Start as its full-stack framework.",
  },
  "n8n-langchain-langgraph": {
    choose: ["You want to automate work across apps visually, with triggers and hundreds of ready integrations, often without code.", "You are writing an LLM app in code and want standard building blocks for models, tools and retrieval.", "You are writing an agent in code that needs controlled loops, state, retries and human review."],
    mixups: ["Expecting n8n to replace code for complex agent logic; it shines at connecting systems.", "Thinking you must choose one: n8n can call a LangGraph service as one step of a workflow.", "Using LangGraph for a simple scheduled integration that n8n does in minutes."],
    answer: "n8n is visual workflow automation across apps; LangChain and LangGraph are code libraries for building LLM apps and stateful agents.",
  },
  "langflow-langchain": {
    choose: ["You want to prototype LLM flows by dragging components on a canvas and test them quickly.", "You want full control in code, with tests, version control and custom logic in production."],
    mixups: ["Thinking Langflow is unrelated to LangChain: its components were built around LangChain's ideas.", "Shipping a canvas prototype to production without tests or review.", "Assuming visual means limited: Langflow flows can run as APIs and include custom code."],
    answer: "Langflow is a visual builder for LLM flows; LangChain is the code library you use when you need full control.",
  },
  "rag-finetuning-prompting": {
    choose: ["Start here: clear instructions, examples and output format often solve the problem at no extra cost.", "The model needs your private or fresh knowledge, with sources it can cite, without retraining.", "You need a consistent style, format or narrow skill that prompting cannot reliably produce."],
    mixups: ["Fine-tuning to add facts: it teaches behaviour and style; retrieval is the better way to add knowledge.", "Skipping evaluation, so nobody knows whether a change helped.", "Blaming the model when retrieval returns the wrong chunks."],
    answer: "Prompting shapes the request, RAG brings in knowledge at answer time, and fine-tuning changes the model's behaviour; try them in that order.",
  },
  "agent-workflow-chatbot": {
    choose: ["You need conversation: answering questions or guiding a user turn by turn.", "The steps are known in advance and should run the same way each time, with an LLM in some of them.", "The steps are not known in advance: the model must decide which tools to call and when it is done."],
    mixups: ["Calling every chatbot an agent; an agent chooses and uses tools in a loop.", "Using an agent where a fixed workflow would be cheaper, faster and easier to test.", "Giving an agent tools without limits, logging or human approval for risky actions."],
    answer: "A chatbot converses, a workflow follows fixed steps, and an agent decides its own steps with tools until the goal is met.",
  },
  "mcp-a2a-function-calling": {
    choose: ["One app needs its model to call a few of its own functions with structured arguments.", "You want tools and data exposed once, through a standard server, and used by any MCP-capable AI app.", "Separate agents, possibly from different vendors, need to discover each other and hand off tasks."],
    mixups: ["Thinking MCP replaces function calling; MCP tools are still invoked through the model's tool calling.", "Confusing MCP (an agent talking to tools) with A2A (an agent talking to other agents).", "Exposing powerful MCP tools without authentication or permission checks."],
    answer: "Function calling lets a model call your code, MCP standardises how tools are shared with AI apps, and A2A lets agents work with each other.",
  },
  "react-nextjs": {
    choose: ["You need a UI library: a widget, a client-only app, or you are choosing your own router and tooling.", "You need a full web app with routing, server rendering, data fetching, caching and SEO handled for you."],
    mixups: ["Calling Next.js a replacement for React; it is built on React.", "Assuming React alone renders on the server and handles routing.", "Making every component a Client Component in Next.js and losing the server's benefits."],
    answer: "React is the UI library; Next.js is a framework on top of it that adds routing, server rendering and data handling.",
  },
  "server-client-components": {
    choose: ["The component fetches data, uses secrets or heavy libraries, or only displays content: it renders on the server and ships no JavaScript.", "The component needs state, effects, event handlers or browser APIs such as localStorage."],
    mixups: ["Adding \"use client\" at the top of a whole page when only one button needs it.", "Passing functions or other non-serialisable values from a Server to a Client Component.", "Thinking Client Components only run in the browser; they are also pre-rendered on the server."],
    answer: "Server Components run only on the server and send no JavaScript; Client Components add interactivity and hydrate in the browser.",
  },
  "ssr-ssg-isr-ppr": {
    choose: ["Content is the same for everyone and rarely changes: build it once, serve it from the CDN.", "Pages are mostly static but must refresh on a schedule or when data changes.", "Every request needs fresh or personal data, such as a dashboard or a cart.", "One page mixes a static shell with personal or live parts that stream in."],
    mixups: ["Rendering everything on each request when the page rarely changes.", "Forgetting to revalidate after a content change, so ISR pages stay stale.", "Thinking PPR is a separate kind of page: it combines a static shell with dynamic holes on one page."],
    answer: "SSG builds once, ISR rebuilds static pages over time, SSR renders per request, and PPR serves a static shell with dynamic parts streamed in.",
  },
  "javascript-typescript": {
    choose: ["Small scripts, quick prototypes or places where you cannot add a build or type-check step.", "Anything that will grow or be shared: types catch mistakes early and make refactoring safe."],
    mixups: ["Thinking TypeScript checks data at runtime; types are erased, so validate input with Zod or similar.", "Overusing any, which turns the type checker off.", "Assuming TypeScript makes code faster; it compiles to the same JavaScript."],
    answer: "TypeScript is JavaScript with static types checked before running; at runtime it is plain JavaScript.",
  },
  "node-express-nestjs": {
    choose: ["You need the JavaScript runtime itself: scripts, CLIs, or the base for any server framework.", "You want a small, flexible HTTP server or API with middleware and few rules.", "You are building a large team API that benefits from modules, dependency injection and TypeScript structure."],
    mixups: ["Comparing Node.js with Express as if they were alternatives; Express runs on Node.js.", "Choosing NestJS for a tiny service where its structure is overhead.", "Leaving structure and validation to chance in a growing Express app."],
    answer: "Node.js runs JavaScript on the server, Express is a minimal web framework on it, and NestJS is a structured framework, often built on Express.",
  },
  "rest-graphql": {
    choose: ["Simple, resource-shaped APIs, public APIs and anything that benefits from plain HTTP caching.", "Many clients need different shapes of related data, and you want one typed endpoint to fetch it in a single request."],
    mixups: ["Thinking GraphQL is always faster; a poorly written resolver can cause N+1 database queries.", "Forgetting that caching GraphQL is harder than caching REST GET requests.", "Exposing a GraphQL schema without depth or cost limits."],
    answer: "REST exposes resources at many URLs; GraphQL exposes one typed schema where the client asks for exactly the fields it needs.",
  },
  "fastapi-express": {
    choose: ["Your team or ML code is in Python, and you want type-hint validation and automatic API docs.", "Your team and frontend are in JavaScript or TypeScript, and you want a minimal, familiar server."],
    mixups: ["Assuming Express validates request bodies; it needs a library such as Zod.", "Blocking FastAPI's event loop with slow synchronous calls inside async routes.", "Choosing by benchmarks alone rather than by the language your team and libraries use."],
    answer: "FastAPI is a Python framework that validates with type hints and documents itself; Express is a minimal Node.js framework.",
  },
  "zod-pydantic": {
    choose: ["You validate data in TypeScript, and want the static type inferred from the same schema.", "You validate and parse data in Python, in FastAPI models, settings or LLM structured output."],
    mixups: ["Relying on TypeScript or Python type hints alone for data from outside the program.", "Using parse when you meant safeParse (Zod) and letting exceptions escape.", "Forgetting that Pydantic converts values (such as \"1\" to 1) unless strict mode is on."],
    answer: "Both validate data at runtime from a schema: Zod in TypeScript, Pydantic in Python.",
  },
  "jest-vitest": {
    choose: ["An established project or React Native app with a large Jest setup that works.", "A Vite or modern ESM/TypeScript project that wants fast runs and the same config as the app."],
    mixups: ["Thinking moving means rewriting tests: Vitest's API is largely Jest-compatible.", "Fighting ESM and TypeScript transforms in Jest when Vitest handles them natively.", "Comparing them on speed alone and ignoring existing tooling."],
    answer: "Both are JavaScript test runners with similar APIs; Vitest is built on Vite and handles ESM and TypeScript natively.",
  },
  "playwright-cypress": {
    choose: ["You need Chromium, Firefox and WebKit, several tabs or origins, and fast parallel runs in CI.", "You want an interactive runner with time-travel debugging, mainly for one web app in Chromium-family browsers."],
    mixups: ["Adding fixed waits; both wait for elements on their own.", "Choosing selectors by CSS classes instead of roles and labels.", "Testing everything end to end when a unit or component test would do."],
    answer: "Both test web apps in real browsers; Playwright covers more browsers and contexts, while Cypress is known for its interactive debugging.",
  },
  "unit-integration-e2e": {
    choose: ["Checking one function or component's logic quickly and in isolation.", "Checking that parts work together: a route with its database, or a component with its data layer.", "Checking a critical user journey, such as sign-up or checkout, through the real UI."],
    mixups: ["Many slow end-to-end tests and few unit tests, an \"ice-cream cone\" that is slow and flaky.", "Mocking so much that a test no longer checks real behaviour.", "Counting coverage instead of asking whether the important paths are tested."],
    answer: "Unit tests check one piece, integration tests check pieces together, and end-to-end tests check a full user journey; keep many fast ones and few slow ones.",
  },
  "tanstack-query-rtk-query": {
    choose: ["You fetch server data in any React app, with or without Redux, and want flexible caching.", "Your app already uses Redux Toolkit and you want server data in the same store and DevTools."],
    mixups: ["Copying fetched data into local state and losing the cache's updates.", "Getting invalidation wrong: query keys in TanStack Query, tags in RTK Query.", "Adding Redux only to use RTK Query."],
    answer: "Both cache server data and handle loading, refetching and invalidation; RTK Query lives in Redux, TanStack Query stands alone.",
  },
  "context-zustand-redux": {
    choose: ["Passing values that rarely change, such as theme, locale or the signed-in user, down the tree.", "Shared client state that changes often, with minimal setup and selective re-renders.", "A large app that needs strict, traceable updates, middleware and strong DevTools."],
    mixups: ["Using Context as a store for fast-changing state, re-rendering every consumer.", "Keeping server data in any of these instead of a data-fetching cache.", "Reaching for global state for something only one component uses."],
    answer: "Context passes values down the tree, Zustand is a light store, and Redux is a structured store for large apps.",
  },
  "sql-nosql": {
    choose: ["Related data, transactions and flexible queries; PostgreSQL also stores JSON when you need it.", "Very large scale on known access patterns, or flexible documents, key-value or wide-column data."],
    mixups: ["Choosing NoSQL to avoid designing a schema; the schema then lives in your code.", "Assuming SQL cannot scale; modern Postgres scales far with indexes and replicas.", "Modelling relational data in a document store and joining it by hand."],
    answer: "SQL databases store related tables with a fixed schema and strong transactions; NoSQL databases trade some of that for flexible models and scale-out.",
  },
  "prisma-drizzle-mongoose": {
    choose: ["You want a schema file, generated client, migrations and a high-level query API.", "You want SQL-like TypeScript queries, a small footprint and good fit for serverless and edge."],
    mixups: ["Thinking an ORM removes the need to understand SQL and indexes.", "Running migrations by hand in production instead of through the tool.", "Creating a new client per request in serverless and running out of connections."],
    answer: "Both are type-safe TypeScript ORMs; Prisma generates a client from its schema, while Drizzle stays close to SQL with schemas written in TypeScript.",
  },
  "redis-postgres-cache": {
    choose: ["Fast, short-lived data in memory: caching, sessions, rate limits, queues and leaderboards.", "The durable source of truth, with relations, transactions and rich queries."],
    mixups: ["Using Redis as the only copy of important data without persistence configured.", "Caching without an expiry or invalidation plan, so users see stale data.", "Adding a cache before indexing and checking the slow query."],
    answer: "Redis is an in-memory store for speed; PostgreSQL is the durable database. Use Redis in front of Postgres, not instead of it.",
  },
  "supabase-neon-firebase": {
    choose: ["You want Postgres with auth, storage, realtime and row-level security in one platform.", "You only need serverless Postgres, with branching per preview and scale to zero.", "You want a Google-backed NoSQL backend with strong mobile SDKs and offline sync."],
    mixups: ["Comparing Neon with Supabase as equals: Neon is the database, Supabase is a full backend.", "Leaving Supabase tables open by forgetting row-level security.", "Choosing Firebase for heavily relational data and fighting its query model."],
    answer: "Supabase is a Postgres backend platform, Neon is serverless Postgres, and Firebase is a NoSQL backend from Google.",
  },
  "clerk-authjs-betterauth": {
    choose: ["You want hosted sign-in, user management and ready UI with the least work, and accept a paid service.", "You want free, open-source auth inside your Next.js app with OAuth providers and your own database.", "You want open-source, TypeScript-first auth you own, with plugins for 2FA, organisations and more."],
    mixups: ["Writing your own password hashing and sessions instead of using a library.", "Checking auth only in middleware and not in the server actions and routes themselves.", "Forgetting the cost of moving users if you leave a hosted provider."],
    answer: "Clerk is hosted auth as a service, while Auth.js and Better Auth are open-source libraries you run yourself.",
  },
  "lambda-ec2-ecs": {
    choose: ["Short, event-driven tasks with spiky traffic: pay per request, no servers to run.", "Full control of the machine, long-running or special workloads, and steady high use.", "Containerised services you want AWS to schedule, scale and restart, on EC2 or Fargate."],
    mixups: ["Running long jobs in Lambda and hitting its 15-minute limit.", "Leaving EC2 instances running unused and paying for idle capacity.", "Thinking ECS needs servers you manage; with Fargate it does not."],
    answer: "Lambda runs functions on demand, EC2 gives you virtual servers, and ECS runs containers for you.",
  },
  "docker-kubernetes": {
    choose: ["Packaging an app with everything it needs so it runs the same everywhere.", "Running many containers across many machines with scaling, self-healing and rolling updates."],
    mixups: ["Treating them as alternatives; Kubernetes runs containers built with Docker.", "Adopting Kubernetes for one small app that a managed platform would run more simply.", "Storing data inside a container that disappears when it restarts."],
    answer: "Docker builds and runs containers; Kubernetes orchestrates many containers across a cluster.",
  },
  "git-github-actions": {
    choose: ["Tracking every change to your code locally, with branches and history.", "Hosting repositories online for pull requests, reviews, issues and collaboration.", "Automating tests, builds and deploys whenever code is pushed or a pull request opens."],
    mixups: ["Calling Git and GitHub the same thing; Git works without GitHub.", "Committing secrets into a repository or a workflow file.", "Running every job on every push instead of filtering by path or branch."],
    answer: "Git is version control, GitHub hosts Git repositories for collaboration, and GitHub Actions runs automation on them.",
  },
  "git-merge-rebase": {
    choose: ["Combining shared branches while keeping the true history, including when work happened in parallel.", "Tidying your own local branch onto the latest main before opening a pull request, for a straight history."],
    mixups: ["Rebasing a branch others have pulled, which rewrites history they depend on.", "Thinking rebase loses work; it replays your commits on a new base.", "Not knowing about git rebase --abort when a rebase goes wrong."],
    answer: "Merge joins histories with a merge commit; rebase replays commits on a new base for a linear history. Never rebase shared branches.",
  },
  "monolith-microservices": {
    choose: ["New products and small teams: one codebase is faster to build, test and deploy.", "Large organisations where teams need to deploy and scale parts independently."],
    mixups: ["Starting with microservices before the boundaries of the domain are clear.", "Splitting services but sharing one database, a \"distributed monolith\".", "Forgetting the cost of network calls, tracing and deployments that microservices add."],
    answer: "A monolith is one deployable app; microservices split it into independently deployed services. Start with a well-structured monolith.",
  },
  "sqs-sns-kafka": {
    choose: ["Work items that one consumer processes, with retries and dead-letter queues.", "One event that must reach many subscribers at once: queues, functions, email or SMS.", "High-volume event streams kept for replay, read by many consumers in order per partition."],
    mixups: ["Expecting SNS to keep messages; it pushes and does not store them for later.", "Assuming SQS standard queues keep order or deliver once; use FIFO queues when that matters.", "Adopting Kafka when a managed queue would meet the need with far less operation work."],
    answer: "SQS is a queue for one consumer, SNS fans a message out to many, and Kafka is a durable, replayable event log.",
  },
  "inngest-queues-cron": {
    choose: ["Running a task at fixed times, such as a nightly report or cleanup.", "Spreading background work across workers with retries, for example sending emails or resizing images.", "Durable, multi-step background functions with retries, waits and events, without running queue infrastructure."],
    mixups: ["Doing slow work inside a web request instead of handing it to a queue.", "Writing jobs that are unsafe to retry; make them idempotent.", "Expecting a serverless cron to run longer than the function's time limit."],
    answer: "Cron runs on a schedule, a queue runs background jobs with workers, and Inngest runs durable, event-driven steps for you.",
  },
  "python-javascript": {
    choose: ["Data, machine learning, AI, scripting and automation, where its libraries lead.", "Anything in the browser, and full-stack web apps with one language on both sides."],
    mixups: ["Assuming Python cannot do web or JavaScript cannot do data; both can, with different strengths.", "Mixing up their async models: asyncio and the JavaScript event loop behave differently.", "Choosing by syntax rather than by the libraries the project needs."],
    answer: "Python leads in data and AI; JavaScript runs the web, in the browser and on servers with Node.js.",
  },
  "pandas-polars-numpy": {
    choose: ["Fast maths on arrays and matrices: the base layer for scientific Python and ML.", "Exploring and cleaning tabular data, with the widest ecosystem and examples.", "Large tables where speed and memory matter, with lazy, multi-core queries."],
    mixups: ["Looping over rows in Python instead of using vectorised operations.", "Assuming Polars accepts pandas code unchanged; its API is different.", "Loading a file bigger than memory instead of using lazy or chunked reading."],
    answer: "NumPy works on numeric arrays, pandas on labelled tables, and Polars on tables too, faster and with lazy evaluation.",
  },
  "pytorch-tensorflow": {
    choose: ["Research and most new models: Pythonic, easy to debug, and the default in the open-model ecosystem.", "Existing TensorFlow systems, mobile or browser deployment, and Keras's simple high-level API."],
    mixups: ["Thinking Keras is only TensorFlow; Keras 3 can also run on PyTorch and JAX.", "Choosing on speed claims instead of ecosystem and deployment needs.", "Forgetting to switch to evaluation mode, or to disable gradients, during inference."],
    answer: "Both are deep-learning frameworks; PyTorch leads in research and new models, while TensorFlow with Keras is strong in production and deployment tooling.",
  },
  "vercel-ai-sdk-langchain": {
    choose: ["TypeScript apps, especially React and Next.js, that need streaming chat UI, tools and structured output.", "Complex chains, retrieval and agents, with many integrations, in Python or JavaScript, plus LangGraph and LangSmith."],
    mixups: ["Thinking you must choose one; they can be used together in one app.", "Running tool loops without a step limit, which can loop and burn tokens.", "Picking by popularity rather than by your language and how much orchestration you need."],
    answer: "The Vercel AI SDK is a light TypeScript toolkit for AI features in web apps; LangChain is a broader framework for chains, retrieval and agents.",
  },
};
