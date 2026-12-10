import type { LearningPath, PathLang, TechId } from "../meta";

/** Compact authoring helper for the learning paths (lib/tech-notes/paths): one call per technology. */
export type PathPack = Partial<Record<TechId, LearningPath>>;
export const lp = (lang: PathLang, prereq: string[], outcomes: string[], projects: LearningPath["projects"], cheats: LearningPath["cheats"]): LearningPath => ({ lang, prereq, outcomes, projects, cheats });
