import type { Metadata, MetadataRoute } from "next";
import { ADDRESS, SOCIAL_PROFILES, SUPPORT } from "./site-contact";
import { HINDI_ENABLED } from "./i18n";
import { EXAM_GUIDES } from "./exam-guides";

// Never derive canonical URLs from a request Host header or a preview hostname.
export function siteUrl(): URL {
  const value = process.env.APP_URL || "https://www.masterclassbuddy.com";
  const url = new URL(value);
  if (!/^https?:$/.test(url.protocol) || url.username || url.password || url.pathname !== "/" || url.search || url.hash) {
    throw new Error("APP_URL must be an absolute HTTP(S) origin without a path, credentials, query, or fragment");
  }
  return url;
}

export function isIndexable(): boolean {
  const url = siteUrl();
  return process.env.SEO_INDEXABLE === "true" && url.protocol === "https:" &&
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
}

// One name everywhere (title, og:site_name, WebSite and Organization data): Google picks the site name it shows in
// results from these, and mixed spellings ("Master Class Buddy") left it falling back to the bare domain.
export const siteName = "MasterClass Buddy";
// Carries the home page's most-used words (interview questions, system design), so the title, description and headings
// agree on the topic; the technologies are in the description and the h1. 55 characters: SEO checkers flag titles over
// 60 and Google truncates them.
// Since 2026-11-22 the site has three categories (Tech, Board Exams, Competitive Exams), so the title names all three. 56 characters.
// Since 2026-12-08 it says "Courses", a word of the h1, so an SEO check finds the title's terms in the page; it keeps
// the three categories (site-wide metadata names Board and Competitive exams for every visitor). 59 characters.
export const siteTitle = "MasterClass Buddy | Tech Courses, Board & Competitive Exams";
/** Under 160 characters so Google shows it whole; it names what the site teaches today (the search snippet and link previews). */
// Since 2026-11-22 the exam learning content is also in Hindi, and the hero leads with defence, banking, railway and civil-services exams.
// Since 2026-11-28 it also names MCB Streams (4K video playlists) and the interview Q&A, as the home link preview does.
// Since 2026-11-28 (the learning labs) it also names CA, B.Com, NEET and JEE; NDA stays in the keywords and the page.
// Since 2026-12-08 it opens with "Learn with": 158 characters, close to the 160 Google shows.
export const siteDescription = "Learn with 4K tech & AI courses, interview Q&A, UP, CBSE & ICSE boards, CA, B.Com, NEET, JEE, SSC, bank, UPSC & TET exams, and IELTS prep, in English & Hindi.";
/**
 * Site-wide keywords: only searches that an indexed page answers (Tech Buzz, /interview-questions, /workflows,
 * /learn, /compare, /api-reference, /vocabulary), phrased the way people search. Google ignores the keywords tag
 * and treats long lists as stuffing in the WebSite schema; Bing still reads it. Add a term only with a page behind it.
 */
export const siteKeywords = [
  // Brand
  "MasterClass Buddy", "masterclassbuddy.com",
  // Agentic AI (the home title, Tech Buzz and /workflows)
  "agentic AI course", "AI agents tutorial", "LangChain tutorial", "LangGraph tutorial", "LangSmith tutorial", "LangFlow tutorial",
  "n8n workflow automation tutorial", "RAG tutorial", "Model Context Protocol MCP", "AI agent workflow examples",
  // Web stack (Tech Buzz, /learn handbooks, /api-reference)
  "Next.js tutorial", "React tutorial", "TypeScript tutorial", "TanStack Start tutorial", "TanStack Query tutorial", "Zustand tutorial",
  // Python, cloud and DSA (the home slider since 2026-10-30): /learn/docker, /learn/kubernetes, /learn/devops-with-aws-ci-cd,
  // /compare/docker-kubernetes, the daily Python-with-AI and AWS Tech Buzz stories and the DSA-patterns story
  "Python for AI tutorial", "AWS tutorial for developers", "Docker tutorial", "Kubernetes tutorial", "Docker vs Kubernetes",
  "DSA patterns for coding interviews",
  // AWS services and DevOps on AWS (2026-12-02): /api-reference/aws-* pages with each service's headline APIs, syntax and examples
  "AWS SDK for JavaScript v3 examples", "Amazon S3 presigned URL example", "AWS Lambda handler example", "DynamoDB query example",
  "DynamoDB single-table design", "Amazon API Gateway HTTP API", "SQS vs SNS vs EventBridge", "AWS IAM policy examples",
  "Amazon Bedrock Converse API example", "AWS Step Functions tutorial", "AWS CloudFormation template example", "AWS CDK tutorial",
  "Amazon ECS Fargate tutorial", "Amazon EKS tutorial", "Amazon CloudWatch Logs Insights query", "AWS Systems Manager Parameter Store",
  "GitHub Actions deploy to AWS with OIDC",
  // LangServe (/api-reference/langserve)
  "LangServe tutorial", "LangServe add_routes example", "deploy LangChain chain as REST API",
  // Interview preparation (/interview-questions)
  "interview questions and answers", "React interview questions", "Next.js interview questions", "JavaScript interview questions",
  "TypeScript interview questions", "Node.js interview questions", "Python interview questions", "AWS interview questions",
  "LangChain interview questions", "Redis interview questions", "system design interview questions",
  // System design (/workflows) and comparisons (/compare)
  "system design examples", "LangChain vs LangGraph",
  // Comparisons, as people search them (2026-12-01): each has a /compare page with a short answer, how to choose and FAQ
  "React vs Next.js", "Redux vs Zustand", "Redux vs Redux Toolkit", "TanStack Query vs RTK Query", "Server Components vs Client Components",
  "SSR vs SSG vs ISR", "JavaScript vs TypeScript", "REST vs GraphQL", "SQL vs NoSQL", "Prisma vs Drizzle", "Redis vs PostgreSQL",
  "Supabase vs Firebase", "Jest vs Vitest", "Playwright vs Cypress", "unit vs integration vs end-to-end tests", "monolith vs microservices",
  "AWS Lambda vs EC2 vs ECS", "SQS vs SNS vs Kafka", "git merge vs rebase", "RAG vs fine-tuning", "AI agent vs chatbot",
  "MCP vs A2A vs function calling", "Vercel AI SDK vs LangChain", "n8n vs LangChain", "PyTorch vs TensorFlow", "pandas vs Polars",
  "FastAPI vs Express", "Zod vs Pydantic", "Node.js vs Express vs NestJS",
  // Blogs (/tech-buzz)
  "weekly tech blogs", "AI engineering blog",
  // Vocabulary (/vocabulary)
  "English vocabulary with Hindi meanings", "corporate English vocabulary",
  // Board Exams (the home page's Board Exams category and /exams/board-exams)
  "board exam preparation", "UP Board important questions", "CBSE Class 10 important questions", "CBSE Class 12 important questions",
  "ICSE Class 10 important questions", "ISC Class 12 important questions", "Class 10 Maths important questions", "Class 12 Physics important questions",
  "board exam previous year papers", "UP Board 2027 exam date",
  // Competitive Exams (the home page's Competitive Exams category and /exams/competitive-exams)
  "competitive exam preparation", "government exam preparation", "NDA exam preparation", "NDA previous year questions", "CTET preparation",
  "UPTET questions and answers", "TET child development and pedagogy questions", "SSC CGL questions", "bank exam questions", "RRB NTPC questions",
  // Board Exams, more searches (2026-11-22): the home page's Board Exams section and its subject packs
  "UP Board Class 10 important questions", "UP Board Class 12 important questions", "CBSE board exam preparation",
  "ICSE board exam preparation", "board exam MCQ questions with answers", "Class 10 Science important questions",
  "Class 12 Chemistry important questions", "Class 12 Maths important questions", "board exam mock test",
  // Competitive Exams, more searches (2026-11-22): the home page's Competitive Exams section
  "government job exam preparation", "SSC CHSL questions", "IBPS PO questions", "SBI PO preparation", "RRB Group D questions",
  "UPSC prelims questions", "NDA maths questions", "defence exam preparation", "police exam questions",
  "general knowledge questions with answers", "reasoning questions with answers", "quantitative aptitude questions",
  // TET (2026-11-22): the TET exam in the Competitive Exams section
  "CTET questions and answers", "CTET Paper 1 preparation", "CTET Paper 2 preparation", "UPTET preparation",
  "child development and pedagogy MCQ", "Piaget Vygotsky Kohlberg questions",
  // Hindi (2026-11-22): the exam material reads in Hindi too
  "board exam questions in Hindi", "competitive exam questions in Hindi", "TET questions in Hindi",
  // IELTS (2026-11-22): /vocabulary and the IELTS course on /courses
  "IELTS vocabulary", "IELTS preparation", "IELTS vocabulary with Hindi meanings",
  // MCB Streams (2026-11-28): /streams and the home page's MCB Streams section
  "MCB Streams", "4K programming video courses", "step-by-step coding video playlists", "Next.js 16 video course", "React 19 video course",
  "system design video course", "LangGraph video course", "n8n automation video course", "DSA video course", "Python video course",
  "DevOps tools video course", "AWS services video course",
  // MCB Streams playlists added since (2026-12-07, the live playlists on /streams): testing, backends and the AI stack
  "TypeScript video course", "TanStack Query video course", "Zustand video course", "Jest and React Testing Library course",
  "Playwright end-to-end testing course", "FastAPI video course", "NestJS video course", "advanced JavaScript and TypeScript course",
  "LangChain video course", "LangSmith tutorial video", "Langflow tutorial video", "DevOps on AWS course", "IELTS video lessons",
  // Learning labs in MCB Streams on the home page (2026-11-28): sample papers, test series, questions with answers and
  // chapter-wise syllabus for each lab. The first sample paper of every exam is free there.
  "free sample papers with answers", "online test series", "mock test with answers", "chapter wise questions and answers",
  "CA Foundation sample papers", "CA Foundation MCQ", "CA Intermediate questions and answers", "CA Final MCQ questions", "CA exam preparation",
  "B.Com notes chapter wise", "B.Com important questions", "B.Com MCQ questions", "M.Com notes chapter wise", "M.Com important questions",
  "NEET test series", "NEET mock test", "NEET Biology MCQ", "UP CPMT preparation", "medical entrance exam preparation",
  "JEE Main mock test", "IIT JEE test series", "JEE Physics Chemistry Maths MCQ", "IIT entrance exam preparation", "AKTU B.Tech admission",
  "GATE practice questions", "CUET sample papers", "CLAT practice questions", "UGC NET Paper 1 questions", "CAT preparation", "BBA entrance exam preparation",
  "NIMCET preparation", "MCA entrance exam questions", "BCA entrance exam preparation",
  "Income Tax Inspector exam preparation", "IB ACIO questions", "LIC AAO questions", "EPFO SSA questions", "Coast Guard Navik questions", "ISRO exam questions",
  "IELTS practice test", "technology practice papers with answers",
  // Broad searches the whole site answers (2026-12-06): the free library, the bilingual exam material, past papers on the
  // board-exam pages, the free first sample paper of every learning lab, the API reference and Study Buddy on the home page.
  "free online learning platform", "learn coding online free", "coding interview preparation", "tech interview preparation",
  "previous year question papers with solutions", "free mock test online", "sarkari exam preparation", "government exam questions in Hindi",
  "study material in English and Hindi", "API reference with code examples", "AI study assistant for students",
  // Board Subject Notes and the Formula Hub (2026-12-08): chapter-wise notes for Class 9 to 12 on /board-exams
  "Class 12 notes chapter wise", "Class 10 notes chapter wise", "UP Board notes in Hindi", "CBSE Class 12 notes", "Class 12 Physics formulas",
  "Class 10 Maths formulas", "Class 12 Chemistry formula sheet", "Class 12 Accountancy notes", "board exam notes in Hindi",
  // Most searched tech phrasings the existing pages answer (2026-12-08): /interview-questions, /workflows, /compare, /learn
  "React interview questions and answers", "JavaScript interview questions and answers", "Python interview questions and answers",
  "system design interview preparation", "system design case studies", "how to build AI agents",
  "Next.js 16 tutorial", "React 19 tutorial", "IELTS band score calculator", "IELTS Writing Task 2 topics",
];
/**
 * What the site is about, for the WebSite structured data (2026-12-06). It used to carry every keyword above, 200 terms,
 * which reads as stuffing; the full list stays in the keywords meta tag, which Bing reads.
 */
export const siteTopics = [
  "Agentic AI and AI agents", "Next.js and React", "TypeScript and JavaScript", "Python, FastAPI and NestJS backends", "Testing with Jest and Playwright",
  "AWS, DevOps, Docker and Kubernetes", "System design", "Data structures and algorithms", "Step-by-step video courses in 4K",
  "Interview questions and answers", "Board exam preparation (UP Board, CBSE, ICSE)", "Competitive and government exam preparation",
  "TET (CTET, UPTET)", "IELTS preparation", "English vocabulary with Hindi meanings",
];
export const privateMetadata: Metadata = { robots: { index: false, follow: false } };

/**
 * Every page a search engine may index. The sitemap, footer "Company" links and
 * per-page metadata all read from here, so adding a public page is one entry.
 */
export type PublicPage = { path: `/${string}`; title: string; label: string; description: string; changeFrequency: NonNullable<MetadataRoute.Sitemap[number]["changeFrequency"]>; priority: number };
export const PUBLIC_PAGES: readonly PublicPage[] = [
  { path: "/", title: siteTitle, label: "Home", description: siteDescription, changeFrequency: "weekly", priority: 1 },
  { path: "/courses", title: "Courses & learning paths", label: "Courses", description: "Browse every MasterClass learning path: technology handbooks and interviews, system design case studies, and IELTS and professional vocabulary.", changeFrequency: "weekly", priority: 0.9 },
  { path: "/library", title: "Free learning library", label: "Library", description: "Free interview questions for 31 technologies, system design and AI agent blueprints, an API reference for 60 technologies, handbooks and English vocabulary.", changeFrequency: "weekly", priority: 0.9 },
  { path: "/about", title: "About MasterClass", label: "About", description: `MasterClass Buddy is ${HINDI_ENABLED ? "an English and Hindi" : "a"} learning space for tech careers: courses, interview prep, Tech Buzz blogs, IELTS English and mock tests.`, changeFrequency: "monthly", priority: 0.7 },
  { path: "/contact", title: "Contact & support", label: "Contact", description: "Get help with your MasterClass account, membership, billing or study content, and find answers to common questions.", changeFrequency: "yearly", priority: 0.5 },
  { path: "/privacy", title: "Privacy policy", label: "Privacy", description: "How MasterClass collects, uses and protects your account, payment and learning data, and what stays only in your browser.", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", title: "Terms & conditions", label: "Terms", description: "The terms that apply when you create a MasterClass account, buy a membership and use study content and AI-assisted answers.", changeFrequency: "yearly", priority: 0.3 },
  { path: "/streams", title: "MCB Streams: 4K Step-by-Step Videos", label: "MCB Streams", description: "Step-by-step video playlists in Full HD and 4K: Next.js, React, TypeScript, testing, Python, DSA, AI agents, n8n, AWS, DevOps, system design and IELTS.", changeFrequency: "weekly", priority: 0.9 },
  { path: "/tech-buzz", title: "Tech Buzz: Developer-Rated Tech Blogs", label: "Tech Buzz", description: "Five new tech blogs every Monday, one per track: Agentic AI, System Design, AWS & DevOps, Kubernetes & Docker, and Next.js & React. Rated by developers.", changeFrequency: "weekly", priority: 0.95 },
  { path: "/board-exams", title: "UP Board, CBSE & ICSE Class 10–12 Prep", label: "Board Exams", description: "Class 10 and 12 prep for UP Board, CBSE and ICSE: chapter-wise questions with worked answers, MCQs and past papers, in English and Hindi.", changeFrequency: "weekly", priority: 0.9 },
  { path: "/competitive-exams", title: "SSC, Bank, Railway, NDA & UPSC Questions", label: "Competitive Exams", description: "Government exam prep for SSC, banks, railways, NDA, UPSC, state PSC and police: 400+ questions per exam with explanations and model answers.", changeFrequency: "weekly", priority: 0.9 },
  { path: "/tet-exam", title: "CTET & UPTET Exam Prep: Child Pedagogy", label: "TET Exams", description: "CTET, UPTET and state TET prep: child development and pedagogy, Piaget, Vygotsky, inclusive education and EVS pedagogy, with answers, in English and Hindi.", changeFrequency: "weekly", priority: 0.85 },
  { path: "/ielts-preparation", title: "IELTS Writing, Speaking & Band Score", label: "IELTS Preparation", description: "IELTS Academic and General Training prep: all four skills, 30 Writing Task 2 and Speaking topics with vocabulary, a band score calculator and a study plan.", changeFrequency: "weekly", priority: 0.85 },
  { path: "/site-map", title: "Site map: every learning page", label: "Site map", description: "Find any free MasterClass page: interview questions, handbooks and API reference per technology, system design blueprints, comparisons and vocabulary.", changeFrequency: "weekly", priority: 0.6 },
  { path: "/refund-policy", title: "Cancellation & refund policy", label: "Refunds", description: "How to cancel a MasterClass membership, how long your access continues, and when payments are refunded, including duplicate and failed charges.", changeFrequency: "yearly", priority: 0.3 },
];

/** Public pages shown to visitors in India only (proxy.ts redirects everyone else): left out of the sitemap and llms.txt,
 *  because a crawler outside India is redirected away from them. */
export const INDIA_ONLY_PAGES = new Set<string>(["/board-exams", "/competitive-exams", "/tet-exam"]);

export function publicPage(path: PublicPage["path"]): PublicPage {
  const page = PUBLIC_PAGES.find(entry => entry.path === path);
  if (!page) throw new Error(`${path} is not a registered public page`);
  return page;
}

/** Bump the version when the picture changes: social networks cache a preview by its URL. */
export const ogImagePath = "/opengraph-image?v=2026-11-28";
/** What the home card shows (components/og-card.tsx HomeOgCard), for every page that shares it. */
export const ogImageAlt = `${siteName}: learn tech and AI, crack every exam. 1. Learning Technologies & AI: Agentic AI, Next.js, React, Python, AWS, DSA, with MCB Streams in 4K. 2. Board Exams: UP Board, CBSE Board and ICSE Board, Class 10 and 12. 3. Top Rank Govt. Exams and most asked interview questions with answers. 4. TET Qualifying: CTET, UPTET and state TETs. 5. IELTS Preparation. In English and Hindi.`;
export const ogImage = { url: ogImagePath, width: 1200, height: 630, alt: ogImageAlt };

/**
 * Complete metadata for a public page. Next.js replaces (not merges) nested
 * objects such as openGraph between segments, so each page gets the full set.
 */
/**
 * Keywords for each public page, limited to what that page actually shows (checked against the live pages
 * 2026-10-28). Legal and policy pages carry none: nobody searches for them, and they only inherit the site list.
 */
const PAGE_KEYWORDS: Partial<Record<PublicPage["path"], string[]>> = {
  "/board-exams": EXAM_GUIDES["/board-exams"].keywords,
  "/competitive-exams": EXAM_GUIDES["/competitive-exams"].keywords,
  "/tet-exam": EXAM_GUIDES["/tet-exam"].keywords,
  "/ielts-preparation": EXAM_GUIDES["/ielts-preparation"].keywords,
  "/courses": [
    "system design course", "system design case studies", "payment gateway system design", "WhatsApp system design",
    "Netflix system design", "React 19 Next.js TypeScript course", "IELTS vocabulary for tech professionals",
    "IELTS preparation course", "IELTS Academic writing task 1 and 2", "IELTS speaking practice"
  ],
  "/library": [
    "free learning library", "free programming tutorials", "interview questions with answers", "React interview questions",
    "Next.js interview questions", "Python interview questions", "system design blueprints", "AI agent workflows",
    "API reference for 60 technologies", "technology handbooks", "English vocabulary with Hindi meanings",
    "LangChain vs LangGraph comparison"
  ],
  "/about": ["about MasterClass Buddy", "MasterClass Buddy"],
  "/contact": ["contact MasterClass Buddy", "MasterClass Buddy support"],
  // The playlists the page shows everyone today (2026-12-07): tech and IELTS, each with steps. Exam playlists are shown by
  // region and empty playlists are hidden, so neither is named here.
  "/streams": [
    "MCB Streams", "step-by-step video playlists", "4K video courses", "Full HD coding tutorials", "free coding video course",
    "Next.js 16 video course", "React 19 video course", "TypeScript video course", "advanced JavaScript and TypeScript course",
    "TanStack Query video course", "TanStack Router tutorial", "Zustand tutorial video", "Jest and React Testing Library course", "Playwright end-to-end testing tutorial",
    "Python video course", "FastAPI course", "NestJS course",
    "LangChain video course", "LangGraph video course", "LangSmith tutorial video", "Langflow tutorial video", "LangServe migration", "n8n video course",
    "AWS video course", "DevOps on AWS course", "DevOps tools course", "Docker and Kubernetes video course",
    "system design video course", "DSA video course", "data structures and algorithms videos", "IELTS video lessons"
  ],
  "/tech-buzz": [
    "Tech Buzz", "weekly tech blogs", "Agentic AI blog", "LangChain blog", "LangGraph blog", "n8n automation blog",
    "system design blog", "AWS DevOps blog", "Kubernetes Docker blog", "Next.js 16 blog", "AI engineering news"
  ],
};
/** Pages whose metadata carries no keywords at all (rather than inheriting the site-wide list). */
const NO_KEYWORDS = new Set<PublicPage["path"]>(["/privacy", "/terms", "/refund-policy"]);

export function pageMetadata(path: PublicPage["path"]): Metadata {
  const { title, description: text } = publicPage(path);
  const description = fullDescription(text, `Start free on ${siteName}, with worked examples and answers.`, `Start free on ${siteName}.`);
  const home = path === "/";
  const keywords = PAGE_KEYWORDS[path] ?? (home ? siteKeywords : undefined);
  return {
    // The home title already carries the brand; skip the "%s | MasterClass" template.
    title: home ? { absolute: title } : title,
    description,
    // A page without its own keywords inherits the root layout's; null clears them.
    ...(NO_KEYWORDS.has(path) ? { keywords: null } : keywords ? { keywords } : {}),
    alternates: { canonical: path },
    openGraph: { type: "website", url: path, siteName, title: home ? title : `${title} | ${siteName}`, description, locale: "en_IN", images: [ogImage] },
    twitter: { card: "summary_large_image", title: home ? title : `${title} | ${siteName}`, description, images: [ogImage.url] },
  };
}

/** Characters of a title search results show before cutting it off, and what the root layout's title template adds. */
export const TITLE_MAX = 60;
export const BRAND_SUFFIX = ` | ${siteName}`;
/** Shortest description search engines and SEO checkers treat as complete (120–160 is the recommended range). */
export const DESCRIPTION_MIN = 120;
/** Longest description search results show whole. */
const DESCRIPTION_MAX = 158;

/**
 * A title that fits the 60 characters search results show (2026-12-07: SEO checkers flagged 70–82 character headlines).
 * A long headline is cut at its natural break ("Langflow: Prototyping AI Workflows…" keeps "Langflow: Prototyping AI
 * Workflows Visually"), else at the last whole word, never mid-word and never ending on a joining word.
 */
export function seoTitle(title: string, max = TITLE_MAX): string {
  const clean = title.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  // The headline up to its first natural break that leaves 25–60 characters: the clause after "then", a dash or a question
  // mark, then the subtitle after a colon, and last a comma (which may split a list, so it comes after the colon).
  for (const breaker of [/,?\s+then\s+/i, /\s+[—–]\s+|\s+-\s+/, /(?<=\?)\s+/, /:\s+/, /,\s+/]) {
    const head = clean.split(breaker)[0].replace(/[\s,;:–—-]+$/, "");
    if (head.length >= 25 && head.length <= max) return head;
  }
  const cut = clean.slice(0, max + 1);
  return cut.slice(0, cut.lastIndexOf(" ")).replace(/\s+(and|or|the|a|an|of|to|for|with|in|on|from|by|then|as)$/i, "").replace(/[\s,;:–—-]+$/, "");
}

/** A description of at least DESCRIPTION_MIN characters: a short one gets true context sentences until it is long enough. */
export function fullDescription(text: string, ...extras: string[]): string {
  let out = text.replace(/\s+/g, " ").trim();
  for (const extra of extras) {
    if (out.length >= DESCRIPTION_MIN) break;
    const next = `${out}${/[.!?…]$/.test(out) ? "" : "."} ${extra}`;
    // Only whole sentences: one that would run past what search results show is skipped for a shorter one.
    if (next.length <= DESCRIPTION_MAX) out = next;
  }
  return snippet(out);
}

/** The most descriptive of several titles, longest first, that search results show whole; the last one if none fits. */
export function fitTitle(...candidates: [string, ...string[]]): string {
  return candidates.find(candidate => candidate.length <= TITLE_MAX) ?? candidates[candidates.length - 1];
}

/**
 * Complete metadata for a generated learning page (interview questions, blueprints, API reference, vocabulary,
 * handbooks), which is not in PUBLIC_PAGES: canonical URL, Open Graph and Twitter cards, all from one title and
 * description.
 */
export function learningMetadata({ path, title: headline, description: text, keywords }: { path: `/${string}`; title: string; description: string; keywords?: string[] }): Metadata {
  const title = seoTitle(headline);
  const description = fullDescription(text, `Free to read on ${siteName}, with examples.`, `Free on ${siteName}.`);
  return {
    // Search results show about 60 characters of a title. When "| MasterClass Buddy" would push a generated title past
    // that, the title goes alone: the page's own words stay visible, and the brand is still in og:site_name and the
    // structured data.
    title: title.length + BRAND_SUFFIX.length <= TITLE_MAX ? title : { absolute: title },
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical: path },
    openGraph: { type: "article", url: path, siteName, title: `${title} | ${siteName}`, description, locale: "en_IN", images: [ogImage] },
    twitter: { card: "summary_large_image", title: `${title} | ${siteName}`, description, images: [ogImage.url] },
  };
}

/**
 * Metadata for the Exams portal (login-gated and never indexed): a shared link still previews with the page's own
 * title and description. Next.js replaces nested openGraph objects, so each exam page needs the full set.
 */
export const EXAM_PORTAL_COPY = {
  boards: { title: "Board Exams · UP Board, CBSE and ICSE", description: "Class 10 and 12 board exam prep for UP Board, CBSE and ICSE: chapter-wise questions, worked answers, past papers and mock tests, in English and Hindi." },
  competitive: { title: "Competitive Exams · NDA, Defence, Banks, Railways, SSC, UPSC, CBI and Income Tax", description: "Government exam prep for NDA, defence, banks, railways, SSC, UPSC, TET and more: most-asked questions, model answers and mock tests, in English and Hindi." },
} as const;
export function examMetadata({ title, description, path, article }: { title: string; description: string; path: `/${string}`; article?: { published: string; section: string } }): Metadata {
  const full = `${title} · MasterClass Exams`, text = fullDescription(description, "Chapter-wise questions with answers, mock tests and past papers, in English and Hindi.");
  return {
    title, description: text,
    // A canonical URL on every exam page (2026-12-09 SEO pass), as the public pages have, so tracking parameters and
    // the portals' query strings never split a page's ranking across URLs.
    alternates: { canonical: path },
    openGraph: article
      ? { type: "article", url: path, siteName, title: full, description: text, locale: "en_IN", images: [ogImage], publishedTime: article.published, section: article.section }
      : { type: "website", url: path, siteName, title: full, description: text, locale: "en_IN", images: [ogImage] },
    twitter: { card: "summary_large_image", title: full, description: text, images: [ogImage.url] },
  };
}

/** Search results show about 160 characters; generated descriptions (a technology's tagline appended) ran past that,
 *  so they end at the last whole word that fits instead of being cut mid-word by the search engine. */
function snippet(text: string, max = 158): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[\s,;:–—-]+$/, "")}…`;
}

/** BreadcrumbList structured data for a trail of [name, path] pairs, starting after Home. */
export function breadcrumbSchema(trail: readonly (readonly [string, `/${string}`])[]) {
  const origin = siteUrl().href;
  return {
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: [["Home", "/"] as const, ...trail].map(([name, path], index) => ({ "@type": "ListItem", position: index + 1, name, item: new URL(path, origin).href })),
  };
}

/**
 * When the static catalogues (handbooks, vocabulary, interview questions, blueprints, comparisons, company pages) last
 * changed: the visible "Last updated" date and dateModified on those pages. Bump it when their content changes; never
 * set it from the build date, which would claim freshness on every deploy.
 */
export const CONTENT_UPDATED = "2026-12-01";

/** A YYYY-MM-DD date as people read it: 1 November 2026. */
export function readableDate(date: string): string {
  return new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${date.slice(0, 10)}T00:00:00Z`));
}

export function websiteSchema() {
  const url = siteUrl().href;
  return { "@context": "https://schema.org", "@type": "WebSite", "@id": `${url}#website`, url, name: siteName, alternateName: ["Master Class Buddy", "masterclassbuddy.com"], description: siteDescription, inLanguage: HINDI_ENABLED ? ["en", "hi"] : "en", keywords: siteTopics.join(", "), about: siteTopics.map(name => ({ "@type": "Thing", name })), publisher: { "@id": `${url}#organization` } };
}

export function organizationSchema(prices?: { monthly:number; yearly:number }) {
  const url = siteUrl().href;
  // The membership, as search engines should describe the business: one plan, monthly or yearly, in rupees.
  const offer = (name: string, price: number, unit: "MON" | "ANN") => ({
    "@type": "Offer", name, price: String(price), priceCurrency: "INR", url: new URL("/subscribe", url).href, availability: "https://schema.org/InStock",
    priceSpecification: { "@type": "UnitPriceSpecification", price: String(price), priceCurrency: "INR", unitCode: unit, referenceQuantity: { "@type": "QuantitativeValue", value: 1, unitCode: unit } },
  });
  return {
    "@context": "https://schema.org", "@type": ["Organization", "EducationalOrganization", "OnlineBusiness"], "@id": `${url}#organization`, name: siteName, alternateName: ["Master Class Buddy", "masterclassbuddy.com"], url,
    // A raster logo (Google's logo guidance asks for a crawlable image of at least 112×112); the SVG stays the favicon.
    logo: { "@type": "ImageObject", url: new URL("/brand/masterclass-mark-512.png", url).href, width: 512, height: 512 },
    image: new URL(ogImagePath, url).href,
    description: siteDescription, slogan: "Your buddy for tech careers, board exams and competitive exams.", areaServed: "IN", knowsLanguage: HINDI_ENABLED ? ["en", "hi"] : ["en"],
    // Support contact, postal address and social profiles (lib/site-contact.ts). OnlineBusiness, not LocalBusiness (2026-12-07):
    // learning happens online and nobody visits the address, so there are no opening hours to declare, and SEO checkers
    // flagged a LocalBusiness without openingHoursSpecification on every page.
    // No email: it would put a plaintext address in every page's HTML for harvesters (and SEO checkers' plaintext-email
    // test); the Contact page URL stands in, and components/email-link.tsx shows the address there.
    telephone: SUPPORT.phone, address: { "@type": "PostalAddress", ...ADDRESS },
    contactPoint: { "@type": "ContactPoint", contactType: "customer support", url: new URL("/contact", url).href, telephone: SUPPORT.phone, areaServed: "IN", availableLanguage: HINDI_ENABLED ? ["English", "Hindi"] : ["English"] },
    sameAs: SOCIAL_PROFILES.map(item => item.href),
    knowsAbout: [
      "React 19", "Next.js 16", "TypeScript", "JavaScript", "Python 3.12", "Node.js", "System design",
      "Agentic AI", "AI agents", "Model Context Protocol MCP", "Claude Code", "LangChain", "LangGraph", "LangSmith", "LangFlow", "n8n", "TanStack Start",
      "AWS", "Docker", "Kubernetes", "Linux", "Git", "PostgreSQL", "Redis", "FastAPI", "Go", "Rust", "Zustand", "TanStack Query",
      "Vitest", "Playwright", "Jest", "React Testing Library", "NestJS", "LangServe", "Data structures and algorithms", "DevOps", "Tech interview preparation", "English vocabulary with Hindi meanings",
      "Board exam preparation", "UP Board", "CBSE", "ICSE", "Class 10 and Class 12 Mathematics, Physics, Chemistry and English",
      "Competitive exam preparation", "NDA", "Defence exams", "Teacher Eligibility Test (CTET, UPTET)", "SSC", "Banking exams", "Railway exams", "UPSC Civil Services", "State PSC exams", "IELTS preparation"
    ],
    ...(prices ? { hasOfferCatalog: { "@type": "OfferCatalog", name: "MasterClass membership", itemListElement: [
      offer("Monthly membership", prices.monthly, "MON"),
      offer("Yearly membership", prices.yearly, "ANN"),
    ] } } : {}),
  };
}

export function webPageSchema(path: PublicPage["path"], updated: string = CONTENT_UPDATED) {
  const { title, description } = publicPage(path);
  const origin = siteUrl().href, url = new URL(path, origin).href;
  return {
    "@context": "https://schema.org", "@type": "WebPage", "@id": `${url}#webpage`, url, name: title, description, inLanguage: "en", dateModified: updated,
    isPartOf: { "@id": `${origin}#website` },
    ...(path === "/" ? {} : { breadcrumb: { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: origin }, { "@type": "ListItem", position: 2, name: title, item: url }] } }),
  };
}

/** WebPage data for a generated learning page, which is not in PUBLIC_PAGES. */
export function learningPageSchema({ path, title, description, updated = CONTENT_UPDATED }: { path: `/${string}`; title: string; description: string; updated?: string }) {
  const origin = siteUrl().href, url = new URL(path, origin).href;
  return { "@context": "https://schema.org", "@type": "WebPage", "@id": `${url}#webpage`, url, name: title, description, inLanguage: "en", dateModified: updated, isPartOf: { "@id": `${origin}#website` } };
}

export function howToSchema(name: string, steps: readonly string[]) {
  return { "@context": "https://schema.org", "@type": "HowTo", name, step: steps.map((text, index) => ({ "@type": "HowToStep", position: index + 1, text })) };
}

export function faqSchema(items: readonly { question: string; answer: string }[]) {
  return { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: items.map(({ question, answer }) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) };
}

/** JSON for a <script type="application/ld+json">, safe to inline in HTML. */
export function jsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c");
}
