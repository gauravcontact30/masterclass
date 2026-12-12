/*
 * Writes the bundled Tech problem statements (lib/tech-problems) to Supabase's tech_problems table (migration 0066).
 * Upserts by slug, so it is safe to run again after editing content. Run: npm run tech-problems:seed
 */
import { createClient } from "@supabase/supabase-js";
import { TECH_PROBLEMS } from "../lib/tech-problems";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error("NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required");
const client = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });

const rows = TECH_PROBLEMS.map(problem => ({ slug: problem.slug, level: problem.level, title: problem.title, industry_id: problem.industryId, industry: problem.industry,
  headline: problem.headline, summary: problem.summary, impact: problem.impact, steps: problem.steps, constraints: problem.constraints,
  technologies: problem.technologies, solutions: problem.solutions, sort_order: problem.order, published: true, updated_at: new Date().toISOString() }));
// tsx compiles this script as CommonJS (no "type": "module"), where top-level await is not allowed.
async function main() {
  const { error } = await client.from("tech_problems").upsert(rows, { onConflict: "slug" });
  if (error) {
    const hint = /level/.test(error.message) ? " Apply supabase/migrations/0067_tech_problem_levels.sql first."
      : /tech_problems/.test(error.message) ? " Apply supabase/migrations/0066_tech_problems.sql and 0067_tech_problem_levels.sql first." : "";
    throw new Error(`Seeding failed: ${error.message}.${hint}`);
  }
  console.log(`Seeded ${rows.length} problem statements. The landing page picks them up within the hour (cache tag "tech-problems").`);
}

main().catch(error => { console.error(error instanceof Error ? error.message : error); process.exitCode = 1; });
