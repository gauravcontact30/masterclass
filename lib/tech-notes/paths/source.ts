import type { LearningPath, PathLang, TechId } from "../meta";

/** Compact authoring helper for the learning paths (lib/tech-notes/paths): one call per technology. */
export type PathPack = Partial<Record<TechId, LearningPath>>;
export const lp = (lang: PathLang, prereq: string[], outcomes: string[], projects: LearningPath["projects"], cheats: LearningPath["cheats"]): LearningPath => ({ lang, prereq, outcomes, projects, cheats });

/**
 * More of each tab per technology (user request 2026-12-11): practice milestones for the Roadmap, more outcomes, three
 * more projects (one starter, one builder, one pro) and more cheat-sheet calls. Merged into the base path by withExtra.
 */
export type PathExtra = { milestones: [string, string][]; outcomes: string[]; projects: [string, string][]; cheats: [string, string][] };
export type ExtraPack = Partial<Record<TechId, PathExtra>>;
export const px = (milestones: PathExtra["milestones"], outcomes: string[], projects: PathExtra["projects"], cheats: PathExtra["cheats"]): PathExtra => ({ milestones, outcomes, projects, cheats });

const unique = <T,>(list: T[], key: (item: T) => string) => { const seen = new Set<string>(); return list.filter(item => { const k = key(item).trim().toLowerCase(); return seen.has(k) ? false : (seen.add(k), true); }); };

/** The base path plus its extras. Projects interleave (base starter, extra starter, base builder…) so the list stays graded easy to hard. */
export function withExtra(base: LearningPath, extra: PathExtra | undefined): LearningPath {
  if (!extra) return base;
  const projects: LearningPath["projects"] = [];
  for (let i = 0; i < Math.max(base.projects.length, extra.projects.length); i++) {
    if (base.projects[i]) projects.push(base.projects[i]);
    if (extra.projects[i]) projects.push(extra.projects[i]);
  }
  return {
    ...base,
    outcomes: unique([...base.outcomes, ...extra.outcomes], item => item),
    projects: unique(projects, ([title]) => title),
    cheats: unique([...base.cheats, ...extra.cheats], ([code]) => code),
    milestones: unique([...(base.milestones ?? []), ...extra.milestones], ([title]) => title),
  };
}
