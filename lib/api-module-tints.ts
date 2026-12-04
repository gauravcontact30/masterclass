import type { CSSProperties } from "react";

/**
 * A light tint per kind of technology for the module accordions (user request 2026-12-04: "different light color
 * accordion style for each and every different technologies type"). Keys are API_CATEGORIES ids (lib/api-docs.ts).
 * Every ink colour keeps at least 4.5:1 contrast on its own wash.
 */
type Tint = { wash: string; edge: string; ink: string; chip: string };
export const MODULE_TINTS: Record<string, Tint> = {
  agentic: { wash: "#f4f1fd", edge: "#ddd4f7", ink: "#5b3fb0", chip: "#e9e2fb" },
  ai: { wash: "#eefaf4", edge: "#cdebdc", ink: "#1f6a47", chip: "#daf2e5" },
  languages: { wash: "#fff8e8", edge: "#f3e0b3", ink: "#875a00", chip: "#fcedc8" },
  frontend: { wash: "#eef6fe", edge: "#cfe2f6", ink: "#1f5d92", chip: "#dbebfb" },
  backend: { wash: "#fff3ec", edge: "#f4d6c4", ink: "#9a4317", chip: "#fde3d4" },
  auth: { wash: "#fdf0f4", edge: "#f2d0dc", ink: "#a02b57", chip: "#fadfe8" },
  data: { wash: "#ecf8f8", edge: "#c8e7e8", ink: "#16676d", chip: "#d6f0f1" },
  testing: { wash: "#f3f9ea", edge: "#d6e8bd", ink: "#4a6b15", chip: "#e4f1d0" },
  platform: { wash: "#f2f4f8", edge: "#d8dee8", ink: "#3d4c63", chip: "#e3e8f0" },
  aws: { wash: "#fff6e9", edge: "#f6dcb0", ink: "#8f4f00", chip: "#fde9c9" },
  more: { wash: "#f6f5f2", edge: "#e2ded5", ink: "#55514a", chip: "#ebe8e1" },
};

/** The tint's CSS variables, for a module accordion's style attribute. */
export function moduleTint(category: string | undefined): CSSProperties {
  const tint = MODULE_TINTS[category ?? "more"] ?? MODULE_TINTS.more;
  return { "--mod-wash": tint.wash, "--mod-edge": tint.edge, "--mod-ink": tint.ink, "--mod-chip": tint.chip } as CSSProperties;
}

/**
 * Each technology's own light colour for its info icons and their cards (user request 2026-12-04: "different light
 * color info icon ... for each different technology"): a hue spread from the technology's id by the golden angle, so
 * neighbours differ, in pale tints with an ink dark enough to read (lightness 30%).
 */
export function technologyHue(id: string): number {
  let hash = 0;
  for (const char of id) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return Math.round((hash % 360) * 137.508) % 360;
}
export function infoTint(id: string | undefined): CSSProperties {
  if (!id) return {};
  const hue = technologyHue(id);
  return { "--info-wash": `hsl(${hue} 100% 97%)`, "--info-chip": `hsl(${hue} 90% 90%)`, "--info-edge": `hsl(${hue} 65% 78%)`, "--info-ink": `hsl(${hue} 70% 30%)` } as CSSProperties;
}

/**
 * One technology's whole accordion palette (user request 2026-12-04: "proper color combination for each different
 * accordion header and its info icon for each different technology"): the header wash, border, count badge, heading
 * icon and info icon all come from the technology's one hue, so the info icon always matches its header. Ink at 30%
 * lightness on a 97% wash keeps text well above 4.5:1.
 */
export function technologyTint(id: string): CSSProperties {
  const hue = technologyHue(id);
  const wash = `hsl(${hue} 80% 97%)`, chip = `hsl(${hue} 75% 91%)`, edge = `hsl(${hue} 50% 84%)`, ink = `hsl(${hue} 62% 29%)`;
  return { "--mod-wash": wash, "--mod-chip": chip, "--mod-edge": edge, "--mod-ink": ink, "--info-wash": wash, "--info-chip": chip, "--info-edge": edge, "--info-ink": ink } as CSSProperties;
}
