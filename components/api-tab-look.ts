import { Ban, Bot, Box, Boxes, BrainCircuit, CircleCheck, Cloud, Code2, Component, Database, Equal, Eye, FileType, FlaskConical, Hash, KeyRound, LayoutTemplate, Lightbulb, ListOrdered, Package, Parentheses, Pipette, Plug, Server, Shapes, ShieldCheck, Signpost, SlidersHorizontal, SquareFunction, Star, Terminal, TriangleAlert, Type, Workflow, Wrench, AtSign, Anchor, Sigma, type LucideIcon } from "lucide-react";

/** Each API Docs category keeps its own icon and light colour on every page of tabs. Labels are short so a tab stays on one line; the full name is its tooltip. */
export const API_TAB_LOOK: Record<string, { icon: LucideIcon; tone: string; short: string }> = {
  popular: { icon: Star, tone: "butter", short: "Most popular" }, agentic: { icon: Bot, tone: "lavender", short: "Agentic AI" }, ai: { icon: BrainCircuit, tone: "sky", short: "AI & data" }, languages: { icon: Code2, tone: "mint", short: "Languages" },
  frontend: { icon: LayoutTemplate, tone: "rose", short: "Frontend" }, backend: { icon: Server, tone: "peach", short: "Backend" }, auth: { icon: ShieldCheck, tone: "sage", short: "Security" }, data: { icon: Database, tone: "aqua", short: "Databases" },
  testing: { icon: FlaskConical, tone: "lilac", short: "Testing" }, platform: { icon: Wrench, tone: "sand", short: "Tools & architecture" },
  aws: { icon: Cloud, tone: "peach", short: "AWS" },
};

/** An icon per API kind (lib/api-docs-catalog.json types), so a filter chip or result reads at a glance. */
export const API_KIND_ICON: Record<string, LucideIcon> = {
  C: Box, Co: Component, F: SquareFunction, H: Anchor, I: FileType, T: Type, K: Hash, E: ListOrdered, "@": AtSign, M: Package,
  D: Signpost, P: Pipette, CLI: Terminal, SVC: Cloud, MTH: Parentheses, CON: Lightbulb, OPT: SlidersHorizontal, ENV: KeyRound,
  MAT: Equal, ERR: TriangleAlert, PRV: Plug, TL: Wrench, RES: Boxes, MAC: Hash, TRT: Shapes, ND: Workflow, EXP: Sigma,
};

/** API statuses (lib/api-docs.ts API_STATUSES) with an icon and a short label for chips. */
export const API_STATUS_LOOK: Record<string, { icon: LucideIcon; short: string; tone: string }> = {
  s: { icon: CircleCheck, short: "Stable", tone: "mint" }, p: { icon: Eye, short: "Preview", tone: "sky" },
  x: { icon: FlaskConical, short: "Experimental", tone: "butter" }, d: { icon: Ban, short: "Deprecated", tone: "rose" },
};
