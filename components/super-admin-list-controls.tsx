"use client";
import { useId, useMemo, useState, type ReactNode } from "react";
import { ListFilter, RotateCcw, Search, X } from "lucide-react";
import { Pager } from "./super-admin-pager";
import styles from "./super-admin-list-controls.module.css";

/*
 * Search, filters and 10-row pages for the Overview's lists (user request 2026-12-02). Each list hands its rows, how to
 * read a row as searchable text, and its filters; the options of each filter come from the rows themselves, most common
 * first, with counts, so a filter never offers a value that would show nothing. Any change of search or filter goes
 * back to page 1; the live 5-second refresh keeps the page you are on.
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
};

export function useListControls<T>(rows: readonly T[], { search, filters = [], noun, size = LIST_PAGE, placeholder }: {
  search: (row: T) => string; filters?: ListFilterDef<T>[]; noun: string; size?: number; placeholder?: string;
}) {
  const base = useId();
  const [query, setQuery] = useState("");
  const [values, setValues] = useState<Record<string, string>>({});
  const [paging, setPaging] = useState({ signature: "", page: 1 });

  const words = useMemo(() => query.trim().toLowerCase().split(/\s+/).filter(Boolean), [query]);
  const filtered = useMemo(() => rows.filter(row => {
    for (const filter of filters) { const want = values[filter.id]; if (want && (filter.value(row) ?? "") !== want) return false; }
    if (!words.length) return true;
    const text = search(row).toLowerCase();
    return words.every(word => text.includes(word));
  // filters and search are read fresh each render; rows, words and values decide the result.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }), [rows, words, values]);
  // Options from the rows that the other filters and the search leave, so each count is what picking it would show.
  const options = useMemo(() => Object.fromEntries(filters.map(filter => {
    const counts = new Map<string, number>();
    for (const row of rows) {
      if (filters.some(other => other.id !== filter.id && values[other.id] && (other.value(row) ?? "") !== values[other.id])) continue;
      if (words.length && !words.every(word => search(row).toLowerCase().includes(word))) continue;
      const value = filter.value(row);
      if (value) counts.set(value, (counts.get(value) ?? 0) + 1);
    }
    const list = [...counts].map(([value, n]) => ({ value, n }));
    list.sort(filter.order ? (a, b) => filter.order!.indexOf(a.value) - filter.order!.indexOf(b.value) : (a, b) => b.n - a.n || a.value.localeCompare(b.value));
    return [filter.id, list.slice(0, 60)];
  // eslint-disable-next-line react-hooks/exhaustive-deps
  })) as Record<string, { value: string; n: number }[]>, [rows, words, values]);

  const signature = `${words.join(" ")}|${JSON.stringify(values)}`;
  const pages = Math.max(1, Math.ceil(filtered.length / size));
  const page = Math.min(paging.signature === signature ? paging.page : 1, pages);
  const offset = (page - 1) * size;
  const shown = filtered.slice(offset, offset + size);
  const active = Boolean(words.length) || Object.values(values).some(Boolean);
  const reset = () => { setQuery(""); setValues({}); };

  const controls: ReactNode = rows.length > 0 && <div className={styles.toolbar} role="search" aria-label={`Search and filter ${noun}`}>
    <label className={styles.search}>
      <Search size={14} aria-hidden="true" />
      <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={placeholder ?? `Search ${noun}…`} aria-label={`Search ${noun}`} />
      {query && <button type="button" onClick={() => setQuery("")} aria-label="Clear search"><X size={13} aria-hidden="true" /></button>}
    </label>
    {filters.map(filter => {
      const list = options[filter.id] ?? [], id = `${base}-${filter.id}`;
      if (!list.length && !values[filter.id]) return null;
      return <label key={filter.id} className={styles.filter} htmlFor={id} data-on={values[filter.id] ? "" : undefined}>
        <ListFilter size={13} aria-hidden="true" /><span>{filter.label}</span>
        <select id={id} value={values[filter.id] ?? ""} onChange={event => setValues(current => ({ ...current, [filter.id]: event.target.value }))}>
          <option value="">All</option>
          {values[filter.id] && !list.some(item => item.value === values[filter.id]) && <option value={values[filter.id]}>{filter.format?.(values[filter.id]) ?? values[filter.id]} (0)</option>}
          {list.map(item => <option key={item.value} value={item.value}>{filter.format?.(item.value) ?? item.value} ({item.n})</option>)}
        </select>
      </label>;
    })}
    <span className={styles.count} aria-live="polite">{active ? <><b>{filtered.length.toLocaleString("en-IN")}</b> of {rows.length.toLocaleString("en-IN")} {noun}</> : <><b>{rows.length.toLocaleString("en-IN")}</b> {noun}</>}</span>
    {active && <button type="button" className={styles.reset} onClick={reset}><RotateCcw size={12} aria-hidden="true" />Reset</button>}
  </div>;

  const pager: ReactNode = rows.length > 0 && (filtered.length
    ? (filtered.length > size ? <div className={styles.pager}><Pager page={page} pages={pages} total={filtered.length} size={size} onPage={next => setPaging({ signature, page: next })} /></div> : null)
    : <p className={styles.none}>No {noun} match{words.length ? ` “${query.trim()}”` : ""}{Object.values(values).some(Boolean) ? " with these filters" : ""}. <button type="button" onClick={reset}>Reset search and filters</button></p>);

  return { shown, offset, filtered, controls, pager, active };
}
