"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import styles from "./subject-notes.module.css";

/**
 * A notes page's section bar (board Topic Notes and Tech Notes), paged (user request 2026-12-09: no button cropped, none wrapped onto a second line).
 * A hidden copy of the row measures every button; they are grouped into pages that fit the bar's width, with arrows
 * and a page count when more than one page is needed. The page follows the section being read unless the reader
 * turned it by hand.
 */
const ARROWS = 2 * 34 + 2 * 4 + 44;
export function JumpNav({ items, active, onJump, label, prevLabel, nextLabel, prefix }: { prefix: string; items: { id: string; label: string }[]; active: string; onJump: (id: string) => void; label: string; prevLabel: string; nextLabel: string }) {
  const bar = useRef<HTMLElement>(null), ruler = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<number[][]>(() => [items.map((_, i) => i)]);
  const [pinned, setPinned] = useState<{ page: number; active: string } | null>(null);
  useEffect(() => {
    const el = bar.current, row = ruler.current; if (!el || !row || typeof ResizeObserver === "undefined") return;
    const measure = () => {
      const style = getComputedStyle(el), room = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
      const widths = [...row.children].map(child => (child as HTMLElement).getBoundingClientRect().width);
      const total = widths.reduce((sum, w) => sum + w + 4, -4);
      if (total <= room) { setPages(prev => prev.length === 1 && prev[0].length === items.length ? prev : [items.map((_, i) => i)]); return; }
      const next: number[][] = []; let current: number[] = [], used = 0;
      widths.forEach((w, i) => { const add = (current.length ? 4 : 0) + w; if (current.length && used + add > room - ARROWS) { next.push(current); current = []; used = 0; } current.push(i); used += current.length > 1 ? add : w; });
      if (current.length) next.push(current);
      setPages(prev => JSON.stringify(prev) === JSON.stringify(next) ? prev : next);
    };
    const observer = new ResizeObserver(measure); observer.observe(el); observer.observe(row);
    return () => observer.disconnect();
  }, [items]);
  const activeIndex = items.findIndex(item => item.id === active);
  const activePage = Math.max(0, pages.findIndex(group => group.includes(activeIndex)));
  const page = Math.min(pages.length - 1, pinned && pinned.active === active ? pinned.page : activePage);
  const turn = (to: number) => setPinned({ page: Math.max(0, Math.min(pages.length - 1, to)), active });
  const paged = pages.length > 1;
  return <nav ref={bar} className={styles.jump} data-paged={paged || undefined} aria-label={label}>
    <div ref={ruler} className={styles.jumpRuler} aria-hidden="true">{items.map((item, i) => <span key={item.id} className={styles.jumpLink}><i>{i + 1}</i>{item.label}</span>)}</div>
    {paged && <button type="button" className={styles.jumpArrow} onClick={() => turn(page - 1)} disabled={page === 0} aria-label={prevLabel}><ChevronLeft size={16} aria-hidden="true" /></button>}
    <div className={styles.jumpRow}>
      {pages[page].map(i => { const item = items[i]; return <a key={item.id} className={styles.jumpLink} href={`#${prefix}${item.id}`} aria-current={active === item.id ? "true" : undefined} onClick={event => { event.preventDefault(); onJump(item.id); }}><i aria-hidden="true">{i + 1}</i>{item.label}</a>; })}
    </div>
    {paged && <>
      <span className={styles.jumpCount} aria-live="polite">{page + 1}/{pages.length}</span>
      <button type="button" className={styles.jumpArrow} onClick={() => turn(page + 1)} disabled={page === pages.length - 1} aria-label={nextLabel}><ChevronRight size={16} aria-hidden="true" /></button>
    </>}
  </nav>;
}
