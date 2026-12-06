import { createElement } from "react";
import {
  Anchor, AtSign, Box, Boxes, CheckCheck, Cloud, CodeXml, Component, Hash, KeyRound, Layers, Lightbulb, ListOrdered, Network, Package, Parentheses, Pin, Plug, Puzzle, Quote, Shapes,
  Sigma, SlidersHorizontal, Tag, SquareFunction, Terminal, TriangleAlert, Type, Wrench, type LucideIcon,
} from "lucide-react";

/** An icon for each identifier kind of the catalog (API_TYPES codes), the one set every API Docs filter, dropdown and result uses (2026-12-06). */
export const KIND_CODE_ICON: Record<string, LucideIcon> = {
  C: Box, Co: Component, F: SquareFunction, H: Anchor, I: Shapes, T: Type, K: Pin, E: ListOrdered, "@": AtSign, M: Package, D: Quote, P: Tag,
  CLI: Terminal, SVC: Cloud, MTH: Parentheses, CON: Lightbulb, OPT: SlidersHorizontal, ENV: KeyRound, MAT: CheckCheck, ERR: TriangleAlert, PRV: Plug, TL: Wrench,
  RES: Boxes, MAC: Hash, TRT: Puzzle, ND: Network, EXP: Sigma,
};
export function KindCodeIcon({ code, size, className }: { code: string; size: number; className?: string }) {
  return createElement(code === "all" ? Layers : KIND_CODE_ICON[code] ?? CodeXml, { size, className, "aria-hidden": true });
}
