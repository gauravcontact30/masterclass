import type { EnrichPack } from "./source";

/** AI test automation: every topic of Applitools, mabl and Testim (user request 2026-12-10). */
const pack: EnrichPack = {
  applitools: {
    "Visual AI testing: baselines and checkpoints": {
      n: [
        ["The idea", ["Functional assertions check what you assert; visual tests catch everything you forgot: overlapping text, missing icons, broken layouts, wrong colours.", "A checkpoint captures the page or a region; the first run becomes the baseline."]],
        ["How Visual AI compares", ["Instead of pixel-by-pixel diffs, it compares like a human eye: anti-aliasing, sub-pixel shifts and rendering noise are ignored, real visible changes are flagged.", "Differences are grouped so one change across many pages can be reviewed once."]],
        ["The review loop", ["A mismatch marks the test Unresolved; a reviewer accepts (new baseline) or rejects (bug).", "Baselines are keyed by app name, test name, browser, OS and viewport."]],
      ],
      tip: ["Start with a few high-value pages instead of every step.", "Use stable test data so content does not change between runs.", "Agree who reviews visual diffs and how fast."],
      c: [["One visual checkpoint with Playwright", "typescript", `import { test } from "@playwright/test";
import { Eyes, Target, ClassicRunner } from "@applitools/eyes-playwright";

test("home page looks right", async ({ page }) => {
  const eyes = new Eyes(new ClassicRunner());
  await eyes.open(page, "Shop", "Home page", { width: 1280, height: 800 });
  await page.goto("https://staging.example.com");
  await eyes.check("Home", Target.window().fully());
  await eyes.close();           // fails the test on unresolved differences
});`]],
      m: [["What becomes the baseline?", ["The latest run always", "The first accepted run for that test and environment", "A designer's mock-up", "A random earlier run"], 1, "Later runs are compared with it until a change is accepted."]],
      q: [["What bugs do visual tests catch that functional tests miss?", "Layout and styling regressions: overlapping or cut-off text, hidden buttons, wrong colours or fonts, broken responsive layouts and missing images, none of which break DOM assertions.", "basic"]],
    },
    "Eyes SDK lifecycle: open, check, close": {
      n: [
        ["open", ["eyes.open(driverOrPage, appName, testName, viewportSize) starts a visual test and sets the viewport.", "Configuration (API key, batch, server URL) is set before open via Configuration or environment variables (APPLITOOLS_API_KEY)."]],
        ["check", ["eyes.check(tag, Target...) captures one checkpoint; call it at each meaningful state.", "Tags name the step in the dashboard."]],
        ["close and results", ["eyes.close() ends the test and by default throws on differences; closeAsync / close(false) return without throwing.", "Runners (ClassicRunner, VisualGridRunner) collect results; runner.getAllTestResults() at the end of the suite.", "Call eyes.abort() in a finally block if the test fails before close."]],
      ],
      tip: ["Always abort in finally, or tests stay open in the dashboard.", "Keep the API key in CI secrets.", "Use descriptive tags: \"Checkout - shipping step\"."],
      m: [["What should run in a finally block if a test crashes before eyes.close()?", ["eyes.open()", "eyes.abort()", "eyes.check()", "runner.reset()"], 1, "abort ends the test cleanly."],
        ["Where should the API key come from?", ["Hard-coded in tests", "An environment variable or CI secret", "The baseline", "The page URL"], 1, "Never commit keys."]],
      q: [["How do you collect visual results for a whole suite?", "Share one runner across tests, call eyes.close(false) per test, then runner.getAllTestResults() once at the end to summarise and fail the build if needed.", "mid"]],
    },
    "Check settings: window, region and ignore regions": {
      n: [
        ["Targets", ["Target.window() captures the viewport; .fully() scrolls and stitches the full page.", "Target.region(selector) captures one element; useful for components."]],
        ["Handling dynamic content", ["ignoreRegions: skip areas like timestamps or ads.", "floatingRegions: content may move a few pixels.", "layoutRegions: check structure only, e.g. a news feed; strictRegions and contentRegions mix levels per area."]],
        ["Other settings", ["withName for the checkpoint name; matchLevel per check; lazyLoad to load lazy images before capture.", "Scroll root elements for pages that scroll inside a container."]],
      ],
      tip: ["Prefer controlling test data over ignoring regions.", "Use layout regions for user-generated content.", "Keep region selectors stable (data-testid)."],
      c: [["Regions for dynamic content", "typescript", `await eyes.check("Dashboard", Target.window()
  .fully()
  .ignoreRegions("[data-testid=last-updated]")      // timestamps
  .layoutRegions("[data-testid=activity-feed]")     // changing items, same structure
  .floatingRegion("[data-testid=promo-badge]", 10, 10, 10, 10));

await eyes.check("Price card", Target.region("[data-testid=price-card]"));`]],
      m: [["A news feed changes every run but its layout should stay the same. Which region type?", ["Ignore", "Layout", "Exact", "Floating"], 1, "Layout checks structure, not content."],
        ["What does .fully() do?", ["Ignores colours", "Captures the full scrollable page", "Waits for network idle", "Checks all browsers"], 1, "It stitches the whole page."]],
      q: [["Why prefer fixed test data over ignore regions?", "Ignore regions hide that area completely, so real bugs there go unnoticed. Seeding stable data keeps the area under test.", "senior"]],
    },
    "Match levels": {
      n: [
        ["The levels", ["Strict (default): differences a human would notice.", "Layout: element positions and structure, ignoring text and image content.", "Ignore Colors (Content): content and layout, not colour.", "Exact: pixel-perfect, rarely useful."]],
        ["Choosing", ["Strict for most stable pages; Layout for dynamic or localised pages; Ignore Colors for theme changes.", "Set per test, per checkpoint or per region."]],
        ["Dynamic text", ["Newer SDKs add Dynamic match level and dynamic regions that understand patterns like dates, emails and numbers."]],
      ],
      tip: ["Begin with Strict and relax only where needed.", "Use Layout for multilingual runs of the same page.", "Avoid Exact; it brings pixel-diff flakiness back."],
      c: [["Setting match levels", "typescript", `import { MatchLevel } from "@applitools/eyes-playwright";

// Whole test
const config = eyes.getConfiguration();
config.setMatchLevel(MatchLevel.Strict);
eyes.setConfiguration(config);

// One checkpoint
await eyes.check("Localised home", Target.window().layout());

// One region inside a strict check
await eyes.check("Profile", Target.window().layoutRegions(".avatar-grid"));`]],
      m: [["Which level would flag a button turning from blue to red but not a text change in a feed?", ["Strict with layout region on the feed", "Exact", "Layout for the whole page", "Ignore Colors"], 0, "Strict catches the colour; the layout region relaxes the feed."]],
      q: [["Why is Exact match level rarely recommended?", "It compares pixels, so anti-aliasing, GPU and font rendering differences cause false failures; Strict already catches what users can see.", "mid"]],
    },
    "Integrations: Selenium, Playwright and Cypress": {
      n: [
        ["SDKs", ["Eyes SDKs exist for Selenium (Java, Python, C#, JS), Playwright, Cypress, WebdriverIO, Appium and Storybook.", "Visual checks are added to existing functional tests; no separate test suite needed."]],
        ["Cypress", ["Install @applitools/eyes-cypress, run npx eyes-setup, then use cy.eyesOpen, cy.eyesCheckWindow and cy.eyesClose.", "Configuration lives in applitools.config.js."]],
        ["CI", ["Set APPLITOOLS_API_KEY and a batch id per pipeline run (APPLITOOLS_BATCH_ID) so all results group together.", "Integrate with GitHub/GitLab to show visual status on pull requests."]],
      ],
      tip: ["Add a checkpoint after the page settles (after your functional wait).", "Group a CI run in one batch named after the build.", "Run visual checks on component libraries via Storybook."],
      c: [["Cypress commands", "javascript", `describe("checkout", () => {
  it("shows the summary", () => {
    cy.eyesOpen({ appName: "Shop", testName: "Checkout summary" });
    cy.visit("/checkout");
    cy.get("[data-testid=summary]").should("be.visible");
    cy.eyesCheckWindow({ tag: "Summary", target: "window", fully: true });
    cy.eyesClose();
  });
});`]],
      m: [["How do you group all visual tests from one CI run?", ["Use one test name", "Set a shared batch (APPLITOOLS_BATCH_ID)", "Use Exact match", "Run them serially"], 1, "A batch groups results in the dashboard."],
        ["Do you need a separate suite for visual tests?", ["Yes, always", "No, checkpoints are added to existing functional tests", "Only for Cypress", "Only for mobile"], 1, "That reuses navigation and setup."]],
      q: [["Where in a test should a visual checkpoint go?", "After the page reaches a stable, meaningful state, once the functional waits and assertions confirm loading finished, so the capture is deterministic.", "basic"]],
    },
    "Ultrafast Grid": {
      n: [
        ["How it works", ["The test runs once locally; the SDK uploads the DOM and resources, and the cloud renders them on many browsers, devices and viewports in parallel.", "Much faster than running the full functional test on every browser."]],
        ["Configuration", ["Use VisualGridRunner (with a concurrency setting) and add browsers: Chrome, Firefox, Safari, Edge, device emulation and real iOS/Android devices.", "Each configuration gets its own baseline."]],
        ["Limits", ["It checks rendering, not browser-specific JavaScript behaviour; keep some functional cross-browser runs for logic."]],
      ],
      tip: ["Pick browsers and viewports from your real analytics.", "Start with a small matrix and grow it.", "Watch checkpoint usage: each config multiplies checkpoints."],
      c: [["Rendering on many browsers", "typescript", `import { Eyes, VisualGridRunner, Configuration, BrowserType, DeviceName, ScreenOrientation }
  from "@applitools/eyes-playwright";

const runner = new VisualGridRunner({ testConcurrency: 5 });
const eyes = new Eyes(runner);
const config = new Configuration();
config.addBrowser(1280, 800, BrowserType.CHROME);
config.addBrowser(1280, 800, BrowserType.FIREFOX);
config.addBrowser(1280, 800, BrowserType.SAFARI);
config.addDeviceEmulation(DeviceName.iPhone_X, ScreenOrientation.PORTRAIT);
eyes.setConfiguration(config);`]],
      m: [["What does Ultrafast Grid send to the cloud?", ["Screenshots only", "The DOM and resources to re-render on many browsers", "Your test code", "Video recordings"], 1, "Rendering happens in the cloud."],
        ["What does Ultrafast Grid not verify?", ["Layout in Safari", "Browser-specific JavaScript behaviour", "Mobile viewports", "Fonts"], 1, "It renders a captured DOM; logic ran once."]],
      q: [["How does Ultrafast Grid cut cross-browser testing time?", "The functional test runs once; its DOM snapshot is rendered in parallel on every browser and viewport in the cloud, so you don't rerun the whole test per browser.", "mid"]],
    },
    "Batches, results and baseline maintenance": {
      n: [
        ["Batches and results", ["A batch groups tests from one run; statuses: Passed, Unresolved (differences to review), Failed, New.", "Review in the dashboard: thumbs up to accept, thumbs down to reject; annotate bugs on the image."]],
        ["Maintenance at scale", ["Auto-maintenance applies one accepted change to every similar difference in the batch.", "Branch baselines: set the branch name (and parent branch) so feature branches get their own baselines and merge them later."]],
        ["Process", ["Treat visual review like code review: someone owns it on every run.", "Accept intended changes promptly so baselines don't drift."]],
      ],
      tip: ["Name batches after the pipeline and commit.", "Set branchName from CI to keep feature work isolated.", "Use auto-maintenance for global changes like a new font."],
      c: [["Batch and branch settings from CI", "typescript", `import { BatchInfo, Configuration } from "@applitools/eyes-playwright";

const config = new Configuration();
const batch = new BatchInfo(\`PR #\${process.env.PR_NUMBER} - \${process.env.GIT_SHA?.slice(0, 7)}\`);
batch.setId(process.env.GITHUB_RUN_ID!);           // same id for every test in the run
config.setBatch(batch);
config.setBranchName(\`acme/shop/\${process.env.BRANCH}\`);
config.setParentBranchName("acme/shop/main");`]],
      m: [["What does Unresolved mean?", ["The test crashed", "Differences were found and need human review", "The baseline was deleted", "The batch is still running"], 1, "Someone must accept or reject."],
        ["Why use branch baselines?", ["To speed up rendering", "So feature-branch UI changes don't change main's baseline until merged", "To skip reviews", "To store videos"], 1, "Baselines follow your git flow."]],
      q: [["A redesign changes the header on 200 pages. How do you update baselines efficiently?", "Run the suite, review one header difference and accept it with auto-maintenance so the same change is accepted across all matching checkpoints, then check the remaining differences individually.", "mid"]],
    },
    "Root cause analysis": {
      n: [
        ["What it shows", ["For a visual difference, Root Cause Analysis lists the DOM and CSS changes behind it (a changed class, a new margin, a missing attribute).", "Click a highlighted area to see the exact properties that changed."]],
        ["Why it helps", ["Developers get the cause, not just a picture; triage takes minutes.", "Useful to tell intended design changes from side effects of a CSS refactor."]],
        ["Requirements", ["Needs DOM capture, which the SDKs send by default with the Ultrafast Grid; works best with readable class names or test ids."]],
      ],
      tip: ["Attach the RCA link when filing a visual bug.", "Combine with git diff of CSS changes in the same PR.", "Keep meaningful class names in staging builds if possible."],
      c: [["Example RCA finding (dashboard view)", "text", `Checkpoint: "Checkout - summary"   Status: Unresolved
Changed area: total price row
  DOM:  <span class="total">  →  <span class="total total--promo">
  CSS:  .total--promo { color: #c0392b; font-weight: 700; }
        margin-top: 8px → 0px    (from .summary-row:first-child)
Conclusion: promo class applied to every order, not only discounted ones → bug`]],
      m: [["What does Root Cause Analysis add to a visual diff?", ["A video", "The DOM and CSS changes behind it", "A performance report", "A new baseline"], 1, "It explains why pixels changed."],
        ["What does RCA need from the test run?", ["Network logs", "Captured DOM", "Server logs", "Source maps"], 1, "It compares DOM snapshots."]],
      q: [["How would you triage a visual difference quickly?", "Open the diff, use Root Cause Analysis to see the DOM/CSS change, check whether the PR intentionally touched that component, then accept (with auto-maintenance if global) or reject and file a bug with the RCA details.", "mid"]],
    },
    "Visual testing strategy and cost": {
      n: [
        ["What to cover", ["Key pages and states: home, product, checkout, dashboards, empty and error states, responsive breakpoints.", "Component-level checks via Storybook catch issues early and cheaply."]],
        ["Cost control", ["Plans count checkpoints: tests × checks × browser configurations.", "Avoid a checkpoint after every click; check after meaningful state changes."]],
        ["Flakiness", ["Stabilise data, disable animations, wait for fonts and images, freeze time.", "Use regions and match levels deliberately rather than ignoring big areas."]],
      ],
      tip: ["Measure value: count real bugs caught per month.", "Run full matrices nightly and a small matrix on pull requests.", "Delete checkpoints that never find anything and always need review."],
      c: [["Checkpoint budget estimate", "text", `Pull requests: 30 tests x 3 checkpoints x 2 configs  = 180 per run
               x 40 runs per week                    = 7,200 / week
Nightly:      120 tests x 3 checkpoints x 8 configs  = 2,880 per night
               x 7 nights                            = 20,160 / week
Total ≈ 27,000 checkpoints a week → choose the plan, or trim PR configs to 1`]],
      m: [["How are checkpoints multiplied with the Ultrafast Grid?", ["They are not", "Each browser/viewport configuration counts separately", "Only failures count", "Only full-page checks count"], 1, "Configs multiply checkpoint usage."],
        ["Which reduces visual flakiness most?", ["More checkpoints", "Stable data, disabled animations and loaded fonts", "Exact match level", "Longer timeouts only"], 1, "Deterministic pages give stable images."]],
      q: [["How would you introduce visual testing to a team?", "Start with a few critical pages in CI on pull requests, set up review ownership, stabilise data, then expand to components and more browsers based on bugs caught versus review effort.", "senior"]],
    },
    "Applitools interview questions": {
      n: [
        ["Concepts to explain", ["Baselines, checkpoints, Visual AI vs pixel diffing, match levels and regions.", "Eyes lifecycle (open, check, close, abort) and runners."]],
        ["Scaling", ["Ultrafast Grid for cross-browser rendering, batches and branch baselines, auto-maintenance, Root Cause Analysis.", "CI integration and PR status checks."]],
        ["Judgement", ["Visual tests complement, not replace, functional and unit tests.", "Cost and flakiness management: where checkpoints belong."]],
      ],
      tip: ["Bring a concrete bug that visual testing caught.", "Know the difference between layout and strict.", "Explain how you'd keep review effort low."],
      c: [["A complete Playwright suite setup", "typescript", `import { test } from "@playwright/test";
import { Eyes, VisualGridRunner, Target, BatchInfo, Configuration, BrowserType } from "@applitools/eyes-playwright";

const runner = new VisualGridRunner({ testConcurrency: 5 });
const config = new Configuration();
config.setBatch(new BatchInfo("Shop - nightly"));
config.addBrowser(1280, 800, BrowserType.CHROME);
config.addBrowser(390, 844, BrowserType.SAFARI);

test.afterAll(async () => { console.log(await runner.getAllTestResults(false)); });

test("product page", async ({ page }) => {
  const eyes = new Eyes(runner, config);
  try {
    await eyes.open(page, "Shop", "Product page");
    await page.goto("/products/42");
    await eyes.check("Product", Target.window().fully().ignoreRegions(".reviews-date"));
    await eyes.close(false);
  } finally {
    await eyes.abort();      // no-op if already closed
  }
});`]],
      m: [["Visual AI mainly reduces…", ["Test execution time", "False positives from rendering noise", "The need for CI", "Code coverage"], 1, "It compares like a human eye."],
        ["Which feature lets one accepted change update many similar diffs?", ["Root Cause Analysis", "Auto-maintenance", "Ultrafast Grid", "Exact match"], 1, "It groups similar differences."]],
      q: [["Explain how you would add Applitools to an existing Playwright suite.", "Install the Eyes SDK, configure the API key, a batch per CI run and browsers, add checkpoints at key states in existing tests with abort in finally, review the first run to create baselines, then enforce results in CI.", "mid"]],
    },
  },
  mabl: {
    "What mabl is": {
      n: [
        ["The platform", ["A SaaS low-code test automation platform for web, mobile web, API, and some native mobile and email/PDF checks.", "Tests are created with the Trainer (recorder), stored in mabl, and run in mabl's cloud or locally via the CLI."]],
        ["AI features", ["Auto-healing finds elements when attributes change; intelligent waits replace sleeps.", "AI-generated assertions and test creation help write tests from descriptions."]],
        ["Who uses it", ["QA teams wanting fast coverage without large framework code, product teams and developers running tests in CI.", "Often alongside code-based unit and API tests."]],
      ],
      tip: ["Decide early which tests live in mabl and which in code.", "Name tests and flows consistently.", "Plan environments and credentials before recording."],
      c: [["Getting started with the mabl CLI", "bash", `npm install -g @mablhq/mabl-cli
mabl auth activate-key $MABL_API_KEY        # an API key from workspace settings
mabl tests list                             # tests in the workspace
mabl tests run --id <test-id> --headless    # run one test locally`]],
      m: [["Where can mabl tests run?", ["Only on the recorder machine", "In mabl's cloud or locally via the CLI", "Only on mobile devices", "Only inside Jira"], 1, "Cloud runs scale in parallel; local runs help debugging."]],
      q: [["What kinds of tests suit mabl best?", "End-to-end user journeys and regression flows on web apps that change often, plus API checks used in setup, where low-code authoring and auto-healing save maintenance.", "basic"]],
    },
    "The mabl Trainer": {
      n: [
        ["Recording", ["The Trainer opens a browser and records clicks, typing, navigation and hovers as steps.", "Add assertions (element text, visibility, URL, attribute), variables and conditional steps while recording."]],
        ["Editing", ["Steps can be edited, reordered, disabled or replayed from a point.", "Element selectors can be configured when auto-detection picks the wrong element."]],
        ["Logic", ["Variables from page content, data tables or JavaScript snippets; if/else conditions; loops via data-driven runs.", "JavaScript snippets handle calculations or custom checks."]],
      ],
      tip: ["Assert outcomes, not just clicks.", "Put shared steps (login) into flows immediately.", "Use meaningful variable names; they appear in results."],
      c: [["A mabl JavaScript snippet", "javascript", `// Returns a value to a mabl variable, e.g. {{@orderTotal}}
function mablJavaScriptStep(mablInputs, callback) {
  const text = document.querySelector("[data-testid=order-total]").innerText;
  const total = parseFloat(text.replace(/[^0-9.]/g, ""));
  callback(total.toFixed(2));
}`]],
      m: [["How do you make a recorded test check something?", ["Add more clicks", "Add assertions on text, visibility, URL or attributes", "Increase waits", "Record it twice"], 1, "Without assertions a test only proves nothing crashed."],
        ["What are JavaScript snippets for in mabl?", ["Replacing the Trainer", "Custom logic or values the recorder cannot express", "Changing plans", "Billing"], 1, "They extend recorded steps."]],
      q: [["How do you keep recorded tests readable?", "Use flows for shared steps, name variables and steps clearly, add assertions at key outcomes, remove noisy recorded steps, and keep each test focused on one journey.", "mid"]],
    },
    "Auto-healing and intelligent waits": {
      n: [
        ["Auto-healing", ["mabl records many attributes per element (text, id, classes, position, ancestors).", "When the primary match fails, it uses the others to find the most likely element and records the change for review."]],
        ["Intelligent waits", ["Steps wait for the page and target element to be ready (network, rendering) instead of fixed sleeps.", "Configurable timeouts for slow operations."]],
        ["Limits", ["Healing cannot fix real behaviour changes, and may pick a wrong element on very similar pages.", "Review healing reports; update tests when the UI intentionally changes."]],
      ],
      tip: ["Add data-testid attributes; healing works better with stable anchors.", "Avoid explicit wait steps unless truly needed.", "Review auto-heal insights regularly."],
      c: [["Helping auto-healing with stable attributes", "html", `<!-- Fragile: only generated classes -->
<button class="css-1x2y3z">Place order</button>

<!-- Robust: test id plus accessible text -->
<button data-testid="place-order" class="css-1x2y3z">Place order</button>`]],
      m: [["What does auto-healing rely on?", ["Screenshots only", "Many recorded attributes of each element", "Source code access", "Fixed coordinates"], 1, "Multiple signals let it find a changed element."],
        ["What replaces fixed sleeps in mabl?", ["Retries", "Intelligent waits for the page and element", "Manual steps", "Longer timeouts everywhere"], 1, "It waits as long as needed, no longer."]],
      q: [["When can auto-healing hide a real problem?", "If a change in the UI is actually a bug (a button moved to the wrong place or labelled wrongly) and healing quietly finds it, the test passes; reviewing heal reports and asserting important text and states prevents this.", "senior"]],
    },
    "Flows, variables and data tables": {
      n: [
        ["Flows", ["Reusable step groups (login, add to cart) shared across tests; editing a flow updates every test using it.", "Flows can take parameters."]],
        ["Variables", ["Created from page content, JavaScript, API responses or environment values; referenced as {{@name}}.", "Built-ins generate unique emails, dates and random strings."]],
        ["Data tables (data-driven testing)", ["A table of rows runs the test once per row with different inputs and expectations.", "Good for roles, locales and validation cases."]],
      ],
      tip: ["Keep flows small and single-purpose.", "Generate unique test data to avoid collisions in parallel runs.", "Store credentials in environment variables or credentials, never in steps."],
      c: [["A data table for a login test", "text", `Data table: "Login roles"
| scenario      | email                   | password       | expectedHeading |
|---------------|-------------------------|----------------|-----------------|
| admin         | admin@test.example      | {{@adminPass}} | Admin console   |
| editor        | editor@test.example     | {{@editorPass}}| Editor home     |
| locked user   | locked@test.example     | {{@lockedPass}}| Account locked  |

Test steps: Flow "Login" (email={{@email}}, password={{@password}})
            Assert heading text equals {{@expectedHeading}}`]],
      m: [["What happens when you edit a shared flow?", ["Nothing until re-recorded", "Every test using it gets the change", "It forks a copy", "It deletes old runs"], 1, "Flows are shared building blocks."],
        ["What does a data table do?", ["Stores results", "Runs a test once per row of inputs", "Defines environments", "Schedules plans"], 1, "That is data-driven testing."]],
      q: [["How do you avoid test data collisions when many mabl tests run in parallel?", "Generate unique values (emails, names) per run with built-in generators, create data through API steps in setup, and clean up afterwards instead of sharing fixed accounts.", "mid"]],
    },
    "API testing in mabl": {
      n: [
        ["API tests", ["Create requests (method, URL, headers, body), add assertions on status, headers and JSON paths, and extract variables.", "Import from Postman collections or OpenAPI specs."]],
        ["Mixing with UI", ["Use API steps to create data or log in quickly, then test the UI; or verify the backend after a UI action.", "Faster and more stable than doing setup through the UI."]],
        ["Running", ["API tests run in plans like UI tests and in CI; results show request and response details."]],
      ],
      tip: ["Assert on response schema fields, not only the status code.", "Keep tokens in environment variables.", "Use API setup to cut UI test time."],
      c: [["API step with assertions (exported view)", "text", `POST {{@apiBaseUrl}}/orders
Headers: Authorization: Bearer {{@token}}  Content-Type: application/json
Body:    { "sku": "TSHIRT-M", "qty": 2 }

Assertions:
  status        equals 201
  $.status      equals "pending"
  $.items.length equals 2
Variables:
  orderId  ← $.id     (used later by the UI test: open /orders/{{@orderId}})`]],
      m: [["Why create test data with API steps before a UI test?", ["APIs are prettier", "It is faster and more reliable than clicking through setup", "UI tests cannot run otherwise", "It avoids assertions"], 1, "Setup through the UI is slow and flaky."],
        ["Which formats can you import API tests from?", ["Postman collections and OpenAPI", "Only cURL", "Excel", "Selenium IDE"], 0, "Imports speed up API test creation."]],
      q: [["How would you test that an order placed in the UI is saved correctly?", "After the UI flow, capture the order id from the page, call the orders API with it and assert the stored items, totals and status match what the UI showed.", "mid"]],
    },
    "Applications, environments and plans": {
      n: [
        ["Structure", ["Applications represent a product; environments hold URLs and credentials (dev, staging, prod).", "Tests are written once and run against any environment."]],
        ["Plans", ["A plan groups tests with environments, browsers, schedules or deployment triggers.", "Stages inside a plan run in sequence; tests within a stage can run in parallel."]],
        ["Organisation", ["Labels group tests (smoke, regression, checkout) and plans select by label.", "Separate plans for PR smoke checks and nightly regression."]],
      ],
      tip: ["Keep environment differences in environment variables, not in tests.", "Run smoke plans on every deploy, full regression nightly.", "Use parallel stages to keep plans fast."],
      c: [["Plan layout", "text", `Plan: "Post-deploy smoke"   Trigger: deployment event (staging)
  Stage 1 (sequential): "Seed data via API"
  Stage 2 (parallel):   label:smoke  on Chrome + Firefox
Plan: "Nightly regression" Schedule: 02:00 daily
  Stage 1 (parallel):   label:regression  on Chrome, Edge, Safari, mobile viewport`]],
      m: [["What lets one test run against staging and production?", ["Copying the test", "Environments with their own URLs and variables", "Data tables", "Flows"], 1, "Tests stay environment-neutral."],
        ["How do plans run tests in a stage?", ["Always one at a time", "In parallel within the stage, stages in sequence", "Randomly", "Only manually"], 1, "Stages order dependent steps."]],
      q: [["How would you organise mabl plans for a team shipping daily?", "A fast smoke plan triggered by each deployment to staging, a broader regression plan nightly across browsers, and a small production smoke plan after release, all selecting tests by labels.", "mid"]],
    },
    "CI/CD: deployment events and the CLI": {
      n: [
        ["Deployment events", ["CI sends a deployment event (application/environment); mabl runs every plan triggered by it.", "The pipeline can wait for results and fail on failures."]],
        ["Integrations", ["GitHub Actions, GitLab, Jenkins, Azure DevOps, Bitbucket, CircleCI plugins; or the CLI anywhere.", "Results can post to Slack, Jira and PR checks."]],
        ["Local runs", ["mabl tests run runs tests locally or headless in CI containers against preview URLs (with --url override)."]],
      ],
      tip: ["Use the API key of a service account, stored as a CI secret.", "Fail fast with smoke plans; don't block merges on slow full regressions.", "Point tests at preview environments with URL overrides."],
      c: [["Trigger plans from CI and wait", "bash", `npm install -g @mablhq/mabl-cli
mabl auth activate-key "$MABL_API_KEY"

mabl deployments create \\
  --application-id "$MABL_APP_ID" \\
  --environment-id "$MABL_ENV_ID" \\
  --labels smoke \\
  --await-completion          # non-zero exit if tests fail`]],
      m: [["What does a deployment event do?", ["Deploys your app", "Triggers mabl plans linked to that app/environment", "Creates a new workspace", "Deletes old runs"], 1, "It tells mabl a new build is ready."],
        ["How does CI fail the build when mabl tests fail?", ["It cannot", "Wait for completion; the CLI exits non-zero on failures", "By parsing emails", "Through Flower"], 1, "--await-completion blocks and reports."]],
      q: [["How do you run mabl tests against a per-PR preview URL?", "Use the CLI or deployment event with a URL override for the environment so the same tests target the preview deployment, then report the result as a PR check.", "senior"]],
    },
    "Insights: visual, performance and accessibility": {
      n: [
        ["Visual change detection", ["mabl compares screenshots across runs and highlights visual changes on pages.", "Useful as a signal; dedicated visual tools give finer control."]],
        ["Performance", ["Tracks page load times and step durations across runs; alerts on regressions.", "Performance tests with load (API) are available in newer plans."]],
        ["Accessibility", ["Accessibility checks (based on axe rules) run during tests and report WCAG issues per page.", "Trend dashboards show issues over time."]],
      ],
      tip: ["Watch trends, not single runs.", "Triage accessibility issues by severity.", "Treat insights as early warnings, not hard failures, at first."],
      c: [["Reading an accessibility finding", "text", `Page: /checkout                      Rule: color-contrast (WCAG 2 AA)
Element: <button class="btn-ghost">Apply coupon</button>
Issue: contrast ratio 2.9:1, required 4.5:1   Impact: serious
Fix: darken text to #1f5fbf or use the primary button style`]],
      m: [["Which rule engine do mabl accessibility checks build on?", ["Lighthouse only", "axe", "WAVE", "Pa11y only"], 1, "axe-core rules map to WCAG."],
        ["Why look at performance trends across runs?", ["Single runs are always wrong", "Gradual slowdowns only show over many runs", "To reduce cost", "Trends replace load testing"], 1, "Regressions creep in slowly."]],
      q: [["How would you use mabl insights without slowing releases?", "Report them on dashboards and as non-blocking warnings first, fix serious accessibility and large performance regressions, and later make critical rules blocking once the baseline is clean.", "mid"]],
    },
    "When to choose low-code testing": {
      n: [
        ["Strengths", ["Fast authoring by testers who don't write code; built-in cloud runs, healing, reporting and integrations.", "Less framework maintenance and infrastructure."]],
        ["Weaknesses", ["Vendor lock-in, licence cost, less control over complex logic and data, harder code review and versioning.", "Some flows (complex iframes, unusual auth) may need workarounds."]],
        ["A balanced approach", ["Unit and API tests in code owned by developers; critical end-to-end journeys in a low-code tool owned by QA, or the reverse depending on skills.", "Avoid duplicating the same coverage in both."]],
      ],
      tip: ["Run a pilot on your hardest flows before buying.", "Check export options and API access.", "Count maintenance hours before and after."],
      c: [["Decision checklist", "text", `Choose low-code (mabl, Testim) when:
  ✓ testers outnumber automation engineers
  ✓ UI changes often and maintenance is the main cost
  ✓ you want cloud runs and reports without building infrastructure
Choose code (Playwright, Cypress) when:
  ✓ developers own tests and review them in pull requests
  ✓ complex logic, data setup or custom integrations dominate
  ✓ licence cost or lock-in is a concern`]],
      m: [["Which is a common drawback of low-code testing tools?", ["They cannot run in CI", "Vendor lock-in and licence cost", "They need no assertions", "They only test APIs"], 1, "Tests live in the vendor's platform."],
        ["Who typically owns unit tests in a balanced strategy?", ["Low-code tool users", "Developers, in code", "Product managers", "Nobody"], 1, "Unit tests belong with the code."]],
      q: [["How would you evaluate mabl against Playwright for your team?", "Pilot both on the same critical flows, compare authoring time, flakiness, maintenance after UI changes, CI integration, cost and team skills, then decide where each fits.", "senior"]],
    },
    "Mabl interview questions": {
      n: [
        ["Core topics", ["Trainer, assertions, flows, variables and data tables, JavaScript snippets.", "Auto-healing and intelligent waits."]],
        ["Running and integrating", ["Applications, environments, plans, labels; deployment events and the CLI; parallel cloud runs.", "API tests and mixing them with UI tests; insights for visual, performance and accessibility."]],
        ["Measuring value", ["Coverage of critical journeys, time to author, maintenance hours saved, escaped defects, run time.", "Licence cost versus engineering time."]],
      ],
      tip: ["Describe a real suite you organised with labels and plans.", "Mention reviewing auto-heal changes.", "Show you know when code-based tests are better."],
      c: [["GitHub Actions job running mabl smoke tests", "yaml", `jobs:
  mabl-smoke:
    runs-on: ubuntu-latest
    needs: deploy-staging
    steps:
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm install -g @mablhq/mabl-cli
      - run: mabl auth activate-key "\${{ secrets.MABL_API_KEY }}"
      - run: >
          mabl deployments create
          --application-id "\${{ vars.MABL_APP_ID }}"
          --environment-id "\${{ vars.MABL_STAGING_ENV }}"
          --labels smoke --await-completion`]],
      m: [["Which feature reuses login steps across tests?", ["Plans", "Flows", "Labels", "Insights"], 1, "Flows are shared step groups."],
        ["How do you trigger mabl from CI after deploying?", ["Email mabl support", "A deployment event via the CLI or integration", "A data table", "Auto-healing"], 1, "Deployment events start linked plans."]],
      q: [["How do you keep a growing mabl suite maintainable?", "Shared flows, consistent naming and labels, stable test ids in the app, API-based setup, regular review of auto-heal and flaky results, and removing redundant tests.", "mid"]],
    },
  },
  testim: {
    "What Testim is": {
      n: [
        ["The platform", ["An AI-assisted test automation platform (part of Tricentis) for web UI tests, with Testim Mobile and Salesforce variants.", "Tests are recorded in the browser, edited visually and extended with JavaScript."]],
        ["Key features", ["Smart Locators for stable element identification, reusable groups, parameters, branches, CLI and grids for CI.", "Root cause analysis with screenshots and DOM per step."]],
        ["Where it fits", ["Teams wanting faster UI automation than hand-written Selenium with less locator maintenance.", "Usually combined with unit and API tests in code."]],
      ],
      tip: ["Install the Chrome extension before recording.", "Agree on naming and folder conventions from day one.", "Add data-testid attributes to help locators."],
      c: [["Running a Testim test from the command line", "bash", `npm install -g @testim/testim-cli
testim --token "$TESTIM_TOKEN" --project "$TESTIM_PROJECT" \\
       --grid "Testim-Grid" --name "Login happy path"`]],
      m: [["Which company is Testim part of?", ["SmartBear", "Tricentis", "BrowserStack", "Sauce Labs"], 1, "Tricentis acquired Testim."]],
      q: [["How is Testim different from writing Selenium tests by hand?", "Tests are recorded and edited visually, elements are found by weighted Smart Locators that tolerate UI changes, and running, reporting and grids are built in; custom JavaScript covers what the recorder cannot.", "basic"]],
    },
    "Recording tests": {
      n: [
        ["Recording", ["Start recording from the editor; actions in the browser become steps with screenshots.", "Add validations (element visible, text, attribute, URL) from the editor or while recording."]],
        ["Cleaning up", ["Remove accidental steps, rename steps, and turn common sequences into groups.", "Set waits only where the app needs them; Testim waits for elements automatically."]],
        ["Structure", ["Start from a known state (setup via API or a fresh user), end with validations of the outcome.", "One user journey per test."]],
      ],
      tip: ["Validate outcomes, not just that clicks worked.", "Avoid recording against random data that changes.", "Keep tests short; chain them with shared setup instead."],
      c: [["A recorded test, cleaned up", "text", `Test: "Checkout with saved card"
  1. Group: Login (email={{user.email}}, password={{user.password}})
  2. Click "Laptops" category
  3. Click product "Ultrabook 14"
  4. Click "Add to cart"
  5. Validate element text: cart badge = "1"
  6. Group: Checkout with saved card
  7. Validate URL contains "/orders/"
  8. Validate element text: heading = "Thank you for your order"`]],
      m: [["What makes a recorded test meaningful?", ["Many clicks", "Validations of the expected outcome", "Fixed sleeps", "Long names"], 1, "A test without validations proves little."],
        ["Where should a recorded test start?", ["Anywhere in the app", "A known state set up deliberately", "The previous test's end", "Production data"], 1, "Known state makes tests repeatable."]],
      q: [["How do you turn a raw recording into a maintainable test?", "Delete noise steps, rename steps, extract repeated sequences into groups, parameterise data, add validations at key outcomes, and set up state via API instead of UI where possible.", "mid"]],
    },
    "Smart Locators": {
      n: [
        ["How they work", ["For each element Testim stores many attributes (id, classes, text, position, parents, siblings) with weights.", "At run time it scores candidates and picks the best match, even if some attributes changed."]],
        ["Tuning", ["You can see and adjust the locator: raise the weight of a stable attribute (data-testid) or lower a volatile one.", "Confidence thresholds decide when a weak match fails."]],
        ["Maintenance", ["Locators improve as tests run and learn from successful runs.", "Review steps where confidence dropped."]],
      ],
      tip: ["Add data-testid attributes and rely on them.", "Lower the weight of text for localised apps.", "Watch for wrong-element matches on lists of similar items."],
      c: [["Attributes a Smart Locator weighs", "text", `Element: "Add to cart" button
  data-testid = "add-to-cart"     weight: high   (stable)
  text        = "Add to cart"     weight: medium (changes with locale)
  tag         = button            weight: low
  class       = "css-9a8b7c"      weight: very low (generated)
  parent      = .product-card[data-sku="LAP-14"]
Result: still found after the class and text changed, because test id + parent matched`]],
      m: [["What do Smart Locators store for each element?", ["Only XPath", "Many weighted attributes", "Screen coordinates", "A screenshot only"], 1, "Multiple signals tolerate change."],
        ["Which attribute should usually get high weight?", ["Generated CSS classes", "A stable data-testid", "Position on screen", "Inline styles"], 1, "Test ids don't change with styling."]],
      q: [["Where can Smart Locators pick the wrong element?", "In lists of near-identical items (product cards, table rows) when distinguishing attributes are missing; anchor on a unique parent attribute or test id to fix it.", "senior"]],
    },
    "Groups and parameters": {
      n: [
        ["Groups", ["A group is a reusable set of steps (login, create user) shared across tests; edit once, update everywhere.", "Groups can be nested and shared across the project."]],
        ["Parameters", ["Pass values into tests and groups: from a test's config, data-driven files (CSV/JSON), or generated values.", "Use them for users, environments and expected text."]],
        ["Data-driven tests", ["Run the same test with different data sets to cover roles, locales and edge cases."]],
      ],
      tip: ["Keep groups focused on one task with clear parameters.", "Don't hide validations deep inside groups; keep key checks visible in the test.", "Generate unique data per run for parallel safety."],
      c: [["Parameters for a data-driven test (JSON)", "json", `[
  { "role": "admin",  "email": "admin@test.example",  "expectedMenu": "Admin console" },
  { "role": "editor", "email": "editor@test.example", "expectedMenu": "Editor home" },
  { "role": "viewer", "email": "viewer@test.example", "expectedMenu": "Reports" }
]`]],
      m: [["What happens to tests using a group when you edit it?", ["They break", "They all use the updated steps", "They copy the old version", "Nothing until re-recorded"], 1, "Groups are shared."],
        ["What are parameters for?", ["Speeding up the grid", "Passing data into tests and groups", "Licensing", "Changing locators"], 1, "They make steps reusable with different data."]],
      q: [["How would you test the same flow for three user roles?", "Use one test with a login group that takes email and password parameters, and a data set with one row per role including the expected result to validate.", "mid"]],
    },
    "Custom JavaScript steps": {
      n: [
        ["Custom actions and validations", ["Add a JS step when the recorder can't express logic: calculations, parsing, complex checks.", "Validations fail by throwing an error or returning false."]],
        ["Inputs and outputs", ["Declare parameters (including HTML elements picked on the page) to use inside the code.", "Share values with later steps via exportsTest (this test) or exportsGlobal (later tests)."]],
        ["Running context", ["Browser-side steps run in the page; Node.js steps run on the runner for things like API calls or reading files."]],
      ],
      tip: ["Keep custom code short and well-named; it is the hardest part to maintain.", "Prefer built-in steps when they exist.", "Use Node steps for API setup rather than browser fetch with CORS problems."],
      c: [["Custom validation and exporting a value", "javascript", `// Parameters: totalEl (HTML element), expectedTotal (from test data)
const total = parseFloat(totalEl.innerText.replace(/[^0-9.]/g, ""));
if (Math.abs(total - Number(expectedTotal)) > 0.01) {
  throw new Error(\`Total \${total} does not match expected \${expectedTotal}\`);
}

// Make the order id available to later steps in this test
exportsTest.orderId = document.querySelector("[data-testid=order-id]").innerText;`]],
      m: [["How does a custom validation fail the step?", ["By logging", "By throwing an error (or returning false)", "By returning true", "By navigating away"], 1, "That marks the step failed."],
        ["Which object shares a value with later steps in the same test?", ["window.shared", "exportsTest", "process.env", "localStorage only"], 1, "exportsGlobal shares across tests."]],
      q: [["When should you use a Node.js step instead of a browser step?", "For work outside the page: calling APIs to seed or check data, reading files, or using Node packages; browser steps are for logic on the page's DOM.", "senior"]],
    },
    "Running with the Testim CLI and grids": {
      n: [
        ["The CLI", ["testim --token --project --grid with --label, --suite, --name or --test-id selects tests.", "--parallel N runs tests concurrently; --base-url overrides the environment URL; --report-file writes JUnit XML."]],
        ["Grids", ["Testim's own grid, third-party grids (BrowserStack, Sauce Labs) or your own Selenium grid.", "Choose browsers and versions per run."]],
        ["In CI", ["Run smoke labels on each PR, full suites nightly; publish JUnit results in the pipeline.", "Store the token as a secret."]],
      ],
      tip: ["Use labels to select tests, not long lists of ids.", "Point --base-url at preview deployments.", "Raise parallelism gradually; shared data limits it."],
      c: [["Smoke run in CI with a report", "bash", `testim --token "$TESTIM_TOKEN" --project "$TESTIM_PROJECT" \\
  --grid "Testim-Grid" \\
  --label smoke \\
  --parallel 4 \\
  --base-url "$PREVIEW_URL" \\
  --report-file results/testim-junit.xml`]],
      m: [["Which option points tests at a preview environment?", ["--grid", "--base-url", "--label", "--parallel"], 1, "It overrides the recorded base URL."],
        ["What does --report-file produce?", ["A video", "A JUnit XML report for CI", "A new test", "A screenshot"], 1, "CI tools read JUnit results."]],
      q: [["How do you run only checkout tests on every pull request?", "Label them (e.g. checkout, smoke) and run testim --label checkout with --base-url set to the PR preview, publishing the JUnit report as a check.", "mid"]],
    },
    "Branches and version control": {
      n: [
        ["Branches", ["Tests can be edited on a branch named after the feature, without affecting master tests.", "Merge the branch's test changes when the feature merges."]],
        ["Why", ["Feature UI changes need updated tests, but master must keep passing for the current release.", "CI on a feature branch runs the branch's tests (--branch)."]],
        ["Workflow", ["Create the Testim branch with the git branch, update tests, run with --branch in CI, merge both together.", "Resolve conflicts when two branches change the same test."]],
      ],
      tip: ["Match Testim branch names to git branch names.", "Merge test branches in the same PR window as code.", "Delete stale branches."],
      c: [["Running a branch's tests in CI", "bash", `BRANCH="\${GITHUB_HEAD_REF:-master}"
testim --token "$TESTIM_TOKEN" --project "$TESTIM_PROJECT" \\
  --grid "Testim-Grid" --label regression \\
  --branch "$BRANCH" \\
  --base-url "$PREVIEW_URL"`]],
      m: [["Why edit tests on a branch?", ["Branches run faster", "Feature changes don't break master's tests before the feature ships", "To avoid validations", "Branches are free"], 1, "Tests follow the code's branches."],
        ["How does CI pick the branch's tests?", ["--label", "--branch", "--suite", "--grid"], 1, "--branch selects the test version."]],
      q: [["A feature changes the checkout UI. How do you keep both master and the feature green?", "Update the checkout tests on a Testim branch matching the git branch, run that branch's tests on the feature's CI, keep master unchanged, and merge the test branch when the code merges.", "mid"]],
    },
    "Root cause analysis and debugging": {
      n: [
        ["Evidence per step", ["Screenshots of the expected and actual page, the DOM snapshot, console logs and network errors.", "Compare with the last successful run to see what changed."]],
        ["Debugging", ["Run the test in the editor, pause at a step, and play from a step to iterate quickly.", "Check the locator's chosen element and confidence."]],
        ["Classifying failures", ["App bug, test bug (wrong locator or data), or environment problem (down service, slow grid).", "Report app bugs with the run link and evidence."]],
      ],
      tip: ["Look at the screenshot first; it often explains the failure.", "Check console and network errors before blaming the test.", "Record failure causes to spot patterns."],
      c: [["Failure triage notes", "text", `Run #4821  Test: "Checkout with saved card"  Step 6 failed
Expected screenshot: payment form with saved card
Actual screenshot:   "Something went wrong" banner
Console: TypeError: cannot read properties of undefined (reading 'last4')
Network: GET /api/cards → 500
Last passing run: #4790 (before deploy 2026-12-09 18:00)
Classification: app bug → filed with run link, console error and failing request`]],
      m: [["What should you compare a failed run with first?", ["A random run", "The last successful run", "The recording", "Another project"], 1, "Differences point to the cause."],
        ["A step fails and the console shows a 500 from the API. Likely cause?", ["Locator problem", "App or environment problem", "Testim bug", "Missing parameter"], 1, "The page itself failed."]],
      q: [["How do you tell a flaky test from a real bug?", "Check the evidence: screenshots, console and network errors, and history. A real bug fails consistently with an app error; flakiness varies between runs and points to timing, data or environment.", "mid"]],
    },
    "Managing flaky tests": {
      n: [
        ["Common causes", ["Timing (animations, late data), shared or changing test data, environment instability, order dependence, weak locators.", "Third-party widgets and A/B tests."]],
        ["Fixes", ["Wait for meaningful conditions, not time; isolate data per test; mock or stub third parties; strengthen locators.", "Make tests independent so they can run in any order and in parallel."]],
        ["Process", ["Track flakiness rates; quarantine flaky tests from blocking pipelines while fixing them.", "Automatic retries hide issues: use them sparingly and report retried passes."]],
      ],
      tip: ["Give quarantined tests an owner and a deadline.", "Fix the top flaky tests first; they cost the most trust.", "Treat a flaky test as a bug ticket."],
      c: [["Waiting for a condition in a custom step", "javascript", `// Wait until the results table has finished loading (max 10 s)
const deadline = Date.now() + 10_000;
while (Date.now() < deadline) {
  const table = document.querySelector("[data-testid=results]");
  if (table && table.getAttribute("aria-busy") === "false") return;
  await new Promise(r => setTimeout(r, 200));
}
throw new Error("Results did not finish loading in 10 seconds");`]],
      m: [["What is the main risk of automatic retries?", ["Slower CI only", "They hide flaky tests and real intermittent bugs", "They break locators", "They cost licences"], 1, "Retried passes should be reported."],
        ["What does quarantining a test mean?", ["Deleting it", "Running it without blocking the pipeline until it's fixed", "Running it twice", "Moving it to production"], 1, "It keeps CI trustworthy meanwhile."]],
      q: [["How do you reduce flakiness across a whole suite?", "Measure flaky rates, fix root causes (waits on conditions, isolated data, stable locators, stubbed third parties), make tests independent, quarantine with owners, and limit retries.", "senior"]],
    },
    "Testim interview questions": {
      n: [
        ["Core topics", ["Recording and validations, Smart Locators and their tuning, groups and parameters, custom JavaScript (browser and Node) steps.", "exportsTest and exportsGlobal for sharing values."]],
        ["Running", ["CLI options (label, branch, base-url, parallel, report-file), grids, CI integration, branches.", "Root cause analysis and flaky test management."]],
        ["Comparison", ["vs Selenium/Playwright: faster authoring and less locator maintenance vs code review, flexibility and cost.", "vs mabl: similar low-code space; compare features, pricing and team fit."]],
      ],
      tip: ["Explain a flaky test you fixed and how.", "Show how you structured groups and labels.", "Be honest about trade-offs of AI tools."],
      c: [["Project conventions you might describe", "text", `Folders:    /smoke  /regression  /checkout  /admin
Labels:     smoke, regression, checkout, nightly
Groups:     Login(email,password)  CreateUserViaAPI(role)  Logout
Data:       generated emails per run; seeded via Node steps
CI:         PR → --label smoke --branch $BRANCH --base-url $PREVIEW_URL
            nightly → --label regression --parallel 8 on Chrome+Firefox+Edge
Flaky:      quarantine label + owner; weekly review`]],
      m: [["Which feature mainly reduces locator maintenance in Testim?", ["Groups", "Smart Locators", "Labels", "Branches"], 1, "Weighted attributes survive UI changes."],
        ["Which CLI option selects tests by tag?", ["--name", "--label", "--grid", "--token"], 1, "Labels group tests."]],
      q: [["How would you structure a Testim project for a team of five testers?", "Folders and labels by feature and test type, shared groups for login and setup with parameters, branches per feature, naming conventions, CI runs by label, and a weekly review of failures and flaky tests.", "mid"]],
    },
  },
};

export default pack;
