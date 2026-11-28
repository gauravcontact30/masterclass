import { Anchor, Atom, BookOpenText, Calculator, Coins, MessageSquareText, Microscope, Sigma, Binary, Bot, Boxes, Braces, BriefcaseBusiness, Building2, ChartLine, ClipboardCheck, Cloud, Code2, Component, Container, Cpu, Database,
  Feather, FileCode2, FlaskConical, FormInput, GitBranch, Globe, GraduationCap, Hexagon, Landmark, Laptop, Layers, Medal, Network, PiggyBank, Puzzle,
  Radar, ReceiptIndianRupee, Rocket, Route, Scale, School, Server, Shield, ShieldCheck, Ship, Sparkles, Stethoscope, Table, TestTube, TrainFront, Umbrella,
  University, Waypoints, Workflow, type LucideIcon } from "lucide-react";
import type { LabEntry, LabSectionId } from "@/lib/exam-lab";

/*
 * The Exam Labs' icons (lib/exam-lab.ts): one per section, one per exam or technology, one per picker category.
 * They are drawn thin and in the section accent on its pale wash, so they read as marks, not buttons.
 */
export const SECTION_ICONS: Record<LabSectionId, LucideIcon> = {
  tech: Code2, govt: Landmark, tet: School, ielts: Globe, "income-tax": ReceiptIndianRupee, upsc: Building2, ssc: ClipboardCheck, police: Shield,
  medical: Stethoscope, engineering: Cpu, higher: University, management: BriefcaseBusiness, ca: Calculator, bcom: BookOpenText, mcom: GraduationCap, computer: Laptop,
};

const ENTRY_ICONS: Record<string, LucideIcon> = {
  // Exams
  banks: Landmark, railways: TrainFront, cbi: ShieldCheck, defence: Anchor, nda: Medal, "coast-guard": Ship, neet: Stethoscope, insurance: Umbrella,
  ib: Radar, epfo: PiggyBank, isro: Rocket, "state-psc": Building2, tet: School, ielts: Globe, "income-tax": ReceiptIndianRupee, upsc: Building2,
  ssc: ClipboardCheck, police: Shield, jee: Cpu, gate: Cpu, cuet: University, clat: Scale, "ugc-net": GraduationCap, cat: ChartLine, mca: Laptop,
  // Technologies
  "tech:nextjs": Layers, "tech:react": Atom, "tech:javascript": Braces, "tech:typescript": FileCode2, "tech:python": Code2, "tech:nodejs": Server,
  "tech:system-design": Network, "tech:aws": Cloud, "tech:agentic-ai": Bot, "tech:langchain": Waypoints, "tech:langgraph": Workflow, "tech:langflow": Workflow,
  "tech:langsmith": FlaskConical, "tech:agentic-terms": Sparkles, "tech:redis": Database, "tech:playwright": TestTube, "tech:git": GitBranch,
  "tech:github-actions": Workflow, "tech:js-puzzles": Puzzle, "tech:nestjs": Boxes, "tech:jest": TestTube, "tech:rtl": TestTube, "tech:tanstack": Hexagon,
  "tech:zustand": Feather, "tech:redux": Component, "tech:redux-toolkit": Component, "tech:vitest": TestTube, "tech:cypress": TestTube, "tech:graphql": Network,
  "tech:express": Server, "tech:tanstack-libraries/query": Database, "tech:tanstack-libraries/router": Route, "tech:tanstack-libraries/start": Rocket,
  "tech:tanstack-libraries/table": Table, "tech:tanstack-libraries/form": FormInput, "tech:tanstack-libraries/db-ai": Sparkles,
};
export const CATEGORY_ICONS: Record<string, LucideIcon> = {
  ai: Bot, frontend: Layers, backend: Server, testing: TestTube, state: Container, language: Braces, cloud: Cloud, tooling: GitBranch, design: Network, data: Database,
  banking: Landmark, railways: TrainFront, defence: Anchor, security: Shield, medical: Stethoscope, civil: Building2, science: Rocket, teaching: School,
  language_test: Globe, tax: ReceiptIndianRupee, staff: ClipboardCheck, engineering: Cpu, admission: University, law: Scale, management: BriefcaseBusiness, computer: Binary,
  ca_foundation: Calculator, ca_inter: Calculator, ca_final: Calculator, accounting: Calculator, economics: ChartLine, quant: Sigma,
  communication: MessageSquareText, finance: Coins, research: Microscope,
};
/** An exam's or technology's own icon, else its category's. */
export const entryIcon = (entry: LabEntry): LucideIcon => (entry.category === "management" && entry.key === "cuet" ? BriefcaseBusiness : ENTRY_ICONS[entry.key]) ?? CATEGORY_ICONS[entry.category] ?? GraduationCap;
