import type { EnrichPack } from "./source";

/** Testing & QA, JavaScript tools: Jest, Vitest, React Testing Library, Playwright and Cypress (user request 2026-12-10). */
const pack: EnrichPack = {
  jest: {
    "Tests, matchers and structure": {
      n: [
        ["Anatomy of a test file", ["describe groups related tests; test (alias it) holds one behaviour; each test should read as arrange → act → assert.", "Hooks: beforeAll/afterAll run once per file or describe, beforeEach/afterEach around every test."]],
        ["Matchers to know", ["toBe (Object.is) for primitives, toEqual for deep equality, toStrictEqual also checks undefined props and classes.", "toContain, toHaveLength, toMatch (regex), toBeCloseTo for floats, toThrow, toHaveBeenCalledWith for mocks.", "expect.objectContaining / arrayContaining / any(Number) for partial matching."]],
        ["Focus and skip", ["test.only and describe.only focus; test.skip skips; test.todo lists planned tests.", "test.each runs a table of cases with one body."]],
      ],
      tip: ["Name tests by behaviour: \"returns 0 for an empty cart\".", "One reason to fail per test keeps failures readable.", "Never commit .only; a lint rule (jest/no-focused-tests) catches it."],
      q: [["toBe vs toEqual vs toStrictEqual?", "toBe compares identity (Object.is), so it suits primitives; toEqual compares values recursively ignoring undefined properties; toStrictEqual also checks undefined properties, array sparseness and class types.", "basic"]],
    },
    "Testing async code and promises": {
      n: [
        ["Async tests", ["Make the test async and await the call; Jest waits for the returned promise.", "await expect(fn()).resolves.toEqual(x) or .rejects.toThrow(\"msg\") — always await or return it."]],
        ["Guarding callbacks", ["expect.assertions(n) fails the test if fewer assertions ran, catching code paths that never executed.", "For callback APIs, wrap in a promise or use the done argument (and call done(err) on failure)."]],
        ["Common mistakes", ["Forgetting await: the test passes before the assertion runs.", "Unhandled rejections in fire-and-forget code; flush pending promises with await Promise.resolve() or fake timers."]],
      ],
      tip: ["Lint with jest/valid-expect to catch un-awaited resolves/rejects.", "Prefer async/await over done callbacks.", "Use mockResolvedValue / mockRejectedValue for async mocks."],
      c: [["Async success and failure", "typescript", `import { fetchUser } from "./users";

global.fetch = jest.fn();

test("returns the user", async () => {
  (fetch as jest.Mock).mockResolvedValue({ ok: true, json: async () => ({ id: 1, name: "Ada" }) });
  await expect(fetchUser(1)).resolves.toEqual({ id: 1, name: "Ada" });
});

test("throws on 404", async () => {
  expect.assertions(1);
  (fetch as jest.Mock).mockResolvedValue({ ok: false, status: 404 });
  await expect(fetchUser(99)).rejects.toThrow("User 99 not found");
});`]],
      m: [["What happens if you forget await before expect(p).rejects?", ["The test fails", "The test may pass before the assertion runs", "Jest retries", "A syntax error"], 1, "The promise is never awaited."],
        ["What does expect.assertions(2) check?", ["Two tests ran", "Exactly two assertions ran in this test", "Two mocks were called", "Two files passed"], 1, "It catches skipped assertion paths."]],
      q: [["How do you test code that resolves after a setTimeout?", "Use jest.useFakeTimers(), start the call, advance time with jest.advanceTimersByTime (or runAllTimersAsync for promise chains), then await the result; restore real timers afterwards.", "mid"]],
    },
    "Mocks, spies and timers": {
      n: [
        ["Mock functions", ["jest.fn() records calls (mock.calls, mock.results); configure with mockReturnValue, mockImplementation, mockResolvedValueOnce.", "jest.spyOn(obj, \"method\") wraps an existing method; restore it with mockRestore or restoreMocks config."]],
        ["Module mocks", ["jest.mock(\"./api\") auto-mocks a module; a factory returns your fake; calls are hoisted above imports.", "jest.requireActual keeps the real parts; __mocks__ folders hold reusable manual mocks."]],
        ["Fake timers", ["jest.useFakeTimers() then advanceTimersByTime(ms), runAllTimers or runOnlyPendingTimers.", "jest.setSystemTime(date) freezes Date for date-dependent code."]],
      ],
      tip: ["Set clearMocks/restoreMocks in config so tests don't leak.", "Mock at boundaries (network, time, randomness), not your own logic.", "Assert on behaviour first, on calls second."],
      q: [["clearAllMocks vs resetAllMocks vs restoreAllMocks?", "clear wipes recorded calls; reset also removes implementations and return values; restore additionally puts the original methods back for spies.", "mid"]],
    },
    "Configuration, coverage and snapshots": {
      n: [
        ["Configuration", ["jest.config.ts: testEnvironment (node or jsdom), transform (ts-jest, babel-jest, @swc/jest), moduleNameMapper for aliases and CSS, setupFilesAfterEnv for matchers.", "Next.js offers next/jest to load its config and SWC transform."]],
        ["Coverage", ["--coverage with collectCoverageFrom; reports statements, branches, functions, lines.", "coverageThreshold fails the run below targets; branch coverage reveals untested conditions."]],
        ["Snapshots", ["toMatchSnapshot writes a .snap file; toMatchInlineSnapshot writes into the test.", "Update intentionally with -u and review snapshot diffs like code."]],
      ],
      tip: ["Map CSS modules to identity-obj-proxy.", "Keep snapshots small; large ones get blindly updated.", "Coverage shows what ran, not what was asserted."],
      c: [["jest.config.ts for a Next.js app", "typescript", `import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

export default createJestConfig({
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],   // import "@testing-library/jest-dom"
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/$1" },
  collectCoverageFrom: ["components/**/*.{ts,tsx}", "lib/**/*.ts"],
  coverageThreshold: { global: { branches: 70, lines: 80 } },
  clearMocks: true,
});`]],
      q: [["Is 100% coverage a good goal?", "No: coverage shows lines executed, not behaviour verified. Aim for strong coverage of critical logic and branches, and watch for tests without meaningful assertions.", "mid"]],
    },
    "Testing React with Jest": {
      n: [
        ["Environment", ["testEnvironment: \"jsdom\" gives document and window; jest-dom adds matchers like toBeInTheDocument and toHaveTextContent.", "Render with React Testing Library and query like a user."]],
        ["Mocking in Next.js apps", ["jest.mock(\"next/navigation\") to fake useRouter, usePathname, useSearchParams.", "Mock fetch or use MSW to intercept requests."]],
        ["What to test", ["Rendering for given props, user interactions, loading and error states, accessibility of controls.", "Leave full-page and server behaviour to E2E tests."]],
      ],
      tip: ["Use userEvent instead of fireEvent for interactions.", "Prefer MSW over mocking fetch per test.", "Reset the DOM between tests (RTL does it automatically)."],
      c: [["Component test with a mocked router", "tsx", `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SearchBox } from "./search-box";

const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

test("navigates to results on submit", async () => {
  const user = userEvent.setup();
  render(<SearchBox />);
  await user.type(screen.getByRole("searchbox", { name: /search/i }), "hooks{Enter}");
  expect(push).toHaveBeenCalledWith("/search?q=hooks");
});`]],
      m: [["What provides document and window in Jest?", ["node environment", "jsdom environment", "Babel", "ts-jest"], 1, "jsdom simulates a browser DOM."],
        ["Which package adds toBeInTheDocument?", ["@testing-library/jest-dom", "react-dom", "jest-environment-node", "msw"], 0, "It extends expect with DOM matchers."]],
      q: [["Why mock next/navigation in component tests?", "Its hooks need the App Router context that isn't present in a test render; a mock supplies router functions you can assert on.", "mid"]],
    },
  },
  vitest: {
    "Vitest basics and Jest compatibility": {
      n: [
        ["Why Vitest", ["Runs on Vite: same config, plugins and aliases as your app; native ESM and TypeScript without extra transforms.", "Watch mode reruns only affected tests using the module graph."]],
        ["Jest-compatible API", ["describe, it, expect, vi.fn, vi.mock, vi.spyOn; globals: true lets you skip imports.", "Migration is mostly replacing jest. with vi. and adjusting config."]],
        ["Configuration", ["test block in vite.config.ts or vitest.config.ts: environment, setupFiles, include, coverage.", "Run with vitest (watch) or vitest run (CI)."]],
      ],
      tip: ["Use vitest run in CI to avoid watch mode.", "Keep environment: \"node\" for pure logic; jsdom only where needed.", "Enable restoreMocks in config."],
      q: [["How do you migrate a Jest suite to Vitest?", "Install vitest, move config to the test block, replace jest.* with vi.* (or enable globals), check module mocks and timers, then run and fix ESM-specific differences.", "mid"]],
    },
    "Testing async code and timers": {
      n: [
        ["Async", ["async tests with await; expect(p).resolves / rejects must be awaited.", "expect.poll(fn).toBe(x) retries an assertion until it passes for eventually-consistent code."]],
        ["Fake timers", ["vi.useFakeTimers(); vi.advanceTimersByTime(ms); vi.runAllTimers(); async variants (advanceTimersByTimeAsync) flush promises too.", "vi.setSystemTime(new Date(...)) for date logic; vi.useRealTimers() to restore."]],
        ["Debounce and throttle", ["Call the function several times, advance less than the delay, assert not called, advance past it, assert called once."]],
      ],
      tip: ["Restore real timers in afterEach.", "Use the Async timer APIs when timers schedule promises.", "Avoid real sleeps in tests."],
      c: [["Testing a debounced save", "typescript", `import { describe, it, expect, vi, afterEach } from "vitest";
import { debounce } from "./debounce";

afterEach(() => { vi.useRealTimers(); });

it("calls once after the quiet period", () => {
  vi.useFakeTimers();
  const save = vi.fn();
  const debounced = debounce(save, 300);
  debounced("a"); debounced("b"); debounced("c");
  vi.advanceTimersByTime(299);
  expect(save).not.toHaveBeenCalled();
  vi.advanceTimersByTime(1);
  expect(save).toHaveBeenCalledOnce();
  expect(save).toHaveBeenCalledWith("c");
});`]],
      m: [["Which call moves fake time forward and also flushes promises?", ["vi.advanceTimersByTime", "vi.advanceTimersByTimeAsync", "vi.useRealTimers", "vi.runOnlyPendingTimers"], 1, "The Async variants await microtasks."],
        ["What does expect.poll do?", ["Runs a test many times", "Retries an assertion until it passes or times out", "Polls the network", "Creates a spy"], 1, "Useful for eventually-true conditions."]],
      q: [["How do you test code that depends on today's date?", "Use fake timers and vi.setSystemTime to a fixed date so results are deterministic, then restore real timers.", "basic"]],
    },
    "Mocking with vi": {
      n: [
        ["Module mocks", ["vi.mock(\"./api\", () => ({ getUser: vi.fn() })) is hoisted above imports.", "Variables used in the factory must be created with vi.hoisted(() => ...) because of hoisting."]],
        ["Partial mocks", ["vi.mock(path, async (importOriginal) => ({ ...(await importOriginal()), one: vi.fn() })).", "vi.mocked(fn) gives typed access to mock methods."]],
        ["Spies and globals", ["vi.spyOn(obj, \"method\"); vi.stubGlobal(\"fetch\", vi.fn()); vi.stubEnv(\"KEY\", \"x\").", "Reset with vi.restoreAllMocks, vi.unstubAllGlobals, vi.unstubAllEnvs."]],
      ],
      tip: ["Use vi.mocked for type-safe mock setup.", "Prefer MSW for HTTP mocking across many tests.", "Keep factories small; complex fakes belong in helper files."],
      c: [["vi.hoisted and a partial mock", "typescript", `import { vi, it, expect } from "vitest";
import { checkout } from "./checkout";

const { charge } = vi.hoisted(() => ({ charge: vi.fn() }));

vi.mock("./payments", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./payments")>()),
  charge,                       // only charge is fake
}));

it("charges the order total", async () => {
  charge.mockResolvedValue({ ok: true });
  await checkout({ total: 42 });
  expect(charge).toHaveBeenCalledWith(42);
});`]],
      m: [["Why is vi.hoisted needed?", ["To speed tests", "vi.mock is hoisted above imports, so normal variables aren't defined yet", "For TypeScript only", "To mock timers"], 1, "vi.hoisted runs early too."],
        ["Which helper gives typed mock methods for an imported function?", ["vi.typed", "vi.mocked", "vi.spy", "vi.cast"], 1, "vi.mocked(fn).mockResolvedValue(...)."]],
      q: [["How do you mock only one export of a module in Vitest?", "Use a vi.mock factory with importOriginal, spread the real module and replace just the export you need with vi.fn().", "mid"]],
    },
    "Browser mode, coverage and workspaces": {
      n: [
        ["Browser Mode", ["Runs tests in real browsers via the playwright or webdriverio provider, so layout, events and APIs are real.", "Pair with vitest-browser-react (render) and page locators for component tests."]],
        ["Coverage", ["coverage.provider: \"v8\" (fast, default) or \"istanbul\"; reporters text, html, lcov.", "thresholds and include/exclude control what counts."]],
        ["Projects", ["test.projects defines several configurations in one run: unit (node), components (jsdom or browser), integration.", "Each project can have its own setup files and environment."]],
      ],
      tip: ["Use Browser Mode for components that depend on real layout or browser APIs.", "Keep unit tests in node for speed.", "Upload lcov to your coverage service from CI."],
      c: [["Projects with unit and browser tests", "typescript", `import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    coverage: { provider: "v8", reporter: ["text", "lcov"], thresholds: { lines: 80 } },
    projects: [
      { test: { name: "unit", environment: "node", include: ["src/**/*.test.ts"] } },
      { test: {
          name: "browser",
          include: ["src/**/*.browser.test.tsx"],
          browser: { enabled: true, provider: "playwright", instances: [{ browser: "chromium" }] },
      } },
    ],
  },
});`]],
      q: [["v8 vs istanbul coverage in Vitest?", "v8 uses the engine's built-in coverage, so it is faster with no instrumentation step; istanbul instruments code and can be more precise in some edge cases. v8 is the default and usually enough.", "mid"]],
    },
    "Snapshot and inline snapshot tests": {
      n: [
        ["Kinds", ["toMatchSnapshot stores output in __snapshots__; toMatchInlineSnapshot writes it into the test file; toMatchFileSnapshot writes to a named file.", "Update with vitest -u or press u in watch mode."]],
        ["Good uses", ["Serialised outputs that are hard to assert piece by piece: error messages, generated config, small rendered markup.", "Inline snapshots keep the expected value visible in review."]],
        ["Pitfalls", ["Huge snapshots get updated without reading; unstable values (dates, ids) break them.", "Use property matchers: expect(obj).toMatchSnapshot({ id: expect.any(String) })."]],
      ],
      tip: ["Review snapshot diffs in PRs like code.", "Prefer explicit assertions for important values.", "Freeze time and random values before snapshotting."],
      c: [["Inline snapshot with a property matcher", "typescript", `import { it, expect } from "vitest";
import { createOrder } from "./orders";

it("builds an order", () => {
  const order = createOrder({ sku: "TEE", qty: 2 });
  expect(order).toMatchInlineSnapshot({ id: expect.any(String) }, \`
    {
      "id": Any<String>,
      "items": [{ "qty": 2, "sku": "TEE" }],
      "status": "pending",
    }
  \`);
});`]],
      m: [["How do you update failing snapshots after an intended change?", ["Delete the test", "Run vitest -u (or press u in watch mode)", "Use .skip", "Clear the cache"], 1, "-u rewrites snapshots."],
        ["How do you snapshot an object with a random id?", ["You can't", "Use a property matcher like { id: expect.any(String) }", "Snapshot twice", "Use toBe"], 1, "Matchers replace unstable fields."]],
      q: [["When do snapshots become harmful?", "When they are large and change often, reviewers stop reading them and update blindly, so they catch nothing; replace them with targeted assertions.", "senior"]],
    },
    "Vitest with React and Next.js": {
      n: [
        ["Setup", ["@vitejs/plugin-react, vite-tsconfig-paths for aliases, environment jsdom, setupFiles importing @testing-library/jest-dom/vitest.", "Call cleanup in afterEach if globals are off."]],
        ["Next.js specifics", ["vi.mock(\"next/navigation\") for useRouter, usePathname, useSearchParams.", "next/image and next/font may need simple mocks; async Server Components are better tested end to end."]],
        ["What to test", ["Client Components, hooks, utilities and Server Action logic extracted into functions.", "Use Playwright for routing, data fetching and full flows."]],
      ],
      tip: ["Extract server logic into plain functions to unit-test it.", "Share one render helper with providers.", "Keep mocks of Next modules in a setup file."],
      c: [["vitest.config.ts for Next.js", "typescript", `import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [react(), tsconfigPaths()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],   // import "@testing-library/jest-dom/vitest"
    restoreMocks: true,
  },
});`]],
      m: [["Where are async Server Components best tested?", ["Vitest with jsdom", "End-to-end tests (e.g. Playwright)", "Snapshot tests", "They cannot be tested"], 1, "Unit renderers don't fully support them."],
        ["Which plugin resolves tsconfig path aliases in Vitest?", ["vite-tsconfig-paths", "ts-jest", "babel-plugin-module-resolver", "next/jest"], 0, "It reads paths from tsconfig."]],
      q: [["How would you unit-test a Server Action?", "Move its logic into a plain async function that takes validated input and dependencies, test that directly with mocks, and cover the action wiring with an E2E test.", "senior"]],
    },
  },
  rtl: {
    "Queries and the testing philosophy": {
      n: [
        ["Philosophy", ["\"The more your tests resemble the way your software is used, the more confidence they give.\"", "Test what users see and do; avoid state, instance methods and class names."]],
        ["Query priority", ["getByRole (with name) → getByLabelText → getByPlaceholderText → getByText → getByDisplayValue → getByAltText/Title → getByTestId last.", "Role queries double as accessibility checks."]],
        ["Query variants", ["getBy throws if missing (sync); queryBy returns null (assert absence); findBy returns a promise and waits (async).", "*AllBy variants return arrays."]],
      ],
      tip: ["Use screen for queries instead of destructuring render.", "Use queryBy only to assert something is not there.", "Install eslint-plugin-testing-library."],
      q: [["getBy vs queryBy vs findBy?", "getBy throws immediately when missing; queryBy returns null so you can assert absence; findBy waits (retries) and resolves when the element appears, for async UI.", "basic"]],
    },
    "Accessibility-first queries in depth": {
      n: [
        ["Roles and names", ["getByRole(\"button\", { name: /save/i }) matches implicit roles from semantic HTML and the accessible name (text, aria-label, aria-labelledby, label).", "Options: level for headings, checked, pressed, expanded, selected, hidden."]],
        ["Labels", ["getByLabelText finds inputs by <label>, aria-label or aria-labelledby.", "If a query cannot find a control, real assistive technology probably can't either."]],
        ["Fixing failures", ["A div with onClick has no button role: use <button>.", "Icon buttons need aria-label; images need alt text."]],
      ],
      tip: ["Prefer regex names with i for resilience.", "Use logRoles(container) to see available roles.", "Let failed role queries drive accessibility fixes."],
      c: [["Role queries with options", "tsx", `render(<Settings />);

screen.getByRole("heading", { level: 2, name: /notifications/i });
screen.getByRole("checkbox", { name: /email alerts/i, checked: true });
screen.getByRole("button", { name: /advanced/i, expanded: false });
screen.getByRole("tab", { name: /billing/i, selected: true });
screen.getByLabelText(/display name/i);   // <label for="name">Display name</label>`]],
      m: [["What gives an icon-only button an accessible name?", ["A class name", "aria-label (or visually hidden text)", "data-testid", "title on the parent"], 1, "Names come from text or ARIA."],
        ["Which option selects an <h2>?", ["{ depth: 2 }", "{ level: 2 }", "{ h: 2 }", "{ rank: 2 }"], 1, "Headings filter by level."]],
      q: [["Why prefer getByRole over getByTestId?", "Role queries test what users and assistive tech experience and fail when accessibility breaks; test ids pass even if the control is unusable.", "mid"]],
    },
    "within, screen and debugging": {
      n: [
        ["Scoping", ["within(element) returns queries limited to that element: rows, cards, dialogs.", "Find the container by role (row, dialog, region with a name) then query inside it."]],
        ["screen", ["screen queries the whole document.body, including portals (modals, tooltips).", "No need to keep render's return value."]],
        ["Debugging", ["screen.debug() prints the DOM; screen.debug(el) prints part.", "logRoles(container) lists roles and names; testing-playground URL via screen.logTestingPlaygroundURL()."]],
      ],
      tip: ["Use within to avoid ambiguous matches.", "Remove debug calls before committing.", "Give dialogs and regions accessible names to scope queries."],
      c: [["Editing one row of a table", "tsx", `import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

test("deletes Ada's row", async () => {
  const user = userEvent.setup();
  render(<UsersTable users={[{ id: 1, name: "Ada" }, { id: 2, name: "Linus" }]} />);
  const row = screen.getByRole("row", { name: /ada/i });
  await user.click(within(row).getByRole("button", { name: /delete/i }));
  const dialog = screen.getByRole("dialog", { name: /delete user/i });
  await user.click(within(dialog).getByRole("button", { name: /confirm/i }));
  expect(screen.queryByRole("row", { name: /ada/i })).not.toBeInTheDocument();
});`]],
      m: [["Why does screen find elements in a modal rendered through a portal?", ["Portals are copied", "screen queries document.body, where portals render", "RTL ignores portals", "It doesn't"], 1, "Render's container excludes portals; screen doesn't."],
        ["What does logRoles help with?", ["Coverage", "Seeing which roles and names are available for queries", "Mocking", "Speed"], 1, "It explains why role queries fail."]],
      q: [["Two \"Edit\" buttons exist on the page. How do you click the one for invoice 42?", "Find its container by role and name (a row or article containing invoice 42) and use within(container).getByRole(\"button\", { name: /edit/i }).", "basic"]],
    },
    "user-event, async UI and mocking requests": {
      n: [
        ["user-event", ["const user = userEvent.setup() before render; await user.click, type, keyboard, tab, selectOptions, upload.", "It fires the full sequence of events a real user causes, unlike fireEvent."]],
        ["Async UI", ["findBy* waits for elements; waitFor(() => expect(...)) retries an assertion; waitForElementToBeRemoved for spinners.", "Never put side effects inside waitFor."]],
        ["Mocking requests", ["MSW (Mock Service Worker) intercepts fetch at the network layer with handlers; server.use overrides per test.", "Tests stay independent of how the component fetches."]],
      ],
      tip: ["await every user-event call.", "Use findBy instead of waitFor + getBy.", "Reset MSW handlers after each test."],
      q: [["Why use MSW instead of mocking fetch directly?", "MSW intercepts at the network layer, so components use their real fetching code; handlers are reusable across tests, Storybook and development, and tests don't depend on implementation details.", "mid"]],
    },
    "Testing hooks and context": {
      n: [
        ["renderHook", ["const { result, rerender } = renderHook(() => useCounter(0)); read result.current.", "Wrap state updates in act(); pass initialProps and rerender({ ...}) to test prop changes."]],
        ["Providers", ["wrapper: ({ children }) => <Provider>{children}</Provider> supplies context, query clients or stores.", "Create a fresh QueryClient (retry: false) per test."]],
        ["Testing through components", ["Most hooks are best tested via a component that uses them, as users would.", "Use renderHook for reusable library-like hooks."]],
      ],
      tip: ["Build a renderWithProviders helper.", "Don't assert on hook internals; assert on returned values.", "Use waitFor for hooks that fetch."],
      c: [["Hook with a provider", "tsx", `import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useUser } from "./use-user";

function wrapper({ children }: { children: React.ReactNode }) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

test("loads the user", async () => {
  const { result } = renderHook(() => useUser(1), { wrapper });
  await waitFor(() => expect(result.current.isSuccess).toBe(true));
  expect(result.current.data?.name).toBe("Ada");
});`]],
      m: [["How do you give a hook under test a context provider?", ["Global variable", "The wrapper option of renderHook", "jest.mock", "It needs none"], 1, "wrapper renders providers around it."],
        ["Why set retry: false in a test QueryClient?", ["Speed only", "Failed queries would retry and delay or hide errors", "It's required", "To disable caching"], 1, "Errors should surface immediately."]],
      q: [["When test a hook directly instead of through a component?", "When it is a reusable hook with logic independent of any particular UI (like a library); for app-specific hooks, testing through the component reflects real usage better.", "mid"]],
    },
    "Testing Next.js components with RTL": {
      n: [
        ["What fits RTL", ["Client Components: forms, interactive widgets, state, conditional rendering.", "Synchronous Server Components that just render props can render too."]],
        ["Mocks", ["next/navigation hooks, next/image (render a plain img) and Server Actions (pass a mock function as the action prop).", "Use MSW for route handlers the component calls."]],
        ["Leave to E2E", ["Async Server Components, data fetching with caching, middleware/proxy, routing and Server Actions end to end."]],
      ],
      tip: ["Design components to receive actions and data as props; they become easy to test.", "Keep mocks of Next modules in one setup file.", "Cover each critical page with at least one E2E test."],
      c: [["Testing a form that calls a Server Action prop", "tsx", `import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NewsletterForm } from "./newsletter-form";

test("submits the email", async () => {
  const user = userEvent.setup();
  const subscribe = jest.fn(async () => ({ ok: true }));
  render(<NewsletterForm action={subscribe} />);
  await user.type(screen.getByLabelText(/email/i), "ada@example.com");
  await user.click(screen.getByRole("button", { name: /subscribe/i }));
  expect(await screen.findByText(/thanks for subscribing/i)).toBeInTheDocument();
  expect(subscribe).toHaveBeenCalled();
});`]],
      m: [["Which part of a Next.js app is hard to test with RTL?", ["Client forms", "Async Server Components with data fetching", "Buttons", "Context providers"], 1, "Use E2E tests for them."],
        ["How can you make a component calling a Server Action easy to test?", ["Inline the action", "Pass the action as a prop and give a mock in tests", "Avoid forms", "Use snapshots"], 1, "Dependency injection via props."]],
      q: [["How would you split tests for a Next.js page?", "Unit-test utilities and Server Action logic, component-test Client Components with RTL and mocks, and cover the full page (server rendering, routing, actions) with a few Playwright tests.", "senior"]],
    },
  },
  playwright: {
    "Writing tests: locators and web-first assertions": {
      n: [
        ["Locators", ["page.getByRole(\"button\", { name: \"Save\" }), getByLabel, getByPlaceholder, getByText, getByTestId; chain with .filter({ hasText }) and .nth().", "Locators are lazy and re-resolve on every action, so re-renders don't cause stale elements."]],
        ["Auto-waiting", ["Actions wait for elements to be attached, visible, stable, enabled and receiving events.", "No manual sleeps."]],
        ["Web-first assertions", ["await expect(locator).toBeVisible(), toHaveText, toHaveValue, toHaveCount; expect(page).toHaveURL.", "They retry until the timeout; expect.soft continues after a failure."]],
      ],
      tip: ["Use npx playwright codegen to discover good locators.", "Avoid page.waitForTimeout.", "Prefer user-facing locators over CSS."],
      q: [["Why is expect(locator).toHaveText better than reading text and comparing?", "The web-first assertion retries until the text matches or times out, handling async updates; reading once then comparing captures a moment and flakes.", "mid"]],
    },
    "Fixtures, auth state, network and tracing": {
      n: [
        ["Fixtures", ["Built-ins: page, context, browser, request; test.extend adds your own (a logged-in page, a seeded user) with setup and teardown around use().", "Fixtures are lazy: only created when a test asks for them."]],
        ["Auth state", ["A setup project logs in once and saves storageState to a file; other projects depend on it and load the state.", "Use separate state files per role."]],
        ["Network and tracing", ["page.route to mock or modify requests; waitForResponse to sync on API calls.", "trace: \"on-first-retry\" records actions, DOM snapshots, network and console; open with npx playwright show-trace."]],
      ],
      tip: ["Keep auth files out of git.", "Mock only third-party or unstable services.", "Upload traces as CI artifacts."],
      q: [["How do you test a page with two different users in one test?", "Create two browser contexts (each with its own storageState) and a page in each, then drive both; contexts are isolated like separate browsers.", "senior"]],
    },
    "Page Object Model and test organisation": {
      n: [
        ["Page objects", ["A class per page or component holds locators and user-level actions (login, addToCart).", "Tests read as steps; locator changes happen in one place."]],
        ["Fixtures + POM", ["Expose page objects through fixtures so tests receive them ready to use.", "Keep assertions mostly in tests, not in page objects."]],
        ["Organising suites", ["Folders by feature; tags in titles (@smoke) and --grep / --grep-invert to select.", "Projects per browser/device; test.describe.configure({ mode: \"serial\" }) only when unavoidable."]],
      ],
      tip: ["Keep page objects thin: no business logic.", "Name methods after user intent.", "Avoid deep inheritance among page objects."],
      c: [["Page object exposed as a fixture", "typescript", `// pages/login-page.ts
import { type Page, expect } from "@playwright/test";
export class LoginPage {
  constructor(private page: Page) {}
  async goto() { await this.page.goto("/login"); }
  async login(email: string, password: string) {
    await this.page.getByLabel("Email").fill(email);
    await this.page.getByLabel("Password").fill(password);
    await this.page.getByRole("button", { name: "Sign in" }).click();
  }
}

// fixtures.ts
import { test as base } from "@playwright/test";
export const test = base.extend<{ loginPage: LoginPage }>({
  loginPage: async ({ page }, use) => { await use(new LoginPage(page)); },
});

// login.spec.ts
test("signs in @smoke", async ({ loginPage, page }) => {
  await loginPage.goto();
  await loginPage.login("ada@test.dev", "secret");
  await expect(page).toHaveURL(/dashboard/);
});`]],
      m: [["How do you run only tests tagged @smoke?", ["--project smoke", "--grep @smoke", "--only smoke", "--tag=smoke"], 1, "grep matches test titles (or tag annotations)."],
        ["Where should most assertions live with POM?", ["In page objects", "In tests", "In fixtures only", "In config"], 1, "Tests state expectations; pages perform actions."]],
      q: [["What makes a page object design go wrong?", "Huge god-objects, business logic and assertions hidden inside, deep inheritance, and methods that mirror clicks instead of user intent; keep them small and composable.", "senior"]],
    },
    "Visual, API and component testing": {
      n: [
        ["Visual comparisons", ["await expect(page).toHaveScreenshot() compares with a stored image; update with --update-snapshots.", "Options: mask dynamic locators, maxDiffPixelRatio, animations: \"disabled\"; generate baselines on the same OS as CI (Docker)."]],
        ["API testing", ["The request fixture sends HTTP calls: await request.post(\"/api/users\", { data }) then expect(response).toBeOK().", "Use APIs for setup and teardown in UI tests."]],
        ["Component testing", ["@playwright/experimental-ct-react mounts components in a real browser (mount fixture).", "Still experimental; many teams use Vitest Browser Mode or Storybook instead."]],
      ],
      tip: ["Generate screenshot baselines in CI's Docker image.", "Mask clocks, avatars and ads.", "Seed data through the API before UI steps."],
      c: [["Visual and API checks", "typescript", `import { test, expect } from "@playwright/test";

test("dashboard looks right", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveScreenshot("dashboard.png", {
    mask: [page.getByTestId("last-updated")],
    animations: "disabled",
    maxDiffPixelRatio: 0.01,
  });
});

test("creates a project via the API", async ({ request }) => {
  const res = await request.post("/api/projects", { data: { name: "Demo" } });
  await expect(res).toBeOK();
  expect(await res.json()).toMatchObject({ name: "Demo" });
});`]],
      m: [["Why do screenshot tests fail between a Mac and Linux CI?", ["Different timeouts", "Font rendering differs by OS", "Playwright versions", "Network"], 1, "Generate baselines on the CI platform."],
        ["Which fixture sends HTTP requests without a page?", ["page", "request", "context", "browser"], 1, "APIRequestContext."]],
      q: [["How do you stabilise screenshot tests?", "Run in the same Docker image as CI, disable animations, mask dynamic areas, wait for fonts and data, fix viewport and seed data, and allow a tiny diff ratio.", "mid"]],
    },
    "CI, parallelism and sharding": {
      n: [
        ["Parallelism", ["Files run in parallel across workers; fullyParallel: true also parallelises tests within a file.", "workers in config (e.g. process.env.CI ? 2 : undefined)."]],
        ["Sharding", ["npx playwright test --shard=1/4 splits tests across machines; merge blob reports with npx playwright merge-reports.", "Use a CI matrix for shards."]],
        ["CI settings", ["retries: 2 on CI, trace on-first-retry, forbidOnly: !!process.env.CI, reporter: [\"html\", \"github\"].", "Install browsers with npx playwright install --with-deps or use the official Docker image."]],
      ],
      tip: ["Make tests independent so they parallelise safely.", "Report flaky (passed on retry) tests and fix them.", "Cache browser downloads between CI runs."],
      c: [["GitHub Actions with 4 shards", "yaml", `jobs:
  e2e:
    runs-on: ubuntu-latest
    strategy:
      fail-fast: false
      matrix: { shard: [1, 2, 3, 4] }
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npm ci
      - run: npx playwright install --with-deps
      - run: npx playwright test --shard=\${{ matrix.shard }}/4 --reporter=blob
      - uses: actions/upload-artifact@v4
        if: always()
        with: { name: blob-\${{ matrix.shard }}, path: blob-report }`]],
      m: [["What does forbidOnly do on CI?", ["Runs only focused tests", "Fails the run if test.only is committed", "Disables retries", "Skips slow tests"], 1, "Prevents accidentally running one test."],
        ["How do you combine reports from shards?", ["Concatenate HTML", "Use blob reports and npx playwright merge-reports", "You can't", "Rerun all tests"], 1, "Blob reports merge into one HTML."]],
      q: [["Retries hide flakiness. How do you still use them responsibly?", "Allow retries only on CI, mark tests that pass on retry as flaky in reports, collect their traces, and track and fix the flaky list regularly.", "senior"]],
    },
    "Playwright for Java: setup": {
      n: [
        ["Dependency", ["Maven: com.microsoft.playwright:playwright (test scope or compile); Gradle equivalent.", "Browsers download on first run, or install explicitly: mvn exec:java -e -D exec.mainClass=com.microsoft.playwright.CLI -D exec.args=\"install --with-deps\"."]],
        ["First script", ["try (Playwright pw = Playwright.create()) { Browser b = pw.chromium().launch(); Page p = b.newPage(); ... }", "Headless by default; setHeadless(false) and setSlowMo for debugging."]],
        ["Tools", ["Codegen: the CLI's codegen command records Java code.", "Trace viewer works the same as in Node."]],
      ],
      tip: ["Install browsers in a CI step before tests.", "Pin the Playwright version across the team.", "Use try-with-resources so processes close."],
      c: [["pom.xml dependency and a first script", "java", `<!-- pom.xml -->
<dependency>
  <groupId>com.microsoft.playwright</groupId>
  <artifactId>playwright</artifactId>
  <version>1.49.0</version>
</dependency>

// Main.java
import com.microsoft.playwright.*;
public class Main {
  public static void main(String[] args) {
    try (Playwright pw = Playwright.create()) {
      Browser browser = pw.chromium().launch();
      Page page = browser.newPage();
      page.navigate("https://example.com");
      System.out.println(page.title());
    }
  }
}`]],
      m: [["How do you see the browser while debugging in Java?", ["new BrowserType.LaunchOptions().setHeadless(false)", "page.show()", "Playwright.debug()", "It's always visible"], 0, "Pass launch options; setSlowMo slows actions."]],
      q: [["Which languages does Playwright officially support?", "JavaScript/TypeScript, Python, Java and .NET (C#), all with the same core features; the Node test runner has the richest tooling.", "basic"]],
    },
    "Playwright, Browser, BrowserContext and Page in Java": {
      n: [
        ["The hierarchy", ["Playwright (driver process) → Browser (launched once, expensive) → BrowserContext (isolated profile: cookies, storage) → Page (a tab).", "Contexts are cheap; create one per test for isolation."]],
        ["Context options", ["new Browser.NewContextOptions().setViewportSize(1280, 800).setLocale(\"en-GB\").setStorageStatePath(path).", "context.tracing().start(...) / stop(...) to record traces."]],
        ["Cleanup", ["Close contexts after each test; close the browser and Playwright at the end (try-with-resources or @AfterAll)."]],
      ],
      tip: ["Share one Browser per test class or suite, never one Page.", "Start tracing per context and save it on failure.", "Use storageState to reuse login."],
      m: [["Which object should be created fresh for each test?", ["Playwright", "Browser", "BrowserContext", "The JVM"], 2, "Contexts isolate state cheaply."],
        ["What does a BrowserContext hold?", ["Only one page", "An isolated session: cookies, storage, permissions", "The browser binary", "Test results"], 1, "Like an incognito profile."]],
      q: [["How do you save login once and reuse it in Java tests?", "Log in once, call context.storageState(new BrowserContext.StorageStateOptions().setPath(Paths.get(\"auth.json\"))), then create test contexts with setStorageStatePath(\"auth.json\").", "mid"]],
    },
    "Locators and assertThat in Java": {
      n: [
        ["Locators", ["page.getByRole(AriaRole.BUTTON, new Page.GetByRoleOptions().setName(\"Save\")), getByLabel, getByText, getByTestId, locator(\"css=...\").", "Filter: locator.filter(new Locator.FilterOptions().setHasText(\"Ada\"))."]],
        ["Assertions", ["import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;", "assertThat(locator).isVisible(), hasText(\"…\"), hasCount(3); assertThat(page).hasURL(Pattern…)."]],
        ["Why", ["They retry until timeout like the Node web-first assertions, unlike JUnit's assertEquals on a value read once."]],
      ],
      tip: ["Statically import assertThat to keep tests readable.", "Adjust default assertion timeout with PlaywrightAssertions.setDefaultAssertionTimeout.", "Prefer roles and labels over CSS."],
      c: [["Locators and assertions in Java", "java", `import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;
import com.microsoft.playwright.options.AriaRole;

page.navigate("/todos");
page.getByPlaceholder("What needs to be done?").fill("Write tests");
page.getByPlaceholder("What needs to be done?").press("Enter");

Locator items = page.getByTestId("todo-item");
assertThat(items).hasCount(1);
assertThat(items.first()).hasText("Write tests");

page.getByRole(AriaRole.CHECKBOX, new Page.GetByRoleOptions().setName("Toggle Write tests")).check();
assertThat(page.getByText("0 items left")).isVisible();`]],
      m: [["Which class provides assertThat for locators?", ["org.junit.Assert", "PlaywrightAssertions", "Hamcrest", "AssertJ"], 1, "It's in com.microsoft.playwright.assertions."],
        ["How do you narrow a locator to rows containing \"Ada\"?", ["locator.find(\"Ada\")", "locator.filter(new Locator.FilterOptions().setHasText(\"Ada\"))", "locator.text(\"Ada\")", "page.wait(\"Ada\")"], 1, "filter with hasText."]],
      q: [["Why does assertEquals(\"Saved\", locator.textContent()) flake?", "textContent is read once; if the UI updates a moment later the comparison fails. assertThat(locator).hasText(\"Saved\") retries until it matches.", "mid"]],
    },
    "Playwright Java with JUnit 5": {
      n: [
        ["@UsePlaywright", ["Annotate the test class with @UsePlaywright; test methods receive Page (and BrowserContext, Browser) parameters.", "Options come from a class implementing OptionsFactory (headless, browser, base URL)."]],
        ["Manual lifecycle", ["Static Playwright and Browser in @BeforeAll; new BrowserContext and Page in @BeforeEach; close in @AfterEach/@AfterAll.", "Works with any JUnit 5 version and gives full control."]],
        ["Parallel", ["Enable JUnit parallel execution; each thread needs its own Playwright instance (Playwright isn't thread-safe)."]],
      ],
      tip: ["Never share a Page between tests.", "Save traces on failure via a TestWatcher extension.", "Use one Playwright per thread in parallel runs."],
      c: [["Fresh context per test", "java", `import com.microsoft.playwright.*;
import org.junit.jupiter.api.*;
import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;

class SearchTest {
  static Playwright pw; static Browser browser;
  BrowserContext context; Page page;

  @BeforeAll static void launch() { pw = Playwright.create(); browser = pw.chromium().launch(); }
  @AfterAll  static void close()  { pw.close(); }

  @BeforeEach void open() { context = browser.newContext(); page = context.newPage(); }
  @AfterEach  void shut() { context.close(); }

  @Test void findsResults() {
    page.navigate("https://example.com/search?q=java");
    assertThat(page.getByRole(com.microsoft.playwright.options.AriaRole.LISTITEM)).not().hasCount(0);
  }
}`]],
      m: [["Is a Playwright instance safe to share across threads?", ["Yes", "No, use one per thread", "Only in headless mode", "Only with Firefox"], 1, "Create one per thread for parallel tests."],
        ["What does @UsePlaywright provide?", ["Test data", "Injected Page/Context/Browser parameters", "Retries", "Reports"], 1, "It manages the lifecycle."]],
      q: [["How would you record a trace only for failing JUnit tests?", "Start tracing on each context in @BeforeEach, and in a TestWatcher extension (or @AfterEach with failure info) stop it with a path only when the test failed, otherwise stop without saving.", "senior"]],
    },
    "APIRequestContext in Java": {
      n: [
        ["Creating it", ["APIRequestContext api = playwright.request().newContext(new APIRequest.NewContextOptions().setBaseURL(url).setExtraHTTPHeaders(headers));", "page.request() shares the page's cookies."]],
        ["Requests", ["api.post(\"/api/users\", RequestOptions.create().setData(map)); response.status(), response.ok(), response.text().", "assertThat(response).isOK()."]],
        ["Uses", ["Seed and clean data before UI tests, log in via API and reuse storage state, pure API tests."]],
      ],
      tip: ["Dispose contexts with api.dispose().", "Create test data via API, verify via UI.", "Use a JSON library (Gson/Jackson) to parse responses."],
      c: [["Seeding data via API before a UI test", "java", `APIRequestContext api = pw.request().newContext(new APIRequest.NewContextOptions()
    .setBaseURL("https://staging.example.com")
    .setExtraHTTPHeaders(Map.of("Authorization", "Bearer " + System.getenv("API_TOKEN"))));

APIResponse created = api.post("/api/projects",
    RequestOptions.create().setData(Map.of("name", "E2E project")));
assertThat(created).isOK();
String id = new Gson().fromJson(created.text(), JsonObject.class).get("id").getAsString();

page.navigate("/projects/" + id);
assertThat(page.getByRole(AriaRole.HEADING)).hasText("E2E project");
api.delete("/api/projects/" + id);
api.dispose();`]],
      m: [["Which request context shares cookies with the browser page?", ["playwright.request()", "page.request()", "new HttpClient()", "browser.request()"], 1, "It uses the page's context."],
        ["How do you assert an API response is 2xx?", ["assertTrue(true)", "assertThat(response).isOK()", "response.check()", "page.ok()"], 1, "PlaywrightAssertions supports APIResponse."]],
      q: [["Why seed test data through the API rather than the UI?", "API setup is much faster and less flaky, keeps UI tests focused on the behaviour under test, and makes cleanup easy.", "basic"]],
    },
    "Selenium vs Playwright for Java teams": {
      n: [
        ["Playwright strengths", ["Auto-waiting and web-first assertions cut flakiness; browser contexts give fast isolation.", "Built-in tracing, network interception, API testing and codegen; bundled browser builds."]],
        ["Selenium strengths", ["W3C WebDriver standard supported by browser vendors; huge ecosystem, Grid, cloud providers, real branded browsers and mobile via Appium.", "Mature knowledge base and existing frameworks."]],
        ["Migrating", ["Start new tests in Playwright, keep old ones running; migrate the most flaky first.", "Page objects ease migration: rewrite the page layer, keep tests."]],
      ],
      tip: ["Decide by team skills, browser matrix and existing investment.", "Run a pilot comparing flakiness and run time.", "Don't rewrite everything at once."],
      c: [["The same step in both", "java", `// Selenium: explicit wait needed
WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
wait.until(ExpectedConditions.elementToBeClickable(By.cssSelector("[data-test=save]"))).click();
wait.until(ExpectedConditions.textToBe(By.id("status"), "Saved"));

// Playwright: auto-waiting action and retrying assertion
page.getByTestId("save").click();
assertThat(page.locator("#status")).hasText("Saved");`]],
      m: [["Which advantage belongs to Selenium?", ["Auto-waiting", "A W3C standard implemented by browser vendors with a large Grid/cloud ecosystem", "Built-in tracing", "Browser contexts"], 1, "Standardisation and ecosystem."],
        ["What's a safe migration approach?", ["Rewrite everything in a sprint", "New tests in Playwright, migrate flaky ones first, keep old ones running", "Delete old tests", "Run both on every test"], 1, "Incremental reduces risk."]],
      q: [["What would you measure in a Selenium-to-Playwright pilot?", "Flaky rate, total run time, authoring and debugging time, CI resource use, browser coverage needs and how well it fits existing reporting and Grid/cloud setup.", "senior"]],
    },
    "Testing a Next.js app with Playwright": {
      n: [
        ["Config", ["webServer: { command: \"npm run build && npm run start\", url: \"http://localhost:3000\", reuseExistingServer: !process.env.CI }.", "use.baseURL lets tests call page.goto(\"/\")."]],
        ["What to cover", ["Server-rendered pages, streaming and loading states, Server Actions submitting forms, redirects in proxy.ts, auth flows.", "Test production builds; dev mode behaves differently (slower, extra overlays)."]],
        ["Data and mocks", ["Server-side fetches can't be mocked with page.route; use a test database, seeded fixtures or a mock server (MSW on the server, or env-switched endpoints)."]],
      ],
      tip: ["Run against next build && next start in CI.", "Seed the database per worker.", "Assert on UI and URLs, not on internals."],
      c: [["playwright.config.ts for Next.js", "typescript", `import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  retries: process.env.CI ? 2 : 0,
  use: { baseURL: "http://localhost:3000", trace: "on-first-retry" },
  webServer: {
    command: "npm run build && npm run start",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 180_000,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
});`]],
      m: [["Why can't page.route mock a fetch made in a Server Component?", ["It can", "The fetch happens on the server, not in the browser", "Routes are disabled in Next.js", "Only in dev mode"], 1, "page.route intercepts browser requests only."],
        ["What does webServer do?", ["Deploys the app", "Starts the app before tests and waits for the URL", "Mocks the API", "Runs unit tests"], 1, "Playwright manages the server."]],
      q: [["Why run E2E tests against a production build of Next.js?", "Dev mode compiles on demand, adds overlays and differs in caching and performance; a production build matches what users get and catches build-only issues.", "mid"]],
    },
  },
  cypress: {
    "Cypress commands and retry-ability": {
      n: [
        ["The command queue", ["Cypress commands are enqueued and run later, not immediately; they don't return values, so use .then() or aliases.", "Don't mix async/await with cy commands."]],
        ["Retry-ability", ["Queries (get, find, contains) and assertions (should) retry together until they pass or time out (default 4s).", "Actions (click, type) run once after their target is actionable."]],
        ["Selecting elements", ["cy.get(\"[data-cy=submit]\"), cy.contains(\"button\", \"Save\"), .within() to scope.", "Testing Library for Cypress adds findByRole."]],
      ],
      tip: ["Assert with .should, not by reading values in .then.", "Use data-cy attributes for stable selectors.", "Chain queries so the whole chain retries."],
      q: [["Why doesn't const text = cy.get(\"h1\").text() work?", "Cypress commands are queued and return chainables, not values; read values inside .then((el) => ...) or better, assert with .should(\"have.text\", ...).", "mid"]],
    },
    "Configuration and CI": {
      n: [
        ["cypress.config.ts", ["defineConfig({ e2e: { baseUrl, specPattern, setupNodeEvents }, component: {...} }).", "retries: { runMode: 2, openMode: 0 }; viewportWidth/Height; env for variables (Cypress.env)."]],
        ["Running", ["cypress open (interactive) and cypress run (headless, CI); --spec, --browser, --record.", "Videos and screenshots on failure; configure video: false to save time."]],
        ["CI", ["Start the app first (start-server-and-test or the cypress-io GitHub Action with start and wait-on).", "Parallelise with Cypress Cloud or split specs across machines."]],
      ],
      tip: ["Keep secrets in CI env vars (CYPRESS_*), not in config.", "Upload screenshots on failure as artifacts.", "Run a smoke subset on PRs, the full suite nightly."],
      c: [["Config and GitHub Action", "typescript", `// cypress.config.ts
import { defineConfig } from "cypress";
export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:3000",
    specPattern: "cypress/e2e/**/*.cy.ts",
    retries: { runMode: 2, openMode: 0 },
    video: false,
  },
});

// .github/workflows/e2e.yml (excerpt)
// - uses: cypress-io/github-action@v6
//   with:
//     build: npm run build
//     start: npm start
//     wait-on: "http://localhost:3000"`]],
      m: [["Which retries setting applies to cypress run?", ["openMode", "runMode", "ciMode", "headless"], 1, "runMode is the headless CLI."],
        ["How do you pass a secret to Cypress in CI?", ["Commit it to config", "CYPRESS_ prefixed environment variables read via Cypress.env", "Fixtures", "cy.task only"], 1, "CYPRESS_API_KEY → Cypress.env(\"API_KEY\")."]],
      q: [["How do you make sure the app is ready before Cypress starts in CI?", "Start the server and wait for its URL with start-server-and-test or the GitHub Action's start and wait-on options before running cypress run.", "basic"]],
    },
    "Flakiness and best practices": {
      n: [
        ["Waiting correctly", ["Avoid cy.wait(5000); wait on network aliases (cy.wait(\"@getUsers\")) or assertions that retry.", "Assert on the final state, e.g. .should(\"have.length\", 3)."]],
        ["Independence", ["Each test sets up its own state (API calls, cy.session for login, cy.task to seed DB); no reliance on previous tests.", "Reset state in beforeEach, not afterEach (failed tests may skip after hooks)."]],
        ["Selectors and scope", ["data-cy attributes; avoid brittle CSS chains and text that changes with copy.", "Don't visit external sites; stub third-party calls."]],
      ],
      tip: ["Use cy.session to cache login across tests.", "Keep tests short and focused.", "Investigate every retried pass."],
      c: [["Login cached with cy.session", "typescript", `Cypress.Commands.add("login", (email: string) => {
  cy.session(email, () => {
    cy.request("POST", "/api/test/login", { email });   // fast API login
  }, {
    validate: () => { cy.request("/api/me").its("status").should("eq", 200); },
  });
});

beforeEach(() => {
  cy.task("db:seed");          // reset data via a Node task
  cy.login("ada@test.dev");
});`]],
      m: [["Where should state reset happen?", ["afterEach", "beforeEach", "after all tests", "Nowhere"], 1, "A failed test may not run its afterEach cleanly."],
        ["What does cy.session cache?", ["Network responses", "Cookies and storage from a login setup across tests", "Screenshots", "Fixtures"], 1, "It restores the session instead of logging in again."]],
      q: [["A Cypress test passes alone but fails in the full run. What do you check?", "Shared state between tests: data left by earlier tests, reliance on order, cached sessions, leftover intercepts; make the test set up its own state in beforeEach.", "senior"]],
    },
    "Intercepts, fixtures and custom commands": {
      n: [
        ["cy.intercept", ["Spy: cy.intercept(\"GET\", \"/api/users\").as(\"users\"); cy.wait(\"@users\").its(\"response.statusCode\").should(\"eq\", 200).", "Stub: cy.intercept(\"GET\", \"/api/users\", { fixture: \"users.json\" }) or a statusCode for error states; modify with req.reply."]],
        ["Fixtures", ["JSON files in cypress/fixtures; load with cy.fixture(\"user\") or pass to intercept.", "Keep them small and realistic."]],
        ["Custom commands", ["Cypress.Commands.add(\"login\", ...) for repeated flows; declare types in a .d.ts for TypeScript.", "Prefer plain functions for logic that doesn't need the command chain."]],
      ],
      tip: ["Stub error and empty states, not only success.", "Alias every request you wait on.", "Don't stub your own backend in all tests; keep some full-stack tests."],
      c: [["Stubbing an error state", "typescript", `it("shows an error when loading fails", () => {
  cy.intercept("GET", "/api/orders*", { statusCode: 500, body: { message: "boom" } }).as("orders");
  cy.visit("/orders");
  cy.wait("@orders");
  cy.get("[data-cy=error]").should("contain.text", "Could not load orders");
});

it("renders orders from a fixture", () => {
  cy.intercept("GET", "/api/orders*", { fixture: "orders.json" }).as("orders");
  cy.visit("/orders");
  cy.wait("@orders");
  cy.get("[data-cy=order-row]").should("have.length", 3);
});`]],
      q: [["How do you test a loading spinner with Cypress?", "Intercept the request with a delay (req.reply({ delay: 1000, fixture })), assert the spinner is visible, then wait for the alias and assert it disappears and data shows.", "mid"]],
    },
    "Component testing": {
      n: [
        ["How it works", ["cy.mount(<Component />) renders the component in a real browser using your dev server config (Vite or webpack).", "Full Cypress commands, intercepts and time-travel debugging apply."]],
        ["Setup", ["cypress open → Component Testing sets up the framework config and support file with mount.", "Wrap mount with providers (router, store, theme) in a custom command."]],
        ["When to use", ["Visual, interactive components that benefit from a real browser (drag-and-drop, layout).", "Faster feedback than E2E; RTL with jsdom is lighter for simple logic."]],
      ],
      tip: ["Create a mount command with all app providers.", "Stub network calls with intercept.", "Keep component tests small and focused."],
      c: [["Mounting a component", "tsx", `import { Counter } from "./counter";

describe("<Counter />", () => {
  it("increments", () => {
    const onChange = cy.spy().as("onChange");
    cy.mount(<Counter initial={1} onChange={onChange} />);
    cy.get("[data-cy=increment]").click();
    cy.get("[data-cy=count]").should("have.text", "2");
    cy.get("@onChange").should("have.been.calledWith", 2);
  });
});`]],
      m: [["Where do Cypress component tests run?", ["jsdom", "A real browser", "Node only", "A remote server"], 1, "That's their main difference from RTL + jsdom."],
        ["How do you supply providers (router, store) to mounted components?", ["Global variables", "A custom mount command wrapping providers", "Fixtures", "cy.task"], 1, "Wrap once, reuse everywhere."]],
      q: [["When pick Cypress component tests over RTL?", "When the component depends on real browser behaviour (layout, scrolling, drag-and-drop, CSS) or you want visual debugging; RTL with jsdom is faster for logic and simple rendering.", "mid"]],
    },
    "Cypress with React and Next.js": {
      n: [
        ["E2E against Next.js", ["Run tests against next build && next start (or dev locally) with baseUrl set.", "Use data-cy attributes in components; seed data with cy.task or API routes for tests."]],
        ["Network", ["cy.intercept only sees browser requests; server-side fetches in Server Components need a test backend or seeded data.", "Client-side fetches and route handlers called from the browser can be stubbed."]],
        ["Component tests", ["React components mount with the Next.js framework option; mock next/navigation or wrap with a router context.", "Async Server Components are not supported in component testing; cover them with E2E."]],
      ],
      tip: ["Test the production build in CI.", "Keep a test-only API to seed and reset data, guarded by env.", "Prefer E2E for pages, component tests for widgets."],
      c: [["Seeding through a Node task", "typescript", `// cypress.config.ts
import { defineConfig } from "cypress";
import { seed, reset } from "./scripts/test-db";

export default defineConfig({
  e2e: {
    baseUrl: "http://localhost:3000",
    setupNodeEvents(on) {
      on("task", {
        "db:reset": () => reset().then(() => null),
        "db:seed": (fixture: string) => seed(fixture).then(() => null),
      });
    },
  },
});

// in a spec
beforeEach(() => { cy.task("db:reset"); cy.task("db:seed", "two-orders"); });`]],
      m: [["Can cy.intercept stub a fetch inside a Server Component?", ["Yes", "No, it happens on the server", "Only in dev mode", "Only with fixtures"], 1, "Use a seeded test backend instead."],
        ["What runs code in Node from a Cypress test?", ["cy.exec only", "cy.task registered in setupNodeEvents", "cy.request", "cy.fixture"], 1, "Tasks run in the Node process."]],
      q: [["How do you get deterministic data for Cypress tests of a Next.js app?", "Use a dedicated test database, reset and seed it via cy.task (or a guarded test API) before each test, and avoid depending on data created by other tests.", "senior"]],
    },
  },
};

export default pack;
