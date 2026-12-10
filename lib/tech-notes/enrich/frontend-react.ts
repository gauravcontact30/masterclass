import type { EnrichPack } from "./source";

/** React 19+: in-depth study notes for every syllabus topic (user request 2026-12-10). */
const pack: EnrichPack = {
  react: {
    "Components, JSX and rendering": {
      n: [
        ["What a component is", ["A function that takes props and returns JSX describing the UI for that moment.", "Components compose: a page is a tree of small components, each owning one job.", "Names start with a capital letter so JSX can tell <Card /> from the HTML <card>."]],
        ["How JSX works", ["JSX compiles to function calls that build plain objects (React elements); it is not HTML.", "Curly braces embed any JavaScript expression: {user.name}, {items.length > 0 && <List />}.", "Attributes use camelCase (className, onClick) and every element must close."]],
        ["Rendering and re-rendering", ["React calls your component to get elements, compares them with the last result and updates only the changed DOM.", "A component re-renders when its state changes, its parent re-renders, or a context it reads changes.", "Rendering must be pure: same props and state give the same JSX, with no side effects during render."]],
        ["Interview angle", ["Explain render (calling components) versus commit (touching the DOM).", "Know why mutating props or state breaks updates: React compares references, not deep values."]],
      ],
      tip: ["Keep components small and named after what they show (PriceTag, not Div2).", "Never call a component as a function (Card()); render it as <Card /> so hooks and keys work.", "Return null to render nothing; do not return undefined from a component."],
      q: [["What makes a React component re-render?", "A state update in it, a re-render of its parent (unless memoised), or a change in a context it reads. Props changing is a consequence of the parent re-rendering.", "mid"],
        ["Why must rendering be pure?", "React may render a component more than once, pause or discard a render (Strict Mode, concurrent rendering). Side effects in render would run unpredictably; they belong in event handlers or effects.", "senior"]],
    },
    "Hooks: state, effects, refs and memo": {
      n: [
        ["The rules of hooks", ["Call hooks only at the top level of a component or custom hook, never inside conditions or loops.", "React matches hooks by call order, so the order must be the same on every render.", "The lint rule react-hooks/rules-of-hooks enforces this."]],
        ["useState and useReducer", ["useState holds a value that survives re-renders; calling the setter schedules a re-render.", "Use the updater form setCount(c => c + 1) when the new value depends on the old one.", "useReducer centralises complex transitions: dispatch({ type: \"add\" }) and a pure reducer."]],
        ["useEffect and useRef", ["Effects synchronise with outside systems (subscriptions, timers, non-React widgets) after the commit.", "Return a cleanup function; React runs it before the next effect and on unmount.", "useRef keeps a mutable value (or a DOM node) that does not trigger re-renders when it changes."]],
        ["useMemo and useCallback", ["useMemo caches a computed value; useCallback caches a function identity between renders.", "Use them for expensive calculations or to keep a stable prop for a memoised child, not everywhere.", "With the React Compiler, much manual memoisation becomes unnecessary."]],
      ],
      tip: ["If an effect only derives data from props or state, compute it during render instead.", "List every reactive value an effect uses in its dependency array; do not silence the lint rule.", "Do not read ref.current during render to decide what to show; refs are for escape hatches."],
      c: [["Effect with cleanup", "tsx", `function OnlineStatus() {
  const [online, setOnline] = useState(navigator.onLine);
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {                      // cleanup: runs before re-run and on unmount
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);                               // no reactive values used
  return <span>{online ? "Online" : "Offline"}</span>;
}`]],
      q: [["When would you choose useReducer over useState?", "When state has several related fields or the next state depends on many actions: the reducer keeps transitions in one pure, testable function.", "mid"],
        ["Why does an effect run twice in development?", "Strict Mode mounts, unmounts and remounts components to reveal missing cleanups. Correct effects behave the same; production runs once.", "mid"]],
    },
    "Lists, keys and reconciliation pitfalls": {
      n: [
        ["Rendering lists", ["Map an array to elements: items.map(item => <Row key={item.id} item={item} />).", "Each sibling needs a key that is unique among its siblings and stable between renders."]],
        ["What keys do", ["Keys tell React which item is which when the list changes, so it can move, keep or remove the right DOM and state.", "Without stable keys React matches by position, so state (an input's text, a checkbox) can jump to the wrong row."]],
        ["Choosing a key", ["Use an id from the data (database id, slug).", "Index as key is only safe for static lists that never reorder, filter or insert.", "Never generate keys during render (Math.random(), crypto.randomUUID()): every render remounts every item."]],
        ["Using keys on purpose", ["Changing a component's key resets its state: <Profile key={userId} /> starts fresh for each user.", "This is cleaner than an effect that resets state when a prop changes."]],
      ],
      tip: ["Put the key on the outermost element returned from map, not inside the child.", "Keys are not passed as props; pass the id separately if the child needs it.", "Duplicate keys cause silent bugs: React warns in the console, so check it."],
      c: [["Stable keys and a reset by key", "tsx", `function TodoList({ todos }: { todos: Todo[] }) {
  return (
    <ul>
      {todos.map(todo => (
        <li key={todo.id}>               {/* stable id, not the index */}
          <input defaultValue={todo.text} />
        </li>
      ))}
    </ul>
  );
}

// A new key gives a fresh component and fresh state
<ChatRoom key={roomId} roomId={roomId} />`]],
      m: [["Why is the array index a risky key in a list that can be reordered?", ["It is slower to compute", "React matches items by position, so state moves to the wrong item", "Keys must be strings", "React refuses to render it"], 1, "When items move, index keys stay with positions, so DOM state and component state attach to the wrong data."],
        ["How can you reset a component's state when a prop changes?", ["Call forceUpdate", "Give it a key derived from that prop", "Wrap it in memo", "Use a ref"], 1, "A different key makes React unmount the old instance and mount a new one with initial state."]],
      q: [["What happens if you use Math.random() as a key?", "Every render produces new keys, so React unmounts and remounts every item: state is lost, focus jumps and performance suffers.", "basic"]],
    },
    "React 19: Actions, useActionState, useOptimistic, use": {
      n: [
        ["Actions", ["An Action is an async function used for a transition; React tracks its pending state, errors and optimistic updates.", "Pass a function to <form action={fn}>: React calls it with FormData and resets the form on success.", "useTransition's startTransition accepts async functions in React 19."]],
        ["useActionState", ["const [state, formAction, isPending] = useActionState(fn, initialState).", "fn receives (previousState, formData) and returns the next state: ideal for validation errors and messages.", "Works with Server Functions, so the form works before JavaScript loads."]],
        ["useOptimistic", ["Shows the expected result immediately while the Action runs: const [optimistic, addOptimistic] = useOptimistic(state, merge).", "When the Action ends, React drops the optimistic value and shows the real state."]],
        ["use and useFormStatus", ["use(promise) reads a promise during render and suspends until it resolves; use(Context) reads context, even inside conditions.", "useFormStatus() gives a child of a form its pending state, so a SubmitButton can disable itself."]],
      ],
      tip: ["Return errors as state from the Action instead of throwing for expected validation failures.", "Create promises for use() in a Server Component or cache them; a new promise every render suspends forever.", "Keep optimistic updates small and reversible."],
      q: [["How does useOptimistic roll back on failure?", "The optimistic state only lives for the duration of the Action. When it ends, React renders the real state; if the request failed and state was not updated, the optimistic item disappears.", "senior"],
        ["Why can use() be called conditionally when other hooks cannot?", "use is not tied to the hook call order for its value: it reads a promise or context directly, so React allows it in conditions and loops.", "mid"]],
    },
    "Server Components and Suspense": {
      n: [
        ["Server Components", ["Run only on the server (at build or request time); their code never ships to the browser.", "Can be async and read data directly: databases, files, secrets.", "Cannot use state, effects or browser APIs."]],
        ["Client Components", ["Marked with \"use client\" at the top of the file; that file and its imports join the client bundle.", "Needed for interactivity: state, effects, event handlers, browser APIs.", "Server Components can render Client Components and pass them serialisable props (and JSX as children)."]],
        ["Suspense", ["<Suspense fallback={…}> shows a fallback while something inside suspends (loading code, data or a promise read with use).", "Place boundaries around independent parts so the rest of the page streams first.", "Nested boundaries reveal content progressively."]],
        ["Interview angle", ["Explain the network boundary: \"use client\" marks where the server tree hands over to the client.", "Explain why passing functions as props from server to client fails: props must be serialisable."]],
      ],
      tip: ["Push \"use client\" to the leaves: keep layouts and data-fetching parents on the server.", "Never import server-only modules into a client file; use the server-only package to make it a build error.", "Give each Suspense fallback the same size as the content to avoid layout shift."],
      c: [["Server data with a client island", "tsx", `// app/products/page.tsx (Server Component)
import { Suspense } from "react";
import { AddToCart } from "./add-to-cart";   // "use client" file

async function ProductList() {
  const products = await db.product.findMany(); // runs on the server only
  return products.map(p => (
    <article key={p.id}>
      <h2>{p.name}</h2>
      <AddToCart id={p.id} />                     {/* interactive island */}
    </article>
  ));
}

export default function Page() {
  return <Suspense fallback={<p>Loading products…</p>}><ProductList /></Suspense>;
}`]],
      q: [["Can a Client Component import a Server Component?", "No. It can render one only if the Server Component is passed in as children or another prop from a server parent; importing it makes it a client module.", "senior"]],
    },
    "Context, reducers and performance": {
      n: [
        ["Context", ["createContext + a Provider makes a value available to any descendant without passing props through every level.", "Read it with use(Context) or useContext(Context).", "Good for themes, the signed-in user, locale: values that many components read and that change rarely."]],
        ["Context and re-renders", ["Every consumer re-renders when the provider's value changes identity.", "Creating value={{ user, setUser }} inline makes a new object each render: memoise it or split contexts.", "Split frequently changing state from stable dispatch functions into two contexts."]],
        ["Reducer plus context", ["useReducer for transitions and context to share state and dispatch gives a small app-wide store.", "For large, fast-changing shared state, a store library with selectors (Zustand, Redux) scales better."]],
        ["Measuring performance", ["Use the React DevTools Profiler to see what rendered and why before optimising.", "memo, useMemo and useCallback help only when props are actually stable."]],
      ],
      tip: ["Do not reach for context to avoid passing props two levels; composition (children) is often simpler.", "Keep the provider as low in the tree as possible.", "Profile in a production build; development mode is slower."],
      c: [["Split state and dispatch contexts", "tsx", `const TasksContext = createContext<Task[]>([]);
const DispatchContext = createContext<Dispatch<Action>>(() => {});

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, dispatch] = useReducer(tasksReducer, []);
  return (
    <TasksContext value={tasks}>
      <DispatchContext value={dispatch}>{children}</DispatchContext>
    </TasksContext>
  );
}
// Components that only dispatch never re-render when tasks change
export const useTaskDispatch = () => use(DispatchContext);`]],
      q: [["Why might every consumer re-render even when the data has not changed?", "The provider value is a new object each render (value={{ a, b }}), so its identity changes. Memoise it or split the context.", "mid"]],
    },
    "Forms: controlled vs uncontrolled": {
      n: [
        ["Controlled inputs", ["The value lives in React state: <input value={name} onChange={e => setName(e.target.value)} />.", "Good for live validation, formatting as you type and inputs that depend on each other.", "Each keystroke re-renders the component that owns the state."]],
        ["Uncontrolled inputs", ["The DOM keeps the value; set a starting value with defaultValue and read it on submit.", "With form Actions, React passes FormData to your function, so many forms need no state at all.", "Use a ref only when you must read or focus the input imperatively."]],
        ["Choosing", ["Default to uncontrolled with Actions for simple forms; it is less code and works before hydration.", "Use controlled inputs when the UI must react to each change.", "Form libraries (React Hook Form, Conform, TanStack Form) handle large forms and validation."]],
        ["Validation", ["Use native attributes (required, type=email, minLength) for the first line of defence.", "Always validate again on the server; client validation is only for user experience."]],
      ],
      tip: ["Never switch an input between controlled and uncontrolled: value must not go from undefined to a string.", "Give every input a name so it appears in FormData.", "Associate labels with inputs (htmlFor or wrapping) for accessibility."],
      c: [["An uncontrolled form with an Action", "tsx", `function Signup() {
  const [state, action, pending] = useActionState(async (_prev: string | null, form: FormData) => {
    const email = String(form.get("email"));
    const res = await fetch("/api/signup", { method: "POST", body: JSON.stringify({ email }) });
    return res.ok ? null : "That email is already registered";
  }, null);

  return (
    <form action={action}>
      <label>Email <input name="email" type="email" required /></label>
      <button disabled={pending}>{pending ? "Signing up…" : "Sign up"}</button>
      {state && <p role="alert">{state}</p>}
    </form>
  );
}`]],
      m: [["What does the warning \"A component is changing an uncontrolled input to be controlled\" mean?", ["The input has no name", "value started as undefined and later became a string", "The form has no action", "onChange is missing a return value"], 1, "An input is controlled only when value is defined. Initialise state to \"\" instead of undefined."],
        ["Which is true of uncontrolled inputs?", ["They cannot have a default value", "The DOM holds the current value", "They re-render on every keystroke", "They cannot be submitted"], 1, "React does not store the value; you read it from the DOM or FormData when needed."]],
      q: [["How do you validate a form in React 19 without a library?", "Use native constraints for basic checks, an Action with useActionState to validate on the server and return field errors as state, and show them next to the inputs.", "mid"]],
    },
    "Custom hooks": {
      n: [
        ["What they are", ["A function whose name starts with use and that calls other hooks.", "Shares stateful logic, not state: each component that calls the hook gets its own copy."]],
        ["Good candidates", ["Subscriptions (useOnlineStatus, useMediaQuery), data loading (useUser), timers (useDebounce).", "Logic repeated in two or more components, or an effect that is easier to read with a name."]],
        ["Designing one", ["Take inputs as arguments and return what callers need: a value, a tuple or an object.", "Keep it focused on one concern; compose small hooks instead of one large one.", "Follow the rules of hooks inside it, and list dependencies honestly."]],
        ["Testing", ["Test through a component that uses it, or with renderHook from Testing Library.", "Mock the outside system (fetch, timers), not the hook's internals."]],
      ],
      tip: ["Only prefix with use if the function calls hooks; otherwise it is a normal helper.", "Avoid hooks that just wrap useEffect with no clear purpose (useMount); name the intent instead.", "Return stable functions (useCallback) when callers will put them in dependency arrays."],
      c: [["useDebounce", "tsx", `export function useDebounce<T>(value: T, delay = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);        // reset the timer on each change
  }, [value, delay]);
  return debounced;
}

// Usage: search only after typing pauses
const query = useDebounce(input, 400);
useEffect(() => { if (query) search(query); }, [query]);`]],
      m: [["Two components call the same custom hook that uses useState. What do they share?", ["The same state value", "Only the logic; each has its own state", "A global store", "Nothing, hooks cannot be shared"], 1, "Custom hooks share stateful logic; every call creates independent state."],
        ["Why must a custom hook's name start with use?", ["It is required for TypeScript", "So the linter and React can apply the rules of hooks to it", "It makes it run faster", "It is only a convention with no effect"], 1, "The prefix tells tools the function may call hooks, so rule checks apply."]],
      q: [["How would you share a live window width between components?", "A useWindowWidth hook using useSyncExternalStore with a resize subscription and a getSnapshot returning window.innerWidth; each caller subscribes independently.", "mid"]],
    },
    "Error boundaries and Suspense boundaries": {
      n: [
        ["Error boundaries", ["A component that catches errors thrown while rendering its children and shows a fallback instead of crashing the page.", "Written as a class with static getDerivedStateFromError and componentDidCatch, or with a library such as react-error-boundary.", "They do not catch errors in event handlers, async code outside render, or the boundary itself."]],
        ["Suspense boundaries", ["Show a fallback while children are loading code or data.", "Each boundary is an independent loading unit; content inside appears together."]],
        ["Placing boundaries", ["Wrap independent widgets separately so one failure or slow request does not blank the page.", "Pair them: an error boundary around a Suspense boundary covers both loading and failure.", "Offer a retry: reset the boundary (resetKeys or a key change) after fixing the cause."]],
        ["Reporting", ["Log errors in componentDidCatch (or onCaughtError on the root) to your monitoring tool.", "React 19 adds onCaughtError and onUncaughtError options to createRoot."]],
      ],
      tip: ["Catch event-handler errors with try/catch and show them as state.", "Keep fallbacks useful: say what failed and give a retry button.", "Do not put one boundary around the whole app only; nobody wants a blank page for a broken widget."],
      c: [["Error and loading boundaries together", "tsx", `import { ErrorBoundary } from "react-error-boundary";

<ErrorBoundary
  fallbackRender={({ error, resetErrorBoundary }) => (
    <div role="alert">
      <p>Could not load the chart: {error.message}</p>
      <button onClick={resetErrorBoundary}>Try again</button>
    </div>
  )}>
  <Suspense fallback={<ChartSkeleton />}>
    <SalesChart />
  </Suspense>
</ErrorBoundary>`]],
      m: [["Which error does an error boundary catch?", ["An error in a click handler", "An error thrown during rendering of a child", "A rejected promise in setTimeout", "An error in the boundary's own render"], 1, "Boundaries catch errors during render, lifecycle methods and constructors of their children."],
        ["Why wrap a Suspense boundary in an error boundary?", ["Suspense needs it to work", "So a failed load shows an error fallback instead of crashing", "To make it faster", "To enable streaming"], 1, "Suspense handles waiting; the error boundary handles the request failing."]],
      q: [["How do you let a user retry after an error boundary catches?", "Call the boundary's reset (resetErrorBoundary) or change its key so the children remount and try again, after clearing any cached failure.", "mid"]],
    },
    "Portals, refs and imperative handles": {
      n: [
        ["Portals", ["createPortal(children, domNode) renders children into another DOM node, such as document.body.", "Used for modals, tooltips and toasts that must escape overflow: hidden or stacking contexts.", "Events still bubble through the React tree, not the DOM tree."]],
        ["Refs to DOM nodes", ["useRef plus ref={myRef} gives you the DOM node after commit for focus, measuring or scrolling.", "In React 19, ref is a normal prop for function components: no forwardRef needed.", "Ref callbacks can return a cleanup function."]],
        ["Imperative handles", ["useImperativeHandle(ref, () => ({ focus, reset })) exposes a small custom API instead of the raw DOM node.", "Use it rarely, for things props cannot express well (focus, scroll, play)."]],
        ["Accessibility for modals", ["Move focus into the dialog, trap it, close on Escape and return focus when closed.", "The native <dialog> element with showModal() handles much of this."]],
      ],
      tip: ["Do not use refs to read or change values that should be state.", "Prefer props and state; imperative APIs are an escape hatch.", "Render portals only after mount if the target node is created on the client."],
      c: [["A modal through a portal with ref as a prop", "tsx", `function Modal({ open, onClose, children }: ModalProps) {
  if (!open) return null;
  return createPortal(
    <div className="backdrop" onClick={onClose}>
      <div role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        {children}
      </div>
    </div>,
    document.body,
  );
}

// React 19: ref is a regular prop
function TextInput({ ref, ...props }: { ref?: Ref<HTMLInputElement> }) {
  return <input ref={ref} {...props} />;
}`]],
      m: [["Where does a click inside a portal bubble to?", ["Only the DOM parent (document.body)", "Its React parent components", "Nowhere, portals stop events", "The window only"], 1, "React events follow the React tree, so ancestors in React receive them even though the DOM node lives elsewhere."],
        ["What changed about refs in React 19?", ["Refs were removed", "Function components accept ref as a regular prop", "useRef now triggers re-renders", "Refs only work on classes"], 1, "forwardRef is no longer needed for function components."]],
      q: [["When would you use useImperativeHandle?", "To expose a narrow API such as focus() or scrollToItem() from a child, instead of the whole DOM node, when props cannot express a one-off command.", "senior"]],
    },
    "Testing React components": {
      n: [
        ["What to test", ["Behaviour users see: text, roles, what happens after a click or submit.", "Not internals: state values, hook calls or private methods."]],
        ["Tools", ["React Testing Library renders components and queries the DOM the way users find things.", "user-event simulates real typing and clicking; jest-dom adds matchers like toBeInTheDocument.", "Jest or Vitest runs the tests; Playwright covers full journeys in a real browser."]],
        ["Queries", ["Prefer getByRole with an accessible name, then getByLabelText, then getByText.", "findBy… waits for async content; queryBy… returns null to assert absence."]],
        ["Async and data", ["Mock the network at its edge (MSW or a mocked fetch), not your components.", "Wait for the final UI with findBy or waitFor instead of fixed timeouts."]],
      ],
      tip: ["If a test needs getByTestId, check whether the UI is missing an accessible name.", "One behaviour per test; name it after what the user does.", "Avoid snapshot tests for large trees: they fail for irrelevant reasons."],
      c: [["Testing a counter like a user", "tsx", `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

test("increments when clicked", async () => {
  const user = userEvent.setup();
  render(<Counter />);
  await user.click(screen.getByRole("button", { name: /add one/i }));
  expect(screen.getByText("Count: 1")).toBeInTheDocument();
});`]],
      m: [["Which query does Testing Library recommend first?", ["getByTestId", "getByRole", "container.querySelector", "getByClassName"], 1, "Role queries match how assistive technology and users find elements."],
        ["How do you wait for text that appears after a fetch?", ["setTimeout in the test", "await screen.findByText(...)", "getByText immediately", "jest.runAllTimers only"], 1, "findBy queries retry until the element appears or a timeout passes."]],
      q: [["How do you test a component that fetches data?", "Mock the network (MSW or a mocked fetch) with a realistic response, render, wait for the loaded UI with findBy, and add tests for the loading and error states.", "mid"]],
    },
    "Accessibility in React": {
      n: [
        ["Semantic HTML first", ["Use button for actions, a for navigation, headings in order, lists for lists and label for inputs.", "Native elements bring keyboard support and roles for free; a div with onClick has neither."]],
        ["Names and roles", ["Every control needs an accessible name: visible text, a label or aria-label.", "Add ARIA only when no native element fits, and follow the pattern fully (role, state, keyboard)."]],
        ["Focus management", ["After opening a dialog or navigating, move focus somewhere sensible.", "Keep a visible focus style; never remove outlines without a replacement.", "Announce dynamic updates with a live region (role=status or aria-live)."]],
        ["Checking", ["Navigate with the keyboard only, then with a screen reader.", "Use eslint-plugin-jsx-a11y and automated checks (axe), knowing they catch only part of the issues."]],
      ],
      tip: ["htmlFor in JSX replaces for on labels.", "Use useId to create ids that link labels, hints and errors.", "Respect prefers-reduced-motion for animations."],
      c: [["A labelled field with an error", "tsx", `function EmailField({ error }: { error?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id}>Email</label>
      <input id={id} name="email" type="email" aria-invalid={!!error}
             aria-describedby={error ? id + "-error" : undefined} />
      {error && <p id={id + "-error"} role="alert">{error}</p>}
    </div>
  );
}`]],
      m: [["Why is <div onClick> worse than <button>?", ["It is slower", "It has no role, no keyboard support and no focus by default", "It cannot be styled", "React does not allow it"], 1, "A button is focusable, activates with Enter and Space and announces itself as a button."],
        ["What does useId help with?", ["Generating list keys", "Creating unique ids to link labels and descriptions", "Identifying users", "Caching data"], 1, "useId gives stable, unique ids that match between server and client."]],
      q: [["How do you announce a change that happens without a page load, such as \"Saved\"?", "Render the message in a live region (role=\"status\" for polite updates, role=\"alert\" for urgent ones) that exists before the text changes, so screen readers read the update.", "mid"]],
    },
  },
};
export default pack;
