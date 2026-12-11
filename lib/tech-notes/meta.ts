/*
 * Tech Notes (Tech Pro dashboard, user request 2026-12-08): study notes for every topic of 55 technologies, each in its
 * category. This module holds what the page needs before any notes load (categories, technologies, the topic shape);
 * the notes themselves live in lib/tech-notes/content and are served by app/api/tech-notes, which locks all but the
 * first topic of a technology for accounts without a membership, as Subject Notes does.
 */

export type TechCategoryId = "agentic" | "languages" | "frontend" | "backend" | "data" | "auth" | "testing" | "aitesting" | "automation" | "foundations";
export type TechId =
  | "langchain" | "langgraph" | "langserve" | "langflow" | "langfuse" | "crewai" | "autogen" | "browser-use"
  | "javascript" | "typescript" | "python" | "rust"
  | "react" | "nextjs" | "vue" | "zustand" | "redux-toolkit" | "tanstack" | "t3"
  | "nodejs" | "nestjs" | "fastapi" | "graphql" | "pydantic" | "zod" | "conform"
  | "numpy" | "pandas" | "redis" | "upstash" | "neon" | "supabase"
  | "clerk" | "kinde" | "better-auth" | "arcjet"
  | "jest" | "vitest" | "rtl" | "playwright" | "cypress"
  | "selenium" | "rest-assured" | "appium" | "junit5" | "pytest" | "robot-framework"
  | "applitools" | "mabl" | "testim"
  | "n8n" | "inngest" | "celery"
  | "system-design" | "dsa";

export const TECH_CATEGORIES: { id: TechCategoryId; name: string; line: string }[] = [
  { id: "agentic", name: "Agentic AI", line: "Chains, graphs, crews and browser agents" },
  { id: "languages", name: "Languages", line: "JavaScript, TypeScript, Python, Rust" },
  { id: "frontend", name: "Frontend & state", line: "React, Next.js, Vue and their state" },
  { id: "backend", name: "Backend & validation", line: "Servers, APIs and schemas" },
  { id: "data", name: "Data & databases", line: "Arrays, frames, caches and Postgres" },
  { id: "auth", name: "Auth & security", line: "Sign-in, sessions and protection" },
  { id: "testing", name: "Testing & QA", line: "Unit, end-to-end, API and mobile" },
  { id: "aitesting", name: "AI test automation", line: "Visual AI and self-healing tests" },
  { id: "automation", name: "Workflows & jobs", line: "Automations and durable functions" },
  { id: "foundations", name: "CS foundations", line: "System design and algorithms" },
];

export type TechInfo = { id: TechId; name: string; category: TechCategoryId; mark: string; line: string; color: string };

export const TECHNOLOGIES: TechInfo[] = [
  { id: "langchain", name: "LangChain", category: "agentic", mark: "LC", line: "Models, tools and agents", color: "#1c7a5a" },
  { id: "langgraph", name: "LangGraph", category: "agentic", mark: "LG", line: "Stateful agent graphs", color: "#2b5f9e" },
  { id: "langserve", name: "LangServe", category: "agentic", mark: "LS", line: "Runnables as REST APIs", color: "#3d6b4f" },
  { id: "langflow", name: "LangFlow", category: "agentic", mark: "LF", line: "Visual flow builder", color: "#7a3fb0" },
  { id: "langfuse", name: "Langfuse", category: "agentic", mark: "Lf", line: "LLM tracing and evals", color: "#b3261e" },
  { id: "crewai", name: "CrewAI", category: "agentic", mark: "Cr", line: "Role-based agent crews", color: "#c2410c" },
  { id: "autogen", name: "Microsoft AutoGen", category: "agentic", mark: "AG", line: "Multi-agent conversations", color: "#1f5fae" },
  { id: "browser-use", name: "Browser-Use", category: "agentic", mark: "BU", line: "AI agents that drive browsers", color: "#3b3a8c" },

  { id: "javascript", name: "JavaScript", category: "languages", mark: "JS", line: "The language of the web", color: "#8a6a00" },
  { id: "typescript", name: "TypeScript", category: "languages", mark: "TS", line: "Types for JavaScript", color: "#2f5f9e" },
  { id: "python", name: "Python", category: "languages", mark: "Py", line: "Readable general purpose", color: "#2d5c8a" },
  { id: "rust", name: "Rust", category: "languages", mark: "Rs", line: "Safe systems programming", color: "#a3461a" },

  { id: "react", name: "React 19+", category: "frontend", mark: "Re", line: "Components, hooks, actions", color: "#1d7090" },
  { id: "nextjs", name: "Next.js 16+", category: "frontend", mark: "N", line: "App Router, caching, proxy", color: "#23222b" },
  { id: "vue", name: "Vue.js", category: "frontend", mark: "V", line: "Reactive components", color: "#2f7a4f" },
  { id: "zustand", name: "Zustand", category: "frontend", mark: "Zu", line: "Small hook-based stores", color: "#7a5a12" },
  { id: "redux-toolkit", name: "Redux Toolkit", category: "frontend", mark: "RT", line: "Slices, thunks, RTK Query", color: "#6b3fa0" },
  { id: "tanstack", name: "TanStack", category: "frontend", mark: "TS", line: "Query, Router, Table, Form…", color: "#b0452a" },
  { id: "t3", name: "T3 Stack", category: "frontend", mark: "T3", line: "Next, tRPC, Prisma, Auth", color: "#5b3a9e" },

  { id: "nodejs", name: "Node.js", category: "backend", mark: "No", line: "JavaScript on the server", color: "#3d7a2f" },
  { id: "nestjs", name: "NestJS", category: "backend", mark: "Ne", line: "Modular Node framework", color: "#b3233f" },
  { id: "fastapi", name: "FastAPI", category: "backend", mark: "FA", line: "Typed Python APIs", color: "#0f7a6c" },
  { id: "graphql", name: "GraphQL", category: "backend", mark: "GQ", line: "Schemas, resolvers, queries", color: "#a0287a" },
  { id: "pydantic", name: "Pydantic", category: "backend", mark: "Pd", line: "Python data validation", color: "#a3361a" },
  { id: "zod", name: "Zod", category: "backend", mark: "Z", line: "TypeScript-first schemas", color: "#2c4f9e" },
  { id: "conform", name: "Conform", category: "backend", mark: "Cf", line: "Progressive forms", color: "#4a5a8c" },

  { id: "numpy", name: "NumPy", category: "data", mark: "Np", line: "N-dimensional arrays", color: "#2d6a9e" },
  { id: "pandas", name: "Pandas", category: "data", mark: "Pa", line: "DataFrames and analysis", color: "#3b3a8c" },
  { id: "redis", name: "Redis", category: "data", mark: "Rd", line: "In-memory data structures", color: "#b3261e" },
  { id: "upstash", name: "Upstash", category: "data", mark: "Up", line: "Serverless Redis, QStash", color: "#0f7a5a" },
  { id: "neon", name: "Neon", category: "data", mark: "Nn", line: "Serverless Postgres", color: "#1a7a6c" },
  { id: "supabase", name: "Supabase", category: "data", mark: "Sb", line: "Postgres, auth, storage", color: "#2f7a4f" },

  { id: "clerk", name: "Clerk", category: "auth", mark: "Ck", line: "Hosted auth and users", color: "#5b3fc0" },
  { id: "kinde", name: "Kinde", category: "auth", mark: "Ki", line: "Auth, orgs and flags", color: "#23222b" },
  { id: "better-auth", name: "Better Auth", category: "auth", mark: "BA", line: "Self-hosted TS auth", color: "#3b3a44" },
  { id: "arcjet", name: "Arcjet", category: "auth", mark: "Aj", line: "Bots, rate limits, shield", color: "#8a3a12" },

  { id: "jest", name: "Jest", category: "testing", mark: "Je", line: "JavaScript test runner", color: "#8a2f3a" },
  { id: "vitest", name: "Vitest", category: "testing", mark: "Vi", line: "Vite-native testing", color: "#5a7a12" },
  { id: "rtl", name: "React Testing Library", category: "testing", mark: "TL", line: "Test like a user", color: "#a3261e" },
  { id: "playwright", name: "Playwright", category: "testing", mark: "Pw", line: "Cross-browser end-to-end", color: "#2f7a4f" },
  { id: "cypress", name: "Cypress", category: "testing", mark: "Cy", line: "In-browser end-to-end", color: "#2b4a5e" },
  { id: "selenium", name: "Selenium (Java)", category: "testing", mark: "Se", line: "WebDriver browser automation", color: "#3d7a2f" },
  { id: "rest-assured", name: "REST Assured", category: "testing", mark: "RA", line: "Java API testing DSL", color: "#2d6a5e" },
  { id: "appium", name: "Appium", category: "testing", mark: "Ap", line: "Mobile app automation", color: "#6b3fa0" },
  { id: "junit5", name: "JUnit 5", category: "testing", mark: "J5", line: "The Java test framework", color: "#a3461a" },
  { id: "pytest", name: "Pytest", category: "testing", mark: "Pt", line: "Python testing with fixtures", color: "#1f6f8b" },
  { id: "robot-framework", name: "Robot Framework", category: "testing", mark: "RF", line: "Keyword-driven automation", color: "#23222b" },
  { id: "applitools", name: "Applitools", category: "aitesting", mark: "Al", line: "Visual AI testing", color: "#0f6e9e" },
  { id: "mabl", name: "Mabl", category: "aitesting", mark: "Mb", line: "Low-code AI test automation", color: "#2f7a4f" },
  { id: "testim", name: "Testim", category: "aitesting", mark: "Tm", line: "AI-stabilised UI tests", color: "#8a2f6a" },

  { id: "n8n", name: "n8n", category: "automation", mark: "n8", line: "Node-based automations", color: "#b3364a" },
  { id: "inngest", name: "Inngest", category: "automation", mark: "In", line: "Durable event functions", color: "#3b3a8c" },
  { id: "celery", name: "Celery", category: "automation", mark: "Ce", line: "Python task queues", color: "#5a7a12" },

  { id: "system-design", name: "System Design", category: "foundations", mark: "SD", line: "Scale, data and trade-offs", color: "#1f5f7a" },
  { id: "dsa", name: "DSA", category: "foundations", mark: "DS", line: "Data structures, algorithms", color: "#6a3f8a" },
];

export const TECH_IDS = TECHNOLOGIES.map(t => t.id) as [TechId, ...TechId[]];
export const techInfo = (id: TechId) => TECHNOLOGIES.find(t => t.id === id)!;

export type Stars = 3 | 4 | 5;
export type Level = "basic" | "mid" | "senior";
/** How often interviews ask about a topic. */
export type Asked = "most" | "often" | "sometimes";
export type TechTopic = {
  id: string; title: string; unit: string;
  /** A library of the family (TanStack: Query, Router, Table…); null for one-library technologies. */
  branch: string | null;
  /** How often the topic comes up in interviews and real work, 3 to 5 stars. */
  stars: Stars; minutes: number;
  /** How often interviews ask about it. */
  asked: Asked;
  /** The topic's key ideas, in reading order. */
  ideas: string[];
  /** Facts worth remembering, most important first. */
  keys: { q: string; a: string; stars: Stars }[];
  /** Pitfalls and good practice. */
  tips: string[];
  /** Structured study notes, heading by heading: authored, or built from the topic's ideas, tips and facts. */
  notes: { h: string; points: string[] }[];
  code: { title: string; lang: string; src: string }[];
  /** Authored questions first, then ones drawn from the topic's facts and MCQs ("derived": true). */
  /** Each with a star rating: how often it is asked, 3 to 5 (user request 2026-12-11). */
  interview: { id: string; q: string; a: string; level: Level; derived?: boolean; stars?: Stars }[];
  mcqs: { id: string; q: string; options: string[]; correct: number; why: string; stars?: Stars }[];
  /** Ids of this topic's vocabulary words (TechBook.words). */
  vocab: string[];
  /** Served without its notes: the account has no membership. */
  locked?: boolean;
};
/**
 * A real use case. "public": an organisation's publicly described use (engineering blogs, talks, case studies), with
 * typical implementation steps rather than its internal code; "pattern": a common industry setup, no company named.
 */
export type UseCase = { kind: "public" | "pattern"; org: string; title: string; summary: string; stack: string[]; steps: string[]; /** The industry, for the use-case filter (industry patterns). */ industry?: string };
/** What the page shows about a technology as a whole, on every topic: written in-app, no external links. */
/**
 * Step by step interview preparation for top companies (user request 2026-12-09): the steps in order, what the
 * interview loops of well-known employers tend to focus on, and the most-asked topics to master first (filled in by
 * lib/tech-notes/notes.ts from the technology's syllabus).
 */
export type PrepGuide = { steps: { title: string; detail: string; /** When in the plan. */ when?: string; /** Concrete actions. */ tasks?: string[]; /** What to study. */ learn?: string[]; /** What you have at the end. */ outcome?: string }[]; companies: { name: string; focus: string }[]; focus: string[] };
/**
 * A technology's learning path (user request 2026-12-10 "structured learning materials for each technology"): what to
 * know first, what the learner can do at the end, three graded projects that prove it, and a cheat sheet of the calls
 * used every day. The roadmap itself is built on the page from the syllabus units. Authored in lib/tech-notes/paths.
 */
export type PathLang = "typescript" | "tsx" | "javascript" | "python" | "java" | "bash" | "yaml" | "json" | "text";
export type LearningPath = {
  /** The cheat sheet's code language. */ lang: PathLang;
  /** Know these first. */ prereq: string[];
  /** By the end you can… */ outcomes: string[];
  /** Starter, builder and pro projects: title and brief. */ projects: [title: string, brief: string][];
  /** Everyday calls: code and what it does. */ cheats: [code: string, does: string][];
  /** Practice milestones beyond the notes, in order (Foundations, Core skills, then Advanced), shown on the Roadmap. */
  milestones?: [title: string, detail: string][];
};
export type TechProfile = { overview: string; features: string[]; takeaways: string[]; cases: UseCase[]; prep?: PrepGuide; path?: LearningPath };
/** A word for workplace and interview English, with a Hindi side for the vocabulary toggle. */
export type VocabWord = {
  id: string; word: string; say: string; pos: string; meaning: string; examples: string[]; synonyms: string[]; antonyms: string[];
  /** work: workplace and interview English; exam: asked most in exam vocabulary sections and IELTS. */ kind: "work" | "exam";
  idioms: { phrase: string; meaning: string }[];
  hi: { word: string; meaning: string; example: string; idioms: string[] };
};
export type TechBook = { tech: TechId; topics: TechTopic[]; units: string[]; branches: string[]; profile: TechProfile; words: VocabWord[]; /** The technology's most-asked questions as a whole (lib/tech-notes/interview-bank.ts). */ questions: TechTopic["interview"];
  /** Objective questions about the technology as a whole, for the question bank (lib/tech-notes/interview-bank.ts). */ objective?: TechTopic["mcqs"];
  /** Worked code examples for the Code section's project (lib/tech-notes/code-examples.ts). */ examples?: { file: string; title: string; lang: string; src: string }[];
  /** Technology-wide core features and facts shown in every topic (lib/tech-notes/essentials.ts). */ essentials?: { features: { name: string; detail: string }[]; facts: { q: string; a: string; stars: Stars }[]; takeaways: string[] } };
