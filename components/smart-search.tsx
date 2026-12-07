"use client";
import type React from "react";
import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type CSSProperties, type ElementType, type InputHTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { createPortal } from "react-dom";
import { Clock3, CornerDownLeft, Search, Sparkles, X, type LucideIcon } from "lucide-react";
import styles from "./smart-search.module.css";

/**
 * The search box used everywhere in the app (user request 2026-12-04: "advance suggestion search with clear search and
 * filters in icon style for every place where search input is"). A drop-in for `<input type="search">`: the page keeps
 * its own value and onChange, and gets
 *   - suggestions while typing, from the page's own items (`suggestions`), best match first, matched letters marked;
 *   - the reader's recent searches for this box when it is empty (kept in this browser only, never sent anywhere);
 *   - arrow keys, Enter and Escape on the list (an ARIA combobox), and a clear button.
 * `filters` adds a row of icon chips under the box (SearchFilterChips), for pages whose filters are a few toggles.
 */
/** `icon` and `color` mark what the suggestion is (an API kind, say): the icon is drawn in a chip tinted with the colour. */
export type SearchSuggestion = { value: string; label?: string; detail?: string; group?: string; icon?: LucideIcon; color?: string };

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> & {
  /** "search" by default; "text" where the page's box was a plain text field. */
  type?: "search" | "text";
  value: string;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Called with the new text, for pages that keep a plain setter. */
  onValueChange?: (value: string) => void;
  suggestions?: readonly (string | SearchSuggestion)[];
  /** Called after a suggestion is chosen (the value has already been set). */
  onPick?: (suggestion: SearchSuggestion) => void;
  /** Where this box's recent searches are kept; defaults to its label. "" turns history off. */
  historyKey?: string;
  /** Classes for the wrapper (positioning) and the clear button, when a page styles its own. */
  wrapperClassName?: string;
  /** Shows the magnifier inside the box, for pages whose box has no icon of its own. */
  icon?: boolean;
  filters?: ReactNode;
  max?: number;
  /** The page's own input component (`Input`, `InputGroupInput`), so its styling stays; a plain input by default. */
  as?: ElementType;
  /** False where the page already draws its own clear button. */
  clearable?: boolean;
  ref?: Ref<HTMLInputElement>;
};

const HISTORY_PREFIX = "smart-search:";
const readHistory = (key: string): string[] => {
  if (!key || typeof window === "undefined") return [];
  try { const stored = JSON.parse(window.localStorage.getItem(HISTORY_PREFIX + key) ?? "[]"); return Array.isArray(stored) ? stored.filter((item): item is string => typeof item === "string").slice(0, 6) : []; } catch { return []; }
};
const writeHistory = (key: string, value: string) => {
  const text = value.trim(); if (!key || text.length < 2 || typeof window === "undefined") return;
  try { window.localStorage.setItem(HISTORY_PREFIX + key, JSON.stringify([text, ...readHistory(key).filter(item => item.toLowerCase() !== text.toLowerCase())].slice(0, 6))); } catch {}
};

/** How well `text` matches `query`: 3 starts with it, 2 a word starts with it, 1 contains it, 0.5 has its letters in order; 0 no match. */
export function matchScore(text: string, query: string): number {
  const haystack = text.toLowerCase(), needle = query.trim().toLowerCase();
  if (!needle) return 0;
  if (haystack.startsWith(needle)) return 3;
  if (new RegExp(`(^|[^a-z0-9])${needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`).test(haystack)) return 2;
  if (haystack.includes(needle)) return 1;
  let at = 0; for (const char of haystack) if (char === needle[at]) at++;
  return at === needle.length && needle.length > 2 ? 0.5 : 0;
}

/** The suggestions for a query, best first, at most `max`. */
export function rankSuggestions(items: readonly (string | SearchSuggestion)[], query: string, max = 8): SearchSuggestion[] {
  const seen = new Set<string>();
  return items.map(item => typeof item === "string" ? { value: item } : item)
    .map((item, index) => ({ item, index, score: Math.max(matchScore(item.label ?? item.value, query), matchScore(item.value, query) - 0.1) }))
    .filter(({ score, item }) => score > 0 && item.value.toLowerCase() !== query.trim().toLowerCase())
    .sort((a, b) => b.score - a.score || (a.item.label ?? a.item.value).length - (b.item.label ?? b.item.value).length || a.index - b.index)
    .filter(({ item }) => !seen.has(item.value) && Boolean(seen.add(item.value)))
    .slice(0, max).map(({ item }) => item);
}

function Marked({ text, query }: { text: string; query: string }) {
  const at = text.toLowerCase().indexOf(query.trim().toLowerCase());
  if (!query.trim() || at < 0) return <>{text}</>;
  const end = at + query.trim().length;
  return <>{text.slice(0, at)}<mark>{text.slice(at, end)}</mark>{text.slice(end)}</>;
}

export function SmartSearch({ value, onChange, onValueChange, suggestions = [], onPick, historyKey, wrapperClassName, icon = false, filters, max = 8, className, onKeyDown, onFocus, onBlur, as: Field = "input", clearable = true, ref, type = "search", ...input }: Props) {
  const id = useId();
  const field = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [history, setHistory] = useState<string[]>([]);
  const [box, setBox] = useState<{ top: number; left: number; width: number } | null>(null);
  const key = historyKey ?? String(input["aria-label"] ?? input.placeholder ?? "");
  const query = value ?? "";

  const ranked = useMemo<(SearchSuggestion & { recent?: boolean })[]>(() => query.trim()
    ? rankSuggestions(suggestions, query, max)
    : [...history.map(item => {
      // A recent search keeps the icon of the item it names, so "useState" still reads as a hook.
      const known = suggestions.find(entry => typeof entry !== "string" && entry.value === item) as SearchSuggestion | undefined;
      return { value: item, recent: true, icon: known?.icon ?? Clock3, color: known?.color, detail: known?.detail, group: "Recent searches" };
    }),
      // Nothing typed yet: a few of the page's own items to start from.
      ...suggestions.slice(0, Math.max(0, 5 - history.length)).map(item => ({ ...(typeof item === "string" ? { value: item } : item), group: "Try searching" }))], [suggestions, query, history, max]);
  // A suggestion is listed once, even when a page offers the same text twice (a question both solved and most important).
  const options = useMemo(() => ranked.filter((option, i) => ranked.findIndex(other => other.value === option.value && !other.recent === !option.recent) === i), [ranked]);
  const shown = open && options.length > 0;

  const set = (next: string) => {
    if (field.current) field.current.value = next;
    const target = field.current ?? ({ value: next } as HTMLInputElement);
    onChange?.({ target, currentTarget: target } as ChangeEvent<HTMLInputElement>);
    onValueChange?.(next);
  };
  const place = () => {
    const rect = field.current?.getBoundingClientRect(); if (!rect) return;
    setBox({ top: rect.bottom + 6, left: rect.left, width: Math.max(rect.width, 240) });
  };
  const show = () => { setHistory(readHistory(key)); place(); setOpen(true); };
  const pick = (option: SearchSuggestion) => { set(option.value); writeHistory(key, option.value); setOpen(false); setActive(-1); onPick?.(option); field.current?.focus(); };

  useEffect(() => {
    if (!open) return;
    const follow = () => place();
    window.addEventListener("resize", follow); window.addEventListener("scroll", follow, true);
    return () => { window.removeEventListener("resize", follow); window.removeEventListener("scroll", follow, true); };
  }, [open]);

  const keys = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented) return;
    if (event.key === "ArrowDown") { event.preventDefault(); if (!open) show(); setActive(at => Math.min(options.length - 1, at + 1)); }
    else if (event.key === "ArrowUp") { event.preventDefault(); setActive(at => Math.max(-1, at - 1)); }
    else if (event.key === "Enter") { if (shown && active >= 0) { event.preventDefault(); pick(options[active]); } else { writeHistory(key, query); setOpen(false); } }
    else if (event.key === "Escape") { if (shown) { event.preventDefault(); setOpen(false); setActive(-1); } else if (query) { event.preventDefault(); set(""); } }
  };

  const listId = `${id}-list`;
  return <>
    <span className={`${styles.wrap} ${wrapperClassName ?? ""}`} data-icon={icon ? "" : undefined}>
      {icon && <Search size={15} className={styles.lead} aria-hidden="true" />}
      <Field ref={(node: HTMLInputElement | null) => { field.current = node; if (typeof ref === "function") ref(node); else if (ref) (ref as { current: HTMLInputElement | null }).current = node; }} {...input} type={type} aria-autocomplete="list" aria-controls={shown ? listId : undefined}
        aria-activedescendant={shown && active >= 0 ? `${id}-${active}` : undefined} autoComplete="off" className={`${styles.input} ${className ?? ""}`} value={query}
        onChange={(event: ChangeEvent<HTMLInputElement>) => { onChange?.(event); onValueChange?.(event.target.value); setActive(-1); if (!open) show(); }}
        onFocus={(event: React.FocusEvent<HTMLInputElement>) => { onFocus?.(event); show(); }}
        onBlur={(event: React.FocusEvent<HTMLInputElement>) => { onBlur?.(event); writeHistory(key, event.target.value); window.setTimeout(() => setOpen(false), 120); }}
        onKeyDown={keys} />
      {query && clearable && <button type="button" className={styles.clear} aria-label="Clear search text" title="Clear search (Esc)" onMouseDown={event => event.preventDefault()} onClick={() => { set(""); field.current?.focus(); }}><X size={13} strokeWidth={2.6} aria-hidden="true" /></button>}
    </span>
    {filters}
    {shown && box && typeof document !== "undefined" && createPortal(
      <div id={listId} role="listbox" aria-label="Search suggestions" className={styles.list} style={{ top: box.top, left: box.left, width: box.width } as CSSProperties} onMouseDown={event => event.preventDefault()}>
        {options.map((option, index) => {
          const Icon = option.icon ?? (option.recent ? Clock3 : query ? Search : Sparkles);
          const header = option.group && option.group !== options[index - 1]?.group ? option.group : undefined;
          return <div key={`${option.recent ? "r" : "s"}-${option.value}`}>
            {header && <p className={styles.group} aria-hidden="true">{option.recent ? <Clock3 size={12} /> : query ? <Search size={12} /> : <Sparkles size={12} />}{header}</p>}
            <div id={`${id}-${index}`} role="option" aria-selected={index === active} className={styles.option} onMouseEnter={() => setActive(index)} onClick={() => pick(option)}>
              <span className={styles.optIcon} data-tint={option.color ? "" : undefined} style={option.color ? { "--tint": option.color } as CSSProperties : undefined}><Icon size={14} aria-hidden="true" /></span>
              <span className={styles.text}><Marked text={option.label ?? option.value} query={query} />{option.detail && <small>{option.detail}</small>}</span>
              {index === active && <CornerDownLeft size={12} className={styles.enter} aria-hidden="true" />}
            </div>
          </div>;
        })}
        <p className={styles.hint} aria-hidden="true">↑ ↓ to move · Enter to choose · Esc to close</p>
      </div>, document.body)}
  </>;
}

/** A row of icon filter chips (user request 2026-12-04: "filters in icon style"). Each chip is a toggle button. */
export type FilterChip = { id: string; label: string; icon?: LucideIcon | ReactNode; color?: string; count?: number; active: boolean; onToggle: () => void };

export function SearchFilterChips({ chips, label, className }: { chips: FilterChip[]; label: string; className?: string }) {
  if (!chips.length) return null;
  return <div className={`${styles.chips} ${className ?? ""}`} role="group" aria-label={label}>
    {chips.map(chip => {
      const Icon = chip.icon;
      const glyph = typeof Icon === "function" || (typeof Icon === "object" && Icon !== null && "render" in Icon) ? (() => { const Lucide = Icon as LucideIcon; return <Lucide size={13} aria-hidden="true" />; })() : Icon as ReactNode;
      return <button key={chip.id} type="button" className={styles.chip} aria-pressed={chip.active} title={chip.count === undefined ? chip.label : `${chip.label}: ${chip.count}`} onClick={chip.onToggle}
        style={chip.color ? { "--chip": chip.color } as CSSProperties : undefined}>
        {glyph && <span className={styles.chipIcon}>{glyph}</span>}<span>{chip.label}</span>{chip.count !== undefined && <small>{chip.count}</small>}
      </button>;
    })}
  </div>;
}
