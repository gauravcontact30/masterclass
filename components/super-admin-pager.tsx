"use client";
import { useId, useState, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, CornerDownLeft } from "lucide-react";
import styles from "./super-admin-pager.module.css";

/** Rows per page in the admin tables. */
export const PAGE_SIZE = 5;

/**
 * "Showing 1–5 of 39" with numbered pages (1-based). Its own module (no Select, no table) so the public landing comparisons
 * can page without pulling the admin table and Base UI Select into the landing bundle. With five or more pages it adds
 * First / Last, with eight or more a "Go to page" box; ← → Home End work while focus is in the pager.
 */
export function Pager({ page, pages, total, onPage, size = PAGE_SIZE }: { page: number; pages: number; total: number; onPage: (page: number) => void; size?: number }) {
  const goId = useId(); const [go, setGo] = useState("");
  if (!total) return null;
  const to = (next: number) => { const clamped = Math.min(Math.max(next, 1), pages); if (clamped !== page) onPage(clamped); };
  const numbers = [...new Set([1, pages, page - 1, page, page + 1].filter(n => n >= 1 && n <= pages))].sort((a, b) => a - b);
  const keys = (event: KeyboardEvent<HTMLElement>) => {
    if ((event.target as HTMLElement).tagName === "INPUT") return;
    const next = event.key === "ArrowLeft" ? page - 1 : event.key === "ArrowRight" ? page + 1 : event.key === "Home" ? 1 : event.key === "End" ? pages : null;
    if (next !== null) { event.preventDefault(); to(next); }
  };
  return <nav className={styles.pager} aria-label="Pages" onKeyDown={keys}>
    <span aria-live="polite">Showing {(page - 1) * size + 1}–{Math.min(total, page * size)} of {total}</span>
    <div>
      {pages >= 5 && <button type="button" disabled={page <= 1} onClick={() => to(1)} aria-label="First page" title="First page"><ChevronsLeft size={14} /></button>}
      <button type="button" disabled={page <= 1} onClick={() => to(page - 1)} aria-label="Previous page" title="Previous page"><ChevronLeft size={14} /></button>
      {numbers.map((n, i) => <span key={n} className={styles.pageGroup}>{i > 0 && n - numbers[i - 1] > 1 && <span className={styles.gap}>…</span>}
        <button type="button" aria-current={n === page ? "page" : undefined} onClick={() => to(n)}>{n}</button></span>)}
      <button type="button" disabled={page >= pages} onClick={() => to(page + 1)} aria-label="Next page" title="Next page"><ChevronRight size={14} /></button>
      {pages >= 5 && <button type="button" disabled={page >= pages} onClick={() => to(pages)} aria-label="Last page" title="Last page"><ChevronsRight size={14} /></button>}
      {pages >= 8 && <form className={styles.go} onSubmit={event => { event.preventDefault(); const n = Number(go); if (Number.isInteger(n) && n >= 1) to(n); setGo(""); }}>
        <label htmlFor={goId}>Go to</label>
        <input id={goId} type="number" inputMode="numeric" min={1} max={pages} value={go} placeholder={String(page)} onChange={event => setGo(event.target.value)} aria-label={`Go to page (1 to ${pages})`} />
        <button type="submit" disabled={!go} aria-label="Go to page"><CornerDownLeft size={13} /></button>
      </form>}
    </div>
  </nav>;
}
