import type { EnrichPack } from "./source";

/** Vue.js and Zustand: in-depth study notes for every syllabus topic (user request 2026-12-10). */
const pack: EnrichPack = {
  vue: {
    "Reactivity: ref, reactive, computed, watch": {
      n: [
        ["ref and reactive", ["ref(value) wraps any value; read and write .value in script, and templates unwrap it for you.", "reactive(object) makes an object deeply reactive through a Proxy; it works only with objects.", "Prefer ref for most state: it works for primitives and survives destructuring through toRefs."]],
        ["computed", ["computed(() => …) derives a value that is cached until its dependencies change.", "Keep computeds pure: no side effects, no async work.", "Writable computeds take get and set for two-way derived values."]],
        ["watch and watchEffect", ["watch(source, callback) runs when a specific source changes and gives old and new values.", "watchEffect runs immediately and tracks whatever it reads.", "Use { immediate: true } or { deep: true } when needed, and onWatcherCleanup to cancel stale work."]],
        ["Pitfalls", ["Destructuring a reactive object loses reactivity; use toRefs or keep the object.", "Replacing a reactive object variable breaks the connection; mutate it or use a ref."]],
      ],
      tip: ["Derive with computed instead of syncing state with a watcher.", "Use shallowRef for large objects you replace whole, to avoid deep tracking costs.", "Debounce watchers that trigger network requests."],
      q: [["computed or watch?", "computed for a value derived from other state (cached, pure); watch for side effects in response to a change, such as fetching or saving.", "basic"],
        ["Why does destructuring reactive() lose reactivity?", "Destructuring copies the current primitive values out of the Proxy, so later changes are not tracked; toRefs(state) keeps each property linked.", "mid"]],
    },
    "Components, props, emits and slots": {
      n: [
        ["Single-file components", ["A .vue file holds <script setup>, <template> and <style scoped>.", "<script setup> exposes top-level bindings to the template with no return statement."]],
        ["Props and emits", ["defineProps declares inputs; with TypeScript, defineProps<{ title: string; count?: number }>().", "Props flow down and are read-only in the child.", "defineEmits declares events the child sends up; the parent listens with @event."]],
        ["v-model on components", ["defineModel() creates a two-way binding prop in one line (Vue 3.4+).", "Named models allow several: v-model:title and v-model:content."]],
        ["Slots", ["Slots let the parent pass template content into the child.", "Named slots (#header) place content in specific spots; scoped slots pass data back to the parent's template."]],
      ],
      tip: ["Never mutate a prop; emit an event or use defineModel.", "Keep components focused; use slots for flexible layouts instead of many boolean props.", "Use scoped styles or CSS modules to avoid leaks."],
      q: [["How does a child update a value owned by its parent?", "It emits an event (or uses defineModel, which emits update:modelValue); the parent changes its own state and the new prop flows back down.", "basic"],
        ["What is a scoped slot used for?", "When the child owns data but the parent decides how to render it, such as a list component that passes each item to the parent's template.", "mid"]],
    },
    "Template syntax and directives": {
      n: [
        ["Interpolation and binding", ["{{ expression }} renders text, escaped by default.", "v-bind:attr (shorthand :attr) binds attributes and props; :class and :style accept objects and arrays.", "v-html renders raw HTML and is an XSS risk with user content."]],
        ["Conditionals and lists", ["v-if, v-else-if, v-else add or remove elements; v-show only toggles CSS display.", "v-for=\"item in items\" with :key on each item.", "Do not put v-if and v-for on the same element; filter in a computed instead."]],
        ["Events and forms", ["v-on:click (shorthand @click) with modifiers such as .prevent, .stop and .once.", "v-model binds form inputs, with .trim, .number and .lazy modifiers."]],
        ["Custom directives", ["For low-level DOM work, such as v-focus, define mounted and updated hooks."]],
      ],
      tip: ["Use v-show for things that toggle often and v-if for rarely shown content.", "Use stable ids as keys, not the index, in lists that change.", "Keep template expressions short; move logic to computed properties."],
      c: [["Lists, conditions and events", "html", `<template>
  <input v-model.trim="query" placeholder="Search" />
  <p v-if="!visible.length">No results</p>
  <ul v-else>
    <li v-for="item in visible" :key="item.id" :class="{ done: item.done }">
      {{ item.title }}
      <button @click.stop="toggle(item.id)">Toggle</button>
    </li>
  </ul>
</template>`]],
      m: [["What is the difference between v-if and v-show?", ["None", "v-if adds and removes the element; v-show toggles CSS display", "v-show is for lists only", "v-if only works on components"], 1, "v-show keeps the element in the DOM, which is cheaper for frequent toggles."],
        ["Why is v-html risky?", ["It is slow", "It renders raw HTML, so user content can inject scripts", "It breaks reactivity", "It does not work in SSR"], 1, "Vue escapes interpolation but not v-html, so sanitise any HTML you render this way."]],
      q: [["Why should v-if and v-for not be on the same element?", "Their precedence makes the intent unclear (in Vue 3 v-if runs first and cannot see the loop variable); filter the list in a computed and loop over that.", "mid"]],
    },
    "Lifecycle hooks": {
      n: [
        ["The main hooks", ["onMounted: the component's DOM exists; start timers, measure, attach non-Vue libraries.", "onUpdated: after a re-render patched the DOM.", "onUnmounted: clean up listeners, timers and subscriptions."]],
        ["Before hooks", ["onBeforeMount, onBeforeUpdate and onBeforeUnmount run just before those moments.", "<script setup> itself runs where created used to run, before mounting."]],
        ["SSR", ["onMounted and onUnmounted do not run on the server; browser-only code belongs there.", "onServerPrefetch fetches data during server rendering."]],
        ["Patterns", ["Wrap a subscription and its cleanup in a composable so every component cleans up correctly."]],
      ],
      tip: ["Register hooks synchronously in setup, not inside an await or a timeout.", "Prefer watchers or computed over onUpdated for reacting to data.", "Always pair a listener added in onMounted with removal in onUnmounted."],
      c: [["Subscribe and clean up", "typescript", `import { onMounted, onUnmounted, ref } from "vue";

export function useWindowWidth() {
  const width = ref(0);
  const update = () => { width.value = window.innerWidth; };
  onMounted(() => { update(); window.addEventListener("resize", update); });
  onUnmounted(() => window.removeEventListener("resize", update));
  return width;
}`]],
      m: [["Where should you access the component's DOM for the first time?", ["In setup directly", "In onMounted", "In onBeforeMount", "In a computed"], 1, "The DOM exists only after mounting."],
        ["Which hook does not run during server rendering?", ["setup", "onServerPrefetch", "onMounted", "computed"], 2, "Mount hooks are client-only because there is no DOM on the server."]],
      q: [["Why must lifecycle hooks be registered synchronously?", "Vue links them to the component instance active during setup; after an await that instance is no longer current, so the hook is not registered.", "senior"]],
    },
    "provide/inject and teleport": {
      n: [
        ["provide and inject", ["provide(key, value) in an ancestor; inject(key, default) in any descendant, with no prop drilling.", "Provide a ref or reactive value to make it reactive for consumers.", "Use an InjectionKey<T> symbol for type safety."]],
        ["When to use it", ["Component libraries (a form passing its state to fields), themes, plugin services.", "For app-wide state many components change, prefer Pinia."]],
        ["Teleport", ["<Teleport to=\"body\"> renders its content in another DOM node while keeping it in the component tree.", "Used for modals, toasts and tooltips that must escape overflow or z-index traps."]],
        ["Accessibility", ["A teleported modal still needs focus management, Escape to close and aria-modal."]],
      ],
      tip: ["Expose read-only state with readonly() and provide functions for changes.", "Do not inject in places that also work without a provider unless you pass a default.", "Teleport targets must exist before mounting."],
      c: [["Typed provide and inject", "typescript", `// theme.ts
import type { InjectionKey, Ref } from "vue";
export const ThemeKey: InjectionKey<Ref<"light" | "dark">> = Symbol("theme");

// App.vue (script setup)
const theme = ref<"light" | "dark">("light");
provide(ThemeKey, theme);

// DeepChild.vue (script setup)
const theme = inject(ThemeKey, ref("light"));`]],
      m: [["What does Teleport change?", ["Where the content sits in the component tree", "Where the content is rendered in the DOM", "How props are passed", "When the component mounts"], 1, "The component stays logically in place; only its DOM moves."],
        ["How do you make injected data reactive?", ["You cannot", "Provide a ref or reactive object", "Call inject inside a watcher", "Use v-model"], 1, "Consumers track the ref or reactive object they receive."]],
      q: [["provide/inject or Pinia for a shopping cart?", "Pinia: the cart is app-wide state changed from many places, and Pinia adds devtools, actions and testing support. provide/inject suits scoped state such as a form and its fields.", "mid"]],
    },
    "Composables, Pinia and Vue Router": {
      n: [
        ["Composables", ["Functions named useSomething that use the Composition API to share stateful logic.", "Each call creates its own state unless the state lives outside the function."]],
        ["Pinia", ["defineStore(\"cart\", () => { … }) defines a store with state (refs), getters (computed) and actions (functions).", "Use storeToRefs(store) to destructure state without losing reactivity.", "Devtools show state and actions; stores are easy to test with createTestingPinia."]],
        ["Vue Router", ["createRouter with routes and a history mode; <RouterView /> renders the matched component.", "Dynamic params (/users/:id) read with useRoute(); navigate with useRouter().push.", "Navigation guards (beforeEach) handle auth; lazy-load pages with () => import(\"./Page.vue\")."]],
        ["Putting them together", ["Composables wrap logic, Pinia holds shared state, the router decides which page shows."]],
      ],
      tip: ["Keep server data in a data-fetching layer (or Pinia Colada / TanStack Query) instead of hand-written caches.", "Lazy-load route components to keep the first bundle small.", "Return early from guards and avoid infinite redirects."],
      q: [["Why use storeToRefs?", "Destructuring a store directly copies values and loses reactivity; storeToRefs returns refs linked to the store's state and getters.", "mid"],
        ["How do you protect routes that need sign-in?", "A global beforeEach guard checks the session (from a store) and returns a redirect to the login route, with meta.requiresAuth on protected routes; the server must still check every API call.", "mid"]],
    },
    "Nuxt essentials": {
      n: [
        ["What Nuxt adds", ["A full-stack framework on Vue: file-based routing, server rendering, auto-imports and a server engine (Nitro).", "pages/ become routes, layouts/ wrap them, server/api/ holds API endpoints."]],
        ["Data fetching", ["useFetch(\"/api/items\") and useAsyncData fetch on the server and pass data to the client without a second request.", "They return data, status, error and refresh."]],
        ["Rendering modes", ["SSR by default; route rules allow static, cached (ISR-like) or client-only per route."]],
        ["Ecosystem", ["Modules add features (content, image, i18n, auth); runtimeConfig handles env-based config."]],
      ],
      tip: ["Use useFetch instead of fetch in setup to avoid double requests.", "Keep secrets in runtimeConfig (server) and only public values in runtimeConfig.public.", "Use route rules to cache pages that rarely change."],
      c: [["A page and its API", "typescript", `// server/api/products.get.ts
export default defineEventHandler(async () => {
  return await db.products.findMany();
});

// pages/products.vue (script setup)
const { data: products, status, refresh } = await useFetch("/api/products");`]],
      m: [["Why prefer useFetch over a plain fetch in a Nuxt page?", ["It is shorter", "It fetches on the server and passes the data to the client without refetching", "It is the only way to call APIs", "It disables SSR"], 1, "Plain fetch in setup runs on the server and again on hydration."],
        ["Where do Nuxt API endpoints live?", ["pages/api", "server/api", "app/api", "public/api"], 1, "Files in server/api become endpoints served by Nitro."]],
      q: [["How do you keep an API key secret in Nuxt?", "Put it in runtimeConfig (not public), read it only in server routes with useRuntimeConfig(), and never return it to the client.", "mid"]],
    },
    "Performance and testing": {
      n: [
        ["Rendering performance", ["Keep reactive state small; use shallowRef or markRaw for large immutable data.", "Use v-memo and v-once for rarely changing parts, and stable keys in lists.", "Virtualise long lists instead of rendering thousands of rows."]],
        ["Loading performance", ["Lazy-load routes and heavy components with defineAsyncComponent.", "Analyse the bundle and remove large dependencies."]],
        ["Testing", ["Vitest with Vue Test Utils or Testing Library for components; test what users see.", "createTestingPinia for stores; Playwright or Cypress for end-to-end flows."]],
        ["Measuring", ["Use Vue Devtools' performance tab and browser profiling before optimising."]],
      ],
      tip: ["Do not make huge third-party objects reactive.", "Test events by asserting emitted() output, not internal state.", "Run component tests in CI on every pull request."],
      c: [["A component test", "typescript", `import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import Counter from "./Counter.vue";

test("increments", async () => {
  render(Counter, { props: { start: 1 } });
  await userEvent.click(screen.getByRole("button", { name: "Add" }));
  expect(screen.getByText("Count: 2")).toBeTruthy();
});`]],
      m: [["Which helps a list of 10,000 rows most?", ["v-once on each row", "Virtualisation", "More watchers", "Deep reactive arrays"], 1, "Rendering only visible rows keeps the DOM small."],
        ["What does markRaw do?", ["Freezes an object", "Stops Vue from making an object reactive", "Deep-clones an object", "Makes an object readonly"], 1, "Useful for large library instances that never need tracking."]],
      q: [["How would you speed up a slow Vue page?", "Profile first; then lazy-load routes and heavy components, virtualise long lists, reduce deep reactivity with shallowRef or markRaw, and use v-memo for expensive static parts.", "senior"]],
    },
  },

  zustand: {
    "Creating stores and selecting state": {
      n: [
        ["The store", ["create() returns a hook; the store holds state and the actions that change it.", "set merges a partial state (shallowly); get reads the current state inside actions.", "No provider is needed: the store is a module-level singleton."]],
        ["Selecting", ["useStore(s => s.count) re-renders only when the selected value changes.", "Selecting the whole store re-renders on any change.", "For several values, select them separately or use useShallow."]],
        ["Outside React", ["useStore.getState() and useStore.setState() read and write from anywhere.", "useStore.subscribe(listener) reacts to changes outside components."]],
        ["With TypeScript", ["Use the curried form create<State>()((set, get) => ({ … })) for correct inference."]],
      ],
      tip: ["Keep actions inside the store so components only call them.", "Never return a new object from a selector without useShallow; it re-renders every time.", "For server-side rendering, create a store per request with a context instead of a global singleton."],
      q: [["Why does selecting { a, b } in one selector cause extra renders?", "The selector returns a new object every time, so the strict equality check always fails; use useShallow or two selectors.", "mid"],
        ["Why is a global Zustand store risky with SSR?", "A module singleton is shared across requests on the server, so one user's data could leak to another; create the store per request and provide it through context.", "senior"]],
    },
    "Middleware: persist, devtools, immer": {
      n: [
        ["persist", ["Saves the store to storage (localStorage by default) and rehydrates it on load.", "partialize chooses which fields to save; version and migrate handle schema changes."]],
        ["devtools", ["Connects to Redux DevTools so you can inspect actions and time-travel.", "Name actions with the third argument of set for readable logs."]],
        ["immer", ["Lets actions write mutating code (state.items.push(x)) that produces immutable updates."]],
        ["Composition order", ["Wrap from the inside out: devtools(persist(immer(creator))), with devtools usually outermost."]],
      ],
      tip: ["Never persist secrets or tokens in localStorage.", "Handle hydration: persisted values are not available during server rendering.", "Bump the version when the persisted shape changes."],
      q: [["How do you stop a field such as isLoading from being persisted?", "Use partialize to return only the fields to save, for example (s) => ({ cart: s.cart }).", "basic"]],
    },
    "Async actions and fetching": {
      n: [
        ["Async actions", ["Actions can be async: set loading, await the request, then set data or error.", "Zustand does not care whether actions are sync or async."]],
        ["Shape of async state", ["Track status (idle, loading, success, error), data and error together.", "Guard against stale responses when requests overlap (an id or AbortController)."]],
        ["Server state versus client state", ["For data from an API, a server-state library (TanStack Query) handles caching, refetching and deduplication.", "Keep Zustand for client state: UI, selections, drafts."]],
      ],
      tip: ["Cancel or ignore outdated requests when filters change quickly.", "Put the fetching function in the store so components stay simple.", "Do not store derived data; compute it in selectors."],
      c: [["An async action with status", "typescript", `type Status = "idle" | "loading" | "success" | "error";
type UsersState = { users: User[]; status: Status; error?: string; load: () => Promise<void> };

export const useUsers = create<UsersState>()((set) => ({
  users: [], status: "idle",
  load: async () => {
    set({ status: "loading", error: undefined });
    try {
      const res = await fetch("/api/users");
      if (!res.ok) throw new Error("HTTP " + res.status);
      set({ users: await res.json(), status: "success" });
    } catch (e) {
      set({ status: "error", error: (e as Error).message });
    }
  },
}));`]],
      m: [["Where does server data such as a product list belong ideally?", ["A Zustand store only", "A server-state library such as TanStack Query", "localStorage", "A ref"], 1, "Server-state libraries handle caching, refetching and invalidation that a plain store would need to rebuild."],
        ["Can a Zustand action be async?", ["No", "Yes, it can await and call set later", "Only with middleware", "Only in devtools"], 1, "Actions are plain functions; call set whenever the data arrives."]],
      q: [["How do you avoid a race when a search action runs twice quickly?", "Track the latest request (an incrementing id or AbortController) and ignore or abort older responses before calling set.", "mid"]],
    },
    "Slices and large stores": {
      n: [
        ["Slice pattern", ["Split a large store into slice creators (auth, cart, ui) that each return part of the state.", "Combine them in one create call: create((...a) => ({ ...authSlice(...a), ...cartSlice(...a) })).", "Slices can read each other through get()."]],
        ["One store or many", ["Many small independent stores are often simpler than one large one.", "Use one store with slices when parts must update together or call each other."]],
        ["Typing", ["Type each slice with StateCreator<FullState, [], [], SliceState> so get() sees the whole store."]],
      ],
      tip: ["Name actions clearly; slices make names collide more easily.", "Apply middleware once to the combined store, not to each slice.", "Keep cross-slice logic in one place."],
      c: [["Combining slices", "typescript", `const createCartSlice: StateCreator<Store, [], [], CartSlice> = (set, get) => ({
  items: [],
  add: (item) => set({ items: [...get().items, item] }),
});
const createUiSlice: StateCreator<Store, [], [], UiSlice> = (set) => ({
  cartOpen: false,
  toggleCart: () => set((s) => ({ cartOpen: !s.cartOpen })),
});

export const useStore = create<Store>()((...a) => ({ ...createCartSlice(...a), ...createUiSlice(...a) }));`]],
      m: [["What does the slice pattern give you?", ["Faster renders automatically", "Smaller files that combine into one store", "Separate React contexts", "Automatic persistence"], 1, "Slices organise code; they still live in one store."],
        ["How can one slice use another slice's state?", ["Import the other hook", "Through get()", "It cannot", "Through props"], 1, "Every slice receives the same set and get for the full store."]],
      q: [["When would you split into several stores instead of slices?", "When the parts are independent and never update together: separate stores are simpler, avoid name clashes and can be loaded separately.", "mid"]],
    },
    "Testing and subscribe": {
      n: [
        ["Testing stores", ["Test actions directly: call useStore.getState().add(x) and assert the new state.", "Reset the store between tests (save the initial state and setState it back)."]],
        ["Testing components", ["Render components with Testing Library and interact; the real store is usually fine.", "Seed the store with setState before rendering for specific scenarios."]],
        ["subscribe", ["useStore.subscribe((state, prev) => …) runs on every change and returns an unsubscribe function.", "subscribeWithSelector middleware lets you subscribe to one slice of state.", "Use it for side effects outside React: analytics, syncing to storage, logging."]],
      ],
      tip: ["Always unsubscribe in cleanup when subscribing inside a component effect.", "Mock the network, not the store.", "Avoid tests that depend on the order other tests ran in."],
      c: [["Testing an action and resetting state", "typescript", `const initial = useCart.getState();
afterEach(() => useCart.setState(initial, true));      // true replaces the state

test("adds an item", () => {
  useCart.getState().add({ id: "1", price: 10 });
  expect(useCart.getState().items).toHaveLength(1);
});

const unsubscribe = useCart.subscribe((state, prev) => {
  if (state.items !== prev.items) analytics.track("cart_changed");
});`]],
      m: [["How do you reset a Zustand store between tests?", ["Reload the module", "setState(initialState, true)", "Delete the hook", "It resets itself"], 1, "Saving the initial state and replacing it keeps tests independent."],
        ["What does subscribe return?", ["The state", "An unsubscribe function", "A promise", "Nothing"], 1, "Call it to stop listening."]],
      q: [["How would you sync part of a store to localStorage without persist?", "subscribe (with subscribeWithSelector) to that slice and write it on change, debounced; read it back when creating the store.", "mid"]],
    },
  },
};
export default pack;
