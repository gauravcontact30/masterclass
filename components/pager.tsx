"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, CornerDownLeft } from "lucide-react";
import styles from "./pager.module.css";

/**
 * The pages to draw: all of them while they fit, otherwise the first, the last,
 * the current and its neighbours, with a gap standing in for each run skipped.
 * A row of thirteen numbered buttons is not navigation, it is a wall.
 */
export function pageWindow(page: number, pages: number): (number | "gap")[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, index) => index);
  const near = new Set([0, pages - 1, page, page - 1, page + 1]);
  // Keep the row a constant width: near an end, spend the freed slots there.
  if (page <= 2) [1, 2, 3].forEach(index => near.add(index));
  if (page >= pages - 3) [pages - 2, pages - 3, pages - 4].forEach(index => near.add(index));
  const shown = [...near].filter(index => index >= 0 && index < pages).sort((a, b) => a - b);
  return shown.flatMap((index, position) =>
    position && index - shown[position - 1] > 1 ? ["gap" as const, index] : [index]);
}

/** Show First / Last buttons from this many pages, and the "Go to page" box from GO_FROM pages. */
const ENDS_FROM = 5, GO_FROM = 8;

/**
 * One pager for the whole app (pages are 0-based). Previous / next and numbered pages always; with many pages also
 * First / Last and a "Go to page" box. ← and → move a page while focus is in the pager, Home and End go to the ends.
 * Optional: `total` and `size` add "Showing 13–24 of 118 <noun>", and `sizes` with `onSize` a per-page picker.
 * Callers that pass none of the options get the same pager as before, plus the controls for long lists.
 */
export function Pager({ page, pages, onPage, label, total, size, sizes, onSize, noun = "items" }: {
  page: number; pages: number; onPage: (page: number) => void; label: string;
  total?: number; size?: number; sizes?: number[]; onSize?: (size: number) => void; noun?: string;
}) {
  const goId = useId();
  const [go, setGo] = useState("");
  const last = Math.max(0, pages - 1);
  const to = (next: number) => { const clamped = Math.min(Math.max(next, 0), last); if (clamped !== page) onPage(clamped); };
  const status = total !== undefined && size ? total ? `Showing ${page * size + 1}–${Math.min(total, (page + 1) * size)} of ${total} ${noun}` : `No ${noun}` : null;
  const picker = sizes && onSize && size && total !== undefined && total > Math.min(...sizes);
  if (pages <= 1 && !status) return null;
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).tagName === "INPUT" || (event.target as HTMLElement).tagName === "SELECT") return;
    const next = event.key === "ArrowLeft" ? page - 1 : event.key === "ArrowRight" ? page + 1 : event.key === "Home" ? 0 : event.key === "End" ? last : null;
    if (next === null) return;
    event.preventDefault(); to(next);
  };
  const submit = () => { const wanted = Number(go); if (Number.isInteger(wanted) && wanted >= 1) to(wanted - 1); setGo(""); };
  return <nav className={`${styles.pager} ${status || picker ? styles.pagerBar : ""}`} aria-label={label} onKeyDown={keys}>
    {status && <span className={styles.pagerStatus} aria-live="polite">{status}</span>}
    {pages > 1 && <div className={styles.pagerControls}>
      {pages >= ENDS_FROM && <button type="button" className={styles.pagerStep} disabled={page === 0} onClick={() => to(0)} aria-label="First page" title="First page">
        <ChevronsLeft size={15} aria-hidden="true" />
      </button>}
      <button type="button" className={styles.pagerStep} disabled={page === 0} onClick={() => to(page - 1)} aria-label="Previous page" title="Previous page">
        <ChevronLeft size={15} aria-hidden="true" />
      </button>
      <div className={styles.pagerPages}>
        {pageWindow(page, pages).map((index, position) => index === "gap"
          ? <span key={`gap-${position}`} className={styles.pagerGap} aria-hidden="true">…</span>
          : <button key={index} type="button" className={styles.pagerPage}
              aria-label={`Page ${index + 1}`} aria-current={index === page ? "page" : undefined} onClick={() => to(index)}>{index + 1}</button>)}
      </div>
      <button type="button" className={styles.pagerStep} disabled={page >= last} onClick={() => to(page + 1)} aria-label="Next page" title="Next page">
        <ChevronRight size={15} aria-hidden="true" />
      </button>
      {pages >= ENDS_FROM && <button type="button" className={styles.pagerStep} disabled={page >= last} onClick={() => to(last)} aria-label="Last page" title="Last page">
        <ChevronsRight size={15} aria-hidden="true" />
      </button>}
      {pages >= GO_FROM && <form className={styles.pagerGo} onSubmit={event => { event.preventDefault(); submit(); }}>
        <label htmlFor={goId}>Go to</label>
        <input id={goId} type="number" inputMode="numeric" min={1} max={pages} value={go} placeholder={String(page + 1)} onChange={event => setGo(event.target.value)} aria-label={`Go to page (1 to ${pages})`} />
        <button type="submit" className={styles.pagerStep} aria-label="Go to page" disabled={!go}><CornerDownLeft size={14} aria-hidden="true" /></button>
      </form>}
    </div>}
    {picker && <label className={styles.pagerSize}>
      <span>Per page</span>
      <select value={size} onChange={event => onSize!(Number(event.target.value))}>{sizes!.map(option => <option key={option} value={option}>{option}</option>)}</select>
    </label>}
  </nav>;
}

/** Page state for a client-side list: clamps the page when the list shrinks, and slices the rows. */
export function paged<T>(rows: T[], page: number, size: number) {
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const safe = Math.min(Math.max(page, 0), pages - 1);
  return { page: safe, pages, rows: rows.slice(safe * size, (safe + 1) * size), from: rows.length ? safe * size + 1 : 0, to: Math.min(rows.length, (safe + 1) * size) };
}
