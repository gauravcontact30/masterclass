import { createElement } from "react";
import {
  Anchor, AtSign, Box, Boxes, CheckCheck, CodeXml, Component, Filter, Hash, Layers, Lightbulb, ListOrdered, Network, Package, Pin, Plug, Puzzle, Quote, Server, Shapes,
  Sigma, SlidersHorizontal, SquareFunction, Terminal, TriangleAlert, Type, Variable, Workflow, Wrench, type LucideIcon,
} from "lucide-react";

/** An icon for each identifier kind of the catalog (API_TYPES codes), for the kind filter chips on every API Docs page. */
export const KIND_CODE_ICON: Record<string, LucideIcon> = {
  C: Box, Co: Component, F: SquareFunction, H: Anchor, I: Shapes, T: Type, K: Pin, E: ListOrdered, "@": AtSign, M: Package, D: Quote, P: Filter,
  CLI: Terminal, SVC: Server, MTH: Workflow, CON: Lightbulb, OPT: SlidersHorizontal, ENV: Variable, MAT: CheckCheck, ERR: TriangleAlert, PRV: Plug, TL: Wrench,
  RES: Boxes, MAC: Hash, TRT: Puzzle, ND: Network, EXP: Sigma,
};
export function KindCodeIcon({ code, size }: { code: string; size: number }) {
  return createElement(code === "all" ? Layers : KIND_CODE_ICON[code] ?? CodeXml, { size, "aria-hidden": true });
}
