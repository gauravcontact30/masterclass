"use client";
import { useMemo, useState, type ReactNode } from "react";
import { Compass, Globe2, Layers, ListFilter, MonitorSmartphone, PlusCircle, RotateCcw, Search, Timer, UserRound, X, type LucideIcon } from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList, CommandSeparator } from "./ui/command";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./ui/input-group";
import { Popover, PopoverContent, PopoverTrigger } from "./ui/popover";
import { Separator } from "./ui/separator";
import { Pager } from "./super-admin-pager";
import styles from "./super-admin-list-controls.module.css";
import { SmartSearch } from "./smart-search";

/*
 * Search, filters and 10-row pages for the Overview's lists (user requests 2026-12-02), built from shadcn/ui: an
 * InputGroup search with a clear button, and one "faceted filter" per field (a dashed outline Button opening a Popover
 * with a searchable Command list; pick several values, each with its count; the picks show as Badges on the button).
 * The options come from the rows, counted against the search and the other filters, so a value never leads to an empty
 * list. Any change goes back to page 1; the live 5-second refresh keeps the page you are on.
 */
export const LIST_PAGE = 10;

export type ListFilterDef<T> = {
  id: string; label: string;
  /** The row's value for this filter (null: not reported). */
  value: (row: T) => string | null | undefined;
  /** How a value reads in the menu (a country code as its name, for instance). */
  format?: (value: string) => string;
  /** Fixed options in this order instead of the most common first. */
  order?: string[];
  icon?: LucideIcon;
};

/** A sensible icon per common filter id; anything else gets the generic filter icon. */
const ICONS: Record<string, LucideIcon> = {
  country: Globe2, device: MonitorSmartphone, source: Compass, who: UserRound, account: UserRound, visitor: UserRound,
  tier: Timer, time: Timer, category: Layers, kind: Layers, section: Layers, group: Layers,
};

function FacetedFilter<T>({ filter, options, selected, onChange }: { filter: ListFilterDef<T>; options: { value: string; n: number }[]; selected: string[]; onChange: (next: string[]) => void }) {
  const Icon = filter.icon ?? ICONS[filter.id] ?? ListFilter;
  const label = (value: string) => filter.format?.(value) ?? value;
  const toggle = (value: string) => onChange(selected.includes(value) ? selected.filter(item => item !== value) : [...selected, value]);
  // A picked value stays listed (with no rows) so it can be turned off after other filters change.
  const list = [...options, ...selected.filter(value => !options.some(option => option.value === value)).map(value => ({ value, n: 0 }))];
  return <Popover>
    <PopoverTrigger render={<Button variant="outline" size="sm" className={styles.facet} data-active={selected.length ? "" : undefined} />} aria-label={`Filter by ${filter.label}${selected.length ? `: ${selected.map(label).join(", ")}` : ""}`}>
      {selected.length ? <Icon className={styles.facetIcon} aria-hidden="true" /> : <PlusCircle className={styles.facetIcon} aria-hidden="true" />}
      <span>{filter.label}</span>
      {selected.length > 0 && <>
        <Separator orientation="vertical" className={styles.facetRule} />
        {selected.length > 2
          ? <Badge variant="secondary" className={styles.facetBadge}>{selected.length} selected</Badge>
          : selected.map(value => <Badge key={value} variant="secondary" className={styles.facetBadge}>{label(value)}</Badge>)}
      </>}
    </PopoverTrigger>
    <PopoverContent align="start" sideOffset={6} className={styles.facetMenu}>
      <Command>
        <CommandInput placeholder={filter.label} aria-label={`Search ${filter.label} options`} />
        <CommandList>
          <CommandEmpty>No {filter.label.toLowerCase()} found.</CommandEmpty>
          <CommandGroup>
            {list.map(option => {
              const on = selected.includes(option.value);
              return <CommandItem key={option.value} value={`${label(option.value)} ${option.value}`} onSelect={() => toggle(option.value)} data-checked={on}>
                <span className={styles.check} data-on={on ? "" : undefined} aria-hidden="true" />
                <span className={styles.optionLabel}>{label(option.value)}</span>
                <span className={styles.optionCount}>{option.n.toLocaleString("en-IN")}</span>
              </CommandItem>;
            })}
          </CommandGroup>
          {selected.length > 0 && <>
            <CommandSeparator />
            <CommandGroup><CommandItem value="__clear__" onSelect={() => onChange([])} className={styles.clearItem}>Clear {filter.label.toLowerCase()}</CommandItem></CommandGroup>
          </>}
        </CommandList>
      </Command>
    </PopoverContent>
  </Popover>;
}

export function useListControls<T>(rows: readonly T[], { search, filters = [], noun, size = LIST_PAGE, placeholder }: {
  search: (row: T) => string; filters?: ListFilterDef<T>[]; noun: string; size?: number; placeholder?: string;
}) {
  const [query, setQuery] = useState("");
  const [values, setValues] = useState<Record<string, string[]>>({});
  const [paging, setPaging] = useState({ signature: "", page: 1 });

  const words = useMemo(() => query.trim().toLowerCase().split(/\s+/).filter(Boolean), [query]);
  const passes = (row: T, skip?: string) => {
    for (const filter of filters) {
      const want = values[filter.id];
      if (filter.id !== skip && want?.length && !want.includes(filter.value(row) ?? "")) return false;
    }
    return !words.length || words.every(word => search(row).toLowerCase().includes(word));
  };
  // filters and search are read fresh each render; rows, words and values decide the result.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const filtered = useMemo(() => rows.filter(row => passes(row)), [rows, words, values]);
  // Each filter's options are counted from the rows the search and the other filters leave.
  const options = useMemo(() => Object.fromEntries(filters.map(filter => {
    const counts = new Map<string, number>();
    for (const row of rows) {
      if (!passes(row, filter.id)) continue;
      const value = filter.value(row);
      if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    const list = [...counts].map(([value, n]) => ({ value, n }));
    list.sort(filter.order ? (a, b) => filter.order!.indexOf(a.value) - filter.order!.indexOf(b.value) : (a, b) => b.n - a.n || a.value.localeCompare(b.value));
    return [filter.id, list.slice(0, 100)];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  })) as Record<string, { value: string; n: number }[]>, [rows, words, values]);

  const signature = `${words.join(" ")}|${JSON.stringify(values)}`;
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const page = Math.min(paging.signature === signature ? paging.page : 1, pages);
  const offset = (page - 1) * size;
  const shown = filtered.slice(offset, offset + size);
  const picked = Object.values(values).some(list => list.length);
  const active = Boolean(words.length) || picked;
  const reset = () => { setQuery(""); setValues({}); };

  const controls: ReactNode = rows.length > 0 && <div className={styles.toolbar} role="search" aria-label={`Search and filter ${noun}`}>
    <InputGroup className={styles.search}>
      <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
      <SmartSearch as={InputGroupInput} clearable={false} value={query} onChange={event => setQuery(event.target.value)} placeholder={placeholder ?? `Search ${noun}…`} aria-label={`Search ${noun}`} />
      {query && <InputGroupAddon align="inline-end"><InputGroupButton size="icon-xs" onClick={() => setQuery("")} aria-label="Clear search"><X /></InputGroupButton></InputGroupAddon>}
    </InputGroup>
    <div className={styles.facets}>
      {filters.map(filter => (options[filter.id]?.length || values[filter.id]?.length)
        ? <FacetedFilter key={filter.id} filter={filter} options={options[filter.id] ?? []} selected={values[filter.id] ?? []} onChange={next => setValues(current => ({ ...current, [filter.id]: next }))} />
        : null)}
      {active && <Button variant="ghost" size="sm" onClick={reset} className={styles.reset}><RotateCcw aria-hidden="true" />Reset</Button>}
    </div>
    <Badge variant="outline" className={styles.count} aria-live="polite">
      {active ? <><b>{filtered.length.toLocaleString("en-IN")}</b> of {rows.length.toLocaleString("en-IN")} {noun}</> : <><b>{rows.length.toLocaleString("en-IN")}</b> {noun}</>}
    </Badge>
  </div>;

  const pager: ReactNode = rows.length > 0 && (filtered.length
    ? (filtered.length > size ? <div className={styles.pager}><Pager page={page} pages={pages} total={filtered.length} size={size} onPage={next => setPaging({ signature, page: next })} /></div> : null)
    : <div className={styles.none}>
      <span className={styles.noneIcon} aria-hidden="true"><Search /></span>
      <div><b>No {noun} match</b><p>{words.length ? `Nothing matches “${query.trim()}”` : "Nothing matches"}{picked ? " with these filters" : ""}.</p></div>
      <Button variant="outline" size="sm" onClick={reset}><RotateCcw aria-hidden="true" />Reset search and filters</Button>
    </div>);

  return { shown, offset, filtered, controls, pager, active };
}
