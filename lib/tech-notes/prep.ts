import type { PrepGuide, TechCategoryId, TechInfo } from "./meta";
import { MORE_COMPANIES } from "./interview-bank-more";

/*
 * Step by step interview preparation for top companies (user request 2026-12-09). Every technology gets a guide from
 * its category: the same eight steps (with the category's project and design round), what the interview loops of
 * well-known employers tend to focus on, and the technology's most-asked topics (passed in by lib/tech-notes/notes.ts).
 * A profile can replace the guide with its own (TechProfile.prep). Company notes describe publicly known interview
 * formats in general terms; loops vary by team and level.
 */
type CategoryPrep = { project: string; design: string; companies: PrepGuide["companies"]; designTopics?: string[] };

const BY_CATEGORY: Record<TechCategoryId, CategoryPrep> = {
  agentic: {
    project: "Build an agent that uses two or three real tools, keeps memory per user and is traced and evaluated. Be ready to show the trace of a failure and how you fixed it.",
    design: "Practise LLM system design: retrieval and chunking, tool calling, guardrails, human approval, evaluation, cost and latency budgets, and what happens when the model is wrong.",
    companies: [
      { name: "Google, Microsoft, Amazon (AI teams)", focus: "Coding rounds at the usual bar, plus LLM or ML system design: RAG, agents, evaluation and responsible-AI trade-offs." },
      { name: "AI-first startups", focus: "A practical round: build or debug a small agent live or as a take-home, then defend design choices and evaluation." },
      { name: "Indian product companies (e.g. Flipkart, Swiggy, Razorpay)", focus: "Machine-coding style rounds and practical questions on integrating LLMs into real products: latency, cost, failures." },
    ],
  },
  languages: {
    project: "Write a small but complete program in the language (a CLI, a parser or an API) with tests, clean structure and error handling.",
    design: "Be ready to explain the language's memory model, concurrency model and type system, and to compare it with another language you know.",
    companies: [
      { name: "Google", focus: "Several coding rounds on data structures and algorithms; clean, correct code and complexity analysis matter more than the language." },
      { name: "Amazon", focus: "Coding rounds plus behavioural questions scored against Amazon's Leadership Principles." },
      { name: "Microsoft", focus: "Coding and problem solving, often with a design discussion and questions on your past projects." },
      { name: "IT services (e.g. TCS, Infosys, Wipro)", focus: "Online aptitude and coding test, then language fundamentals (OOP, collections, memory), then HR." },
    ],
  },
  frontend: {
    project: "Ship a small app with routing, data fetching, forms, loading and error states, accessibility and tests, deployed with a public URL.",
    design: "Practise frontend system design: component structure, state ownership, data fetching and caching, performance (Core Web Vitals) and accessibility.",
    companies: [
      { name: "Meta, Google", focus: "JavaScript fundamentals, live UI coding and frontend system design (e.g. a news feed or autocomplete)." },
      { name: "Indian product companies (e.g. Flipkart, Swiggy)", focus: "A machine-coding round: build a working UI feature in 60–90 minutes with clean, extensible code." },
      { name: "Startups", focus: "A take-home app, then a review of your code, tests and trade-offs." },
    ],
  },
  backend: {
    project: "Build a REST or GraphQL service with validation, auth, a database, background jobs, tests and a Docker setup.",
    design: "Practise API and system design: resources and versioning, pagination, idempotency, caching, queues, rate limits and failure handling.",
    companies: [
      { name: "Amazon", focus: "Coding, service and API design at scale, and Leadership Principles stories." },
      { name: "Google, Microsoft", focus: "Coding rounds plus distributed-systems design for experienced roles." },
      { name: "Product startups", focus: "Machine coding: design a small service with clean layers, tests and clear trade-offs." },
    ],
  },
  data: {
    project: "Build a data feature end to end: load real data, model it, cache hot reads, and measure query performance before and after an index.",
    design: "Practise data design: schemas and indexes, consistency, caching strategies, replication, and when to choose SQL, key-value or in-memory stores.",
    companies: [
      { name: "Large product companies", focus: "SQL and data modelling, caching and consistency trade-offs within system design rounds." },
      { name: "Analytics and data teams", focus: "Hands-on data manipulation (pandas/NumPy or SQL) on a dataset, then explaining the results." },
      { name: "Startups", focus: "Practical questions on Postgres, Redis and serverless data with real-world failure cases." },
    ],
  },
  auth: {
    project: "Add sign-in, roles, protected API routes, session handling and rate limits to an app, and write down the threat model.",
    design: "Practise security design: OAuth 2.0 and OIDC flows, sessions vs tokens, refresh and revocation, multi-tenancy, and the OWASP Top 10.",
    companies: [
      { name: "Large product companies", focus: "Security fundamentals in system design: authentication flows, authorisation models and secure defaults." },
      { name: "Fintech and SaaS companies", focus: "Deep questions on sessions, tokens, MFA, audit logs and compliance." },
      { name: "Startups", focus: "Practical integration of an auth provider and protecting real routes." },
    ],
  },
  testing: {
    project: "Build an automation framework for a demo app: page objects or screen objects, API tests, test data handling, reports, parallel runs and a CI pipeline.",
    design: "Practise the framework-design round: layers (tests, pages, utilities, data), configuration per environment, flaky-test handling, reporting and where each test type sits in the test pyramid.",
    companies: [
      { name: "Microsoft, Amazon, Google (SDET / SDE in Test)", focus: "Coding at the developer bar, test-case design for a feature, and automation framework design." },
      { name: "IT services and QA roles (e.g. TCS, Infosys, Accenture, Cognizant)", focus: "Selenium with Java, TestNG/JUnit, the Page Object Model, API testing, SQL basics and a framework walkthrough." },
      { name: "Product startups", focus: "Write or extend tests live, debug a flaky test, and wire the suite into CI." },
    ],
  },
  aitesting: {
    project: "Add AI-assisted tests to a real app: visual checkpoints or self-healing UI tests in CI, with baselines and a review workflow.",
    design: "Be ready to explain where AI testing fits in the test pyramid, how baselines and match levels work, how you keep maintenance and cost under control, and when not to use it.",
    companies: [
      { name: "Enterprise QA teams", focus: "Test strategy questions: visual coverage, reducing flaky tests and maintenance, and tool evaluation." },
      { name: "Product companies", focus: "How AI-powered tools fit alongside code-based tests and CI gates." },
      { name: "Consultancies", focus: "Rolling out a tool across teams: onboarding, governance and measuring ROI." },
    ],
  },
  automation: {
    project: "Build a workflow or job system that retries safely, handles duplicate events, schedules work and reports failures.",
    design: "Practise background-job design: queues, retries with backoff, idempotency, concurrency limits, dead letters and observability.",
    companies: [
      { name: "Product companies", focus: "Asynchronous processing inside system design: queues, workers and reliability." },
      { name: "Startups and SaaS", focus: "Practical automation of business processes and integration questions." },
      { name: "Platform teams", focus: "Operating workers at scale: monitoring, scaling and failure recovery." },
    ],
  },
  foundations: {
    project: "Solve problems every day and keep a log of patterns; for design, write up two real systems you've used end to end.",
    design: "Practise system design with a fixed structure: requirements, estimates, API, data model, high-level design, deep dives, bottlenecks and trade-offs.",
    companies: [
      { name: "Google, Meta", focus: "Several algorithm rounds with optimal solutions and clean code; system design for experienced roles." },
      { name: "Amazon", focus: "Coding and system design plus Leadership Principles stories in every round." },
      { name: "Microsoft", focus: "Coding, design and discussion of past projects." },
    ],
  },
};

const firstSentence = (text: string) => text.split(/(?<=\.)\s/)[0];
/** The design round's topics as short chips, from the category's design note ("Practise X design: a, b and c."). */
const designTopics = (c: CategoryPrep) => {
  const list = c.design.split(":")[1] ?? c.design;
  const items = list.replace(/\.$/, "").split(/,\s*(?:and\s+)?/i).map(x => x.trim()).filter(x => x && x.length <= 40);
  return (items.length ? items : ["Requirements", "APIs and data", "Scaling", "Trade-offs"]).slice(0, 6).map(x => x[0].toUpperCase() + x.slice(1));
};

/** The guide for a technology: its own when the profile has one, else its category's, with the most-asked topics. */
export function prepFor(tech: TechInfo, focus: string[], custom?: PrepGuide): PrepGuide {
  if (custom) return { ...custom, focus: custom.focus.length ? custom.focus : focus };
  const c = BY_CATEGORY[tech.category], name = tech.name;
  return {
    focus,
    companies: [...c.companies, ...MORE_COMPANIES[tech.category].filter(m => !c.companies.some(x => x.name === m.name))],
    // Short, to-the-point steps (user request 2026-12-09): one line each, three actions, what to study, the goal.
    steps: [
      { title: "Map the role", when: "Day 1–2", detail: `Find out what your target companies expect of ${name}.`,
        tasks: ["Read 3–5 job posts", "List every skill they ask for", "Mark each strong, weak or new"],
        learn: ["Role expectations", "Your skill gaps"], outcome: "A skills checklist and a study plan" },
      { title: "Learn the top topics", when: "Weeks 1–3", detail: "Study the most-asked topics above, one or two a day.",
        tasks: ["Read the study notes", "Answer the questions aloud", "Mark the topic done"],
        learn: focus.slice(0, 4), outcome: "Every focus topic done" },
      { title: "Build a project", when: "Weeks 2–4", detail: firstSentence(c.project),
        tasks: ["Start small, then add tests", "Deploy it", "Write down 3 trade-offs"],
        learn: ["Project structure", "Testing", "Deployment"], outcome: "A repo and a 2-minute demo" },
      { title: "Practise design", when: "Weeks 3–5", detail: "Do two 45-minute design rounds a week, out loud.",
        tasks: ["Requirements → API → data → architecture", "Compare with a reference", "Note what you missed"],
        learn: designTopics(c), outcome: "4–6 practised designs" },
      { title: "Code daily", when: "Daily", detail: "Solve 2–3 problems a day in 30–40 minutes each.",
        tasks: ["Say the approach first", "State the complexity", "Re-solve misses after 3 days"],
        learn: ["Two pointers", "Hashing", "BFS/DFS", "Binary search", "DP"], outcome: "100+ problems and a pattern log" },
      { title: "Mock interviews", when: "Weeks 4–6", detail: `Drill the ${name} questions here, then do two mocks.`,
        tasks: ["10 questions a sitting", "Take the quiz, review misses", "Fix the top 3 gaps"],
        learn: ["Short, clear answers", "Thinking aloud"], outcome: "Better scores in each mock" },
      { title: "Behavioural stories", when: "Week 5", detail: "Prepare 6–8 short STAR stories from your work.",
        tasks: ["Ownership, a hard bug, a conflict, a failure", "Add numbers to results", "Keep each under 2 minutes"],
        learn: ["STAR format", "Showing impact"], outcome: "6–8 ready stories" },
      { title: "Final week", when: "Last week", detail: "Revise, rest and rehearse your demo.",
        tasks: ["Revise bookmarked topics", "Re-run your project", "Prepare questions to ask"],
        learn: ["Key facts", "Your best examples"], outcome: "Calm and ready on the day" },
    ],
  };
}
