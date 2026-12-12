/**
 * Tech - Problem Statements (user request 2026-12-12): a real-world problem from one industry, explained step by step,
 * then solved three ways. The same shape is stored in Supabase (migration 0066, table tech_problems) and bundled as
 * seed content (lib/tech-problems/content), which the landing page falls back to before the table is seeded.
 */
export const PROBLEM_TIERS = ["simple", "hard", "complex"] as const;
export type ProblemTier = (typeof PROBLEM_TIERS)[number];

export type ProblemFile = { path: string; code: string };

export type ProblemSolution = {
  title: string;
  summary: string;
  /** Technologies this tier uses, in the order they appear in the flow. */
  stack: string[];
  /** The solution, point by point. */
  approach: string[];
  /** The request's path through the system, one hop per entry. */
  flow: string[];
  /** What this tier gives up, so a reader can pick the right one. */
  tradeoffs: string[];
  /** Commands to run the codebase locally. */
  run: string[];
  /** The complete codebase: every file, by its path from the project root. */
  files: ProblemFile[];
};

export type TechProblem = {
  slug: string;
  /** How hard the problem itself is (user request 2026-12-12): every problem is still solved at all three tiers. */
  level: ProblemTier;
  title: string;
  industryId: string;
  industry: string;
  headline: string;
  summary: string;
  impact: { value: string; label: string }[];
  steps: { title: string; detail: string }[];
  constraints: string[];
  technologies: string[];
  solutions: Record<ProblemTier, ProblemSolution>;
  order: number;
};

/** A tier without its files: what the landing page sends for every problem (files load when a problem is opened). */
export type ProblemSolutionPreview = Omit<ProblemSolution, "files"> & { fileCount: number; root: string };
export type TechProblemPreview = Omit<TechProblem, "solutions"> & { solutions: Record<ProblemTier, ProblemSolutionPreview>;
  /** Members only (user rule 2026-12-12): sent without its breakdown, requirements or solution details. */
  locked?: boolean; stepCount?: number; constraintCount?: number };

/** Simple problems are free for every visitor; Hard and Complex open with a subscription (or for a super admin). */
export const isFreeLevel = (level: ProblemTier) => level === "simple";

export type ProblemReactionKind = "helpful" | "faced" | "saved";
export type ProblemReactions = { helpful: number; faced: number; saved: number; mine: ProblemReactionKind[] };

export const TIER_LABEL: Record<ProblemTier, string> = { simple: "Simple", hard: "Hard", complex: "Complex" };

/** The folder every file of a tier shares ("fraud-guard-simple"), shown as the IDE's project name. */
export function projectRoot(files: ProblemFile[]): string {
  const first = files[0]?.path.replace(/^\/+/, "").split("/")[0];
  return first && files.every(file => file.path.replace(/^\/+/, "").startsWith(`${first}/`)) ? first : "project";
}

export function toPreview(problem: TechProblem): TechProblemPreview {
  const solutions = Object.fromEntries(PROBLEM_TIERS.map(tier => {
    const { files, ...rest } = problem.solutions[tier];
    return [tier, { ...rest, fileCount: files.length, root: projectRoot(files) }];
  })) as Record<ProblemTier, ProblemSolutionPreview>;
  return { ...problem, solutions };
}

/**
 * A problem as the landing page lists it: the statement (title, scenario, impact, summary, stack) and each tier's title
 * and stack, with the counts of what is inside. Steps, requirements, approach, flow, trade-offs and run commands load
 * from /api/tech-problems/[slug] when the problem is opened (2026-12-12: sending them for all 29 problems was 113 KB of
 * the home page's payload). For a members-only problem (`locked`) that route also confirms membership first.
 */
export function outlinePreview(problem: TechProblemPreview, locked: boolean): TechProblemPreview {
  const solutions = Object.fromEntries(PROBLEM_TIERS.map(tier => {
    // The tier's summary is shown only with the full problem (the lock panel lists titles, file counts and stacks).
    const { title, stack, fileCount, root } = problem.solutions[tier];
    const outline: ProblemSolutionPreview = { title, summary: "", stack, approach: [], flow: [], tradeoffs: [], run: [], fileCount, root };
    return [tier, outline];
  })) as Record<ProblemTier, ProblemSolutionPreview>;
  return { ...problem, steps: [], constraints: [], solutions, ...(locked ? { locked: true } : {}), stepCount: problem.steps.length, constraintCount: problem.constraints.length };
}
