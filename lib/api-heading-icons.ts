import {
  Activity, Anchor, AtSign, Blocks, Bot, Box, Boxes, Braces, Brain, CalendarClock, ChartColumn, CheckCheck, Cloud, Code, Component, Container, Cookie, Cpu,
  Database, Dices, FileJson, FileText, FlaskConical, FolderOpen, GitBranch, Globe, Hash, KeyRound, Layers, LayoutTemplate, Lightbulb, ListOrdered, Lock,
  MessageSquareText, MessagesSquare, Network, Package, Palette, Plug, Puzzle, Radio, Rocket, Route, Search, Server, Settings, ShieldCheck, Sigma, SlidersHorizontal,
  SquareFunction, Table, Terminal, Timer, TriangleAlert, Type, Variable, Workflow, Wrench, List, Brackets, Shapes, Pyramid, SearchCode, Repeat, Calculator, BookOpen,
  type LucideIcon,
} from "lucide-react";

/**
 * An icon for each module accordion heading, chosen from what the heading names (user request 2026-12-04: "relevant
 * icon for each accordion header according to its header name"). Kind headings ("Functions", "Hooks") have fixed
 * icons; module and section names are matched by keyword, most specific first; anything unmatched gets the box stack.
 */
const KIND_ICONS: Record<string, LucideIcon> = {
  Classes: Box, Components: Component, Functions: SquareFunction, Hooks: Anchor, Interfaces: Braces, Types: Type, Constants: Hash, Enums: ListOrdered,
  Decorators: AtSign, Modules: Package, Directives: Code, Pipes: Workflow, Commands: Terminal, Services: Server, Methods: Code, Concepts: Lightbulb,
  Options: SlidersHorizontal, "Environment variables": Variable, Matchers: CheckCheck, Errors: TriangleAlert, Providers: Plug, Tools: Wrench, Resources: Database,
  Macros: Hash, Traits: Puzzle, Nodes: Workflow, Expressions: Sigma, "More APIs": Boxes, "More reference": Boxes,
};

const KEYWORD_ICONS: [RegExp, LucideIcon][] = [
  // DSA's data structures (2026-12-05), ahead of the generic words they contain.
  [/· (list|array)$/, List], [/· typed arrays$/, Brackets], [/· (dict|map & set|object)$/, KeyRound], [/· set$/, Shapes], [/· heapq$/, Pyramid], [/· bisect$/, SearchCode],
  [/· itertools$/, Repeat], [/· (functools & math|math & number)$/, Calculator], [/· graphs & queues$/, Network], [/· collections$/, Layers], [/· str(ing)?$/, Type],
  [/swagger|openapi/, BookOpen],
  [/structured|schema|valid|pydantic|zod|json/, FileJson],
  [/keras|torch|tensorflow|sklearn|\bnn\b|neural/, Brain],
  [/middleware|plugin|extension/, Layers],
  [/\bagents?\b|deep ?agent|subagent|supervisor|swarm/, Bot],
  [/model|message|chat|llm|prompt|completion/, MessagesSquare],
  [/\bmcp\b|protocol|integration|connector|adapter/, Plug],
  [/tool|runtime|utilit|helper|\butils?\b/, Wrench],
  [/memory|store|checkpoint|persist|cache|redis|storage|key.?value/, Database],
  [/stream|event|signal|channel|pub.?sub|socket|websocket/, Radio],
  [/graph|workflow|pipeline|node|edge|state machine|orchestr|flow/, Workflow],
  [/retriev|vector|embed|search|index|rag\b/, Search],
  [/trac|observ|eval|monitor|logging|\blogs?\b|metric|profil|debug|inspect|perf/, Activity],
  [/test|expect|mock|assert|spy|fixture|matcher|\bvi\b|jest|playwright|cypress|locator|snapshot/, FlaskConical],
  [/auth|session|user|sign.?in|jwt|token|oauth|login|identity|permission|role/, ShieldCheck],
  [/crypt|secret|password|hash|security|tls|cert/, KeyRound],
  [/http|request|response|fetch|url|api route|rest|endpoint|graphql|query lang|server action/, Globe],
  [/rout|navigation|link|redirect|path op/, Route],
  [/\bnet\b|dns|network|socket|proxy/, Network],
  [/\bfs\b|file|path|\bio\b|buffer|upload|download|disk/, FolderOpen],
  [/process|\bos\b|child|worker|thread|cluster|cpu|gpu|cuda|device|backend|distributed/, Cpu],
  [/async|promise|timer|schedul|cron|queue|job|task|concurren|await/, Timer],
  [/date|time|calendar|duration/, CalendarClock],
  [/random|sampl|distribution|stats?/, Dices],
  [/\bnn\b|neural|layer|optim|loss|train|activation|keras|torch|tensorflow|learn|regulari|initiali|callback/, Brain],
  [/plot|chart|figure|graph_objects|plotly|subplot|color|visual|seaborn|matplotlib/, ChartColumn],
  [/dataframe|series|table|frame|column|\brows?\b|groupby|pandas|polars/, Table],
  [/sql|database|\bdb\b|orm|prisma|drizzle|postgres|mongo|migration|transaction|record/, Database],
  [/math|linalg|algebra|fft|numpy|array|tensor|ndarray|calc|number|arithmetic|ufunc|polynomial|matrix/, Sigma],
  [/string|text|regex|\bstr\b|format|template literal|intl|locale|i18n/, Type],
  [/deploy|build|bundl|compile|release|ship/, Rocket],
  [/docker|container|image|kube|pod|helm/, Container],
  [/cloud|aws|lambda|s3|serverless|edge|region/, Cloud],
  [/\bgit\b|commit|branch|merge|rebase|remote|stash/, GitBranch],
  [/config|setting|setup|option|\benv\b|environment|flag|next\.config/, Settings],
  [/cli|command|terminal|shell|bash|script/, Terminal],
  [/hook/, Anchor],
  [/component|\bui\b|render|dom|element|view|template|page|layout|widget|jsx|html/, LayoutTemplate],
  [/style|css|theme|design/, Palette],
  [/type|interface|generic|typing|annotation/, Braces],
  [/error|exception|warning|fail/, TriangleAlert],
  [/cookie|header/, Cookie],
  [/lock|guard|protect|rate.?limit|bot.?detect|shield/, Lock],
  [/class|object|prototype|instance|struct/, Box],
  [/function|method|callable|\bfn\b/, SquareFunction],
  [/doc|guide|tutorial|concept|advanced|topic|overview/, FileText],
  [/prompt|instruction/, MessageSquareText],
  [/core|built.?in|global|builtin|standard|std/, Blocks],
  [/module|package|import|export/, Package],
];

/** The icon for one module heading. */
export function headingIcon(heading: string): LucideIcon {
  const kind = KIND_ICONS[heading]; if (kind) return kind;
  const text = heading.toLowerCase().replace(/^node:/, "");
  return KEYWORD_ICONS.find(([pattern]) => pattern.test(text))?.[1] ?? Boxes;
}
