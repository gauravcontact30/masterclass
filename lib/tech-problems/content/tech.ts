import type { TechProblem } from "../types";
import { file } from "./file";

export const tech: TechProblem = {
  slug: "tech-flaky-e2e-tests",
  order: 7,
  level: "hard",
  industryId: "tech",
  industry: "Software & IT Services",
  title: "Flaky end-to-end tests block every release and nobody trusts the pipeline",
  headline: "A SaaS team's 900 end-to-end tests take 70 minutes and fail on 1 run in 3 for no real reason. Engineers click 'Re-run' until it is green, and a real checkout bug ships to production.",
  summary: "End-to-end tests are the closest thing to a real user, but they are slow and flaky: timing assumptions, shared test data, animations and third-party scripts make them fail randomly. Teams stop trusting red builds, re-run until green, and real regressions slip through. The fix has three parts: write tests that wait correctly, run them fast and isolated, and measure flakiness so it is fixed rather than ignored.",
  impact: [
    { value: "1 in 3", label: "pipeline runs failed by a flaky test" },
    { value: "70 min", label: "for the full suite on one machine" },
    { value: "40 h", label: "of engineer time a week lost to re-runs and triage" }
  ],
  steps: [
    { title: "Tests sleep instead of waiting", detail: "page.waitForTimeout(2000) is too short on a slow CI machine and wastes time on a fast one." },
    { title: "Selectors are brittle", detail: "CSS paths like div > div:nth-child(3) > button break with any layout change." },
    { title: "Tests share data", detail: "Two tests edit the same user or cart in parallel and fail depending on order." },
    { title: "The suite runs serially", detail: "One machine, one worker: feedback takes over an hour, so people batch changes." },
    { title: "Failures are not classified", detail: "Nobody knows whether a red test is a product bug, an environment hiccup or a known flaky test." },
    { title: "Flakiness is never measured", detail: "Without history, the same twenty tests waste time every week and nobody owns them." }
  ],
  constraints: [
    "A red build must mean a real problem; retries cannot hide regressions",
    "Full suite feedback under 10 minutes",
    "Each test creates and cleans its own data",
    "Every failure has a trace, a screenshot and a classification"
  ],
  technologies: ["Playwright", "Docker", "Python", "Pandas", "LangGraph", "LangSmith", "n8n", "Kubernetes"],
  solutions: {
    simple: {
      title: "Rewrite the tests the Playwright way: web-first assertions, role selectors and isolated fixtures",
      summary: "Most flakiness disappears with Playwright's own tools: locators by role, auto-waiting assertions, per-test data from a fixture, traces on the first retry, and one retry that is reported, not hidden.",
      stack: ["Playwright"],
      approach: [
        "Replace waitForTimeout and manual polling with expect(locator).toBeVisible() / toHaveText(), which retry until the timeout.",
        "Select by role and accessible name (getByRole('button', { name: 'Pay' })), which also tests accessibility.",
        "A fixture creates a fresh user and cart through the API before each test and deletes them after.",
        "Block third-party scripts (analytics, chat widgets) that slow and destabilise pages.",
        "retries: 1 in CI with trace: 'on-first-retry'; a test that passes on retry is reported as flaky, never silently green."
      ],
      flow: ["Test", "API fixture creates data", "Role locators", "Auto-waiting assertions", "Trace on retry", "Flaky report"],
      tradeoffs: ["Still one machine: the suite stays slow", "Requires rewriting the worst tests one by one"],
      run: ["npm i -D @playwright/test", "npx playwright install --with-deps", "npx playwright test"],
      files: [
        file("e2e-simple/playwright.config.ts", `
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0, // a pass on retry is reported as "flaky", not hidden
  reporter: [["list"], ["html", { open: "never" }], ["json", { outputFile: "results.json" }]],
  use: {
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    trace: "on-first-retry",
    screenshot: "only-on-failure",
    testIdAttribute: "data-testid",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
});
`),
        file("e2e-simple/tests/fixtures.ts", `
import { test as base, expect } from "@playwright/test";

type Shopper = { email: string; password: string; id: string };

export const test = base.extend<{ shopper: Shopper }>({
  // Each test gets its own user and an empty cart, created through the API (fast) and removed afterwards.
  shopper: async ({ request }, use, testInfo) => {
    const email = "e2e+" + testInfo.testId + "-" + Date.now() + "@example.test";
    const created = await request.post("/api/test-support/users", { data: { email, password: "Passw0rd!" } });
    expect(created.ok()).toBeTruthy();
    const shopper = { email, password: "Passw0rd!", id: (await created.json()).id };
    await use(shopper);
    await request.delete("/api/test-support/users/" + shopper.id);
  },
  page: async ({ page }, use) => {
    // Third-party scripts are not under test; they only add flakiness.
    await page.route(/(googletagmanager|hotjar|intercom)\\./, route => route.abort());
    await use(page);
  },
});
export { expect };
`),
        file("e2e-simple/tests/checkout.spec.ts", `
import { expect, test } from "./fixtures";

test("a shopper can buy a product with UPI", async ({ page, shopper }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(shopper.email);
  await page.getByLabel("Password").fill(shopper.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByRole("navigation")).toContainText("My account");

  await page.goto("/products/wireless-mouse");
  await page.getByRole("button", { name: "Add to cart" }).click();
  // Web-first assertion: retries until the badge updates; no sleeps.
  await expect(page.getByTestId("cart-count")).toHaveText("1");

  await page.getByRole("link", { name: "Cart" }).click();
  await page.getByRole("button", { name: "Checkout" }).click();
  await page.getByRole("radio", { name: "UPI" }).check();
  await page.getByRole("button", { name: /Pay ₹/ }).click();

  await expect(page.getByRole("heading", { name: "Order confirmed" })).toBeVisible({ timeout: 15_000 });
  await expect(page).toHaveURL(/\\/orders\\/[A-Z0-9-]+$/);
});
`)
      ]
    },
    hard: {
      title: "Sharded Playwright in Docker on CI, plus a Pandas flakiness tracker",
      summary: "The suite runs in the official Playwright Docker image across 8 CI shards, then merges the reports. A Python job stores every run's results and uses Pandas to rank tests by flake rate, quarantining the worst so they stop blocking releases while an owner fixes them.",
      stack: ["Playwright", "Docker", "Python", "Pandas"],
      approach: [
        "Run in mcr.microsoft.com/playwright so browsers and fonts are identical on every machine.",
        "Split the suite with --shard=i/8 across a CI matrix: 70 minutes becomes under 10.",
        "Each shard uploads a blob report; a final job merges them into one HTML report.",
        "A script appends each test's outcome (passed, failed, flaky) to a history file per run.",
        "Pandas computes the flake rate over the last 50 runs; tests above 5% get @quarantine and an owner from CODEOWNERS."
      ],
      flow: ["Push", "CI matrix: 8 shards (Docker)", "Blob reports", "Merge report", "Results history", "Pandas flake ranking", "Quarantine list"],
      tradeoffs: ["8× CI machines for the run", "Quarantined tests still need someone to fix them"],
      run: ["docker build -t e2e .", "docker run --rm e2e npx playwright test --shard=1/8", "python scripts/flaky.py history.csv"],
      files: [
        file("e2e-hard/.github/workflows/e2e.yml", `
name: e2e
on: [push]
jobs:
  test:
    runs-on: ubuntu-latest
    container: mcr.microsoft.com/playwright:v1.57.0-noble
    strategy:
      fail-fast: false
      matrix: { shard: [1, 2, 3, 4, 5, 6, 7, 8] }
    steps:
      - uses: actions/checkout@v5
      - run: npm ci
      - run: npx playwright test --shard=\${{ matrix.shard }}/8 --grep-invert @quarantine --reporter=blob
        env: { BASE_URL: "\${{ vars.STAGING_URL }}" }
      - uses: actions/upload-artifact@v5
        if: always()
        with: { name: "blob-\${{ matrix.shard }}", path: blob-report, retention-days: 7 }
  report:
    needs: test
    if: always()
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v5
      - run: npm ci
      - uses: actions/download-artifact@v5
        with: { pattern: blob-*, path: all-blobs, merge-multiple: true }
      - run: npx playwright merge-reports --reporter=html,json ./all-blobs > results.json
      - run: pip install pandas && python scripts/flaky.py results.json history.csv
      - uses: actions/upload-artifact@v5
        with: { name: report, path: playwright-report }
`),
        file("e2e-hard/Dockerfile", `
FROM mcr.microsoft.com/playwright:v1.57.0-noble
WORKDIR /e2e
COPY package*.json ./
RUN npm ci
COPY . .
CMD ["npx", "playwright", "test"]
`),
        file("e2e-hard/scripts/flaky.py", `
import json
import sys
from datetime import datetime, timezone
from pathlib import Path
import pandas as pd

WINDOW, THRESHOLD = 50, 0.05


def outcomes(report: dict, run_id: str):
    def walk(suite, path):
        for spec in suite.get("specs", []):
            for test in spec["tests"]:
                yield {"run": run_id, "test": " › ".join(path + [spec["title"]]), "project": test["projectName"], "status": test["status"]}
        for child in suite.get("suites", []):
            yield from walk(child, path + [child["title"]])
    for suite in report["suites"]:
        yield from walk(suite, [suite["title"]])


report_path, history_path = sys.argv[1], Path(sys.argv[2])
run_id = datetime.now(timezone.utc).isoformat()
new = pd.DataFrame(outcomes(json.loads(Path(report_path).read_text()), run_id))
history = pd.concat([pd.read_csv(history_path), new]) if history_path.exists() else new
history.to_csv(history_path, index=False)

recent = history[history["run"].isin(history["run"].drop_duplicates().tail(WINDOW))]
stats = recent.assign(flaky=recent["status"].eq("flaky"), failed=recent["status"].eq("unexpected")) \\
    .groupby(["test", "project"]).agg(runs=("run", "nunique"), flaky_rate=("flaky", "mean"), fail_rate=("failed", "mean")) \\
    .sort_values("flaky_rate", ascending=False)
quarantine = stats[(stats["flaky_rate"] > THRESHOLD) & (stats["runs"] >= 10)]
print(stats.head(15).to_string())
quarantine.reset_index()[["test", "project", "flaky_rate"]].to_csv("quarantine.csv", index=False)
print(f"\\n{len(quarantine)} tests to quarantine (flaky in more than {THRESHOLD:.0%} of the last {WINDOW} runs)")
`)
      ]
    },
    complex: {
      title: "An AI failure-triage agent: LangGraph reads traces, classifies failures and files issues; n8n alerts; Kubernetes runs it",
      summary: "After every pipeline, a LangGraph agent reads each failure's error, Playwright trace summary and recent commits, classifies it (product bug, flaky test, environment, test data), links the likely commit and files or updates an issue. n8n posts a triage digest to Slack. LangSmith evaluates the classifier against labelled history; the agent runs as a Kubernetes job.",
      stack: ["LangGraph", "LangSmith", "Playwright", "n8n", "Kubernetes", "Docker"],
      approach: [
        "Collect evidence per failure: error message, the failing step from the trace, network errors, screenshot path, changed files since the last green run.",
        "A classification node returns a typed verdict (category, confidence, suspected commit, reason).",
        "Known flaky tests (from the Hard tier's history) are pre-labelled, so the model focuses on new failures.",
        "Product bugs with confidence > 0.8 open a GitHub issue assigned to the commit's author; others update the flaky-test issue.",
        "n8n sends one Slack digest per pipeline: '2 product bugs, 3 flaky, 1 environment'.",
        "LangSmith runs the classifier over 300 hand-labelled past failures on every prompt change."
      ],
      flow: ["Pipeline finishes", "K8s Job: collect evidence", "LangGraph classify", "GitHub issue", "n8n Slack digest", "LangSmith evaluation"],
      tradeoffs: ["Needs labelled history to trust the classifier", "LLM cost per failure (small next to engineer time)"],
      run: ["kubectl create job --from=cronjob/e2e-triage triage-manual", "python triage/eval.py"],
      files: [
        file("e2e-triage/triage/graph.py", `
from typing import Literal, TypedDict
from langchain.chat_models import init_chat_model
from langgraph.graph import END, START, StateGraph
from pydantic import BaseModel, Field
from .evidence import Evidence, collect
from .github import file_issue, update_flaky_issue


class Verdict(BaseModel):
    category: Literal["product_bug", "flaky_test", "environment", "test_data"]
    confidence: float = Field(ge=0, le=1)
    suspected_commit: str | None = None
    reason: str


class State(TypedDict, total=False):
    failure_id: str
    evidence: Evidence
    verdict: Verdict


classifier = init_chat_model("anthropic:claude-sonnet-5-5", temperature=0).with_structured_output(Verdict)

GUIDE = """Classify one end-to-end test failure.
product_bug: the app behaved wrongly (wrong text, 500 from our API, missing element after a related code change).
flaky_test: timing or ordering; passed on retry; no related change.
environment: DNS, 502/503 from infrastructure, browser crash, out of memory.
test_data: fixture or seed data problem (duplicate user, missing product).
Name a suspected commit only if its changed files relate to the failing page or API."""


def gather(state: State):
    return {"evidence": collect(state["failure_id"])}


def classify(state: State):
    evidence = state["evidence"]
    if evidence.known_flaky and evidence.passed_on_retry:
        return {"verdict": Verdict(category="flaky_test", confidence=0.95, reason="known flaky test that passed on retry")}
    return {"verdict": classifier.invoke([("system", GUIDE), ("user", evidence.model_dump_json())])}


def route(state: State) -> str:
    v = state["verdict"]
    return "issue" if v.category == "product_bug" and v.confidence >= 0.8 else "flaky" if v.category == "flaky_test" else END


builder = StateGraph(State)
builder.add_node("gather", gather)
builder.add_node("classify", classify)
builder.add_node("issue", lambda s: file_issue(s["evidence"], s["verdict"]) or {})
builder.add_node("flaky", lambda s: update_flaky_issue(s["evidence"]) or {})
builder.add_edge(START, "gather")
builder.add_edge("gather", "classify")
builder.add_conditional_edges("classify", route, ["issue", "flaky", END])
builder.add_edge("issue", END)
builder.add_edge("flaky", END)
graph = builder.compile()
`),
        file("e2e-triage/triage/evidence.py", `
import json
import subprocess
from pathlib import Path
from pydantic import BaseModel


class Evidence(BaseModel):
    test: str
    error: str
    failing_step: str
    network_errors: list[str]
    passed_on_retry: bool
    known_flaky: bool
    changed_files: list[str]
    commits: list[str]


def collect(failure_id: str) -> Evidence:
    failure = json.loads(Path(f"failures/{failure_id}.json").read_text())
    changed = subprocess.run(["git", "diff", "--name-only", f"{failure['last_green']}..HEAD"], capture_output=True, text=True).stdout.split()
    commits = subprocess.run(["git", "log", "--format=%h %an %s", f"{failure['last_green']}..HEAD"], capture_output=True, text=True).stdout.splitlines()
    quarantine = Path("quarantine.csv").read_text() if Path("quarantine.csv").exists() else ""
    return Evidence(test=failure["test"], error=failure["error"][:2000], failing_step=failure["step"],
                    network_errors=failure.get("network_errors", [])[:10], passed_on_retry=failure["retried_ok"],
                    known_flaky=failure["test"] in quarantine, changed_files=changed[:80], commits=commits[:30])
`),
        file("e2e-triage/k8s/cronjob.yaml", `
apiVersion: batch/v1
kind: CronJob
metadata: { name: e2e-triage }
spec:
  schedule: "*/15 * * * *"      # also created on demand by the pipeline's webhook
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      backoffLimit: 1
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: triage
              image: registry.example.com/e2e-triage:0.9.0
              args: ["python", "-m", "triage.run", "--since", "15m"]
              envFrom: [{ secretRef: { name: triage-secrets } }]   # ANTHROPIC_API_KEY, GITHUB_TOKEN, LANGSMITH_API_KEY, N8N_WEBHOOK
              resources: { requests: { cpu: 200m, memory: 256Mi } }
`),
        file("e2e-triage/triage/eval.py", `
from langsmith import Client
from triage.graph import classifier, GUIDE

client = Client()


def target(inputs: dict) -> dict:
    verdict = classifier.invoke([("system", GUIDE), ("user", inputs["evidence"])])
    return {"category": verdict.category}


def correct(outputs: dict, reference_outputs: dict) -> bool:
    return outputs["category"] == reference_outputs["category"]


client.evaluate(target, data="e2e-failures-labelled", evaluators=[correct], experiment_prefix="triage", max_concurrency=8)
`)
      ]
    }
  }
};
