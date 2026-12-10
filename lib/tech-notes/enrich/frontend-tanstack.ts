import type { EnrichPack } from "./source";

/** TanStack (Query, Router, Start, Table, Form, Virtual and more): in-depth study notes for every syllabus topic (user request 2026-12-10). */
const pack: EnrichPack = {
  tanstack: {
    "TanStack Query: queries and caching": {
      n: [
        ["What it manages", ["Server state: data that lives on a server, can change without you, and must be fetched, cached and kept fresh.", "useQuery({ queryKey, queryFn }) returns data, status, error and flags such as isFetching."]],
        ["Cache lifecycle", ["staleTime: how long data counts as fresh (default 0, so it is stale immediately).", "gcTime: how long unused data stays in memory (default 5 minutes).", "Stale data is shown instantly and refetched in the background on mount, window focus or reconnect."]],
        ["Query keys", ["The key identifies the cached data; include every variable the query depends on: [\"todos\", { status, page }].", "Same key in two components means one request and shared data."]],
        ["States", ["status: pending, error or success (is there data?); fetchStatus: fetching, paused or idle (is a request running?).", "placeholderData: keepPreviousData keeps the old page visible while the next one loads."]],
      ],
      tip: ["Set a sensible default staleTime (for example 60 seconds) on the QueryClient.", "Throw in queryFn on non-2xx responses: fetch does not reject on HTTP errors.", "Use the Devtools to see keys, states and refetches."],
      q: [["What is the difference between staleTime and gcTime?", "staleTime decides when cached data should be refetched; gcTime decides when unused data is removed from memory. Data can be stale but still cached.", "mid"],
        ["Why does my query refetch when I switch browser tabs?", "refetchOnWindowFocus is on by default and the data is stale (staleTime 0). Raise staleTime or turn the option off for that query.", "basic"]],
    },
    "TanStack Query: mutations, invalidation, optimistic updates": {
      n: [
        ["Mutations", ["useMutation({ mutationFn }) returns mutate, mutateAsync, status and error.", "Callbacks: onMutate (before), onSuccess, onError and onSettled (always)."]],
        ["Invalidation", ["queryClient.invalidateQueries({ queryKey: [\"todos\"] }) marks matching queries stale and refetches active ones.", "Keys match by prefix, so [\"todos\"] also invalidates [\"todos\", 1]."]],
        ["Updating the cache directly", ["setQueryData(key, updater) writes the server's response into the cache without a refetch."]],
        ["Optimistic updates", ["Simple way: render mutation.variables as a pending item while isPending.", "Cache way: in onMutate cancel queries, snapshot, setQueryData; in onError restore the snapshot; in onSettled invalidate."]],
      ],
      tip: ["Return the invalidation promise from onSettled so the mutation stays pending until fresh data arrives.", "Prefer the variables-based optimistic UI when only one component shows the result.", "Show errors next to the action that failed."],
      q: [["Why cancel queries in onMutate before an optimistic update?", "An in-flight refetch could finish after your optimistic write and overwrite it with old data; cancelQueries prevents that.", "senior"]],
    },
    "Query keys, factories and invalidation design": {
      n: [
        ["Key structure", ["Keys are arrays, from general to specific: [\"todos\"], [\"todos\", \"list\", filters], [\"todos\", \"detail\", id].", "Objects inside keys are hashed deterministically, so property order does not matter."]],
        ["Key factories", ["Define keys in one object per feature so components and invalidations never typo a key.", "queryOptions({ queryKey, queryFn }) bundles key and function with full typing for reuse in useQuery, prefetchQuery and setQueryData."]],
        ["Invalidation design", ["Invalidate the narrowest scope that changed: one detail after editing it, all lists after creating an item.", "exact: true limits invalidation to one key; predicate allows custom matching."]],
      ],
      tip: ["Never build keys inline in many places; use the factory.", "Include every input of queryFn in the key, or the cache will show wrong data.", "Co-locate the factory with the feature's API functions."],
      c: [["A key factory with queryOptions", "typescript", `export const todoKeys = {
  all: ["todos"] as const,
  lists: () => [...todoKeys.all, "list"] as const,
  list: (filters: Filters) => [...todoKeys.lists(), filters] as const,
  detail: (id: string) => [...todoKeys.all, "detail", id] as const,
};

export const todoQuery = (id: string) =>
  queryOptions({ queryKey: todoKeys.detail(id), queryFn: () => getTodo(id), staleTime: 30_000 });

// After creating a todo: refresh every list, leave details alone
queryClient.invalidateQueries({ queryKey: todoKeys.lists() });`]],
      m: [["Which queries does invalidateQueries({ queryKey: [\"todos\"] }) match?", ["Only [\"todos\"]", "Every key starting with \"todos\"", "All queries", "None until refetch"], 1, "Matching is by prefix unless exact: true is set."],
        ["What does queryOptions give you?", ["Faster requests", "A reusable, typed bundle of key and query function", "Automatic invalidation", "Server rendering"], 1, "The same options object works in useQuery, prefetchQuery and with getQueryData typing."]],
      q: [["How would you design keys for a paginated, filtered list?", "[\"products\", \"list\", { page, filters }] from a factory; invalidate [\"products\", \"list\"] after changes so every page and filter refreshes.", "mid"]],
    },
    "Suspense, prefetching and SSR hydration": {
      n: [
        ["Suspense", ["useSuspenseQuery suspends until data exists, so data is always defined in the component.", "Wrap with Suspense for loading and an error boundary (with QueryErrorResetBoundary) for failures."]],
        ["Prefetching", ["queryClient.prefetchQuery warms the cache before a component needs it: on hover, in a route loader, or on the server.", "ensureQueryData returns cached data or fetches it."]],
        ["SSR and hydration", ["On the server: create a QueryClient per request, prefetch, then dehydrate(queryClient).", "On the client: <HydrationBoundary state={dehydratedState}> puts that data in the client cache.", "Set staleTime above 0 so the client does not refetch immediately after hydration."]],
      ],
      tip: ["Never share one QueryClient between server requests.", "Avoid waterfalls: prefetch everything a page needs in parallel.", "Use useSuspenseQueries for several parallel suspending queries."],
      c: [["Prefetch on the server, hydrate on the client", "tsx", `// Server Component
export default async function PostsPage() {
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery(postsQuery());
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Posts />
    </HydrationBoundary>
  );
}

// Client Component
function Posts() {
  const { data } = useSuspenseQuery(postsQuery());   // data is ready, no loading state
  return <PostList posts={data} />;
}`]],
      m: [["Why create a QueryClient per request on the server?", ["It is faster", "So one user's cached data never leaks to another", "The client requires it", "To enable devtools"], 1, "A shared server cache would mix users' data."],
        ["What happens with staleTime 0 after hydration?", ["Nothing", "The client refetches immediately", "Data is discarded", "Hydration fails"], 1, "Hydrated data is instantly stale, so mounting triggers a refetch."]],
      q: [["useQuery or useSuspenseQuery?", "useSuspenseQuery when loading is handled by Suspense boundaries and you want data always defined; useQuery when the component handles its own loading and error states or the query is conditional.", "mid"]],
    },
    "TanStack Router: type-safe routing": {
      n: [
        ["Type safety", ["Routes, params, search params and loader data are fully typed; a wrong link fails to compile.", "<Link to=\"/posts/$postId\" params={{ postId }}> checks the path and its params."]],
        ["File-based routes", ["Files in src/routes become routes; the plugin generates a typed route tree.", "createFileRoute(\"/posts/$postId\")({ loader, component }) defines one route."]],
        ["Loaders", ["loader runs before the route renders, in parallel for nested routes, with built-in caching.", "Combine with TanStack Query: ensureQueryData in the loader, useSuspenseQuery in the component."]],
        ["Search params", ["validateSearch parses and types search params (with Zod or plain functions), treating the URL as state."]],
      ],
      tip: ["Let the generator own routeTree.gen.ts; do not edit it.", "Keep loaders small: fetch data, not business logic.", "Use search params for filters and pagination so links are shareable."],
      q: [["Why are TanStack Router loaders faster than fetching in components?", "Loaders for all matched routes start in parallel before rendering, avoiding the waterfall of parent renders then child fetches, and results are cached.", "senior"]],
    },
    "TanStack Start: full-stack framework": {
      n: [
        ["What it is", ["A full-stack React framework built on TanStack Router and Vite, with SSR, streaming and server functions.", "Type safety runs from the route to the server function and back."]],
        ["Server functions", ["createServerFn() defines a function that runs on the server and is called like a normal function from the client.", "Validate input with .inputValidator() and handle it in .handler()."]],
        ["Rendering", ["SSR by default with streaming; routes can opt into static prerendering or client-only rendering."]],
        ["Deployment", ["Builds for Node, serverless and edge targets through adapters."]],
      ],
      tip: ["Treat every server function as a public endpoint: authorise inside it.", "Use Router loaders to call server functions for page data.", "Keep secrets in server-only modules."],
      q: [["How does a TanStack Start server function differ from a REST route?", "It is called like a typed function from client code; the framework creates the request, serialises input and output and keeps types end to end, while it still runs only on the server.", "mid"]],
    },
    "Router: nested layouts, search params and code splitting": {
      n: [
        ["Nested layouts", ["A parent route renders <Outlet /> where its child routes appear.", "Pathless layout routes (files starting with _) wrap children without adding a URL segment."]],
        ["Search params as state", ["validateSearch gives typed search params; useSearch() reads them.", "navigate({ search: (prev) => ({ ...prev, page: 2 }) }) updates them; links can do the same.", "Only the routes that read a search param re-render when it changes."]],
        ["Code splitting", ["Automatic code splitting moves components into separate chunks while keeping loaders in the main bundle.", "Preloading on hover or intent loads the chunk and data before the click."]],
      ],
      tip: ["Give search params defaults in validateSearch so links stay short.", "Use pathless layouts for auth-protected sections with beforeLoad.", "Turn on preload: \"intent\" for snappy navigation."],
      c: [["Typed search params for a list", "tsx", `const searchSchema = z.object({
  page: z.number().int().min(1).catch(1),
  sort: z.enum(["new", "price"]).catch("new"),
});

export const Route = createFileRoute("/products/")({
  validateSearch: searchSchema,
  component: Products,
});

function Products() {
  const { page, sort } = Route.useSearch();
  const navigate = Route.useNavigate();
  return <Pager page={page} onPage={(p) => navigate({ search: (prev) => ({ ...prev, page: p }) })} />;
}`]],
      m: [["What does a pathless layout route do?", ["Adds a URL segment", "Wraps child routes without changing the URL", "Disables loaders", "Creates a 404 page"], 1, "It groups routes under a shared layout or guard."],
        ["Why keep filters in search params?", ["They are faster than state", "The page can be refreshed, bookmarked and shared with the same view", "Router requires it", "To avoid TypeScript"], 1, "The URL becomes the source of truth for the view."]],
      q: [["How do you protect a group of routes in TanStack Router?", "Put them under a pathless layout route whose beforeLoad checks auth and throws redirect({ to: \"/login\" }) when the user is not signed in.", "mid"]],
    },
    "TanStack Table: headless data grids": {
      n: [
        ["Headless", ["Table manages the logic (rows, columns, sorting, filtering, pagination) and you render the markup.", "Works with any UI: plain table elements, a component library or virtualised divs."]],
        ["Core setup", ["Define columns with a column helper or ColumnDef objects: accessorKey, header and cell.", "useReactTable({ data, columns, getCoreRowModel: getCoreRowModel() }) returns the table instance."]],
        ["Rendering", ["table.getHeaderGroups() for headers and table.getRowModel().rows for rows.", "flexRender(cell.column.columnDef.cell, cell.getContext()) renders each cell."]],
        ["Features", ["Add row models for features: getSortedRowModel, getFilteredRowModel, getPaginationRowModel.", "Column visibility, pinning, resizing, grouping and row selection are built in."]],
      ],
      tip: ["Memoise data and columns (or define columns outside the component) to avoid infinite re-renders.", "For large data, do sorting, filtering and pagination on the server (manual mode).", "Combine with TanStack Virtual for thousands of rows."],
      q: [["Why must data and columns be stable references?", "The table recomputes its models when they change identity; new arrays every render cause constant recomputation or render loops.", "mid"]],
    },
    "TanStack Form: type-safe forms": {
      n: [
        ["The form", ["useForm({ defaultValues, onSubmit }) creates a form whose field names and values are typed from defaultValues.", "<form.Field name=\"email\"> gives a field API: state.value, handleChange, handleBlur and state.meta.errors."]],
        ["Validation", ["Validators run onChange, onBlur or onSubmit, synchronously or async.", "Use Standard Schema libraries (Zod, Valibot, ArkType) for field or form validators.", "Async validators can be debounced."]],
        ["Subscriptions", ["Fields re-render on their own state only; form.Subscribe listens to slices such as canSubmit and isSubmitting."]],
      ],
      tip: ["Show errors after the field is touched (isTouched) to avoid shouting at users.", "Keep the schema shared with the server for one source of truth.", "Disable submit with canSubmit and isSubmitting."],
      q: [["How does TanStack Form keep large forms fast?", "Each field subscribes to its own state, so typing in one field re-renders that field only; form-level views subscribe to the slices they need.", "mid"]],
    },
    "TanStack Virtual: virtualised lists": {
      n: [
        ["The idea", ["Render only the rows visible in the scroll window plus a few extra (overscan); a tall spacer keeps the scrollbar right.", "Thousands of rows stay smooth because the DOM holds only a few dozen."]],
        ["Setup", ["useVirtualizer({ count, getScrollElement, estimateSize }) returns virtual items with index, start and size.", "Absolutely position each item with translateY(item.start) inside a container of getTotalSize()."]],
        ["Dynamic sizes", ["Measure real heights with measureElement on each item for rows of varying height."]],
        ["Beyond lists", ["Horizontal lists, grids (rows and columns) and window scrolling (useWindowVirtualizer)."]],
      ],
      tip: ["Give the scroll container a fixed height and overflow: auto.", "Use stable keys (item.key) for virtual rows.", "Remember that off-screen rows are not in the DOM for browser find-in-page and some tests."],
      q: [["What does overscan do?", "Renders a few rows beyond the visible area so fast scrolling does not show blank space before new rows render.", "basic"]],
    },
    "Table: sorting, filtering, pagination, row selection": {
      n: [
        ["Sorting", ["Add getSortedRowModel and keep sorting state; header.column.getToggleSortingHandler() toggles a column.", "Custom sortingFn per column for dates or natural order."]],
        ["Filtering", ["Column filters (getFilteredRowModel with column.setFilterValue) and a global filter for search-all.", "Faceted models give unique values and min/max for filter UIs."]],
        ["Pagination", ["getPaginationRowModel with pageIndex and pageSize state; nextPage, previousPage, getPageCount.", "manualPagination: true with rowCount when the server pages the data."]],
        ["Row selection", ["enableRowSelection, row.getToggleSelectedHandler() and table.getSelectedRowModel().", "getRowId keeps selection stable when data changes order."]],
      ],
      tip: ["Control state (sorting, filters, pagination) in the URL for shareable views.", "Reset to page 1 when filters change.", "Use getRowId with real ids, not row indexes."],
      c: [["Controlled sorting and pagination", "tsx", `const [sorting, setSorting] = useState<SortingState>([]);
const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 20 });

const table = useReactTable({
  data, columns,
  state: { sorting, pagination },
  onSortingChange: setSorting,
  onPaginationChange: setPagination,
  getRowId: (row) => row.id,
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
});`]],
      m: [["What does manualPagination tell the table?", ["Disable pagination", "The data is already paged by the server", "Use infinite scroll", "Sort before paging"], 1, "The table shows the rows it is given and you supply rowCount or pageCount."],
        ["Why use getRowId for row selection?", ["It is required for sorting", "Selection then follows the real record, not its position", "It speeds up rendering", "It enables filtering"], 1, "Index-based ids select the wrong rows after sorting or refetching."]],
      q: [["How do you build a server-side table?", "Set manualSorting, manualFiltering and manualPagination, keep their state (ideally in the URL), include it in the query key and fetch the page from the server with rowCount.", "senior"]],
    },
    "Form: arrays, async validation and server actions": {
      n: [
        ["Array fields", ["A field with mode=\"array\" exposes pushValue, removeValue, insertValue and swapValues.", "Nested fields use indexed names such as people[0].name, all typed."]],
        ["Async validation", ["onChangeAsync or onBlurAsync validators run requests (is this username free?).", "onChangeAsyncDebounceMs avoids a request on every keystroke."]],
        ["Server validation", ["Re-validate on the server and map server errors back to fields.", "With React Server Actions or TanStack Start server functions, the same schema runs on both sides."]],
      ],
      tip: ["Debounce async validators and cancel outdated ones.", "Treat server validation as the source of truth.", "Give each array item a stable key, not its index, when items can be reordered."],
      c: [["An array of fields", "tsx", `<form.Field name="people" mode="array">
  {(field) => (
    <div>
      {field.state.value.map((_, i) => (
        <form.Field key={i} name={\`people[\${i}].name\`}>
          {(sub) => <input value={sub.state.value} onChange={(e) => sub.handleChange(e.target.value)} />}
        </form.Field>
      ))}
      <button type="button" onClick={() => field.pushValue({ name: "" })}>Add person</button>
    </div>
  )}
</form.Field>`]],
      m: [["Which field mode exposes pushValue and removeValue?", ["mode=\"list\"", "mode=\"array\"", "mode=\"multi\"", "mode=\"repeat\""], 1, "Array mode adds helpers for adding, removing and moving items."],
        ["Why debounce an async validator?", ["It is required", "To avoid a server request on every keystroke", "To make it synchronous", "To skip validation"], 1, "Debouncing waits for a pause in typing before calling the server."]],
      q: [["How do you show a server-side validation error on a TanStack Form field?", "Return field errors from the server action or function, then set them on the form (for example through the form's error map or field meta) so they render like client errors.", "senior"]],
    },
    "TanStack DB, Store, Pacer, Ranger and Devtools": {
      n: [
        ["TanStack DB", ["A reactive client store of typed collections with live queries and optimistic mutations, synced from your API or a sync engine.", "Live queries update incrementally when data changes."]],
        ["TanStack Store", ["The small framework-agnostic reactive store that powers other TanStack libraries; usable directly for shared state."]],
        ["TanStack Pacer", ["Utilities for debouncing, throttling, rate limiting and queueing function calls, with framework hooks."]],
        ["Ranger and Devtools", ["Ranger: headless range and multi-range sliders.", "Devtools: panels for Query, Router and other libraries to inspect state while developing."]],
      ],
      tip: ["Adopt these only when the problem appears; Query and Router cover most apps.", "Check each library's maturity (alpha, beta, stable) before production use.", "Keep Devtools out of production bundles."],
      q: [["When would TanStack DB help over TanStack Query alone?", "When the UI needs fast, joined or filtered views over many related records with instant optimistic writes, kept in a local reactive collection rather than separate query caches.", "senior"]],
    },
    "TanStack AI": {
      n: [
        ["What it is", ["A TanStack library for building AI features with a provider-agnostic, type-safe API.", "Covers chat, streaming responses and tool calling across model providers."]],
        ["Typical setup", ["A server endpoint calls the model through an adapter and streams the response.", "A client hook manages messages, streaming state and sending new prompts."]],
        ["Good practice", ["Keep API keys on the server only.", "Validate tool inputs with schemas and limit what tools can do.", "Show streaming progress and handle errors and cancellation."]],
      ],
      tip: ["Check the library's current maturity before production use; AI libraries change quickly.", "Log token use and latency per feature.", "Keep prompts in versioned files."],
      c: [["The safe shape of an AI chat feature", "typescript", `// Server: the only place that holds the key and calls the model
export async function POST(request: Request) {
  const user = await requireUser(request);                  // authenticate
  await rateLimit(user.id);                                  // protect cost
  const { messages } = ChatInput.parse(await request.json()); // validate
  const stream = await chat({ model, messages, tools: [searchDocs] });
  return new Response(stream);                               // stream tokens to the browser
}

// Client: render tokens as they arrive and let the user stop
const controller = new AbortController();
const res = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ messages }), signal: controller.signal });`]],
      m: [["Where must a model provider's API key live?", ["In a NEXT_PUBLIC_ variable", "Only on the server", "In localStorage", "In the prompt"], 1, "Anything sent to the browser can be read by users, so the key and the model call stay on the server."],
        ["Why stream a model's response?", ["It costs less", "Users see text as it is generated instead of waiting for the whole answer", "It avoids rate limits", "It removes the need for a server"], 1, "Streaming cuts perceived latency for long answers."]],
      q: [["How do you keep an AI chat feature secure in a web app?", "Call the model only from the server with keys in environment variables, authenticate users, rate-limit, validate tool inputs and never let the model run unrestricted actions.", "mid"]],
    },
  },
};
export default pack;
