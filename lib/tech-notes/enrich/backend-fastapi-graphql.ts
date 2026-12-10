import type { EnrichPack } from "./source";

/** FastAPI and GraphQL: in-depth study notes for every syllabus topic (user request 2026-12-10). */
const pack: EnrichPack = {
  fastapi: {
    "Path operations, parameters and models": {
      n: [
        ["Path operations", ["A decorated function per method and path: @app.get(\"/items/{item_id}\").", "Type hints drive parsing, validation and the OpenAPI docs at /docs and /redoc."]],
        ["Where parameters come from", ["Names in the path are path parameters; other simple types are query parameters.", "A Pydantic model parameter is the JSON body.", "Use Path, Query, Body, Header and Cookie (often with Annotated) for extra rules."]],
        ["Responses", ["response_model (or the return type) filters and documents the output.", "status_code sets the success code, such as 201 for creation."]],
      ],
      tip: ["Use separate input and output models so internal fields (password hashes) never leak.", "Prefer Annotated[int, Query(ge=1)] for reusable parameter rules.", "Return 201 with the created resource for POST."],
      q: [["How do you stop a password hash from appearing in a response?", "Declare a response model (or return type) without that field, such as UserOut; FastAPI filters the output to that model.", "basic"]],
    },
    "Dependencies, auth and async": {
      n: [
        ["Dependency injection", ["Depends(fn) runs fn before the endpoint and passes its result in; dependencies can depend on others.", "Dependencies with yield run cleanup after the response (close a session).", "Results are cached per request when the same dependency is used twice."]],
        ["Auth", ["OAuth2PasswordBearer extracts a bearer token; a get_current_user dependency decodes it and loads the user.", "Security scopes or role checks build on that dependency."]],
        ["def or async def", ["async def runs on the event loop: use it with async libraries (httpx, async drivers).", "def runs in a thread pool: use it for blocking libraries.", "Never call blocking I/O inside async def; it stalls every request."]],
      ],
      tip: ["Use Annotated aliases such as CurrentUser = Annotated[User, Depends(get_current_user)].", "Override dependencies in tests with app.dependency_overrides.", "Keep dependencies small and composable."],
      q: [["What happens if you call requests.get inside an async def endpoint?", "It blocks the event loop thread, so all other requests wait until it returns; use httpx.AsyncClient or make the endpoint def.", "mid"]],
    },
    "Routers and project structure": {
      n: [
        ["APIRouter", ["Split endpoints by feature into routers: router = APIRouter(prefix=\"/users\", tags=[\"users\"]).", "app.include_router(router) mounts them; routers can carry shared dependencies."]],
        ["A common layout", ["app/main.py creates the app; app/routers/ for endpoints; app/models/ or schemas/ for Pydantic models; app/services/ for business logic; app/db/ for data access.", "core/config.py for settings with pydantic-settings."]],
        ["Lifespan", ["A lifespan context manager opens and closes resources (database pools, clients) at start-up and shutdown."]],
      ],
      tip: ["Keep endpoints thin; call services that are easy to test.", "Group by feature, not by file type, when the app grows.", "Version the API with a prefix (/v1) from the start."],
      c: [["Routers and lifespan", "python", `from contextlib import asynccontextmanager
from fastapi import FastAPI
from app.routers import users, orders

@asynccontextmanager
async def lifespan(app: FastAPI):
    await db.connect()          # start-up
    yield
    await db.disconnect()       # shutdown

app = FastAPI(lifespan=lifespan)
app.include_router(users.router, prefix="/v1")
app.include_router(orders.router, prefix="/v1")`]],
      m: [["What does APIRouter help with?", ["Running async code", "Splitting endpoints into modules with shared prefixes and dependencies", "Validating models", "Deploying"], 1, "Routers group related endpoints and are included in the app."],
        ["Where should a database pool be opened?", ["Inside every endpoint", "In the lifespan handler", "In a Pydantic model", "At import time in each router"], 1, "Lifespan runs once at start-up and shutdown."]],
      q: [["How do you apply authentication to every endpoint in a router?", "Pass dependencies=[Depends(get_current_user)] to the APIRouter (or include_router), so each route runs it.", "mid"]],
    },
    "Error handling and validation errors": {
      n: [
        ["HTTPException", ["raise HTTPException(status_code=404, detail=\"Item not found\") returns that status and JSON.", "Add headers when needed, such as WWW-Authenticate for 401."]],
        ["Validation errors", ["Invalid input returns 422 with a list of errors (location, message, type).", "Override with @app.exception_handler(RequestValidationError) for a custom format."]],
        ["Domain errors", ["Raise your own exceptions in services and map them to responses with exception handlers.", "Keep a consistent error body: code, message and details."]],
      ],
      tip: ["Do not leak internal exception messages to clients.", "Log unexpected errors with a request id.", "Document error responses with responses= in the decorator."],
      c: [["Domain errors mapped to responses", "python", `class NotFound(Exception):
    def __init__(self, what: str): self.what = what

@app.exception_handler(NotFound)
async def not_found_handler(request: Request, exc: NotFound):
    return JSONResponse(status_code=404, content={"code": "not_found", "message": f"{exc.what} not found"})

@app.exception_handler(RequestValidationError)
async def validation_handler(request: Request, exc: RequestValidationError):
    return JSONResponse(status_code=422, content={"code": "invalid", "details": exc.errors()})`]],
      m: [["What status does FastAPI return for a body that fails validation?", ["400", "422", "500", "404"], 1, "Unprocessable Content (422) with the list of errors."],
        ["How do you turn a custom exception into a 404 response?", ["Return None", "Register an exception handler for it", "Use a middleware only", "Raise ValueError"], 1, "app.exception_handler maps the exception type to a response."]],
      q: [["Why keep domain exceptions separate from HTTPException?", "Services stay independent of HTTP (reusable in jobs and CLIs), and one handler decides how each domain error maps to a status code.", "senior"]],
    },
    "Background tasks, middleware and deployment": {
      n: [
        ["BackgroundTasks", ["Add a BackgroundTasks parameter and call add_task(fn, args): it runs after the response is sent.", "Good for small jobs (an email); use a queue (Celery, RQ, ARQ) for heavy or must-not-lose work."]],
        ["Middleware", ["@app.middleware(\"http\") or add_middleware for CORS, GZip, timing and request ids.", "Middleware wraps every request, so keep it fast."]],
        ["Deployment", ["Run with fastapi run or uvicorn; several workers (--workers) or several containers behind a load balancer.", "Put a proxy in front for TLS; set --proxy-headers when behind one."]],
      ],
      tip: ["Background tasks die with the process; use a queue for anything important.", "Configure CORS with explicit origins in production.", "Add health and readiness endpoints for the orchestrator."],
      q: [["BackgroundTasks or Celery for sending invoices?", "Celery (or another queue): invoices must not be lost on a restart and may need retries; BackgroundTasks run in the web process with no persistence.", "mid"]],
    },
    "Databases with SQLAlchemy and SQLModel": {
      n: [
        ["Session per request", ["A dependency creates a session, yields it to the endpoint and closes it afterwards.", "Commit in the service or endpoint after successful writes; roll back on errors."]],
        ["Sync or async", ["SQLAlchemy 2.0 supports both; async needs an async driver (asyncpg) and AsyncSession.", "Do not mix sync sessions into async endpoints."]],
        ["SQLModel", ["Combines SQLAlchemy tables and Pydantic models in one class, from the FastAPI author.", "Keep separate read and create models to control what is exposed."]],
        ["Migrations", ["Use Alembic to version schema changes; run them as a deployment step."]],
      ],
      tip: ["Avoid N+1 queries: use selectinload or joinedload for relationships.", "Use a connection pool size that matches your workers.", "Never build SQL strings from input."],
      c: [["A session dependency", "python", `from typing import Annotated
from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine

engine = create_async_engine(settings.database_url, pool_size=10)
SessionLocal = async_sessionmaker(engine, expire_on_commit=False)

async def get_session():
    async with SessionLocal() as session:
        yield session                       # closed automatically after the response

DbSession = Annotated[AsyncSession, Depends(get_session)]

@app.get("/users/{user_id}")
async def read_user(user_id: int, db: DbSession):
    return await db.get(User, user_id)`]],
      m: [["Why use a dependency with yield for the database session?", ["It is faster", "The session is created per request and closed after it", "It enables caching", "It is required by Pydantic"], 1, "Code after yield runs once the response is done, so sessions never leak."],
        ["Which tool versions database schema changes?", ["Uvicorn", "Alembic", "Pydantic", "Starlette"], 1, "Alembic creates and applies migration scripts."]],
      q: [["How do you avoid N+1 queries when returning users with their orders?", "Load the relationship eagerly with selectinload(User.orders) in the query so all orders come in one extra query instead of one per user.", "mid"]],
    },
    "WebSockets and streaming responses": {
      n: [
        ["WebSockets", ["@app.websocket(\"/ws\") with await websocket.accept(), receive_text and send_text.", "Handle WebSocketDisconnect; track connections to broadcast.", "Across several servers, broadcast through Redis pub/sub or a broker."]],
        ["StreamingResponse", ["Return a StreamingResponse over a generator to send data as it is produced.", "Server-sent events (text/event-stream) suit one-way streams such as LLM tokens."]],
        ["Choosing", ["SSE for server-to-client updates over plain HTTP; WebSockets for two-way, low-latency messaging."]],
      ],
      tip: ["Authenticate WebSocket connections (token in the first message or a cookie).", "Send heartbeats and handle reconnects on the client.", "Set proxy timeouts high enough for long streams."],
      c: [["Streaming tokens with SSE", "python", `from fastapi.responses import StreamingResponse

@app.post("/chat")
async def chat(body: ChatIn):
    async def events():
        async for token in llm.stream(body.messages):
            yield f"data: {json.dumps({'token': token})}\\n\\n"
        yield "data: [DONE]\\n\\n"
    return StreamingResponse(events(), media_type="text/event-stream")`]],
      m: [["Which fits streaming LLM tokens to a browser?", ["A single JSON response", "Server-sent events with StreamingResponse", "Polling every second", "BackgroundTasks"], 1, "SSE streams text chunks over HTTP as they are generated."],
        ["How do you broadcast WebSocket messages across several app instances?", ["A Python list", "A shared pub/sub such as Redis", "Global variables", "Cookies"], 1, "Each instance only knows its own connections."]],
      q: [["How do you authenticate a WebSocket connection?", "Browsers cannot set headers on WebSockets, so use a session cookie or send a short-lived token in the query or first message, verify it before accepting, and close with a policy code on failure.", "senior"]],
    },
  },

  graphql: {
    "Schema, types, queries and mutations": {
      n: [
        ["The schema", ["A typed contract: object types, scalars (ID, String, Int, Float, Boolean), enums, inputs, interfaces and unions.", "! marks non-null; [Post!]! is a non-null list of non-null posts."]],
        ["Operations", ["Queries read, mutations write, subscriptions stream.", "Clients ask for exactly the fields they need, in one request."]],
        ["Variables and fragments", ["Pass values with variables ($id: ID!) instead of string-building queries.", "Fragments reuse field selections across queries and components."]],
      ],
      tip: ["Design the schema around client needs, not database tables.", "Use input types for mutation arguments.", "Name operations; it helps logging and persisted queries."],
      q: [["What does [String!] mean compared with [String]!?", "[String!] may be null but contains no null items; [String]! is always a list but items may be null.", "mid"]],
    },
    "Errors, nullability and schema design": {
      n: [
        ["How errors work", ["A response can contain both data and an errors array; a failing nullable field becomes null.", "A failing non-null field nulls its parent, bubbling up to the nearest nullable field."]],
        ["Nullability choices", ["Make fields nullable where failure is possible (remote data), so one failure does not blank the whole response.", "Make arguments and inputs non-null when they are required."]],
        ["Errors as data", ["Return payload types from mutations: { user, errors: [UserError] } or a union of success and error types.", "Clients then handle expected failures (validation, not found) with full types."]],
        ["Evolving a schema", ["Add fields freely; deprecate with @deprecated(reason:) instead of removing."]],
      ],
      tip: ["Do not expose internal error messages; use error codes in extensions.", "Avoid generic names like data or info in payloads.", "Track field usage before removing deprecated fields."],
      c: [["A mutation payload with typed errors", "text", `type Mutation {
  createUser(input: CreateUserInput!): CreateUserPayload!
}

input CreateUserInput { email: String!, name: String! }

type CreateUserPayload {
  user: User
  errors: [UserError!]!
}

type UserError { field: String, message: String! }`]],
      m: [["What happens when a non-null field's resolver throws?", ["The field becomes null", "Null bubbles up to the nearest nullable parent", "The server crashes", "The field is skipped"], 1, "A non-null field cannot be null, so its parent is nulled instead."],
        ["How do you retire a field safely?", ["Delete it", "Mark it @deprecated and remove after usage stops", "Rename it", "Make it non-null"], 1, "Deprecation keeps old clients working while signalling the change."]],
      q: [["Why model expected errors as data rather than in the errors array?", "They become part of the typed schema, so clients handle them explicitly; the errors array is untyped and best kept for unexpected failures.", "senior"]],
    },
    "Resolvers, N+1 and DataLoader": {
      n: [
        ["Resolvers", ["A function per field: (parent, args, context, info) returns the value or a promise.", "context carries per-request things: the user, loaders, database clients."]],
        ["The N+1 problem", ["Listing 50 posts and resolving each author separately makes 1 + 50 queries."]],
        ["DataLoader", ["Collects keys requested in one tick and calls a batch function once: load(id) → batch([ids]).", "Also caches per request, so the same id is fetched once.", "Create loaders per request in context; never share them between users."]],
        ["Protecting the server", ["Limit query depth and complexity, paginate lists and set timeouts."]],
      ],
      tip: ["The batch function must return results in the same order as the keys.", "Use connections (cursor pagination) for large lists.", "Trace resolver timings to find slow fields."],
      q: [["Why must DataLoader instances be created per request?", "Its cache would otherwise share data between users and requests, leaking data and serving stale results.", "senior"]],
    },
    "Subscriptions and real-time": {
      n: [
        ["What subscriptions are", ["A long-lived operation: the client subscribes and receives an event whenever something happens.", "Usually over WebSockets (graphql-ws protocol) or server-sent events."]],
        ["Server side", ["The resolver returns an async iterator fed by a pub/sub system.", "Filter events per subscriber (only messages for this chat room)."]],
        ["Scaling", ["In-memory pub/sub works on one server only; use Redis, Kafka or a managed service across servers.", "Authenticate on connection and re-check permissions for each event."]],
        ["When to choose them", ["Chat, live dashboards and collaborative editing; polling is simpler for slow-changing data."]],
      ],
      tip: ["Send minimal event payloads and let clients query details.", "Handle reconnection and missed events on the client.", "Limit subscriptions per connection."],
      c: [["A subscription with filtering", "typescript", `const typeDefs = /* GraphQL */ \`
  type Subscription { messageAdded(roomId: ID!): Message! }
\`;

const resolvers = {
  Subscription: {
    messageAdded: {
      subscribe: withFilter(
        () => pubsub.asyncIterableIterator("MESSAGE_ADDED"),
        (payload, args) => payload.messageAdded.roomId === args.roomId,
      ),
    },
  },
};

// After saving a message
pubsub.publish("MESSAGE_ADDED", { messageAdded: message });`]],
      m: [["Why does in-memory pub/sub break with several servers?", ["It is too slow", "An event published on one server never reaches subscribers on another", "It needs HTTP/2", "It cannot filter"], 1, "Each server has its own memory; a shared broker is required."],
        ["Which protocol is commonly used for GraphQL subscriptions over WebSockets?", ["SOAP", "graphql-ws", "gRPC", "SMTP"], 1, "graphql-ws is the maintained WebSocket protocol for GraphQL."]],
      q: [["When would you poll instead of using subscriptions?", "When data changes slowly or a delay of seconds is fine: polling is simpler to scale, cache and secure than long-lived connections.", "mid"]],
    },
    "Clients, caching and federation": {
      n: [
        ["Clients", ["Apollo Client, urql and Relay cache results, manage loading states and update the UI after mutations.", "A normalised cache stores objects by type and id, so an update to one object updates every query that shows it."]],
        ["Code generation", ["GraphQL Code Generator or gql.tada produce typed operations from the schema."]],
        ["Federation", ["Several teams own subgraphs; a router composes them into one supergraph.", "Entities (@key) are shared across subgraphs and resolved by reference."]],
        ["When to federate", ["Many teams and services contributing to one API; a single team rarely needs it."]],
      ],
      tip: ["Always query id fields so the cache can normalise.", "Generate types in CI to catch schema drift.", "Check composition in CI before deploying a subgraph."],
      c: [["A typed query with a client", "tsx", `const GetPost = graphql(\`
  query GetPost($id: ID!) {
    post(id: $id) { id title author { id name } }
  }
\`);

function Post({ id }: { id: string }) {
  const { data, loading, error } = useQuery(GetPost, { variables: { id } });
  if (loading) return <Spinner />;
  if (error) return <ErrorMessage error={error} />;
  return <h1>{data?.post?.title}</h1>;
}`]],
      q: [["Why should every query select id fields?", "The normalised cache keys objects by type and id; without ids it cannot merge updates, so mutations do not refresh other views.", "mid"]],
    },
    "Caching and persisted queries": {
      n: [
        ["Why caching is harder", ["Most GraphQL requests are POSTs to one URL, which CDNs do not cache by default.", "Responses vary by query text and variables."]],
        ["Persisted queries", ["The client sends a hash of a known query instead of its text; the server looks it up.", "Automatic persisted queries register on first use; a safelist allows only pre-registered queries, blocking arbitrary ones."]],
        ["HTTP and CDN caching", ["With persisted queries sent as GET, CDNs can cache by URL.", "Set Cache-Control from per-field hints (@cacheControl(maxAge:)) and take the shortest."]],
        ["Server-side caching", ["Cache resolver results or whole responses in Redis, keyed by query and variables, with care for per-user data."]],
      ],
      tip: ["Never cache responses that include user-specific data in a shared cache.", "Safelisting is also a security win for first-party apps.", "Version persisted query manifests with client releases."],
      c: [["A persisted query request", "bash", `# The client sends only the hash; the server maps it to the stored query
curl -G https://api.example.com/graphql \\
  --data-urlencode 'variables={"id":"42"}' \\
  --data-urlencode 'extensions={"persistedQuery":{"version":1,"sha256Hash":"e5f3…"}}'`]],
      m: [["What does a persisted query send instead of the query text?", ["A JWT", "A hash identifying a stored query", "The schema", "A cookie"], 1, "The server already knows the query; the client sends its id or hash."],
        ["Why does safelisting improve security?", ["It encrypts data", "Only pre-approved queries can run", "It hides the schema", "It adds rate limits"], 1, "Attackers cannot send arbitrary expensive queries."]],
      q: [["How would you let a CDN cache a public GraphQL query?", "Use persisted queries sent as GET, set Cache-Control from field cache hints, keep per-user fields out of cached operations, and purge on data changes.", "senior"]],
    },
  },
};
export default pack;
