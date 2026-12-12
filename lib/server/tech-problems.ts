import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "./db";
import { TECH_PROBLEMS } from "@/lib/tech-problems";
import { isFreeLevel, outlinePreview, toPreview, type ProblemReactionKind, type ProblemReactions, type TechProblem, type TechProblemPreview } from "@/lib/tech-problems/types";

export const TECH_PROBLEMS_TAG = "tech-problems";

// Before migration 0066 the table and functions do not exist: the bundled content is shown and reactions are off.
const missing = (code?: string) => code === "42P01" || code === "42883" || code === "PGRST202" || code === "PGRST205" || code === "23503";

type Row = { slug: string; level: TechProblem["level"] | null; title: string; industry_id: string; industry: string; headline: string; summary: string; impact: TechProblem["impact"];
  steps: TechProblem["steps"]; constraints: string[]; technologies: string[]; solutions: TechProblem["solutions"]; sort_order: number };

const fromRow = (row: Row): TechProblem => ({ slug: row.slug, level: row.level ?? "hard", title: row.title, industryId: row.industry_id, industry: row.industry, headline: row.headline,
  summary: row.summary, impact: row.impact, steps: row.steps, constraints: row.constraints, technologies: row.technologies, solutions: row.solutions, order: row.sort_order });

/** Every published problem from Supabase, in order; the bundled content when the table is missing, empty or unreachable. */
export async function techProblems(): Promise<{ problems: TechProblem[]; source: "supabase" | "bundled" }> {
  "use cache";
  cacheLife("hours");
  cacheTag("landing", TECH_PROBLEMS_TAG);
  try {
    const { data, error } = await db().from("tech_problems").select("slug,level,title,industry_id,industry,headline,summary,impact,steps,constraints,technologies,solutions,sort_order")
      .eq("published", true).order("sort_order").order("slug");
    if (error) {
      if (!missing(error.code)) console.error("tech_problems_read_failed", error.code);
      return { problems: TECH_PROBLEMS, source: "bundled" };
    }
    return data?.length ? { problems: (data as Row[]).map(fromRow), source: "supabase" } : { problems: TECH_PROBLEMS, source: "bundled" };
  } catch {
    return { problems: TECH_PROBLEMS, source: "bundled" };
  }
}

/**
 * The landing payload (cached and public, so the same for every visitor): every problem in outline (outlinePreview),
 * Hard and Complex marked locked, and the full codebase of the first Simple problem only. Everything else loads from
 * /api/tech-problems/[slug], which checks membership for Hard and Complex.
 */
export async function landingTechProblems(): Promise<{ problems: TechProblemPreview[]; featured: TechProblem | null; source: "supabase" | "bundled" }> {
  const { problems, source } = await techProblems();
  return { problems: problems.map(p => outlinePreview(toPreview(p), !isFreeLevel(p.level))), featured: problems.find(p => isFreeLevel(p.level)) ?? null, source };
}

export async function techProblem(slug: string): Promise<TechProblem | null> {
  return (await techProblems()).problems.find(problem => problem.slug === slug) ?? null;
}

type TotalRow = { problem_slug?: string; helpful: number | string; faced: number | string; saved: number | string; mine: string[] | null };
const toReactions = (row?: TotalRow): ProblemReactions => ({ helpful: Number(row?.helpful) || 0, faced: Number(row?.faced) || 0, saved: Number(row?.saved) || 0,
  mine: (row?.mine ?? []) as ProblemReactionKind[] });

/** The tag of one problem's cached totals; a new mark expires it (reactToProblem's caller, the reactions route). */
export const reactionsTag = (slug: string) => `tech-problem-reactions:${slug}`;

async function readReactions(slug: string, userId: string | null): Promise<ProblemReactions> {
  const { data, error } = await db().rpc("tech_problem_reaction_totals", { p_slugs: [slug], p_user: userId });
  if (error) {
    if (!missing(error.code)) console.error("tech_problem_reactions_failed", error.code);
    return toReactions();
  }
  return toReactions((data as TotalRow[] | null)?.[0]);
}

/**
 * A problem's totals as every signed-out visitor sees them, cached for a minute (2026-12-12: the uncached RPC took
 * ~180 ms on each of these requests, the slowest call the home page makes). A new mark expires them at once.
 */
async function publicReactions(slug: string): Promise<ProblemReactions> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 3600 });
  cacheTag(TECH_PROBLEMS_TAG, reactionsTag(slug));
  return readReactions(slug, null);
}

/** Totals plus the reader's own marks: cached for signed-out visitors, read live for a signed-in reader. */
export async function problemReactions(slug: string, userId: string | null): Promise<ProblemReactions> {
  return userId ? readReactions(slug, userId) : publicReactions(slug);
}

/** Sets or clears one mark; null when reactions are not available yet (migration not applied or problem not seeded). */
export async function reactToProblem(slug: string, userId: string, kind: ProblemReactionKind, on: boolean): Promise<ProblemReactions | null> {
  const { data, error } = await db().rpc("tech_problem_react", { p_slug: slug, p_user: userId, p_kind: kind, p_on: on });
  if (error) {
    if (missing(error.code)) return null;
    throw new Error(error.message);
  }
  return toReactions((data as TotalRow[] | null)?.[0]);
}
