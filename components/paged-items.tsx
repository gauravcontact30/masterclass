"use client";
import { useDeferredValue, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { FilterX, Search, X } from "lucide-react";
import { Pager } from "./pager";
import styles from "./paged-items.module.css";
import { SmartSearch } from "./smart-search";

/*
 * Pagination, search and group filters for the long public lists (workflow blueprints, a vocabulary group's words,
 * an API package's identifiers, interview question sets), user request 2026-11-28.
 *
 * Crawl-safe: the server still renders every item, and items off the current page carry the `hidden` attribute instead
 * of being left out, so each link and answer stays in the HTML for search engines and AI crawlers. Only the visible
 * page changes. A #fragment that points inside an item (a word, a question) opens the page that holds it.
 */
export type PagedItem = {
  key: string;
  /** The item's content, rendered on the server. It goes inside `itemAs` (an <li>, a <tr>, …). */
  node: ReactNode;
  /** The words search matches against (title, summary, …). */
  text: string;
  /** Shown as a filter chip when `groups` is on. */
  group?: string;
  /** The item element's own id, so #fragments keep working. */
  id?: string;
};
type Tag = "ul" | "ol" | "div" | "section";
type ItemTag = "li" | "div" | "article";

export function PagedItems({ items, label, noun = "items", pageSize = 12, sizes = [12, 24, 48], as = "ul", itemAs = "li", className, itemClassName,
  search = true, groups = false, groupNotes, placeholder, table }: {
  items: PagedItem[]; label: string; noun?: string; pageSize?: number; sizes?: number[]; as?: Tag; itemAs?: ItemTag; className?: string; itemClassName?: string;
  search?: boolean; groups?: boolean; placeholder?: string;
  /** A line about each group, shown while that group is chosen. */
  groupNotes?: Record<string, string>;
  /** Render the items as table rows: `head` is the <thead>, the wrapper gets `className`. */
  table?: { head: ReactNode; className?: string };
}) {
  const [query, setQuery] = useState(""); const deferred = useDeferredValue(query);
  const [group, setGroup] = useState(""); const [page, setPage] = useState(0); const [size, setSize] = useState(pageSize);
  const top = useRef<HTMLDivElement>(null);
  const groupNames = useMemo(() => groups ? [...new Set(items.map(item => item.group).filter((g): g is string => Boolean(g)))] : [], [groups, items]);
  const matching = useMemo(() => {
    const terms = deferred.toLowerCase().split(/\s+/).filter(Boolean);
    return items.map((item, index) => ({ item, index })).filter(({ item }) => (!group || item.group === group) && terms.every(term => item.text.toLowerCase().includes(term)));
  }, [items, group, deferred]);
  const pages = Math.max(1, Math.ceil(matching.length / size)); const safe = Math.min(page, pages - 1);
  const visible = useMemo(() => new Set(matching.slice(safe * size, (safe + 1) * size).map(row => row.index)), [matching, safe, size]);
  const filtered = Boolean(query || group);
  const reset = () => { setQuery(""); setGroup(""); setPage(0); };
  const go = (next: number) => { setPage(next); top.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  // A link to something on another page of the list (#word, #question) opens that page, then scrolls to it.
  useEffect(() => {
    const open = () => {
      const hash = decodeURIComponent(window.location.hash.slice(1)); if (!hash) return;
      const target = document.getElementById(hash); const holder = target?.closest<HTMLElement>("[data-paged-index]");
      if (!target || !holder || holder.closest("[data-paged-list]") !== top.current?.querySelector("[data-paged-list]")) return;
      const index = Number(holder.dataset.pagedIndex);
      setQuery(""); setGroup(""); setPage(Math.floor(index / size));
      requestAnimationFrame(() => target.scrollIntoView({ block: "start" }));
    };
    open(); window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, [size]);

  const Item = table ? "tr" : itemAs;
  const rows = items.map((item, index) => <Item key={item.key} id={item.id} className={itemClassName} data-paged-index={index} hidden={!visible.has(index) || undefined}>{item.node}</Item>);
  const List = as;
  return <div ref={top} className={styles.wrap}>
    {(search || groupNames.length > 1) && <div className={styles.toolbar}>
      {search && <label className={styles.search}>
        <Search size={16} aria-hidden="true" />
        <SmartSearch clearable={false} value={query} placeholder={placeholder ?? `Search ${items.length} ${noun}`} aria-label={placeholder ?? `Search ${noun}`}
          onChange={event => { setQuery(event.target.value); setPage(0); }} onKeyDown={event => { if (event.key === "Escape" && query) { event.preventDefault(); setQuery(""); } }} />
        {query && <button type="button" onClick={() => { setQuery(""); setPage(0); }} aria-label="Clear search"><X size={15} aria-hidden="true" /></button>}
      </label>}
      {groupNames.length > 1 && <div className={styles.chips} role="group" aria-label="Filter by group">
        <button type="button" aria-pressed={!group} onClick={() => { setGroup(""); setPage(0); }}>All <small>{items.length}</small></button>
        {groupNames.map(name => <button key={name} type="button" aria-pressed={group === name} onClick={() => { setGroup(name); setPage(0); }}>{name} <small>{items.filter(item => item.group === name).length}</small></button>)}
      </div>}
      {filtered && <button type="button" className={styles.clearAll} onClick={reset}><FilterX size={15} aria-hidden="true" />Clear</button>}
    </div>}
    {group && groupNotes?.[group] && <p className={styles.note}>{groupNotes[group]}</p>}
    {matching.length === 0 && <p className={styles.empty} role="status">No {noun} match{query ? <> <q>{query}</q></> : null}. <button type="button" onClick={reset}>Show all {items.length}</button></p>}
    {table
      ? <div className={table.className}><table>{table.head}<tbody data-paged-list="">{rows}</tbody></table></div>
      : <List className={className} data-paged-list="" aria-label={label}>{rows}</List>}
    {matching.length > 0 && <Pager page={safe} pages={pages} onPage={go} label={`${label} pages`} total={matching.length} size={size} noun={noun}
      sizes={sizes} onSize={next => { setSize(next); setPage(0); }} />}
  </div>;
}
