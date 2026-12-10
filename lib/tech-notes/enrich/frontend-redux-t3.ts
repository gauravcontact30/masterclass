import type { EnrichPack } from "./source";

/** Redux Toolkit and the T3 Stack: in-depth study notes for every syllabus topic (user request 2026-12-10). */
const pack: EnrichPack = {
  "redux-toolkit": {
    "configureStore and createSlice": {
      n: [
        ["configureStore", ["Creates the store with good defaults: Redux DevTools, thunk middleware and checks for mutations and non-serialisable values in development.", "Pass reducers as an object; each key becomes a part of the state."]],
        ["createSlice", ["Takes a name, initialState and reducers, and generates action creators and the reducer together.", "Reducers can write mutating code because Immer turns it into immutable updates.", "extraReducers respond to actions defined elsewhere, such as thunks."]],
        ["Typed hooks", ["RootState = ReturnType<typeof store.getState>; AppDispatch = typeof store.dispatch.", "Create useAppSelector and useAppDispatch with withTypes once and use them everywhere."]],
        ["Interview angle", ["Explain the one-way flow: dispatch(action) → reducer → new state → subscribed components re-render.", "Explain why reducers must be pure and synchronous."]],
      ],
      tip: ["Keep state minimal and derive the rest with selectors (createSelector for memoised ones).", "Do not put non-serialisable values (class instances, promises) in state.", "In Next.js, create a store per request instead of a module singleton."],
      q: [["How can createSlice reducers mutate state safely?", "Immer wraps the state in a draft; your mutations are recorded and a new immutable state is produced, so the original is never changed.", "mid"],
        ["Why are serialisability checks useful?", "Non-serialisable state breaks DevTools time-travel, persistence and predictable comparisons; the dev check catches it early.", "mid"]],
    },
    "Async logic: createAsyncThunk and listeners": {
      n: [
        ["createAsyncThunk", ["createAsyncThunk(\"posts/load\", async (arg, thunkAPI) => …) dispatches pending, fulfilled and rejected actions.", "Handle them in extraReducers to set status, data and error.", "rejectWithValue returns a typed error payload; the condition option can skip a duplicate request."]],
        ["Listener middleware", ["createListenerMiddleware runs side effects in response to actions or state changes.", "Good for workflows: debounce a search, sync to storage, start polling after sign-in.", "Offers take, delay and cancelActiveListeners for async flows."]],
        ["Choosing", ["Thunks for request and response logic; listeners for reacting to things that happened.", "For most data fetching, RTK Query removes the need for hand-written thunks."]],
      ],
      tip: ["Track status as a string union (idle, loading, succeeded, failed), not several booleans.", "Unwrap thunk results in components with .unwrap() to handle errors locally.", "Cancel outdated requests with the signal from thunkAPI."],
      q: [["How do you show an error from a failed thunk in a component?", "Await dispatch(thunk()).unwrap() inside try/catch, or read the error stored in state by the rejected case in extraReducers.", "mid"]],
    },
    "Entity adapters and normalisation": {
      n: [
        ["Why normalise", ["Store each record once by id ({ ids: [], entities: {} }) instead of nested arrays.", "Updates touch one place, lookups by id are fast and nothing gets out of sync."]],
        ["createEntityAdapter", ["Gives the normalised shape plus reducers: addOne, addMany, setAll, updateOne, removeOne, upsertMany.", "sortComparer keeps ids sorted; selectId supports custom id fields."]],
        ["Selectors", ["adapter.getSelectors(state => state.posts) gives selectAll, selectById, selectIds and selectTotal."]],
      ],
      tip: ["Normalise data coming from the API once, in the reducer.", "Keep relations as ids (authorId), not nested objects.", "Combine adapter state with extra fields such as status in the same slice."],
      c: [["A normalised slice", "typescript", `const postsAdapter = createEntityAdapter<Post>({ sortComparer: (a, b) => b.date.localeCompare(a.date) });

const postsSlice = createSlice({
  name: "posts",
  initialState: postsAdapter.getInitialState({ status: "idle" as Status }),
  reducers: { postUpdated: postsAdapter.updateOne, postRemoved: postsAdapter.removeOne },
  extraReducers: (builder) => {
    builder.addCase(loadPosts.fulfilled, (state, action) => {
      state.status = "succeeded";
      postsAdapter.setAll(state, action.payload);
    });
  },
});

export const { selectAll: selectPosts, selectById: selectPostById } =
  postsAdapter.getSelectors((state: RootState) => state.posts);`]],
      m: [["What shape does an entity adapter store?", ["A nested tree", "{ ids, entities }", "A Map object", "An array only"], 1, "ids keep order; entities is a lookup table by id."],
        ["Which adapter method inserts or updates many records?", ["addOne", "upsertMany", "setOne", "removeAll"], 1, "upsertMany adds new records and merges changes into existing ones."]],
      q: [["Why is normalised state easier to update?", "Each record exists once, so an update changes one entry and every view that selects it by id sees the change; nested copies would need updating everywhere.", "mid"]],
    },
    "RTK Query": {
      n: [
        ["The API slice", ["createApi({ baseQuery, endpoints }) defines queries (reads) and mutations (writes).", "It generates hooks such as useGetPostsQuery and useAddPostMutation.", "Add the api reducer and middleware to the store."]],
        ["Caching", ["Results are cached by endpoint and argument, deduplicated and shared between components.", "keepUnusedDataFor controls how long unused data stays; refetchOnFocus and polling are options."]],
        ["Invalidation", ["Queries providesTags and mutations invalidatesTags; invalidated queries refetch automatically.", "Use { type: \"Post\", id } for single items and { type: \"Post\", id: \"LIST\" } for lists."]],
        ["Optimistic updates", ["In onQueryStarted, patch the cache with updateQueryData and undo it if the request fails."]],
      ],
      tip: ["Define one API slice per backend and inject endpoints as the app grows.", "Use skip or skipToken to wait for required arguments.", "Do not copy query data into a slice; read it from the cache."],
      q: [["How does a mutation refresh a list in RTK Query?", "The list query provides a tag (Post LIST) and the mutation invalidates it, so RTK Query refetches the list automatically.", "mid"],
        ["RTK Query or TanStack Query?", "Both cache server state well. RTK Query fits apps already using Redux and its DevTools; TanStack Query is framework-agnostic and needs no Redux store.", "senior"]],
    },
    "Redux vs Zustand vs Context": {
      n: [
        ["Context", ["Built in; good for values that change rarely (theme, user, locale).", "Every consumer re-renders when the value changes; no selectors or devtools."]],
        ["Zustand", ["A tiny store with selector-based subscriptions; little boilerplate.", "Great for small and medium shared client state."]],
        ["Redux Toolkit", ["Strict structure: actions, reducers, middleware and excellent DevTools.", "Suits large teams and apps with complex state transitions and many contributors.", "RTK Query adds server-state caching."]],
        ["Decide by the kind of state", ["Server data: a server-state library (TanStack Query or RTK Query).", "URL state (filters, page): the router's search params.", "Form state: a form library or Actions. Shared client state: Zustand or Redux."]],
      ],
      tip: ["Start with local state and lift only when needed.", "Do not store server data in a client store by hand.", "Choose one global store per app; mixing several confuses the team."],
      c: [["The same counter three ways", "tsx", `// Context: fine for rarely changing values
const CountContext = createContext({ count: 0, inc: () => {} });

// Zustand: selector subscriptions, no provider
const useCount = create<{ count: number; inc: () => void }>()((set) => ({
  count: 0, inc: () => set((s) => ({ count: s.count + 1 })),
}));

// Redux Toolkit: actions, reducer and DevTools
const counter = createSlice({ name: "counter", initialState: 0, reducers: { inc: (n) => n + 1 } });`]],
      m: [["Where should a table's current page number usually live?", ["Redux", "Context", "The URL search params", "localStorage"], 2, "URL state survives refresh and can be shared as a link."],
        ["Main drawback of Context for fast-changing shared state?", ["It cannot hold objects", "All consumers re-render on every change", "It needs Redux", "It only works on the server"], 1, "Context has no selectors, so every consumer updates."]],
      q: [["How would you choose state management for a new app?", "Classify state: server data to a server-state library, URL state to the router, form state to forms, and only the remaining shared client state to Zustand (small apps) or Redux Toolkit (large teams, complex flows).", "senior"]],
    },
    "Testing Redux logic": {
      n: [
        ["Reducers", ["Pure functions: call reducer(state, action) and assert the result.", "Test the slice's reducer with its generated action creators."]],
        ["Thunks and listeners", ["Run them against a real store created with your reducers and assert the final state.", "Mock the network (MSW) rather than the thunk."]],
        ["Components", ["Render with a fresh store per test through a renderWithProviders helper.", "Assert what users see, not dispatched actions."]],
      ],
      tip: ["Create a new store in each test to keep tests independent.", "Pass preloadedState to set up scenarios.", "Prefer integration tests (component plus real store) over mocking useSelector."],
      c: [["A store per test", "tsx", `export function renderWithProviders(ui: ReactElement, preloadedState?: Partial<RootState>) {
  const store = configureStore({ reducer: rootReducer, preloadedState });
  return { store, ...render(<Provider store={store}>{ui}</Provider>) };
}

test("adds a todo", async () => {
  const { store } = renderWithProviders(<Todos />);
  await userEvent.type(screen.getByLabelText("New todo"), "Write tests{enter}");
  expect(screen.getByText("Write tests")).toBeInTheDocument();
  expect(store.getState().todos).toHaveLength(1);
});`]],
      m: [["What is the simplest way to test a reducer?", ["Render a component", "Call it with a state and an action and check the result", "Mock Immer", "Use DevTools"], 1, "Reducers are pure functions, so plain input and output tests work."],
        ["Why create a new store for every test?", ["It is faster", "So state from one test does not leak into the next", "Redux requires it", "To enable DevTools"], 1, "Shared stores make tests depend on each other."]],
      q: [["How do you test a thunk that calls an API?", "Intercept the request with MSW, dispatch the thunk on a real store, await it and assert the stored data and status for success and failure.", "mid"]],
    },
  },

  t3: {
    "What the T3 Stack is": {
      n: [
        ["The pieces", ["Next.js for the app, TypeScript everywhere, tRPC for the API, Prisma or Drizzle for the database, Auth.js (NextAuth) for sign-in and Tailwind for styles.", "create-t3-app lets you pick only the pieces you need."]],
        ["The idea", ["End-to-end type safety: change a server procedure and the client code that calls it fails to compile.", "Modular and typesafe by default, with no code generation for the API."]],
        ["When it fits", ["Full-stack TypeScript apps where one team owns frontend and backend.", "Less suitable when the API must serve many non-TypeScript clients; add REST or OpenAPI for those."]],
      ],
      tip: ["Learn each piece on its own first; T3 is a combination, not a framework.", "Keep environment variables validated (the template uses a schema).", "Remove pieces you do not use instead of leaving them configured."],
      q: [["What does end-to-end type safety mean in T3?", "The client infers input and output types from the tRPC router, so a change on the server shows up as a type error in every caller, with no schema files or generation step.", "mid"]],
    },
    "Project structure and conventions": {
      n: [
        ["Folders", ["src/app for routes, src/server for server-only code (api routers, auth, db), src/trpc for client and server tRPC helpers.", "src/env.js validates environment variables with a schema at start-up."]],
        ["tRPC layout", ["src/server/api/root.ts combines routers; routers/ holds one file per domain (post.ts, user.ts).", "trpc.ts defines the context and the public and protected procedure builders."]],
        ["Conventions", ["Server-only code never imports from client files.", "Database access stays inside routers or a service layer, not in components."]],
      ],
      tip: ["One router per domain keeps files small.", "Put shared Zod schemas in a module both client forms and routers import.", "Keep the env schema in sync with .env.example."],
      c: [["The root router", "typescript", `// src/server/api/root.ts
import { createTRPCRouter } from "~/server/api/trpc";
import { postRouter } from "~/server/api/routers/post";
import { userRouter } from "~/server/api/routers/user";

export const appRouter = createTRPCRouter({
  post: postRouter,
  user: userRouter,
});
export type AppRouter = typeof appRouter;   // the client infers every type from this`]],
      m: [["What does src/env.js do in a T3 app?", ["Stores secrets in git", "Validates environment variables at start-up", "Configures Tailwind", "Defines routes"], 1, "A missing or wrong variable fails the build early with a clear message."],
        ["Where does the client get its API types?", ["Generated OpenAPI files", "The exported AppRouter type", "A GraphQL schema", "Manual interfaces"], 1, "tRPC infers everything from the router's type."]],
      q: [["How would you organise a growing T3 API?", "One router per domain, shared input schemas, a service layer for complex business logic, and the root router only wiring them together.", "mid"]],
    },
    "tRPC routers, procedures and React Query": {
      n: [
        ["Procedures", ["publicProcedure or protectedProcedure, then .input(zodSchema), then .query() for reads or .mutation() for writes.", "The handler receives { ctx, input }; ctx carries the session and database client."]],
        ["Middleware", ["protectedProcedure is a procedure with middleware that throws UNAUTHORIZED without a session.", "Add your own middleware for roles, logging or rate limits."]],
        ["Client with React Query", ["api.post.list.useQuery() and api.post.create.useMutation() wrap TanStack Query with full types.", "Invalidate after mutations with utils.post.list.invalidate()."]],
        ["Errors", ["Throw new TRPCError({ code: \"NOT_FOUND\" }) for expected failures; the client gets a typed error."]],
      ],
      tip: ["Validate every input with Zod, even for internal calls.", "Return only the fields the client needs.", "Use optimistic updates with utils.setData for snappy UIs."],
      q: [["How does protectedProcedure work?", "It is a procedure with middleware that checks ctx.session; without one it throws TRPCError UNAUTHORIZED, and with one it passes a narrowed ctx where session is non-null.", "mid"],
        ["How do you refresh a list after a tRPC mutation?", "In onSuccess (or onSettled) call utils.post.list.invalidate() from api.useUtils(), so the query refetches.", "basic"]],
    },
    "Server Components with tRPC": {
      n: [
        ["Calling from the server", ["A server-side caller runs procedures directly in Server Components without an HTTP round trip.", "Types and validation are the same as on the client."]],
        ["Prefetch and hydrate", ["Prefetch a query in a Server Component, then wrap the client part in a hydration boundary so it starts with data.", "Client components keep live features: refetching, mutations and optimistic updates."]],
        ["When to use which", ["Pure display: call the server caller and render.", "Interactive data: prefetch on the server, read with useQuery or useSuspenseQuery on the client."]],
      ],
      tip: ["Do not create a new caller per component; reuse a cached one per request.", "Server callers still run middleware, so auth checks apply.", "Keep Server Components free of React Query hooks."],
      c: [["Prefetch on the server, use on the client", "tsx", `// app/posts/page.tsx (Server Component)
import { api, HydrateClient } from "~/trpc/server";

export default async function Page() {
  void api.post.list.prefetch();            // starts the query on the server
  return (
    <HydrateClient>
      <PostList />                          {/* client component */}
    </HydrateClient>
  );
}

// PostList.tsx ("use client")
const [posts] = api.post.list.useSuspenseQuery();   // starts with the prefetched data`]],
      m: [["What does the server-side tRPC caller avoid?", ["Type checking", "An HTTP request to your own API", "Middleware", "Validation"], 1, "It calls the procedure in-process."],
        ["Why prefetch and hydrate instead of only calling on the server?", ["It is required", "The client keeps caching, refetching and mutations with data ready on first paint", "It skips auth", "It disables SSR"], 1, "Hydration hands the server result to the client cache."]],
      q: [["How do you combine Server Components and tRPC without double fetching?", "Prefetch the query on the server, wrap the client tree in the hydration boundary and read it with useSuspenseQuery, which finds the data already in the cache.", "senior"]],
    },
    "Database and auth in T3": {
      n: [
        ["Database", ["Prisma (schema.prisma, migrations, typed client) or Drizzle (TypeScript schema, SQL-like queries).", "The client lives in src/server/db and is added to the tRPC context."]],
        ["Migrations", ["Prisma: prisma migrate dev locally, prisma migrate deploy in production.", "Drizzle: drizzle-kit generate and migrate.", "Never edit a migration that has already run in production."]],
        ["Auth", ["Auth.js handles providers (GitHub, Google, email) and sessions; the database adapter stores users and accounts.", "The session is read in the tRPC context so protected procedures can use ctx.session.user.id."]],
        ["Authorisation", ["Filter queries by the signed-in user's id; never trust an id sent by the client."]],
      ],
      tip: ["Use a pooled connection string for serverless deployments.", "Seed development data with a script.", "Add indexes for columns you filter on."],
      c: [["A protected, user-scoped query", "typescript", `export const noteRouter = createTRPCRouter({
  mine: protectedProcedure.query(({ ctx }) =>
    ctx.db.note.findMany({ where: { ownerId: ctx.session.user.id }, orderBy: { createdAt: "desc" } }),
  ),
  remove: protectedProcedure.input(z.object({ id: z.string() })).mutation(async ({ ctx, input }) => {
    const { count } = await ctx.db.note.deleteMany({ where: { id: input.id, ownerId: ctx.session.user.id } });
    if (!count) throw new TRPCError({ code: "NOT_FOUND" });
  }),
});`]],
      q: [["Why delete with both id and ownerId?", "So a user cannot delete someone else's note by sending its id; the ownership check is part of the query itself.", "mid"]],
    },
    "Deploying a T3 app": {
      n: [
        ["Before deploying", ["Set every variable from the env schema in the hosting platform.", "Run migrations as a separate step (prisma migrate deploy) before the new code serves traffic."]],
        ["Hosting", ["Any Next.js host works: managed platforms or a Docker image with output: \"standalone\".", "Use a managed Postgres with connection pooling for serverless functions."]],
        ["Auth in production", ["Set the auth secret and the production URL; register production callback URLs with each OAuth provider."]],
        ["After deploying", ["Watch logs and errors; add health checks and alerts."]],
      ],
      tip: ["Use separate databases for preview and production.", "Never run prisma migrate dev against production.", "Keep the build reproducible: lockfile and pinned Node version."],
      c: [["A deploy pipeline", "bash", `npm ci
npx prisma migrate deploy        # apply pending migrations to the production database
npm run build                    # env vars are validated here
npm run start`]],
      m: [["Which Prisma command applies migrations in production?", ["prisma migrate dev", "prisma migrate deploy", "prisma db push", "prisma generate"], 1, "migrate deploy applies existing migrations without creating new ones or resetting data."],
        ["Why does sign-in fail after deploying with a working local setup?", ["Tailwind is missing", "Production callback URLs or the auth secret are not configured", "tRPC is disabled", "The database is too fast"], 1, "OAuth providers only redirect to registered URLs, and Auth.js needs its secret."]],
      q: [["What is your checklist for deploying a T3 app?", "Set and validate env vars, run migrations, configure auth secret and callback URLs, use pooled database connections, build, then monitor logs and errors.", "mid"]],
    },
  },
};
export default pack;
