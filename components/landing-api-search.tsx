"use client";

import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import Image from "@/components/responsive-image";
import { ArrowUpRight, Check, ChevronDown, CircleCheck, CornerDownLeft, Equal, FileCode2, Gauge, History, Layers, ListFilter, RotateCcw, Search, SlidersHorizontal, Sparkles, TextCursorInput, TrendingUp, X, Zap } from "lucide-react";
import type { LandingApiTech } from "@/lib/landing-pro-preview";
import type { LandingApiIndex } from "@/lib/landing-search-types";
import { matchParts, NO_API_FILTERS, scoreApi, searchApis, type ApiHit, type ApiMatchMode, type ApiSearchFilters, type ApiTechMeta } from "@/lib/landing-api-search";
import { API_KIND_ICON, API_STATUS_LOOK, API_TAB_LOOK } from "./api-tab-look";
import { useNearViewport } from "./use-near-viewport";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import styles from "./landing-api-search.module.css";

const API_RESULTS = 8;
const TECH_RESULTS = 3;
/** Live results shown at first, and added per "Show more". */
const RESULT_PAGE = 12;
const RECENT_KEY = "landing-api-docs:recent";
const RECENT_MAX = 6;
const MODES: { id: ApiMatchMode; label: string; hint: string; icon: typeof Sparkles; example: string }[] = [
  { id: "smart", label: "Smart", hint: "Finds the name anywhere, even with a typo", icon: Sparkles, example: "state → useState" },
  { id: "prefix", label: "Starts with", hint: "Only names that begin with what you type", icon: TextCursorInput, example: "use → useEffect" },
  { id: "exact", label: "Exact", hint: "Only the one name you typed", icon: Equal, example: "useState only" },
];
/** What each status means for someone choosing an API. */
const STATUS_MEANING: Record<string, string> = { s: "Safe to build on", p: "Usable, may still change", x: "Try it, but don't ship it", d: "Avoid in new code" };
/** The Filters panel's groups: one shown at a time. */
const PANES = [{ id: "stack", label: "Stack", icon: Layers }, { id: "status", label: "Status", icon: CircleCheck }, { id: "match", label: "Match", icon: Sparkles }] as const;
type Pane = (typeof PANES)[number]["id"];

type Recent = { name: string; tech: string };
type Option = { key: string; kind: "tech"; tech: LandingApiTech } | { key: string; kind: "api"; hit: ApiHit } | { key: string; kind: "recent" | "suggest"; recent: Recent };

function readRecent(): Recent[] {
  try { const value = JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? "[]"); return Array.isArray(value) ? value.filter(item => item && typeof item.name === "string" && typeof item.tech === "string").slice(0, RECENT_MAX) : []; } catch { return []; }
}
function writeRecent(items: Recent[]) {
  try { window.localStorage.setItem(RECENT_KEY, JSON.stringify(items)); } catch { /* private mode or blocked storage: recents just aren't kept */ }
}

function Highlight({ text, query }: Readonly<{ text: string; query: string }>): ReactNode {
  return matchParts(text, query).map((part, i) => i % 2 ? <mark key={i}>{part}</mark> : part);
}

function TechLogo({ tech, size = 18 }: Readonly<{ tech?: LandingApiTech; size?: number }>) {
  if (tech?.logo) return <Image src={tech.logo} alt={`${tech.name} logo`} aria-hidden="true" width={size} height={size} loading="lazy" unoptimized={tech.logo.endsWith(".svg")} />;
  return <em className={styles.techGlyph} aria-hidden="true">{tech?.icon ?? <FileCode2 size={size - 4} />}</em>;
}

/**
 * Search for API Docs on the landing page: one combobox searches every API name in the reference (the static
 * /api/landing/api-index, fetched as the section nears the screen) and suggests technologies and APIs as you type,
 * ranked smartly (exact, prefix, camelCase word start, contains, every word, letters in order). Icon chips filter by
 * API type, and the filter tray adds status, category and the match mode. Arrow keys move, Enter opens, Escape closes,
 * and the clear button (or Escape on an empty field) resets. Recent picks are remembered in this browser only.
 */
export function LandingApiSearch({ technologies, categories, types, total, suggestions, onPickTech, onPickApi }: Readonly<{
  technologies: LandingApiTech[];
  categories: { id: string; label: string }[];
  types: { k: string; label: string; c: string }[];
  total: number;
  /** Names worth trying first (the field guides' "start here" APIs), shown when the field is empty. */
  suggestions: Recent[];
  onPickTech: (id: string) => void;
  onPickApi: (tech: string, name: string, kind: string) => void;
}>) {
  const base = useId();
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const near = useNearViewport(root);
  const [index, setIndex] = useState<LandingApiIndex | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<ApiSearchFilters>(NO_API_FILTERS);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [tray, setTray] = useState(false);
  const [pane, setPane] = useState<Pane>("stack");
  const [recent, setRecent] = useState<Recent[]>([]);
  // Recents live in this browser only; read them the first time the field is used, never during render.
  const recentLoaded = useRef(false);
  const openList = () => { if (!recentLoaded.current) { recentLoaded.current = true; setRecent(readRecent()); } setOpen(true); };

  useEffect(() => {
    if (!near || index) return;
    const controller = new AbortController();
    fetch("/api/landing/api-index", { signal: controller.signal }).then(response => response.ok ? response.json() : Promise.reject(new Error(String(response.status))))
      .then((body: LandingApiIndex) => setIndex(body)).catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [near, index]);

  const techById = useMemo(() => new Map(technologies.map(tech => [tech.id, tech])), [technologies]);
  const techMeta = useMemo(() => Object.fromEntries(technologies.map(tech => [tech.id, { name: tech.name, category: tech.category }])) as Record<string, ApiTechMeta>, [technologies]);
  const typeOf = useMemo(() => new Map(types.map(type => [type.k, type])), [types]);
  // Applied at once, never deferred: ranking all 7,620 names takes about a millisecond, so every filter click and
  // keystroke shows its results in the same frame (user request 2026-12-02: respond instantly).
  const result = useMemo(() => index ? searchApis(index, techMeta, query, filters) : null, [index, techMeta, query, filters]);
  // Type chips: only kinds the index has, most common first, with their counts.
  const kindCounts = useMemo(() => {
    if (!index) return [];
    const counts = new Map<string, number>();
    for (const [, k] of index.entries) counts.set(index.kinds[k], (counts.get(index.kinds[k]) ?? 0) + 1);
    return [...counts].sort((a, b) => b[1] - a[1]).map(([k, n]) => ({ k, n }));
  }, [index]);
  const categoryApis = useMemo(() => {
    const counts = new Map<string, number>();
    for (const tech of technologies) counts.set(tech.category, (counts.get(tech.category) ?? 0) + tech.count);
    return counts;
  }, [technologies]);
  const statusCounts = useMemo(() => {
    const counts = new Map<string, number>();
    if (index) for (const [, , , s] of index.entries) counts.set(index.statuses[s], (counts.get(index.statuses[s]) ?? 0) + 1);
    return counts;
  }, [index]);

  const trimmed = query.trim();
  const filtered = filters.kinds.length + filters.statuses.length + filters.categories.length > 0;
  const techHits = useMemo(() => !trimmed ? [] : technologies
    .filter(tech => !filters.categories.length || filters.categories.includes(tech.category))
    .map(tech => ({ tech, score: Math.max(scoreApi(tech.name, "", trimmed), scoreApi(tech.id, "", trimmed)) }))
    .filter(item => item.score >= 50).sort((a, b) => b.score - a.score || b.tech.count - a.tech.count).slice(0, TECH_RESULTS).map(item => item.tech),
  [technologies, trimmed, filters.categories]);

  const options: Option[] = useMemo(() => {
    if (!trimmed && !filtered) return [
      ...recent.map(item => ({ key: `r-${item.tech}-${item.name}`, kind: "recent" as const, recent: item })),
      ...suggestions.filter(item => !recent.some(r => r.name === item.name && r.tech === item.tech)).slice(0, 6).map(item => ({ key: `s-${item.tech}-${item.name}`, kind: "suggest" as const, recent: item })),
    ];
    return [
      ...techHits.map(tech => ({ key: `t-${tech.id}`, kind: "tech" as const, tech })),
      ...(result?.hits.slice(0, API_RESULTS) ?? []).map(hit => ({ key: `a-${hit.tech}-${hit.name}`, kind: "api" as const, hit })),
    ];
  }, [trimmed, filtered, recent, suggestions, techHits, result]);
  const current = Math.min(active, Math.max(0, options.length - 1));
  const listId = `${base}-list`;
  const optionId = (at: number) => `${base}-opt-${at}`;
  const showList = open && (options.length > 0 || trimmed !== "" || filtered);

  /** The API type of a recent or suggested name, from the index ("" for a technology or before the index loads). */
  const kindFor = (item: Recent) => index ? index.kinds[index.entries.find(([name, , p]) => name === item.name && index.packages[p] === item.tech)?.[1] ?? -1] ?? "" : "";
  const remember = (item: Recent) => {
    const next = [item, ...recent.filter(r => !(r.name === item.name && r.tech === item.tech))].slice(0, RECENT_MAX);
    setRecent(next); writeRecent(next);
  };
  const forget = (item: Recent) => { const next = recent.filter(r => !(r.name === item.name && r.tech === item.tech)); setRecent(next); writeRecent(next); };
  const pick = (option: Option) => {
    if (option.kind === "tech") { onPickTech(option.tech.id); remember({ name: option.tech.name, tech: option.tech.id }); }
    else if (option.kind === "api") { onPickApi(option.hit.tech, option.hit.name, option.hit.kind); remember({ name: option.hit.name, tech: option.hit.tech }); }
    else if (option.recent.name === techById.get(option.recent.tech)?.name) { onPickTech(option.recent.tech); remember(option.recent); }
    else { onPickApi(option.recent.tech, option.recent.name, kindFor(option.recent)); remember(option.recent); }
    setOpen(false);
  };
  const clear = () => { setQuery(""); setActive(0); input.current?.focus(); };
  const resetFilters = () => setFilters(value => ({ ...NO_API_FILTERS, mode: value.mode }));
  const toggle = (key: "kinds" | "statuses" | "categories", value: string) => {
    setFilters(prev => ({ ...prev, [key]: prev[key].includes(value) ? prev[key].filter(item => item !== value) : [...prev[key], value] }));
    setActive(0);
  };

  const onKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) { openList(); return; }
      if (!options.length) return;
      setActive((current + (event.key === "ArrowDown" ? 1 : -1) + options.length) % options.length);
    } else if (event.key === "Enter") {
      if (open && options[current]) { event.preventDefault(); pick(options[current]); }
    } else if (event.key === "Escape") {
      if (open || tray) { event.preventDefault(); setOpen(false); setTray(false); } else if (query) { event.preventDefault(); clear(); }
    } else if (event.key === "Backspace" && !query && !event.currentTarget.selectionStart) {
      // Like a tag field: Backspace in an empty field removes the last filter token.
      if (filters.mode !== "smart") setFilters(value => ({ ...value, mode: "smart" }));
      else if (filters.statuses.length) toggle("statuses", filters.statuses.at(-1)!);
      else if (filters.categories.length) toggle("categories", filters.categories.at(-1)!);
      else if (filters.kinds.length) toggle("kinds", filters.kinds.at(-1)!);
    } else if (event.key === "Home" && open && options.length && !query) { event.preventDefault(); setActive(0); }
    else if (event.key === "End" && open && options.length && !query) { event.preventDefault(); setActive(options.length - 1); }
  };
  // Keep the active suggestion in view inside the list (not the page) as the arrow keys move it.
  useEffect(() => {
    if (!showList) return;
    const item = document.getElementById(optionId(current)), list = item?.closest("ul");
    if (!item || !list) return;
    if (item.offsetTop < list.scrollTop) list.scrollTop = item.offsetTop - 28;
    else if (item.offsetTop + item.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = item.offsetTop + item.offsetHeight - list.clientHeight;
  }, [current, showList]); // eslint-disable-line react-hooks/exhaustive-deps

  const activeCount = filters.kinds.length + filters.statuses.length + filters.categories.length + (filters.mode === "smart" ? 0 : 1);
  const categoryLabel = (id: string) => API_TAB_LOOK[id]?.short ?? categories.find(item => item.id === id)?.label ?? id;
  const count = (value: number) => value.toLocaleString("en-IN");
  const searching = Boolean(trimmed || filtered);
  const signature = `${trimmed}|${filters.mode}|${filters.kinds.join(",")}|${filters.statuses.join(",")}|${filters.categories.join(",")}`;
  const [more, setMore] = useState({ signature: "", n: RESULT_PAGE });
  const limit = more.signature === signature ? more.n : RESULT_PAGE;
  const pickHit = (hit: ApiHit) => { onPickApi(hit.tech, hit.name, hit.kind); remember({ name: hit.name, tech: hit.tech }); setOpen(false); };
  const kindLabel = (k: string) => typeOf.get(k)?.label ?? k;
  const kindIcon = (k: string) => API_KIND_ICON[k] ?? FileCode2;

  const tokens = [
    ...filters.kinds.map(k => ({ key: `k-${k}`, label: kindLabel(k), icon: kindIcon(k), tone: undefined as string | undefined, color: typeOf.get(k)?.c, remove: () => toggle("kinds", k) })),
    ...filters.categories.map(id => ({ key: `c-${id}`, label: categoryLabel(id), icon: API_TAB_LOOK[id]?.icon ?? Layers, tone: API_TAB_LOOK[id]?.tone, remove: () => toggle("categories", id) })),
    ...filters.statuses.map(id => ({ key: `s-${id}`, label: API_STATUS_LOOK[id]?.short ?? id, icon: API_STATUS_LOOK[id]?.icon ?? CircleCheck, tone: API_STATUS_LOOK[id]?.tone, remove: () => toggle("statuses", id) })),
    ...(filters.mode !== "smart" ? [{ key: "m", label: MODES.find(mode => mode.id === filters.mode)?.label ?? "", icon: MODES.find(mode => mode.id === filters.mode)?.icon ?? Sparkles, tone: "sand", remove: () => setFilters(value => ({ ...value, mode: "smart" as ApiMatchMode })) }] : []),
  ];
  const paneCount = (id: Pane) => id === "stack" ? filters.categories.length : id === "status" ? filters.statuses.length : filters.mode === "smart" ? 0 : 1;

  return <div ref={root} className={styles.search} onBlur={event => { if (!root.current?.contains(event.relatedTarget as Node | null)) setOpen(false); }}>
    <div className={styles.field} data-open={showList || undefined}>
      <span className={styles.fieldIcon} aria-hidden="true"><Search size={17} /></span>
      {/* Applied stack, status and match filters, as removable tokens (Backspace in the empty field removes the last). */}
      {tokens.length > 0 && <ul className={styles.tokens} aria-label="Applied filters">{tokens.map(token => { const Icon = token.icon; return <li key={token.key} data-tone={token.tone} data-kind={"color" in token && token.color ? "" : undefined} style={"color" in token && token.color ? { "--kind": token.color } as CSSProperties : undefined}>
        <Icon size={12} aria-hidden="true" />{token.label}<button type="button" onClick={token.remove} aria-label={`Remove ${token.label} filter`}><X size={11} aria-hidden="true" /></button>
      </li>; })}</ul>}
      <input ref={input} type="search" role="combobox" aria-label="Search APIs" aria-expanded={showList} aria-controls={listId} aria-autocomplete="list"
        aria-activedescendant={showList && options.length ? optionId(current) : undefined} autoComplete="off" spellCheck={false} value={query}
        placeholder={tokens.length ? "Search within these filters…" : `Search ${count(total)} APIs, e.g. useState or putObject`}
        onChange={event => { setQuery(event.target.value); setActive(0); setOpen(true); setTray(false); }} onFocus={openList} onClick={openList} onKeyDown={onKey} />
      {query && <button type="button" className={styles.clear} onClick={clear} aria-label="Clear API search"><X size={14} aria-hidden="true" /></button>}
      <button type="button" className={styles.trayToggle} aria-expanded={tray} aria-controls={`${base}-tray`} onClick={() => { setTray(value => !value); setOpen(false); }}>
        <SlidersHorizontal size={15} aria-hidden="true" /><span>Filters</span>{activeCount > 0 && <small aria-label={`${activeCount} active`}>{activeCount}</small>}
      </button>

      {showList && <div className={styles.panel}>
        <ul id={listId} role="listbox" aria-label="API suggestions" className={styles.list}>
          {options.map((option, at) => {
            const label = option.kind === "tech" ? "Technologies" : option.kind === "api" ? `APIs${result ? ` · ${count(result.hits.length)} found` : ""}` : option.kind === "recent" ? "Recent" : "Try";
            const heading = at === 0 || options[at - 1].kind !== option.kind ? label : null;
            const selected = at === current;
            const props = { id: optionId(at), role: "option", "aria-selected": selected, "data-active": selected || undefined, onMouseDown: (event: MouseEvent) => event.preventDefault(), onMouseEnter: () => setActive(at), onClick: () => pick(option) } as const;
            return <li key={option.key} role="presentation">
              {heading && <p className={styles.groupLabel} role="presentation">{option.kind === "recent" ? <History size={13} aria-hidden="true" /> : option.kind === "suggest" ? <TrendingUp size={13} aria-hidden="true" /> : option.kind === "tech" ? <Layers size={13} aria-hidden="true" /> : <FileCode2 size={13} aria-hidden="true" />}{heading}</p>}
              {option.kind === "tech" && <div {...props} aria-label={`${option.tech.name}, technology, ${option.tech.count} APIs`} className={styles.option}>
                <span className={styles.optIcon}><TechLogo tech={option.tech} /></span>
                <span className={styles.optText}><strong><Highlight text={option.tech.name} query={trimmed} /></strong><small>{categoryLabel(option.tech.category)} · {count(option.tech.count)} APIs</small></span>
                <span className={styles.optGo} aria-hidden="true">{selected ? <CornerDownLeft size={14} /> : <ArrowUpRight size={14} />}</span>
              </div>}
              {option.kind === "api" && (() => {
                const hit = option.hit, type = typeOf.get(hit.kind), Icon = API_KIND_ICON[hit.kind] ?? FileCode2, tech = techById.get(hit.tech), status = hit.status !== "s" ? API_STATUS_LOOK[hit.status] : undefined;
                return <div {...props} aria-label={`${hit.name}, ${type?.label ?? hit.kind} in ${tech?.name ?? hit.tech}${status ? `, ${status.short}` : ""}`} className={styles.option}>
                  <span className={styles.optKind} style={{ "--kind": type?.c ?? "#87867f" } as CSSProperties} title={type?.label}><Icon size={15} aria-hidden="true" /></span>
                  <span className={styles.optText}>
                    <strong><code><Highlight text={hit.name} query={trimmed} /></code>{status && <em className={styles.optStatus} data-tone={status.tone}>{status.short}</em>}</strong>
                    <small><TechLogo tech={tech} size={14} />{tech?.name ?? hit.tech} · {type?.label ?? hit.kind}</small>
                  </span>
                  <span className={styles.optGo} aria-hidden="true">{selected ? <CornerDownLeft size={14} /> : <ArrowUpRight size={14} />}</span>
                </div>;
              })()}
              {(option.kind === "recent" || option.kind === "suggest") && (() => {
                // Recent and "Try" names carry their API type's icon and colour (user request 2026-12-06), like the matches do.
                const tech = techById.get(option.recent.tech), k = kindFor(option.recent), type = typeOf.get(k), Icon = k ? API_KIND_ICON[k] ?? FileCode2 : undefined;
                return <div {...props} aria-label={`${option.recent.name}, ${type ? `${type.label} in ` : ""}${tech?.name ?? option.recent.tech}`} className={styles.option}>
                {Icon ? <span className={styles.optKind} style={{ "--kind": type?.c ?? "#87867f" } as CSSProperties} title={type?.label}><Icon size={15} aria-hidden="true" /></span>
                  : <span className={styles.optIcon}><TechLogo tech={tech} /></span>}
                <span className={styles.optText}><strong><code>{option.recent.name}</code></strong><small>{Icon && <TechLogo tech={tech} size={14} />}{tech?.name ?? option.recent.tech}{type && <> · {type.label}</>}</small></span>
                {option.kind === "recent"
                  ? <button type="button" tabIndex={-1} className={styles.optRemove} aria-label={`Remove ${option.recent.name} from recent searches`} onMouseDown={event => event.preventDefault()} onClick={event => { event.stopPropagation(); forget(option.recent); }}><X size={13} aria-hidden="true" /></button>
                  : <span className={styles.optGo} aria-hidden="true"><ArrowUpRight size={14} /></span>}
              </div>; })()}
            </li>;
          })}
        </ul>
        {options.length === 0 && <div className={styles.none}>
          {!index ? (failed ? "The API index could not load. Choose a technology below instead." : "Loading the API index…")
            : <>No API matches “{trimmed}”{filtered ? " with these filters" : ""}.{" "}
              {filtered ? <button type="button" onClick={resetFilters}>Clear filters</button> : filters.mode !== "smart" ? <button type="button" onClick={() => setFilters(value => ({ ...value, mode: "smart" }))}>Try Smart match</button> : "Try fewer letters or another spelling."}</>}
        </div>}
        <p className={styles.keys} aria-hidden="true"><kbd>↑</kbd><kbd>↓</kbd> move <kbd>Enter</kbd> open <kbd>Esc</kbd> close</p>
      </div>}
    </div>

    {/* One row: type chips (the rest in "More"), then what the search found and a way to clear it. */}
    <div className={styles.typeRow}>
      {/* Every API type in one shadcn dropdown (user request 2026-12-06): its icon in the type's colour, its name and count.
          Several can be ticked; the menu stays open while ticking, and each chosen type also shows as a token in the field. */}
      {kindCounts.length > 0 && <DropdownMenu>
        <DropdownMenuTrigger className={styles.kindMenu} data-active={filters.kinds.length ? "" : undefined}
          aria-label={`Filter by API type: ${filters.kinds.length ? filters.kinds.map(kindLabel).join(", ") : "all types"}`}>
          {filters.kinds.length ? <span className={styles.kindStack} aria-hidden="true">{filters.kinds.slice(0, 3).map(k => { const Icon = kindIcon(k); return <i key={k} style={{ "--kind": typeOf.get(k)?.c ?? "#87867f" } as CSSProperties}><Icon size={12} /></i>; })}</span>
            : <ListFilter size={15} aria-hidden="true" />}
          <span>{filters.kinds.length === 1 ? kindLabel(filters.kinds[0]) : filters.kinds.length ? `${filters.kinds.length} API types` : "All API types"}</span>
          <small>{count(kindCounts.length)}</small><ChevronDown size={14} aria-hidden="true" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="start" className={`w-72 ${styles.kindList}`}>
          <DropdownMenuGroup>
            <DropdownMenuLabel>API types</DropdownMenuLabel>
            <DropdownMenuItem closeOnClick data-all="" data-checked={!filters.kinds.length || undefined} onClick={() => setFilters(value => ({ ...value, kinds: [] }))} style={{ "--kind": "#1d4f86" } as CSSProperties}>
              <Layers className={styles.kindIcon} aria-hidden="true" /><span>All API types</span><small>{count(index?.entries.length ?? total)}</small>{!filters.kinds.length && <Check className={styles.kindCheck} aria-hidden="true" />}
            </DropdownMenuItem>
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            {kindCounts.map(({ k, n }) => { const Icon = kindIcon(k); return <DropdownMenuCheckboxItem key={k} checked={filters.kinds.includes(k)} onCheckedChange={() => toggle("kinds", k)}
              style={{ "--kind": typeOf.get(k)?.c ?? "#87867f" } as CSSProperties}>
              <Icon className={styles.kindIcon} aria-hidden="true" /><span>{kindLabel(k)}</span><small>{count(n)}</small>
            </DropdownMenuCheckboxItem>; })}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>}
      <p className={styles.summary} role="status" aria-live="polite">
        {failed ? "Index unavailable" : !result ? "Loading…" : searching
          ? <><b>{count(result.hits.length)}</b> {result.hits.length === 1 ? "API" : "APIs"} · {result.ms < 1 ? "<1" : result.ms.toFixed(1)} ms</>
          : <><Gauge size={13} aria-hidden="true" /><b>{count(index!.entries.length)}</b> APIs</>}
        {(activeCount > 0 || trimmed) && <button type="button" onClick={() => { setQuery(""); setFilters(NO_API_FILTERS); }}><RotateCcw size={12} aria-hidden="true" />Clear all</button>}
      </p>
    </div>

    {/* Filters, in the page (not over it) so the results below change the moment an option is clicked. */}
    {tray && <div id={`${base}-tray`} className={styles.tray} role="region" aria-label="Refine APIs"
      onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); setTray(false); input.current?.focus(); } }}>
      <div className={styles.trayHead}>
        <div className={styles.paneNav} role="tablist" aria-label="Filter groups">
          {PANES.map(item => { const Icon = item.icon, n = paneCount(item.id); return <button type="button" key={item.id} role="tab" id={`${base}-tab-${item.id}`} aria-selected={pane === item.id} aria-controls={`${base}-pane`} onClick={() => setPane(item.id)}>
            <Icon size={15} aria-hidden="true" /><span>{item.label}</span>{n > 0 && <small>{n}</small>}
          </button>; })}
        </div>
        <p className={styles.paneHint}>{pane === "stack" ? "Pick one or more stacks" : pane === "status" ? "How settled should the API be?" : "How names match what you type"}</p>
        {activeCount > 0 && <button type="button" className={styles.footReset} onClick={() => setFilters(NO_API_FILTERS)}><RotateCcw size={13} aria-hidden="true" />Reset</button>}
        <button type="button" className={styles.trayClose} onClick={() => { setTray(false); input.current?.focus(); }} aria-label="Close filters"><X size={15} aria-hidden="true" /></button>
      </div>
      <div id={`${base}-pane`} role="tabpanel" aria-labelledby={`${base}-tab-${pane}`} className={styles.pane} key={pane}>
        {pane === "stack" && <div className={styles.tiles}>{categories.map(category => {
          const look = API_TAB_LOOK[category.id], Icon = look?.icon ?? Layers, on = filters.categories.includes(category.id);
          return <button type="button" key={category.id} data-tone={look?.tone} title={category.label} aria-pressed={on} onClick={() => toggle("categories", category.id)}>
            <span className={styles.tileIcon}><Icon size={16} aria-hidden="true" /></span>
            <span className={styles.tileText}><b>{look?.short ?? category.label}</b><small>{count(categoryApis.get(category.id) ?? 0)} APIs</small></span>
            <span className={styles.tileCheck} aria-hidden="true">{on && <Check size={11} />}</span>
          </button>;
        })}</div>}
        {pane === "status" && <div className={styles.tiles} data-wide="">{Object.entries(API_STATUS_LOOK).filter(([id]) => statusCounts.get(id)).map(([id, look]) => {
          const Icon = look.icon, on = filters.statuses.includes(id);
          return <button type="button" key={id} data-tone={look.tone} aria-pressed={on} onClick={() => toggle("statuses", id)}>
            <span className={styles.tileIcon}><Icon size={16} aria-hidden="true" /></span>
            <span className={styles.tileText}><b>{look.short}</b><small>{STATUS_MEANING[id]} · {count(statusCounts.get(id) ?? 0)}</small></span>
            <span className={styles.tileCheck} aria-hidden="true">{on && <Check size={11} />}</span>
          </button>;
        })}</div>}
        {pane === "match" && <div className={styles.tiles} data-wide="" role="radiogroup" aria-label="Match names">{MODES.map(mode => {
          const Icon = mode.icon, on = filters.mode === mode.id;
          return <button type="button" key={mode.id} data-tone="sand" role="radio" aria-checked={on} onClick={() => setFilters(value => ({ ...value, mode: mode.id }))}>
            <span className={styles.tileIcon}><Icon size={16} aria-hidden="true" /></span>
            <span className={styles.tileText}><b>{mode.label}</b><small>{mode.hint}</small><code>{mode.example}</code></span>
            <span className={styles.tileCheck} data-round="" aria-hidden="true">{on && <Check size={11} />}</span>
          </button>;
        })}</div>}
      </div>
    </div>}

    {/* Live results: as soon as a filter is on or a name is typed, the matches show here and change with every click. */}
    {searching && result && <section className={styles.results} aria-label="Matching APIs">
      <div className={styles.resultsHead}>
        <p key={signature} className={styles.resultsCount}><Zap size={14} aria-hidden="true" /><b>{count(result.hits.length)}</b> {result.hits.length === 1 ? "API matches" : "APIs match"}{result.techs ? <> in <b>{count(result.techs)}</b> {result.techs === 1 ? "technology" : "technologies"}</> : null}</p>
        <small>Updated instantly · {result.ms < 1 ? "<1" : result.ms.toFixed(1)} ms</small>
      </div>
      {result.hits.length ? <ul className={styles.resultGrid} key={signature}>{result.hits.slice(0, limit).map((hit, at) => {
        const type = typeOf.get(hit.kind), Icon = API_KIND_ICON[hit.kind] ?? FileCode2, tech = techById.get(hit.tech), status = hit.status !== "s" ? API_STATUS_LOOK[hit.status] : undefined;
        return <li key={`${hit.tech}-${hit.name}`} style={{ "--i": Math.min(at, 12), "--kind": type?.c ?? "#87867f" } as CSSProperties}>
          <button type="button" onClick={() => pickHit(hit)} aria-label={`${hit.name}, ${type?.label ?? hit.kind} in ${tech?.name ?? hit.tech}${status ? `, ${status.short}` : ""}`}>
            <span className={styles.resultKind}><Icon size={15} aria-hidden="true" /></span>
            <span className={styles.resultText}><code><Highlight text={hit.name} query={trimmed} /></code><small><TechLogo tech={tech} size={13} />{tech?.name ?? hit.tech}<i aria-hidden="true">·</i>{type?.label ?? hit.kind}</small></span>
            {status ? <em className={styles.optStatus} data-tone={status.tone}>{status.short}</em> : <ArrowUpRight size={14} className={styles.resultGo} aria-hidden="true" />}
          </button>
        </li>;
      })}</ul>
        : <p className={styles.resultsEmpty}>No API matches{trimmed ? ` “${trimmed}”` : ""} with these filters. <button type="button" onClick={() => { setFilters(value => ({ ...NO_API_FILTERS, mode: value.mode })); }}>Clear filters</button>{trimmed && <> or <button type="button" onClick={clear}>clear the search</button></>}</p>}
      {result.hits.length > limit && <button type="button" className={styles.resultsMore} onClick={() => setMore({ signature, n: limit + RESULT_PAGE })}>Show {Math.min(RESULT_PAGE, result.hits.length - limit)} more<span>{count(result.hits.length - limit)} left</span></button>}
    </section>}
  </div>;
}
