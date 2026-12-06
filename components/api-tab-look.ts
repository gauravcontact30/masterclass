import { Ban, Bot, BrainCircuit, CircleCheck, Cloud, Code2, Database, Eye, FlaskConical, LayoutTemplate, Server, ShieldCheck, Star, Wrench, type LucideIcon } from "lucide-react";

/** Each API Docs category keeps its own icon and light colour on every page of tabs. Labels are short so a tab stays on one line; the full name is its tooltip. */
export const API_TAB_LOOK: Record<string, { icon: LucideIcon; tone: string; short: string }> = {
  popular: { icon: Star, tone: "butter", short: "Most popular" }, agentic: { icon: Bot, tone: "lavender", short: "Agentic AI" }, ai: { icon: BrainCircuit, tone: "sky", short: "AI & data" }, languages: { icon: Code2, tone: "mint", short: "Languages" },
  frontend: { icon: LayoutTemplate, tone: "rose", short: "Frontend" }, backend: { icon: Server, tone: "peach", short: "Backend" }, auth: { icon: ShieldCheck, tone: "sage", short: "Security" }, data: { icon: Database, tone: "aqua", short: "Databases" },
  testing: { icon: FlaskConical, tone: "lilac", short: "Testing" }, platform: { icon: Wrench, tone: "sand", short: "Tools & architecture" },
  aws: { icon: Cloud, tone: "peach", short: "AWS" },
};

/** An icon per API kind: the same set as the API Studio's (api-kind-icon.tsx), so a kind looks the same everywhere. */
export { KIND_CODE_ICON as API_KIND_ICON } from "./api-kind-icon";

/** API statuses (lib/api-docs.ts API_STATUSES) with an icon and a short label for chips. */
export const API_STATUS_LOOK: Record<string, { icon: LucideIcon; short: string; tone: string }> = {
  s: { icon: CircleCheck, short: "Stable", tone: "mint" }, p: { icon: Eye, short: "Preview", tone: "sky" },
  x: { icon: FlaskConical, short: "Experimental", tone: "butter" }, d: { icon: Ban, short: "Deprecated", tone: "rose" },
};
