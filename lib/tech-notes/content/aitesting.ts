import { o, type ContentPack } from "../source";

/** AI-powered test automation (user request 2026-12-09): Applitools, Mabl and Testim. */
const pack: ContentPack = {
  applitools: [
    o("Visual AI testing: baselines and checkpoints", "Basics", 5, ["A checkpoint captures a screenshot; Visual AI compares it with the approved baseline and flags meaningful differences.", "It ignores rendering noise that pixel diffs catch."], [["Why not plain pixel comparison?", "Pixel diffs fail on anti-aliasing and tiny shifts; Visual AI compares like a human eye.", "basic"]],
      [["The first run of a visual test…", ["fails", "creates the baseline", "is skipped", "compares to the previous build"], 1, "With no baseline yet, the first images become the baseline."]]),
    o("Eyes SDK lifecycle: open, check, close", "SDK", 5, ["eyes.open(app, test, viewport) → eyes.check(name, Target...) → eyes.close().", "Runners collect results across tests."], [["What does eyes.close do?", "Ends the visual test and reports differences (optionally throwing on mismatch).", "basic"]], [], { c: [["Selenium Java checkpoint", "java", `Eyes eyes = new Eyes(new ClassicRunner());
eyes.setApiKey(System.getenv("APPLITOOLS_API_KEY"));
try {
  eyes.open(driver, "Shop", "Checkout page", new RectangleSize(1280, 800));
  driver.get("https://demo.example.com/checkout");
  eyes.check("Checkout", Target.window().fully());
  eyes.closeAsync();
} finally {
  eyes.abortAsync();
}`]] }),
    o("Check settings: window, region and ignore regions", "SDK", 4, ["Target.window().fully() captures the full page; Target.region(...) a part.", "Ignore or floating regions handle dynamic content like dates."], [["A timestamp makes the test fail every run?", "Mark it as an ignore region (or use a suitable match level).", "basic"]]),
    o("Match levels", "SDK", 4, ["Strict (default, human-visible changes), Layout (structure only), Ignore Colors, Exact (pixels).", "Choose per page or region."], [["When use Layout match level?", "For pages with changing content but a stable structure, such as news feeds.", "mid"]],
      [["Which match level checks only structure?", ["Strict", "Exact", "Layout", "Content"], 2, "Layout compares the arrangement of elements, not their content."]]),
    o("Ultrafast Grid", "Scale", 4, ["Capture the DOM once and render it on many browsers and viewports in the cloud.", "Use VisualGridRunner with browser configurations."], [["How does Ultrafast Grid save time?", "One local run captures the page; cloud renders all browser/device combinations in parallel.", "mid"]]),
    o("Batches, results and baseline maintenance", "Workflow", 4, ["Group tests in a batch; review diffs in the dashboard and accept or reject.", "Accepted changes update the baseline; branches keep baselines per feature branch."], [["Intended UI change fails visual tests?", "Review and accept the new images so they become the baseline.", "basic"]]),
    o("Integrations: Selenium, Playwright and Cypress", "SDK", 4, ["SDKs exist for many frameworks and languages.", "Add checkpoints to existing functional tests."], [["Add visual tests to a Playwright suite?", "Install the Eyes Playwright SDK and add check calls at key states.", "basic"]]),
    o("Root cause analysis", "Workflow", 3, ["Shows DOM and CSS differences behind a visual change.", "Speeds up debugging."], [["What helps find why a diff happened?", "Root cause analysis showing the changed DOM/CSS.", "basic"]]),
    o("Visual testing strategy and cost", "Strategy", 4, ["Check key pages and states, not every step.", "Watch checkpoint counts against your plan."], [["Where add visual checkpoints?", "Key pages, components with many states, and cross-browser-sensitive layouts.", "mid"]]),
    o("Applitools interview questions", "Interview prep", 5, ["Baselines, match levels, regions, Ultrafast Grid, batches, integration in CI.", "Explain how it complements functional assertions."], [["Visual tests replace functional tests?", "No; visual tests catch appearance changes, functional tests check behaviour.", "basic"]]),
  ],

  mabl: [
    o("What mabl is", "Basics", 5, ["A cloud, low-code test automation platform for web, mobile and API tests with AI-assisted maintenance.", "Tests are recorded in the mabl Trainer and run in the cloud or locally."], [["Who benefits most from mabl?", "Teams that want broad coverage quickly with less code and maintenance.", "basic"]],
      [["mabl tests are mainly created by…", ["writing Java", "recording in the Trainer", "writing YAML", "Gherkin only"], 1, "The Trainer records steps as you use the app."]]),
    o("The mabl Trainer", "Authoring", 5, ["Record clicks, typing and assertions in the browser.", "Edit steps, add variables and JavaScript snippets."], [["Make recorded tests maintainable?", "Use reusable flows, variables and clear assertions instead of long raw recordings.", "mid"]]),
    o("Auto-healing and intelligent waits", "Authoring", 5, ["mabl stores many attributes per element and adapts when one changes.", "It waits for the app to be ready instead of fixed sleeps."], [["How does auto-healing work?", "When the main locator fails, mabl matches the element using other stored attributes and history.", "mid"]]),
    o("Flows, variables and data tables", "Authoring", 4, ["Flows are reusable step groups (e.g. login).", "Data tables run a test with many data rows."], [["Avoid repeating login steps?", "Put them in a reusable flow.", "basic"]]),
    o("Applications, environments and plans", "Execution", 4, ["Applications group tests; environments hold URLs; plans run test sets on schedules or triggers.", "Plans can run in parallel."], [["What is a plan?", "A group of tests with run settings (environment, browsers, schedule).", "basic"]]),
    o("API testing in mabl", "Authoring", 4, ["Create API tests with requests, assertions and variables.", "Combine API setup with UI tests."], [["Why mix API and UI tests?", "Use APIs for fast setup and checks, UI for user journeys.", "mid"]]),
    o("CI/CD: deployment events and the CLI", "Execution", 4, ["Trigger plans from CI with deployment events or the mabl CLI.", "Fail the pipeline on test failures."], [["Run mabl tests after each deploy?", "Send a deployment event from CI so matching plans run against the new build.", "mid"]]),
    o("Insights: visual, performance and accessibility", "Execution", 3, ["mabl reports visual changes, page performance trends and accessibility checks.", "Catch regressions beyond pass/fail."], [["What extra signals does mabl give?", "Visual change detection, performance trends and accessibility issues.", "basic"]]),
    o("When to choose low-code testing", "Strategy", 4, ["Fast coverage and less maintenance vs less control and vendor lock-in.", "Many teams combine it with code-based tests."], [["Trade-off of low-code tools?", "Speed and accessibility vs flexibility, version control depth and cost.", "mid"]]),
    o("Mabl interview questions", "Interview prep", 5, ["Trainer, flows, auto-healing, plans, CI integration, data-driven tests.", "Explain how you'd measure its ROI."], [["Measure the value of an AI testing tool?", "Compare authoring time, maintenance time, flaky failures and escaped defects before and after.", "senior"]]),
  ],

  testim: [
    o("What Testim is", "Basics", 5, ["An AI-assisted UI test automation platform (part of Tricentis) for recording and running web tests.", "Smart Locators keep tests stable when the UI changes."], [["What problem does Testim target?", "Flaky, high-maintenance UI tests caused by changing locators.", "basic"]],
      [["Testim's stable element matching is called…", ["Smart Locators", "Page Factory", "Auto Waits", "Selectors+"], 0, "Smart Locators weigh many element attributes."]]),
    o("Recording tests", "Authoring", 4, ["Record in the browser with the Testim extension and editor.", "Add validations and steps visually."], [["Make a recording robust?", "Add explicit validations, reuse groups and parameterise data.", "basic"]]),
    o("Smart Locators", "Authoring", 5, ["Each element is identified by many attributes with weights.", "When some change, the element can still be found."], [["How do Smart Locators reduce flakiness?", "They don't rely on one brittle selector; they score candidates on many attributes.", "mid"]]),
    o("Groups and parameters", "Authoring", 4, ["Groups are reusable step sets shared across tests.", "Parameters pass data into tests and groups."], [["Reuse login across 100 tests?", "Create a shared group and parameterise credentials.", "basic"]]),
    o("Custom JavaScript steps", "Authoring", 4, ["Add JS actions and validations for logic the recorder can't express.", "Access parameters and the element."], [["When add custom code?", "For calculations, complex validations or API calls inside a test.", "mid"]]),
    o("Running with the Testim CLI and grids", "Execution", 4, ["The CLI runs tests by label, suite or id on a grid with parallel runs.", "Pass a token and project id."], [["Run a suite from CI?", "Call the Testim CLI with token, project, grid and suite options.", "mid"]]),
    o("Branches and version control", "Execution", 3, ["Work on branches and merge test changes, like code.", "Keeps tests in sync with feature branches."], [["Why branch tests?", "Feature changes can update tests without breaking the main branch's runs.", "mid"]]),
    o("Root cause analysis and debugging", "Execution", 3, ["Screenshots, DOM snapshots and console logs per step.", "Compare with the last passing run."], [["Debug a failing step?", "Check its screenshot, DOM snapshot and logs against the last pass.", "basic"]]),
    o("Managing flaky tests", "Strategy", 4, ["Find patterns: timing, data, environment.", "Quarantine and fix rather than rerun blindly."], [["A test passes on rerun: what next?", "Treat it as flaky: find the cause (wait, data, environment) and fix it; don't hide it with retries.", "mid"]]),
    o("Testim interview questions", "Interview prep", 5, ["Smart Locators, groups, custom steps, CLI, CI and flaky test handling.", "Compare with Selenium/Playwright suites."], [["AI tools vs code frameworks?", "AI tools cut authoring and maintenance; code frameworks give full control and portability. Many teams use both.", "mid"]]),
  ],
};
export default pack;
