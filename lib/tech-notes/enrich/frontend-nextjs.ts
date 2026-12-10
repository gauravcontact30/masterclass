import type { EnrichPack } from "./source";

/** Next.js 16+: in-depth study notes for every syllabus topic (user request 2026-12-10), checked against the Next.js 16 docs. */
const pack: EnrichPack = {
  nextjs: {
    "App Router: layouts, pages and routing": {
      n: [
        ["Folders are routes", ["Each folder under app/ is a URL segment; a page.tsx makes it publicly reachable.", "[id] is a dynamic segment, [...slug] catches all, [[...slug]] is optional catch-all.", "(group) folders organise files without adding to the URL; _private folders are ignored by routing."]],
        ["Layouts and templates", ["layout.tsx wraps a segment and its children and keeps its state across navigations.", "The root layout must render <html> and <body>.", "template.tsx is like a layout but remounts on every navigation."]],
        ["Params and search params", ["In Next.js 15+ params and searchParams are promises: const { id } = await params.", "Client Components read them with useParams() and useSearchParams().", "generateStaticParams lists dynamic segments to prerender at build time."]],
        ["Navigation", ["<Link href> prefetches routes in view and navigates without a full reload.", "useRouter() in Client Components for push, replace, back and refresh; redirect() and notFound() on the server."]],
      ],
      tip: ["Keep layouts free of data that changes per page; they do not re-render on navigation.", "Co-locate components, tests and styles inside route folders; only page and route files become URLs.", "Use route groups to give sections different root layouts."],
      q: [["What is the difference between a layout and a template?", "A layout persists across navigations between its child routes, keeping state and not re-rendering. A template creates a new instance on each navigation, so state resets and effects re-run.", "mid"],
        ["Why are params a promise in Next.js 15+?", "So the framework can start rendering before request-specific values are known, enabling prerendering and streaming; you await them where needed.", "senior"]],
    },
    "Loading, error and not-found UI": {
      n: [
        ["loading.tsx", ["Wraps the segment's page in a Suspense boundary with your file as the fallback.", "Shows instantly on navigation while the page's data loads, and the layout stays interactive."]],
        ["error.tsx", ["Must be a Client Component (\"use client\"); it wraps the segment in an error boundary.", "Receives error and retry: retry() re-fetches and re-renders the segment (reset() only clears the state).", "Errors in the layout of the same segment are caught by the parent's error.tsx; global-error.tsx covers the root layout."]],
        ["not-found.tsx", ["Rendered when notFound() is called in that segment, or for unmatched URLs at the root.", "Returns a 404 status for the response."]],
        ["Choosing granularity", ["Add loading and error files to segments that load slowly or fail independently.", "Use Suspense inside a page for finer control than a whole-segment loading file."]],
      ],
      tip: ["Log errors from error.tsx in an effect to your monitoring service.", "Do not show raw error messages from the server to users; production hides them behind a digest.", "Match the loading skeleton to the real layout to avoid shifts."],
      c: [["Segment error boundary with retry", "tsx", `// app/dashboard/error.tsx
"use client";
import { useEffect } from "react";

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { reportError(error); }, [error]);
  return (
    <div role="alert">
      <h2>The dashboard could not load.</h2>
      <button onClick={() => retry()}>Try again</button>
    </div>
  );
}

// app/dashboard/loading.tsx
export default function Loading() { return <DashboardSkeleton />; }`]],
      m: [["Why must error.tsx be a Client Component?", ["To read cookies", "Error boundaries are a client feature in React", "To access the database", "Server Components cannot render buttons"], 1, "Error boundaries catch errors during client rendering and need state to show the fallback."],
        ["What does loading.tsx do?", ["Preloads images", "Wraps the page in a Suspense boundary with itself as the fallback", "Delays navigation until data loads", "Caches the page"], 1, "The file becomes the fallback of an automatic Suspense boundary around the segment's page."]],
      q: [["Which file catches an error thrown in app/shop/layout.tsx?", "Not app/shop/error.tsx, because that boundary sits inside the layout; the nearest error.tsx above it (for example app/error.tsx) or global-error.tsx catches it.", "senior"]],
    },
    "Cache Components and use cache": {
      n: [
        ["The model", ["With cacheComponents: true in next.config, nothing is cached unless you opt in with \"use cache\".", "Prerendering builds a static shell; uncached and request-specific parts stream in inside Suspense boundaries.", "Reading cookies() or headers() no longer makes the whole route dynamic, only the part inside its boundary."]],
        ["use cache", ["Put \"use cache\" at the top of an async function, component or file to cache its result.", "Arguments and closed-over values become part of the cache key, so they must be serialisable.", "Request APIs (cookies, headers) cannot be read inside a cached scope; read them outside and pass values in."]],
        ["Lifetimes and tags", ["cacheLife(\"hours\") picks a preset: seconds, minutes, hours, days, weeks, max, or a custom profile.", "Each profile sets stale (client), revalidate (server refresh) and expire (hard limit).", "cacheTag(\"products\") labels the entry so it can be invalidated later."]],
        ["Invalidating", ["updateTag(tag) in a Server Action: read-your-own-writes, the next request waits for fresh data.", "revalidateTag(tag, \"max\") in actions or route handlers: stale-while-revalidate in the background.", "revalidatePath(path) refreshes everything rendered for a path; refresh() re-renders the client router from an action."]],
      ],
      tip: ["Name a cacheLife profile on every cached function so the behaviour is obvious to readers.", "Tag by entity (product-42) and by collection (products) for precise invalidation.", "Call connection() before generating per-request values such as random ids or the current time."],
      q: [["updateTag or revalidateTag after a user edits their profile?", "updateTag inside the Server Action, so the user sees their change immediately; revalidateTag with \"max\" suits content where a short delay is acceptable, such as a blog.", "senior"],
        ["Why can you not call cookies() inside a \"use cache\" function?", "The result is shared across requests; reading request data inside would leak one user's data to another. Read it outside and pass the value as an argument so it becomes part of the key.", "senior"]],
    },
    "Server Actions and forms": {
      n: [
        ["What they are", ["Async functions marked \"use server\" that run on the server and can be called from forms or client code.", "Next.js turns each into an endpoint behind the scenes; the client calls it with a POST."]],
        ["Using them in forms", ["<form action={createPost}> calls the action with FormData and works before JavaScript loads.", "Pair with useActionState for errors and pending state, and useFormStatus for a submit button."]],
        ["After a mutation", ["Invalidate with updateTag or revalidatePath so pages show the new data.", "redirect(\"/posts/\" + id) after creating something; it throws, so call it last."]],
        ["Security", ["Every action is a public endpoint: authenticate and authorise inside it, every time.", "Validate input with a schema (Zod); never trust FormData.", "Closed-over values are encrypted, but do not pass secrets to the client in the first place."]],
      ],
      tip: ["Keep actions in a separate \"use server\" file so they are easy to find and audit.", "Return plain serialisable objects for errors; throw only for unexpected failures.", "Rate-limit actions that send email or cost money."],
      q: [["Is a Server Action safe because it is only used by a signed-in page?", "No. The action is a public POST endpoint anyone can call. It must check the session and the user's permission itself.", "senior"],
        ["How do you show validation errors from a Server Action?", "Validate with a schema, return { errors } instead of throwing, read it with useActionState and render each message next to its field.", "mid"]],
    },
    "Route handlers and webhooks": {
      n: [
        ["Route handlers", ["app/api/orders/route.ts exports functions named after HTTP methods: GET, POST, PUT, PATCH, DELETE.", "They receive a Web Request (NextRequest) and return a Response or NextResponse.", "Dynamic segments arrive as a promise: { params }: { params: Promise<{ id: string }> }."]],
        ["When to use them", ["Public APIs, webhooks from other services, file downloads and anything not driven by your own UI.", "For your own forms and buttons, Server Actions are usually simpler."]],
        ["Webhooks", ["Read the raw body with await request.text() and verify the provider's signature before parsing.", "Make the handler idempotent: the provider may deliver the same event twice.", "Respond quickly (2xx) and move slow work to a queue."]],
        ["Caching", ["GET handlers are dynamic by default; opt into caching with \"use cache\" in the functions they call.", "Use revalidateTag in a handler to refresh cached data after an external change."]],
      ],
      tip: ["Return correct status codes: 400 for bad input, 401/403 for auth, 404, 409, 422.", "Validate JSON bodies with a schema before using them.", "Never log full webhook payloads that contain personal data."],
      c: [["A verified, idempotent webhook", "typescript", `// app/api/payments/webhook/route.ts
export async function POST(request: Request) {
  const body = await request.text();                         // raw body for the signature
  const signature = request.headers.get("x-signature") ?? "";
  if (!verifySignature(body, signature, process.env.WEBHOOK_SECRET!)) {
    return new Response("Invalid signature", { status: 401 });
  }
  const event = JSON.parse(body) as PaymentEvent;
  const firstTime = await markEventProcessed(event.id);      // unique constraint on event id
  if (firstTime && event.type === "payment.captured") await queue.add("fulfil", event.data);
  return Response.json({ received: true });
}`]],
      m: [["Why read the raw body before parsing a webhook?", ["It is faster", "The signature is computed over the exact bytes sent", "JSON parsing is not allowed", "To cache it"], 1, "Re-serialising parsed JSON can change whitespace or key order, breaking the signature check."],
        ["How do you get a dynamic segment in a route handler in Next.js 15+?", ["request.params.id", "const { id } = await params", "useParams()", "process.env.id"], 1, "The second argument's params is a promise that you await."]],
      q: [["How do you make a webhook handler idempotent?", "Store each event id with a unique constraint and skip events already processed, so retries and duplicates have no extra effect.", "mid"]],
    },
    "Streaming and Suspense patterns": {
      n: [
        ["What streaming is", ["The server sends HTML in chunks: the shell first, then each Suspense boundary's content as its data resolves.", "Users see and use the page sooner; slow parts no longer block fast ones."]],
        ["Where boundaries go", ["Wrap each independent slow component in <Suspense> with a skeleton fallback.", "loading.tsx covers a whole segment; inline Suspense covers a component.", "With Cache Components, uncached or request-time data must sit inside a boundary."]],
        ["Avoiding waterfalls", ["Start independent requests in parallel (Promise.all or separate components) instead of awaiting one after another.", "Pass a promise down and read it with use() in a Client Component to start fetching early."]],
        ["Measuring", ["Watch Time to First Byte and Largest Contentful Paint; streaming improves both when boundaries are well placed."]],
      ],
      tip: ["Do not wrap the whole page in one boundary; you lose the benefit.", "Keep fallbacks the same size as the final content.", "Put the most important content outside or above slow boundaries."],
      c: [["Parallel data in separate boundaries", "tsx", `export default function Dashboard() {
  return (
    <>
      <h1>Dashboard</h1>                                      {/* in the static shell */}
      <Suspense fallback={<CardSkeleton />}><Revenue /></Suspense>
      <Suspense fallback={<ListSkeleton />}><RecentOrders /></Suspense>
    </>
  );
}

async function Revenue() {
  const total = await getRevenue();                            // runs in parallel with RecentOrders
  return <Card title="Revenue" value={total} />;
}`]],
      m: [["What does a Suspense boundary do during streaming?", ["Blocks the whole response", "Sends its fallback first and its content when ready", "Caches the component", "Moves the component to the client"], 1, "The fallback is part of the early HTML; the content streams in later and replaces it."],
        ["How do you avoid a request waterfall in Server Components?", ["Await each fetch in sequence", "Start independent requests in parallel", "Use useEffect", "Disable streaming"], 1, "Sequential awaits add their latencies; parallel requests overlap them."]],
      q: [["Why might a page still feel slow despite streaming?", "Boundaries may be too coarse, the shell itself may await slow data, or requests run sequentially in one component. Split boundaries and parallelise requests.", "senior"]],
    },
    "proxy.ts, Turbopack and Next.js 16 changes": {
      n: [
        ["proxy.ts", ["middleware.ts is renamed proxy.ts in Next.js 16; export a function named proxy (or default).", "It runs before routes render, on the Node.js runtime by default.", "Use it for redirects, rewrites, headers and quick checks, with a matcher to limit which paths it runs on."]],
        ["What not to do in proxy", ["Do not do full session checks or database work there; it runs on every matched request.", "Do an optimistic cookie check in proxy and the real authorisation next to the data."]],
        ["Turbopack", ["The default bundler for next dev and next build in Next.js 16.", "Faster startup and updates; webpack remains available with a flag for custom loaders."]],
        ["Other changes", ["params, searchParams, cookies() and headers() are async.", "Cache Components (\"use cache\") replace the old implicit caching model when enabled.", "revalidateTag takes a cacheLife profile as its second argument; updateTag and refresh are new for Server Actions."]],
      ],
      tip: ["Keep the proxy matcher narrow so static assets skip it.", "Run the official codemod when upgrading, then read each change it made.", "Pin your Next.js version and read the upgrade guide before bumping majors."],
      q: [["Why was middleware renamed to proxy?", "The name says what it is: a network boundary in front of the app that rewrites, redirects or sets headers, not a place for general application logic.", "mid"],
        ["Where should authorisation live if not in proxy?", "In a data access layer used by Server Components, Server Actions and route handlers, checking the session close to each data read or write.", "senior"]],
    },
    "Rendering, images, metadata and performance": {
      n: [
        ["Rendering", ["Server Components render on the server; the static shell is prerendered and dynamic parts stream at request time.", "Client Components render on the server for HTML, then hydrate in the browser.", "Keep client bundles small by keeping \"use client\" at the leaves."]],
        ["Images and fonts", ["next/image resizes, serves modern formats and lazy-loads; set width and height (or fill) to prevent layout shift.", "Give the main hero image the preload prop so it loads first (priority is deprecated in Next.js 16).", "next/font self-hosts fonts with no layout shift and no requests to font providers at runtime."]],
        ["Metadata", ["Export metadata or generateMetadata from a layout or page for title, description and Open Graph.", "Use opengraph-image, sitemap.ts and robots.ts file conventions."]],
        ["Performance checks", ["Measure Core Web Vitals (LCP, INP, CLS) with real-user data, not only lab tests.", "Lazy-load heavy client components with next/dynamic and analyse bundles."]],
      ],
      tip: ["Always give images a sizes attribute when using fill or responsive layouts.", "Do not import large libraries into the root layout.", "Prefer CSS for animations over JavaScript."],
      q: [["How does next/image prevent layout shift?", "It requires width and height (or fill with a sized parent), so the browser reserves the space before the image loads.", "basic"],
        ["How would you cut a page's JavaScript?", "Move non-interactive parts to Server Components, push \"use client\" to leaves, lazy-load heavy widgets with next/dynamic and check the bundle analyser for large dependencies.", "senior"]],
    },
    "Authentication patterns": {
      n: [
        ["Layers", ["Authentication: who the user is (session cookie or token).", "Authorisation: what they may do; check it for every data read and write.", "Use an auth library (Auth.js, Better Auth, Clerk, Kinde) instead of writing crypto yourself."]],
        ["Where to check", ["proxy.ts: an optimistic check (is there a session cookie?) to redirect early.", "A data access layer: verify the session and permissions before each query; call it from Server Components and Server Actions.", "Server Actions and route handlers are public endpoints: check inside each."]],
        ["Sessions", ["Stateless (signed or encrypted cookie, JWT) or database sessions that can be revoked.", "Cookies: HttpOnly, Secure, SameSite=Lax, and a sensible expiry."]],
        ["With caching", ["Do not cache user-specific data in shared caches; read the session outside \"use cache\" and pass only what is needed.", "Return only the fields the UI needs (DTOs), never whole user records."]],
      ],
      tip: ["Never rely on hiding a button as authorisation.", "Use the server-only package for files that read secrets.", "Rotate secrets and log sign-in events."],
      c: [["A data access layer check", "typescript", `// lib/dal.ts
import "server-only";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const verifySession = cache(async () => {
  const token = (await cookies()).get("session")?.value;
  const session = token ? await decrypt(token) : null;
  if (!session?.userId) redirect("/login");
  return { userId: session.userId, role: session.role };
});

export async function getInvoice(id: string) {
  const { userId } = await verifySession();
  return db.invoice.findFirst({ where: { id, ownerId: userId }, select: { id: true, total: true } });
}`]],
      m: [["Where should the definitive permission check happen?", ["Only in proxy.ts", "In the data access layer before each read or write", "In the client component", "In next.config"], 1, "Checks close to the data cannot be bypassed by calling an action or route directly."],
        ["Which cookie flag stops JavaScript from reading a session cookie?", ["Secure", "HttpOnly", "SameSite", "Path"], 1, "HttpOnly cookies are sent with requests but are hidden from document.cookie."]],
      q: [["Why is checking auth only in a layout not enough?", "Layouts do not re-render on every navigation and do not protect Server Actions or route handlers; checks must sit next to the data each request uses.", "senior"]],
    },
    "Environment variables and config": {
      n: [
        ["Loading", ["Next.js reads .env, .env.local, .env.development and .env.production; .env.local overrides and is not committed.", "Variables are available on the server as process.env.NAME."]],
        ["Browser exposure", ["Only variables prefixed NEXT_PUBLIC_ reach the browser, and they are inlined at build time.", "Changing a NEXT_PUBLIC_ value needs a rebuild; server variables can change between deployments without one."]],
        ["next.config", ["next.config.ts configures images, redirects, headers, cacheComponents and experimental flags.", "Keep it small; read environment-specific values from env vars."]],
        ["Validation", ["Validate env vars at start-up with a schema so a missing key fails fast with a clear message."]],
      ],
      tip: ["Never put secrets in NEXT_PUBLIC_ variables.", "Commit a .env.example listing every key without values.", "Read env vars in one module and import typed values elsewhere."],
      c: [["Typed, validated env", "typescript", `// lib/env.ts
import { z } from "zod";

const schema = z.object({
  DATABASE_URL: z.string().url(),
  STRIPE_SECRET_KEY: z.string().min(1),
  NEXT_PUBLIC_SITE_URL: z.string().url(),
});

export const env = schema.parse(process.env);   // throws at start-up if anything is missing`]],
      m: [["Which variable can a Client Component read?", ["DATABASE_URL", "NEXT_PUBLIC_SITE_URL", "API_SECRET", "Any variable in .env.local"], 1, "Only NEXT_PUBLIC_ variables are inlined into the client bundle."],
        ["When is a NEXT_PUBLIC_ variable's value fixed?", ["At request time", "At build time", "When the user signs in", "Never, it is live"], 1, "It is inlined into the JavaScript during next build."]],
      q: [["How do you run one build in several environments with different public values?", "Avoid NEXT_PUBLIC_ for those values: read them on the server at request time and pass them down, or expose them through an API, because public variables are fixed at build.", "senior"]],
    },
    "Deployment and self-hosting": {
      n: [
        ["Options", ["A managed platform handles builds, CDN, images and caching for you.", "Self-host with next build and next start on Node.js, or a Docker image.", "output: \"export\" produces a static site, without server features."]],
        ["Self-hosting essentials", ["output: \"standalone\" copies only the files and dependencies needed to run, for small images.", "Put a CDN or reverse proxy in front for TLS, compression and static assets.", "Image optimisation runs on your server; make sure the sharp package is available."]],
        ["Several instances", ["Share the cache between instances with a custom cache handler (Redis, for example).", "Keep the build id and Server Action encryption key the same across instances."]],
        ["Operations", ["Health checks, structured logs and instrumentation.ts for tracing.", "Graceful shutdown so in-flight requests finish during deploys."]],
      ],
      tip: ["Build once, deploy the same artefact to every environment.", "Run database migrations as a separate step before switching traffic.", "Watch memory: a long-running Node server needs limits and restarts like any service."],
      c: [["A small production Docker image", "bash", `# Dockerfile (with output: "standalone" in next.config)
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app/.next/standalone ./
COPY --from=build /app/.next/static ./.next/static
COPY --from=build /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]`]],
      m: [["What does output: \"standalone\" produce?", ["A static HTML export", "A minimal server folder with only the needed files and dependencies", "A Docker image", "A serverless function per route"], 1, "It traces imports and copies just what the server needs into .next/standalone."],
        ["Why share a cache handler across instances?", ["To use less disk", "So revalidation and cached data stay consistent between servers", "It is required for TLS", "To enable Turbopack"], 1, "Otherwise each instance keeps its own cache and users see different versions."]],
      q: [["What changes when you run Next.js on several servers?", "Caches and revalidation must be shared (custom cache handler), the encryption key and build must match, and sessions must not depend on one server's memory.", "senior"]],
    },
  },
};
export default pack;
