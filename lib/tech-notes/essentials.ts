import type { Stars, TechId } from "./meta";
import { ESSENTIALS_A } from "./essentials-a";
import { ESSENTIALS_B } from "./essentials-b";

/*
 * Technology-wide learning content for every topic (user request 2026-12-11): core features, facts worth remembering
 * (with a star rating for how often they are asked) and takeaways. Shown after each topic's own items.
 */
export type Essentials = { f: [name: string, detail: string][]; r: [q: string, a: string, stars: Stars][]; k: string[] };
export type TechEssentials = { features: { name: string; detail: string }[]; facts: { q: string; a: string; stars: Stars }[]; takeaways: string[] };

const ALL: Record<string, Essentials> = { ...ESSENTIALS_A, ...ESSENTIALS_B };

export function essentialsFor(tech: TechId): TechEssentials {
  const e = ALL[tech];
  if (!e) return { features: [], facts: [], takeaways: [] };
  return { features: e.f.map(([name, detail]) => ({ name, detail })), facts: e.r.map(([q, a, stars]) => ({ q, a, stars })), takeaways: e.k };
}
export const essentialTechs = () => Object.keys(ALL);
