import "server-only";
import type { StudioTech } from "./types";

/* API Studio content: Next.js 16 (checked against the docs bundled with next), React 19, Zustand 5, TanStack Query 5 and Playwright. */
export const STUDIO: StudioTech[] = [
  {
    id: "nextjs",
    apis: [
      {
        name: "use cache", kind: "directive", importLine: "import { cacheLife, cacheTag, updateTag, revalidateTag } from \"next/cache\"",
        summary: "Caches the result of an async function, component or whole file; arguments become the cache key, cacheLife sets how long, cacheTag lets you expire it on demand.",
        syntaxLang: "ts",
        syntax: `// next.config.ts
const nextConfig: NextConfig = { cacheComponents: true };

async function getData(arg: SerializableArg): Promise<T> {
  "use cache";
  cacheLife(profile: "seconds" | "minutes" | "hours" | "days" | "weeks" | "max" | { stale?: number; revalidate?: number; expire?: number }): void;
  cacheTag(...tags: string[]): void;
  return ...;
}

// expire later, from a Server Action or Route Handler
updateTag(tag: string): void;                                      // read-your-own-writes
revalidateTag(tag: string, profile: string | { expire?: number }): void;`,
        params: [
          { name: "arguments of the cached function", type: "serializable values", required: false, description: "Become part of the cache key. Functions, class instances and Symbols are not allowed; pass plain data." },
          { name: "cacheLife(profile)", type: "preset name | { stale, revalidate, expire }", required: false, default: "\"default\"", description: "How long the entry is served, when it is refreshed in the background, and when it expires (seconds)." },
          { name: "cacheTag(...tags)", type: "string[]", required: false, description: "Labels the entry so updateTag / revalidateTag can expire it." },
        ],
        returns: { type: "Promise<T>", description: "The cached return value; the first call runs the function, later calls with the same arguments get the stored result until it expires." },
        throws: ["Calling cacheLife or cacheTag outside a \"use cache\" scope throws.", "Reading cookies() or headers() inside a cached scope throws: read them outside and pass values in."],
        notes: ["Needs cacheComponents: true in next.config.", "revalidateTag(tag) with one argument is deprecated in Next.js 16: pass a profile such as \"max\"."],
        examples: {
          simple: {
            title: "Cache a data function for an hour", summary: "The first request fetches; the rest are served from the cache.", run: "npm run dev", output: "GET /products 200 in 8ms (cache hit)",
            files: [{ path: "app/products/page.tsx", lang: "tsx", code: `import { cacheLife } from "next/cache";

async function getProducts() {
  "use cache";
  cacheLife("hours");
  const res = await fetch("https://api.example.com/products");
  return (await res.json()) as { id: string; name: string; price: number }[];
}

export default async function ProductsPage() {
  const products = await getProducts();
  return (
    <ul>
      {products.map(p => <li key={p.id}>{p.name} · ₹{p.price}</li>)}
    </ul>
  );
}` }],
          },
          hard: {
            title: "Tagged cache with instant updates", summary: "A cached component is expired the moment a Server Action changes its data.",
            run: "npm run dev", output: "Posted → list shows the new post immediately (updateTag)",
            files: [{ path: "app/blog/page.tsx", lang: "tsx", code: `import { cacheLife, cacheTag, updateTag } from "next/cache";
import { db } from "@/lib/db";

async function Posts({ author }: { author: string }) {
  "use cache";
  cacheLife({ stale: 60, revalidate: 300, expire: 3600 });
  cacheTag("posts", \`posts-\${author}\`);
  const posts = await db.post.findMany({ where: { author }, orderBy: { createdAt: "desc" } });
  return <ul>{posts.map(p => <li key={p.id}>{p.title}</li>)}</ul>;
}

async function createPost(formData: FormData) {
  "use server";
  const author = String(formData.get("author"));
  await db.post.create({ data: { title: String(formData.get("title")), author } });
  updateTag(\`posts-\${author}\`); // the author sees their post at once
}

export default function Blog() {
  return (
    <>
      <form action={createPost}>
        <input name="title" required />
        <input type="hidden" name="author" value="asha" />
        <button>Publish</button>
      </form>
      <Posts author="asha" />
    </>
  );
}` }],
          },
          complex: {
            title: "Cached catalogue with a CMS webhook", summary: "A cached data layer, a page that streams around it, and a webhook that expires product tags when the CMS changes.",
            run: "npm run build && npm start", output: "POST /api/revalidate 200 {\"expired\":[\"product-42\",\"catalog\"]}",
            files: [
              { path: "next.config.ts", lang: "ts", code: `import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
};

export default nextConfig;` },
              { path: "lib/catalog.ts", lang: "ts", code: `import { cacheLife, cacheTag } from "next/cache";

export type Product = { id: string; name: string; price: number; stock: number };

export async function getProduct(id: string): Promise<Product> {
  "use cache";
  cacheLife("days");
  cacheTag("catalog", \`product-\${id}\`);
  const res = await fetch(\`\${process.env.CMS_URL}/products/\${id}\`);
  if (!res.ok) throw new Error(\`Product \${id}: \${res.status}\`);
  return res.json();
}` },
              { path: "app/p/[id]/page.tsx", lang: "tsx", code: `import { Suspense } from "react";
import { getProduct } from "@/lib/catalog";
import { LiveStock } from "./live-stock";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = await getProduct(id); // cached
  return (
    <article>
      <h1>{product.name}</h1>
      <p>₹{product.price.toLocaleString("en-IN")}</p>
      <Suspense fallback={<p>Checking stock…</p>}>
        <LiveStock id={id} /> {/* dynamic, streams in */}
      </Suspense>
    </article>
  );
}` },
              { path: "app/api/revalidate/route.ts", lang: "ts", code: `import { revalidateTag } from "next/cache";

export async function POST(request: Request) {
  if (request.headers.get("x-webhook-secret") !== process.env.CMS_SECRET) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }
  const { productId } = (await request.json()) as { productId: string };
  const tags = [\`product-\${productId}\`, "catalog"];
  for (const tag of tags) revalidateTag(tag, "max");
  return Response.json({ expired: tags });
}` },
            ],
          },
        },
      },
      {
        name: "proxy", kind: "file convention", importLine: "import { NextResponse, type NextRequest } from \"next/server\"",
        summary: "proxy.ts (formerly middleware.ts) runs before a request is rendered: redirect, rewrite, set headers or cookies, or answer directly.",
        syntaxLang: "ts",
        syntax: `// proxy.ts, next to app/
export function proxy(request: NextRequest, event: NextFetchEvent):
  NextResponse | Response | undefined | Promise<NextResponse | Response | undefined>

export const config = {
  matcher: string | string[] | { source: string; has?: RouteHas[]; missing?: RouteHas[]; locale?: false }[],
};`,
        params: [
          { name: "request", type: "NextRequest", required: true, description: "The incoming request: nextUrl (pathname, searchParams), cookies, headers, geo-independent." },
          { name: "event", type: "NextFetchEvent", required: false, description: "event.waitUntil(promise) keeps work (logging) running after the response." },
          { name: "config.matcher", type: "string | string[] | object[]", required: false, description: "Paths the proxy runs on. Without it, it runs on every request, static files included." },
        ],
        returns: { type: "NextResponse | Response | undefined", description: "NextResponse.next() continues (optionally with headers), .redirect(url) and .rewrite(url) change the route, a Response answers directly; undefined continues." },
        notes: ["The middleware file convention is deprecated in Next.js 16 and renamed to proxy.", "Keep it fast: no heavy database work; check a cookie, not a full session."],
        examples: {
          simple: {
            title: "Redirect a retired path", summary: "One function, one matcher.", run: "npm run dev", output: "GET /about → 307 /company",
            files: [{ path: "proxy.ts", lang: "ts", code: `import { NextResponse, type NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  return NextResponse.redirect(new URL("/company", request.url));
}

export const config = {
  matcher: "/about/:path*",
};` }],
          },
          hard: {
            title: "Auth gate with a return path and headers", summary: "Unsigned visitors are sent to sign-in with the page they wanted; signed-in requests get a request id header.",
            run: "npm run dev", output: "GET /dashboard (no cookie) → 307 /sign-in?next=%2Fdashboard",
            files: [{ path: "proxy.ts", lang: "ts", code: `import { NextResponse, type NextRequest } from "next/server";

const PUBLIC = ["/", "/sign-in", "/pricing"];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const signedIn = request.cookies.has("session");

  if (!signedIn && !PUBLIC.includes(pathname)) {
    const url = new URL("/sign-in", request.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }

  const headers = new Headers(request.headers);
  headers.set("x-request-id", crypto.randomUUID());
  return NextResponse.next({ request: { headers } });
}

export const config = {
  // everything except API routes, static files and images
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\\\.png$).*)"],
};` }],
          },
          complex: {
            title: "Locale routing, A/B buckets and rate-limit headers", summary: "The proxy picks the language, assigns an experiment bucket in a cookie, rewrites to the variant, and logs after responding.",
            run: "npm run dev", output: "GET /pricing → rewrite /hi/pricing/b  (set-cookie: ab=b; lang=hi)",
            files: [
              { path: "lib/locale.ts", lang: "ts", code: `export const LOCALES = ["en", "hi"] as const;
export type Locale = (typeof LOCALES)[number];

export function pickLocale(acceptLanguage: string | null, saved?: string): Locale {
  if (saved && (LOCALES as readonly string[]).includes(saved)) return saved as Locale;
  return acceptLanguage?.toLowerCase().startsWith("hi") ? "hi" : "en";
}` },
              { path: "proxy.ts", lang: "ts", code: `import { NextResponse, type NextFetchEvent, type NextRequest } from "next/server";
import { pickLocale } from "@/lib/locale";

export function proxy(request: NextRequest, event: NextFetchEvent) {
  const lang = pickLocale(request.headers.get("accept-language"), request.cookies.get("lang")?.value);
  const bucket = request.cookies.get("ab")?.value ?? (Math.random() < 0.5 ? "a" : "b");

  const url = request.nextUrl.clone();
  url.pathname = \`/\${lang}\${url.pathname}/\${bucket}\`;
  const response = NextResponse.rewrite(url);

  response.cookies.set("lang", lang, { path: "/", maxAge: 60 * 60 * 24 * 365 });
  response.cookies.set("ab", bucket, { path: "/", maxAge: 60 * 60 * 24 * 30 });
  response.headers.set("x-experiment", \`pricing:\${bucket}\`);

  event.waitUntil(fetch(process.env.ANALYTICS_URL!, { method: "POST", body: JSON.stringify({ path: request.nextUrl.pathname, bucket }) }));
  return response;
}

export const config = { matcher: ["/pricing", "/checkout"] };` },
              { path: "app/[lang]/pricing/[bucket]/page.tsx", lang: "tsx", code: `export default async function Pricing({ params }: { params: Promise<{ lang: "en" | "hi"; bucket: "a" | "b" }> }) {
  const { lang, bucket } = await params;
  const title = lang === "hi" ? "योजनाएँ" : "Plans";
  return <h1>{title} {bucket === "b" && <small>· 20% off yearly</small>}</h1>;
}` },
            ],
          },
        },
      },
    ],
  },
  {
    id: "react",
    apis: [
      {
        name: "useActionState", kind: "hook", importLine: "import { useActionState } from \"react\"",
        summary: "Runs a form action, keeps its last result as state and tells you while it is pending: forms without useState, onSubmit or loading flags.",
        syntaxLang: "ts",
        syntax: `const [state, formAction, isPending] = useActionState<State, Payload>(
  action: (previousState: Awaited<State>, payload: Payload) => State | Promise<State>,
  initialState: Awaited<State>,
  permalink?: string,
): [state: Awaited<State>, dispatch: (payload: Payload) => void, isPending: boolean];`,
        params: [
          { name: "action", type: "(previousState, payload) => State | Promise<State>", required: true, description: "Called on submit with the previous state and the FormData (or the payload you dispatch). Its return value becomes the new state. Can be a Server Function." },
          { name: "initialState", type: "Awaited<State>", required: true, description: "The state before the first submit." },
          { name: "permalink", type: "string", required: false, description: "With Server Functions: the URL the form submits to before JavaScript loads (progressive enhancement)." },
        ],
        returns: { type: "[state, formAction, isPending]", description: "The current state, a function to pass to <form action> or call inside a transition, and true while the action runs." },
        notes: ["Calling the dispatch function outside a form or transition logs a warning: wrap it in startTransition."],
        examples: {
          simple: {
            title: "A newsletter form", summary: "The action's return value is the message under the form.", run: "npm run dev", output: "Subscribed asha@example.com ✓",
            files: [{ path: "Newsletter.tsx", lang: "tsx", code: `import { useActionState } from "react";

async function subscribe(_prev: string, formData: FormData) {
  const email = String(formData.get("email"));
  await new Promise(r => setTimeout(r, 500));
  return \`Subscribed \${email} ✓\`;
}

export function Newsletter() {
  const [message, formAction, isPending] = useActionState(subscribe, "");
  return (
    <form action={formAction}>
      <input name="email" type="email" required />
      <button disabled={isPending}>{isPending ? "Saving…" : "Subscribe"}</button>
      <p>{message}</p>
    </form>
  );
}` }],
          },
          hard: {
            title: "Validation errors that keep the input", summary: "The state carries field errors and the submitted values.", run: "npm run dev", output: "Password: at least 8 characters",
            files: [{ path: "SignUp.tsx", lang: "tsx", code: `import { useActionState } from "react";

type State = { ok: boolean; errors: Partial<Record<"email" | "password", string>>; values: { email: string } };

async function signUp(_prev: State, formData: FormData): Promise<State> {
  const email = String(formData.get("email") ?? "");
  const password = String(formData.get("password") ?? "");
  const errors: State["errors"] = {};
  if (!email.includes("@")) errors.email = "Enter a valid email";
  if (password.length < 8) errors.password = "At least 8 characters";
  if (Object.keys(errors).length) return { ok: false, errors, values: { email } };
  await fetch("/api/sign-up", { method: "POST", body: formData });
  return { ok: true, errors: {}, values: { email: "" } };
}

export function SignUp() {
  const [state, formAction, isPending] = useActionState(signUp, { ok: false, errors: {}, values: { email: "" } });
  if (state.ok) return <p>Check your inbox to confirm.</p>;
  return (
    <form action={formAction} noValidate>
      <input name="email" defaultValue={state.values.email} aria-invalid={!!state.errors.email} />
      {state.errors.email && <p role="alert">Email: {state.errors.email}</p>}
      <input name="password" type="password" aria-invalid={!!state.errors.password} />
      {state.errors.password && <p role="alert">Password: {state.errors.password}</p>}
      <button disabled={isPending}>Create account</button>
    </form>
  );
}` }],
          },
          complex: {
            title: "Server Function + optimistic cart", summary: "A Server Function validates with Zod and writes to the database; the client shows the item at once with useOptimistic.",
            run: "npm run dev", output: "Added to cart (3 items) — optimistic row confirmed",
            files: [
              { path: "app/cart/actions.ts", lang: "ts", code: `"use server";
import { z } from "zod";
import { db } from "@/lib/db";

const Item = z.object({ sku: z.string().min(1), qty: z.coerce.number().int().min(1).max(10) });
export type CartState = { items: { sku: string; qty: number }[]; error?: string };

export async function addToCart(prev: CartState, formData: FormData): Promise<CartState> {
  const parsed = Item.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ...prev, error: parsed.error.issues[0].message };
  await db.cartItem.upsert({ where: { sku: parsed.data.sku }, update: { qty: { increment: parsed.data.qty } }, create: parsed.data });
  return { items: await db.cartItem.findMany() };
}` },
              { path: "app/cart/add-button.tsx", lang: "tsx", code: `"use client";
import { useActionState, useOptimistic } from "react";
import { addToCart, type CartState } from "./actions";

export function AddButton({ sku, initial }: { sku: string; initial: CartState }) {
  const [state, formAction, isPending] = useActionState(addToCart, initial);
  const [items, addOptimistic] = useOptimistic(state.items, (list, item: { sku: string; qty: number }) => [...list, item]);

  return (
    <form action={formData => { addOptimistic({ sku, qty: 1 }); formAction(formData); }}>
      <input type="hidden" name="sku" value={sku} />
      <input type="hidden" name="qty" value="1" />
      <button disabled={isPending}>Add to cart</button>
      <p aria-live="polite">{items.length} items{state.error && \` · \${state.error}\`}</p>
    </form>
  );
}` },
              { path: "app/cart/page.tsx", lang: "tsx", code: `import { db } from "@/lib/db";
import { AddButton } from "./add-button";

export default async function CartPage() {
  const items = await db.cartItem.findMany();
  return <AddButton sku="KURTA-M-BLUE" initial={{ items }} />;
}` },
            ],
          },
        },
      },
      {
        name: "use", kind: "API", importLine: "import { use } from \"react\"",
        summary: "Reads the value of a Promise (suspending until it resolves) or a context. Unlike hooks, it can be called inside conditions and loops.",
        syntaxLang: "ts",
        syntax: `const value: T = use<T>(resource: Promise<T> | Usable<T> | Context<T>);`,
        params: [
          { name: "resource", type: "Promise<T> | Context<T>", required: true, description: "A Promise created outside the render (passed from a Server Component or cached), or a context object." },
        ],
        returns: { type: "T", description: "The resolved value of the Promise, or the context's current value. While pending, the nearest <Suspense> shows its fallback; a rejection goes to the nearest error boundary." },
        throws: ["A rejected Promise is thrown to the nearest Error Boundary.", "Creating the Promise during render (use(fetch(...))) re-creates it every render: create it outside."],
        examples: {
          simple: {
            title: "Read a context conditionally", summary: "use works where useContext cannot: after an early return.", run: "npm run dev", output: "Welcome back, Kabir",
            files: [{ path: "Greeting.tsx", lang: "tsx", code: `import { createContext, use } from "react";

export const UserContext = createContext<{ name: string } | null>(null);

export function Greeting({ show }: { show: boolean }) {
  if (!show) return null;
  const user = use(UserContext); // allowed after a condition
  return <p>Welcome back, {user?.name ?? "guest"}</p>;
}` }],
          },
          hard: {
            title: "Stream data from a Server Component", summary: "The server starts the fetch, the client reads the promise inside Suspense.", run: "npm run dev", output: "Loading comments… → 12 comments",
            files: [{ path: "app/post/[id]/page.tsx", lang: "tsx", code: `import { Suspense } from "react";
import { Comments } from "./comments";

async function getComments(id: string) {
  const res = await fetch(\`https://api.example.com/posts/\${id}/comments\`);
  return (await res.json()) as { id: number; text: string }[];
}

export default async function Post({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const comments = getComments(id); // not awaited: streams to the client
  return (
    <Suspense fallback={<p>Loading comments…</p>}>
      <Comments promise={comments} />
    </Suspense>
  );
}` }, { path: "app/post/[id]/comments.tsx", lang: "tsx", code: `"use client";
import { use } from "react";

export function Comments({ promise }: { promise: Promise<{ id: number; text: string }[]> }) {
  const comments = use(promise);
  return <ul>{comments.map(c => <li key={c.id}>{c.text}</li>)}</ul>;
}` }],
          },
          complex: {
            title: "Parallel streams with an error boundary", summary: "Two promises resolve independently; a failure shows a retry card without breaking the page.",
            run: "npm run dev", output: "Profile shown at 120ms · Orders shown at 640ms · Recommendations: retry card",
            files: [
              { path: "app/account/data.ts", lang: "ts", code: `export type Profile = { name: string; city: string };
export type Order = { id: string; total: number };

export const getProfile = (): Promise<Profile> => fetch("https://api.example.com/me").then(r => r.json());
export const getOrders = (): Promise<Order[]> => fetch("https://api.example.com/orders").then(r => r.json());` },
              { path: "app/account/page.tsx", lang: "tsx", code: `import { Suspense } from "react";
import { ErrorBoundary } from "react-error-boundary";
import { getOrders, getProfile } from "./data";
import { OrdersList, ProfileCard } from "./parts";

export default function Account() {
  const profile = getProfile(); // both start now, in parallel
  const orders = getOrders();
  return (
    <>
      <Suspense fallback={<p>Loading profile…</p>}><ProfileCard promise={profile} /></Suspense>
      <ErrorBoundary fallback={<p>Orders could not load. <a href="">Retry</a></p>}>
        <Suspense fallback={<p>Loading orders…</p>}><OrdersList promise={orders} /></Suspense>
      </ErrorBoundary>
    </>
  );
}` },
              { path: "app/account/parts.tsx", lang: "tsx", code: `"use client";
import { use } from "react";
import type { Order, Profile } from "./data";

export function ProfileCard({ promise }: { promise: Promise<Profile> }) {
  const { name, city } = use(promise);
  return <h2>{name} · {city}</h2>;
}

export function OrdersList({ promise }: { promise: Promise<Order[]> }) {
  const orders = use(promise);
  return <ul>{orders.map(o => <li key={o.id}>{o.id}: ₹{o.total}</li>)}</ul>;
}` },
            ],
          },
        },
      },
    ],
  },
  {
    id: "zustand",
    apis: [
      {
        name: "create", kind: "function", importLine: "import { create } from \"zustand\"",
        summary: "Creates a store from a function that receives set and get, and returns a hook; components subscribe to just the slice they select.",
        syntaxLang: "ts",
        syntax: `create<T>()(
  stateCreator: (
    set: (partial: T | Partial<T> | ((state: T) => T | Partial<T>), replace?: boolean) => void,
    get: () => T,
    store: StoreApi<T>,
  ) => T,
): UseBoundStore<StoreApi<T>>

// the returned hook
useStore<U>(selector?: (state: T) => U): U
useStore.getState(): T;  useStore.setState(...);  useStore.subscribe(listener): () => void`,
        params: [
          { name: "stateCreator", type: "(set, get, store) => T", required: true, description: "Returns the initial state and the actions that change it." },
          { name: "set", type: "(partial | updater, replace?) => void", required: true, description: "Merges a partial state (shallowly) or replaces it with replace = true." },
          { name: "get", type: "() => T", required: true, description: "Reads the current state inside actions." },
          { name: "selector (hook)", type: "(state: T) => U", required: false, default: "whole state", description: "Picks what the component needs; it re-renders only when that value changes (Object.is)." },
        ],
        returns: { type: "UseBoundStore<StoreApi<T>>", description: "A hook with getState, setState, subscribe and getInitialState attached, usable inside and outside React." },
        notes: ["In TypeScript use the curried form create<T>()(...) so middleware types infer.", "A selector returning a new object each time needs useShallow."],
        examples: {
          simple: {
            title: "A counter store", summary: "State and actions in one place.", run: "npm run dev", output: "Count: 3",
            files: [{ path: "counter.tsx", lang: "tsx", code: `import { create } from "zustand";

type Counter = { count: number; increment: () => void; reset: () => void };

export const useCounter = create<Counter>()(set => ({
  count: 0,
  increment: () => set(state => ({ count: state.count + 1 })),
  reset: () => set({ count: 0 }),
}));

export function CounterButton() {
  const count = useCounter(s => s.count);
  const increment = useCounter(s => s.increment);
  return <button onClick={increment}>Count: {count}</button>;
}` }],
          },
          hard: {
            title: "Async actions and derived values with useShallow", summary: "An action fetches and sets loading; a component selects several fields without extra renders.",
            run: "npm run dev", output: "3 todos · 1 done",
            files: [{ path: "todos.tsx", lang: "tsx", code: `import { create } from "zustand";
import { useShallow } from "zustand/react/shallow";

type Todo = { id: number; title: string; done: boolean };
type TodoStore = {
  todos: Todo[]; loading: boolean; error: string | null;
  load: () => Promise<void>;
  toggle: (id: number) => void;
};

export const useTodos = create<TodoStore>()((set, get) => ({
  todos: [], loading: false, error: null,
  load: async () => {
    if (get().loading) return;
    set({ loading: true, error: null });
    try {
      const res = await fetch("/api/todos");
      set({ todos: await res.json(), loading: false });
    } catch (e) {
      set({ error: String(e), loading: false });
    }
  },
  toggle: id => set(s => ({ todos: s.todos.map(t => (t.id === id ? { ...t, done: !t.done } : t)) })),
}));

export function Summary() {
  const { total, done } = useTodos(useShallow(s => ({ total: s.todos.length, done: s.todos.filter(t => t.done).length })));
  return <p>{total} todos · {done} done</p>;
}` }],
          },
          complex: {
            title: "Slices pattern for a large app", summary: "Each feature writes its own slice; one store combines them with full types.",
            run: "npm run dev", output: "auth.user = Meera · cart.items = 2",
            files: [
              { path: "store/auth-slice.ts", lang: "ts", code: `import type { StateCreator } from "zustand";
import type { AppState } from "./index";

export type AuthSlice = { user: { name: string } | null; signIn: (name: string) => void; signOut: () => void };

export const createAuthSlice: StateCreator<AppState, [], [], AuthSlice> = set => ({
  user: null,
  signIn: name => set({ user: { name } }),
  signOut: () => set({ user: null, items: [] }), // touches the cart slice too
});` },
              { path: "store/cart-slice.ts", lang: "ts", code: `import type { StateCreator } from "zustand";
import type { AppState } from "./index";

export type CartSlice = { items: { sku: string; qty: number }[]; add: (sku: string) => void; total: () => number };

export const createCartSlice: StateCreator<AppState, [], [], CartSlice> = (set, get) => ({
  items: [],
  add: sku => set(s => ({ items: [...s.items, { sku, qty: 1 }] })),
  total: () => get().items.reduce((n, i) => n + i.qty, 0),
});` },
              { path: "store/index.ts", lang: "ts", code: `import { create } from "zustand";
import { createAuthSlice, type AuthSlice } from "./auth-slice";
import { createCartSlice, type CartSlice } from "./cart-slice";

export type AppState = AuthSlice & CartSlice;

export const useApp = create<AppState>()((...a) => ({
  ...createAuthSlice(...a),
  ...createCartSlice(...a),
}));` },
            ],
          },
        },
      },
      {
        name: "persist", kind: "middleware", importLine: "import { persist, createJSONStorage } from \"zustand/middleware\"",
        summary: "Saves a store to storage (localStorage by default) and restores it on load, with partial saves, versions and migrations.",
        syntaxLang: "ts",
        syntax: `persist<T, U = T>(
  stateCreator: StateCreator<T>,
  options: {
    name: string;
    storage?: PersistStorage<U>;                 // createJSONStorage(() => localStorage)
    partialize?: (state: T) => U;
    version?: number;
    migrate?: (persistedState: unknown, version: number) => U | Promise<U>;
    merge?: (persistedState: unknown, currentState: T) => T;
    onRehydrateStorage?: (state: T) => ((state?: T, error?: unknown) => void) | void;
    skipHydration?: boolean;
  },
): StateCreator<T>`,
        params: [
          { name: "name", type: "string", required: true, description: "The storage key; must be unique per store." },
          { name: "storage", type: "PersistStorage", required: false, default: "localStorage (JSON)", description: "createJSONStorage(() => sessionStorage) or an async storage (IndexedDB, AsyncStorage)." },
          { name: "partialize", type: "(state) => U", required: false, description: "Saves only some keys (never functions or secrets)." },
          { name: "version / migrate", type: "number / (state, version) => U", required: false, default: "0", description: "Upgrades saved data when its shape changes." },
          { name: "skipHydration", type: "boolean", required: false, default: "false", description: "Do not restore on create; call useStore.persist.rehydrate() yourself (useful with SSR)." },
        ],
        returns: { type: "StateCreator<T>", description: "A creator to pass to create(); the hook gains .persist with rehydrate(), hasHydrated(), clearStorage() and onFinishHydration()." },
        examples: {
          simple: {
            title: "Remember the theme", summary: "One option and the value survives reloads.", run: "npm run dev", output: "localStorage['prefs'] = {\"state\":{\"theme\":\"dark\"},\"version\":0}",
            files: [{ path: "prefs.ts", lang: "ts", code: `import { create } from "zustand";
import { persist } from "zustand/middleware";

type Prefs = { theme: "light" | "dark"; setTheme: (theme: Prefs["theme"]) => void };

export const usePrefs = create<Prefs>()(
  persist(set => ({ theme: "light", setTheme: theme => set({ theme }) }), { name: "prefs" }),
);` }],
          },
          hard: {
            title: "Partial saves with a migration", summary: "Only the cart is stored, and version 1 data is upgraded to version 2.", run: "npm run dev", output: "migrated cart v1 → v2 (qty added)",
            files: [{ path: "cart.ts", lang: "ts", code: `import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type Item = { sku: string; qty: number };
type Cart = { items: Item[]; coupon: string | null; add: (sku: string) => void };

export const useCart = create<Cart>()(
  persist(
    set => ({
      items: [], coupon: null,
      add: sku => set(s => ({ items: [...s.items, { sku, qty: 1 }] })),
    }),
    {
      name: "cart",
      storage: createJSONStorage(() => sessionStorage),
      partialize: state => ({ items: state.items }), // coupon is not saved
      version: 2,
      migrate: (saved, version) => {
        const state = saved as { items: (string | Item)[] };
        if (version < 2) return { items: state.items.map(sku => (typeof sku === "string" ? { sku, qty: 1 } : sku)) };
        return state as { items: Item[] };
      },
    },
  ),
);` }],
          },
          complex: {
            title: "SSR-safe persisted store in Next.js", summary: "Skip hydration on the server, rehydrate after mount, and show the restored value without a hydration mismatch.",
            run: "npm run dev", output: "Rendered 'Recently viewed (0)' on the server → '(4)' after rehydrate, no warning",
            files: [
              { path: "store/recent.ts", lang: "ts", code: `import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type Recent = { ids: string[]; visit: (id: string) => void };

export const useRecent = create<Recent>()(
  persist(
    set => ({
      ids: [],
      visit: id => set(s => ({ ids: [id, ...s.ids.filter(x => x !== id)].slice(0, 10) })),
    }),
    { name: "recent", storage: createJSONStorage(() => localStorage), skipHydration: true },
  ),
);` },
              { path: "components/hydrate-stores.tsx", lang: "tsx", code: `"use client";
import { useEffect } from "react";
import { useRecent } from "@/store/recent";

export function HydrateStores() {
  useEffect(() => { void useRecent.persist.rehydrate(); }, []);
  return null;
}` },
              { path: "components/recent-list.tsx", lang: "tsx", code: `"use client";
import { useRecent } from "@/store/recent";

export function RecentList() {
  const ids = useRecent(s => s.ids);
  return <aside><h3>Recently viewed ({ids.length})</h3><ul>{ids.map(id => <li key={id}>{id}</li>)}</ul></aside>;
}` },
            ],
          },
        },
      },
    ],
  },
  {
    id: "tanstack",
    apis: [
      {
        name: "useQuery", kind: "hook", importLine: "import { useQuery } from \"@tanstack/react-query\"",
        summary: "Fetches server data, caches it by key, shares it between components and keeps it fresh in the background.",
        syntaxLang: "ts",
        syntax: `useQuery<TQueryFnData, TError = Error, TData = TQueryFnData, TQueryKey extends QueryKey = QueryKey>(
  options: {
    queryKey: TQueryKey;
    queryFn: (context: { queryKey: TQueryKey; signal: AbortSignal; meta?: Record<string, unknown> }) => Promise<TQueryFnData>;
    enabled?: boolean | ((query) => boolean);
    staleTime?: number | "static";        // default 0
    gcTime?: number;                        // default 5 min
    select?: (data: TQueryFnData) => TData;
    placeholderData?: TData | ((previous?: TData) => TData);
    retry?: boolean | number | ((failureCount: number, error: TError) => boolean);
    refetchInterval?: number | false;
    refetchOnWindowFocus?: boolean;
  },
  queryClient?: QueryClient,
): UseQueryResult<TData, TError>`,
        params: [
          { name: "queryKey", type: "readonly unknown[]", required: true, description: "Identifies the data in the cache; include every variable the query depends on." },
          { name: "queryFn", type: "(context) => Promise<T>", required: true, description: "Fetches the data; throw (or reject) on errors. Pass context.signal to fetch to cancel." },
          { name: "enabled", type: "boolean", required: false, default: "true", description: "false waits (dependent queries)." },
          { name: "staleTime", type: "number", required: false, default: "0", description: "How long data counts as fresh (no background refetch)." },
          { name: "select", type: "(data) => TData", required: false, description: "Transforms or picks from the data for this component only." },
          { name: "placeholderData", type: "TData | keepPreviousData", required: false, description: "Shown while loading; keepPreviousData keeps the last page while the next loads." },
          { name: "retry", type: "boolean | number | fn", required: false, default: "3 (client)", description: "Retries failed requests with exponential back-off." },
        ],
        returns: { type: "UseQueryResult<TData, TError>", description: "data, error, status (\"pending\" | \"error\" | \"success\"), isPending, isFetching, isError, refetch() and more." },
        notes: ["v5 takes one object argument; cacheTime was renamed gcTime and isLoading became isPending."],
        examples: {
          simple: {
            title: "Fetch and show a list", summary: "Loading, error and data states from one hook.", run: "npm run dev", output: "Loading… → 10 posts",
            files: [{ path: "Posts.tsx", lang: "tsx", code: `import { useQuery } from "@tanstack/react-query";

type Post = { id: number; title: string };

export function Posts() {
  const { data, isPending, error } = useQuery({
    queryKey: ["posts"],
    queryFn: async ({ signal }) => {
      const res = await fetch("https://jsonplaceholder.typicode.com/posts?_limit=10", { signal });
      if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
      return (await res.json()) as Post[];
    },
  });
  if (isPending) return <p>Loading…</p>;
  if (error) return <p>Failed: {error.message}</p>;
  return <ul>{data.map(p => <li key={p.id}>{p.title}</li>)}</ul>;
}` }],
          },
          hard: {
            title: "Paginated table with dependent query", summary: "Previous page stays on screen while the next loads; details load only when a row is chosen.",
            run: "npm run dev", output: "Page 2 (showing page 1 until loaded) · details for #14",
            files: [{ path: "Users.tsx", lang: "tsx", code: `import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";

const getUsers = async (page: number) => (await fetch(\`/api/users?page=\${page}\`)).json() as Promise<{ rows: { id: number; name: string }[]; hasMore: boolean }>;
const getUser = async (id: number) => (await fetch(\`/api/users/\${id}\`)).json() as Promise<{ id: number; email: string }>;

export function Users() {
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<number | null>(null);
  const list = useQuery({ queryKey: ["users", page], queryFn: () => getUsers(page), placeholderData: keepPreviousData, staleTime: 30_000 });
  const detail = useQuery({ queryKey: ["user", selected], queryFn: () => getUser(selected!), enabled: selected !== null });

  return (
    <section style={{ opacity: list.isPlaceholderData ? 0.6 : 1 }}>
      <ul>{list.data?.rows.map(u => <li key={u.id} onClick={() => setSelected(u.id)}>{u.name}</li>)}</ul>
      <button disabled={page === 1} onClick={() => setPage(p => p - 1)}>Previous</button>
      <button disabled={!list.data?.hasMore} onClick={() => setPage(p => p + 1)}>Next</button>
      {detail.data && <p>{detail.data.email}</p>}
    </section>
  );
}` }],
          },
          complex: {
            title: "Query factories, prefetch on the server, hydrate on the client", summary: "Typed key factory, server prefetch in a Next.js page, and the client reads the same cache with no loading flash.",
            run: "npm run dev", output: "HTML arrives with 20 products; no client fetch on first paint",
            files: [
              { path: "lib/queries.ts", lang: "ts", code: `import { queryOptions } from "@tanstack/react-query";

export type Product = { id: string; name: string; price: number };

export const productQueries = {
  all: () => ["products"] as const,
  list: (category: string) =>
    queryOptions({
      queryKey: [...productQueries.all(), "list", category],
      queryFn: async (): Promise<Product[]> => (await fetch(\`\${process.env.NEXT_PUBLIC_API}/products?c=\${category}\`)).json(),
      staleTime: 60_000,
    }),
};` },
              { path: "app/shop/page.tsx", lang: "tsx", code: `import { dehydrate, HydrationBoundary, QueryClient } from "@tanstack/react-query";
import { productQueries } from "@/lib/queries";
import { ProductGrid } from "./product-grid";

export default async function Shop() {
  const queryClient = new QueryClient();
  await queryClient.prefetchQuery(productQueries.list("kurtas"));
  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <ProductGrid category="kurtas" />
    </HydrationBoundary>
  );
}` },
              { path: "app/shop/product-grid.tsx", lang: "tsx", code: `"use client";
import { useQuery } from "@tanstack/react-query";
import { productQueries } from "@/lib/queries";

export function ProductGrid({ category }: { category: string }) {
  const { data = [], isFetching } = useQuery({
    ...productQueries.list(category),
    select: rows => rows.toSorted((a, b) => a.price - b.price),
  });
  return <ul aria-busy={isFetching}>{data.map(p => <li key={p.id}>{p.name} · ₹{p.price}</li>)}</ul>;
}` },
            ],
          },
        },
      },
      {
        name: "useMutation", kind: "hook", importLine: "import { useMutation, useQueryClient } from \"@tanstack/react-query\"",
        summary: "Sends a change to the server, tracks its state, and lets you update or invalidate cached queries when it succeeds, fails or settles.",
        syntaxLang: "ts",
        syntax: `useMutation<TData = unknown, TError = Error, TVariables = void, TContext = unknown>(
  options: {
    mutationFn: (variables: TVariables) => Promise<TData>;
    mutationKey?: unknown[];
    onMutate?: (variables: TVariables) => Promise<TContext> | TContext;
    onSuccess?: (data: TData, variables: TVariables, context: TContext) => unknown;
    onError?: (error: TError, variables: TVariables, context: TContext | undefined) => unknown;
    onSettled?: (data: TData | undefined, error: TError | null, variables: TVariables, context: TContext | undefined) => unknown;
    retry?: boolean | number;
    scope?: { id: string };   // run mutations with the same id one after another
  },
  queryClient?: QueryClient,
): UseMutationResult<TData, TError, TVariables, TContext>`,
        params: [
          { name: "mutationFn", type: "(variables) => Promise<TData>", required: true, description: "Performs the change (POST, PUT, DELETE)." },
          { name: "onMutate", type: "(variables) => TContext", required: false, description: "Runs before mutationFn: apply an optimistic update and return a snapshot for rollback." },
          { name: "onSuccess / onError / onSettled", type: "callbacks", required: false, description: "React to the outcome: invalidate queries, roll back, show a toast. A returned Promise is awaited." },
          { name: "retry", type: "boolean | number", required: false, default: "0", description: "Mutations do not retry unless asked." },
          { name: "scope", type: "{ id: string }", required: false, description: "Serialises mutations that share an id (e.g. edits to the same document)." },
        ],
        returns: { type: "UseMutationResult", description: "mutate(vars, callbacks?), mutateAsync(vars) → Promise, status, isPending, isSuccess, isError, data, error, variables, reset()." },
        examples: {
          simple: {
            title: "Create and refresh the list", summary: "Invalidate the list query after a successful POST.", run: "npm run dev", output: "Saving… → list refetched with the new todo",
            files: [{ path: "AddTodo.tsx", lang: "tsx", code: `import { useMutation, useQueryClient } from "@tanstack/react-query";

export function AddTodo() {
  const queryClient = useQueryClient();
  const add = useMutation({
    mutationFn: (title: string) => fetch("/api/todos", { method: "POST", body: JSON.stringify({ title }) }).then(r => r.json()),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["todos"] }),
  });
  return (
    <form action={formData => add.mutate(String(formData.get("title")))}>
      <input name="title" required />
      <button disabled={add.isPending}>{add.isPending ? "Saving…" : "Add"}</button>
      {add.isError && <p>{add.error.message}</p>}
    </form>
  );
}` }],
          },
          hard: {
            title: "Optimistic update with rollback", summary: "The like count changes instantly; a failure restores the snapshot.", run: "npm run dev", output: "♥ 41 → 42 immediately; server error → back to 41",
            files: [{ path: "LikeButton.tsx", lang: "tsx", code: `import { useMutation, useQueryClient } from "@tanstack/react-query";

type Post = { id: string; likes: number };

export function LikeButton({ post }: { post: Post }) {
  const queryClient = useQueryClient();
  const key = ["post", post.id];
  const like = useMutation({
    mutationFn: () => fetch(\`/api/posts/\${post.id}/like\`, { method: "POST" }).then(r => { if (!r.ok) throw new Error("Like failed"); }),
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<Post>(key);
      queryClient.setQueryData<Post>(key, old => old && { ...old, likes: old.likes + 1 });
      return { previous };
    },
    onError: (_error, _vars, context) => queryClient.setQueryData(key, context?.previous),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });
  return <button onClick={() => like.mutate()}>♥ {post.likes}</button>;
}` }],
          },
          complex: {
            title: "Typed API layer with offline-safe queued edits", summary: "A mutation hook per resource, edits to one document run in order with scope, and a global error toast.",
            run: "npm run dev", output: "3 quick edits → sent in order (scope doc-7) · toast on 409 conflict",
            files: [
              { path: "lib/api.ts", lang: "ts", code: `export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, { ...init, headers: { "Content-Type": "application/json", ...init?.headers } });
  if (!res.ok) throw new ApiError(res.status, await res.text());
  return res.json() as Promise<T>;
}` },
              { path: "lib/query-client.ts", lang: "ts", code: `import { MutationCache, QueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ApiError } from "./api";

export const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onError: error => toast.error(error instanceof ApiError && error.status === 409 ? "Someone else changed this. Reload to see it." : error.message),
  }),
  defaultOptions: { queries: { staleTime: 30_000 } },
});` },
              { path: "hooks/use-save-doc.ts", lang: "ts", code: `import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

type Doc = { id: string; title: string; body: string; version: number };

export function useSaveDoc(id: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["save-doc", id],
    scope: { id: \`doc-\${id}\` }, // edits to one document never overlap
    mutationFn: (patch: Partial<Doc>) => api<Doc>(\`/api/docs/\${id}\`, { method: "PATCH", body: JSON.stringify(patch) }),
    onSuccess: saved => queryClient.setQueryData(["doc", id], saved),
  });
}` },
            ],
          },
        },
      },
    ],
  },
  {
    id: "playwright",
    apis: [
      {
        name: "page.getByRole", kind: "method", importLine: "import { test, expect } from \"@playwright/test\"",
        summary: "Finds elements the way users and assistive technology see them: by ARIA role and accessible name. The most resilient locator.",
        syntaxLang: "ts",
        syntax: `page.getByRole(
  role: "alert" | "button" | "checkbox" | "dialog" | "heading" | "link" | "listitem" | "radio" | "row" | "tab" | "textbox" | ...,
  options?: {
    name?: string | RegExp;
    exact?: boolean;
    checked?: boolean;
    disabled?: boolean;
    expanded?: boolean;
    includeHidden?: boolean;
    level?: number;
    pressed?: boolean;
    selected?: boolean;
  },
): Locator`,
        params: [
          { name: "role", type: "AriaRole", required: true, description: "The element's implicit or explicit ARIA role." },
          { name: "name", type: "string | RegExp", required: false, description: "The accessible name (label, text content, aria-label). Substring and case-insensitive unless exact." },
          { name: "exact", type: "boolean", required: false, default: "false", description: "Match the name exactly." },
          { name: "checked / pressed / selected / expanded / disabled", type: "boolean", required: false, description: "Match the element's state." },
          { name: "level", type: "number", required: false, description: "Heading level for role \"heading\"." },
        ],
        returns: { type: "Locator", description: "A lazy locator: it is resolved, auto-waited and retried each time an action (click, fill) or assertion runs." },
        throws: ["Strict mode: an action on a locator matching several elements throws; narrow it or use .first()/.nth()."],
        examples: {
          simple: {
            title: "Sign in by roles", summary: "No CSS selectors: the test reads like the UI.", run: "npx playwright test", output: "✓ signs in (1.2s)",
            files: [{ path: "tests/sign-in.spec.ts", lang: "ts", code: `import { expect, test } from "@playwright/test";

test("signs in", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByRole("textbox", { name: "Email" }).fill("asha@example.com");
  await page.getByRole("textbox", { name: "Password" }).fill("correct horse");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard", level: 1 })).toBeVisible();
});` }],
          },
          hard: {
            title: "Chained and filtered locators", summary: "Find the row for one product, then act inside it; check a toggle's state.", run: "npx playwright test", output: "✓ removes one cart row (2.1s)",
            files: [{ path: "tests/cart.spec.ts", lang: "ts", code: `import { expect, test } from "@playwright/test";

test("removes one cart row", async ({ page }) => {
  await page.goto("/cart");
  const row = page.getByRole("row").filter({ hasText: "Blue kurta" });
  await expect(row).toHaveCount(1);
  await row.getByRole("button", { name: /remove/i }).click();
  await expect(page.getByRole("row").filter({ hasText: "Blue kurta" })).toHaveCount(0);

  const gift = page.getByRole("checkbox", { name: "Gift wrap" });
  await gift.check();
  await expect(gift).toBeChecked();
  await expect(page.getByRole("alert")).toHaveText(/cart updated/i);
});` }],
          },
          complex: {
            title: "Page Object Model with fixtures", summary: "A typed page object, a custom fixture that signs in once, and tests that read like stories.",
            run: "npx playwright test --project=chromium", output: "✓ checkout › pays with UPI (3.4s)\n✓ checkout › shows an error for an invalid UPI id (2.2s)",
            files: [
              { path: "tests/pages/checkout-page.ts", lang: "ts", code: `import { expect, type Locator, type Page } from "@playwright/test";

export class CheckoutPage {
  readonly upiId: Locator;
  readonly pay: Locator;

  constructor(private readonly page: Page) {
    this.upiId = page.getByRole("textbox", { name: "UPI ID" });
    this.pay = page.getByRole("button", { name: /^Pay ₹/ });
  }

  async open() { await this.page.goto("/checkout"); }

  async payWithUpi(id: string) {
    await this.page.getByRole("radio", { name: "UPI" }).check();
    await this.upiId.fill(id);
    await this.pay.click();
  }

  async expectPaid() { await expect(this.page.getByRole("heading", { name: "Payment successful" })).toBeVisible(); }
}` },
              { path: "tests/fixtures.ts", lang: "ts", code: `import { test as base } from "@playwright/test";
import { CheckoutPage } from "./pages/checkout-page";

export const test = base.extend<{ checkout: CheckoutPage }>({
  checkout: async ({ page }, use) => {
    const checkout = new CheckoutPage(page);
    await checkout.open();
    await use(checkout);
  },
});
export { expect } from "@playwright/test";` },
              { path: "tests/checkout.spec.ts", lang: "ts", code: `import { expect, test } from "./fixtures";

test.describe("checkout", () => {
  test.use({ storageState: "playwright/.auth/user.json" }); // signed in by a setup project

  test("pays with UPI", async ({ checkout }) => {
    await checkout.payWithUpi("asha@okbank");
    await checkout.expectPaid();
  });

  test("shows an error for an invalid UPI id", async ({ checkout, page }) => {
    await checkout.payWithUpi("not-a-upi");
    await expect(page.getByRole("alert")).toHaveText("Enter a valid UPI ID");
  });
});` },
            ],
          },
        },
      },
      {
        name: "page.route", kind: "method",
        summary: "Intercepts network requests that match a URL pattern so a test can mock, modify, delay or block them.",
        syntaxLang: "ts",
        syntax: `page.route(
  url: string | RegExp | ((url: URL) => boolean),
  handler: (route: Route, request: Request) => Promise<any> | any,
  options?: { times?: number },
): Promise<void>

// inside the handler
route.fulfill({ status?, headers?, contentType?, body?, json?, path?, response? }): Promise<void>
route.continue({ url?, method?, headers?, postData? }): Promise<void>
route.fetch(options?): Promise<APIResponse>
route.abort(errorCode?: "failed" | "timedout" | "connectionrefused" | ...): Promise<void>`,
        params: [
          { name: "url", type: "string (glob) | RegExp | (url) => boolean", required: true, description: "Which requests to intercept, e.g. \"**/api/orders*\"." },
          { name: "handler", type: "(route, request) => any", required: true, description: "Decides what happens: fulfill with a fake response, continue (optionally changed), or abort." },
          { name: "options.times", type: "number", required: false, description: "Only intercept this many times." },
        ],
        returns: { type: "Promise<void>", description: "Resolves when the route is registered. Use page.unroute(url) to remove it, or context.route to cover every page." },
        examples: {
          simple: {
            title: "Mock an API response", summary: "The page renders fake data; no backend needed.", run: "npx playwright test", output: "✓ shows orders from the API (0.9s)",
            files: [{ path: "tests/orders.spec.ts", lang: "ts", code: `import { expect, test } from "@playwright/test";

test("shows orders from the API", async ({ page }) => {
  await page.route("**/api/orders", route => route.fulfill({ json: [{ id: "A-1", total: 499 }] }));
  await page.goto("/orders");
  await expect(page.getByRole("listitem")).toHaveText("A-1 · ₹499");
});` }],
          },
          hard: {
            title: "Modify a real response and test failures", summary: "Patch one field of the live response; then simulate a 500 and an offline network.", run: "npx playwright test", output: "✓ marks an item out of stock\n✓ shows a retry card on 500\n✓ shows offline banner",
            files: [{ path: "tests/stock.spec.ts", lang: "ts", code: `import { expect, test } from "@playwright/test";

test("marks an item out of stock", async ({ page }) => {
  await page.route("**/api/products/42", async route => {
    const response = await route.fetch();
    const json = await response.json();
    await route.fulfill({ response, json: { ...json, stock: 0 } });
  });
  await page.goto("/p/42");
  await expect(page.getByRole("button", { name: "Notify me" })).toBeVisible();
});

test("shows a retry card on 500", async ({ page }) => {
  await page.route("**/api/products/42", route => route.fulfill({ status: 500, body: "boom" }), { times: 1 });
  await page.goto("/p/42");
  await page.getByRole("button", { name: "Retry" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("shows offline banner", async ({ page }) => {
  await page.route(/\\/api\\//, route => route.abort("internetdisconnected"));
  await page.goto("/p/42");
  await expect(page.getByRole("status")).toHaveText(/offline/i);
});` }],
          },
          complex: {
            title: "HAR-free mock server per test", summary: "A reusable mock fixture stores fake data, answers GET/POST, and asserts the requests the app sent.",
            run: "npx playwright test tests/todos.spec.ts", output: "✓ creates a todo and sends the right body (1.6s)",
            files: [
              { path: "tests/mock-api.ts", lang: "ts", code: `import type { Page, Request } from "@playwright/test";

export type Todo = { id: number; title: string; done: boolean };

export async function mockTodos(page: Page, seed: Todo[] = []) {
  const todos = [...seed];
  const sent: Request[] = [];
  await page.route("**/api/todos", async (route, request) => {
    sent.push(request);
    if (request.method() === "GET") return route.fulfill({ json: todos });
    if (request.method() === "POST") {
      const todo = { id: todos.length + 1, done: false, ...request.postDataJSON() } as Todo;
      todos.push(todo);
      return route.fulfill({ status: 201, json: todo });
    }
    return route.fulfill({ status: 405 });
  });
  return { todos, sent };
}` },
              { path: "tests/todos.spec.ts", lang: "ts", code: `import { expect, test } from "@playwright/test";
import { mockTodos } from "./mock-api";

test("creates a todo and sends the right body", async ({ page }) => {
  const api = await mockTodos(page, [{ id: 1, title: "Buy milk", done: false }]);
  await page.goto("/todos");

  await page.getByRole("textbox", { name: "New todo" }).fill("Pay electricity bill");
  await page.getByRole("button", { name: "Add" }).click();

  await expect(page.getByRole("listitem")).toHaveCount(2);
  const post = api.sent.find(r => r.method() === "POST")!;
  expect(post.postDataJSON()).toEqual({ title: "Pay electricity bill" });
  expect(api.todos.at(-1)?.title).toBe("Pay electricity bill");
});` },
              { path: "playwright.config.ts", lang: "ts", code: `import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  use: { baseURL: "http://localhost:3000", trace: "on-first-retry" },
  webServer: { command: "npm run dev", url: "http://localhost:3000", reuseExistingServer: !process.env.CI },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});` },
            ],
          },
        },
      },
    ],
  },
];
