"use client";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ChevronLeft, ChevronRight, type LucideIcon } from "lucide-react";
import styles from "./super-admin-section-head.module.css";

export type SectionTone = "mint" | "sky" | "lavender" | "peach" | "butter" | "rose" | "sage";

/**
 * A numbered heading that opens one section of a visitor page ("01 · Right now"). Each section answers one question, so
 * the Overview and User activities pages read as a short list of distinct sections instead of one long scroll.
 * `id` is the anchor the SectionNav links to.
 */
export function SectionHead({ id, index, title, question, icon: Icon, tone = "sky", live = false }: { id: string; index: number; title: string; question: string; icon: LucideIcon; tone?: SectionTone; live?: boolean }) {
  return <header id={id} className={styles.head} data-tone={tone}>
    <span className={styles.badge} aria-hidden="true"><Icon size={18} />{live && <i className={styles.ring} />}</span>
    <div className={styles.text}>
      <p className={styles.eyebrow}><span>Section {String(index).padStart(2, "0")}</span>{live ? <em className={styles.live}><i aria-hidden="true" />Live · refreshes by itself</em> : null}</p>
      <h2>{title}</h2>
      <p className={styles.question}>{question}</p>
    </div>
    <span className={styles.ghost} aria-hidden="true">{String(index).padStart(2, "0")}</span>
  </header>;
}

/** About how wide one pill needs to be (label, icon and gap); the bar fits as many as its width allows. */
const PILL_MIN_WIDTH = 170;
/** The arrows, the page count and the dots beside the pills. */
const PAGER_WIDTH = 170;

/**
 * Sticky pills that jump to a section and follow the reader down the page. One row, paged (user request 2026-12-03):
 * as many pills as fit the bar's width, never cut off at the right edge, with ‹ › arrows, the page count and dots.
 * The bar turns to the page holding the current section by itself as you scroll; the arrows take over until the
 * current section changes again.
 */
export function SectionNav({ items, label }: { items: { id: string; label: string; icon: LucideIcon }[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id ?? "");
  useEffect(() => {
    const targets = items.map(item => document.getElementById(item.id)).filter((el): el is HTMLElement => Boolean(el));
    if (!targets.length || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
      if (visible) setActive(visible.target.id);
    }, { rootMargin: "-10% 0px -70% 0px" });
    targets.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  // How many pills fit, from the bar's width (and again whenever it changes). When they do not all fit, the arrows and the
  // page count take about PAGER_WIDTH of it.
  const bar = useRef<HTMLDivElement>(null);
  const [perPage, setPerPage] = useState(6);
  useEffect(() => {
    const el = bar.current;
    if (!el) return;
    const measure = () => {
      const width = el.clientWidth;
      if (width <= 0) return;
      setPerPage(items.length * PILL_MIN_WIDTH <= width ? items.length : Math.max(2, Math.floor((width - PAGER_WIDTH) / PILL_MIN_WIDTH)));
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [items.length]);

  const at = Math.max(0, items.findIndex(item => item.id === active));
  const size = Math.min(perPage, Math.max(1, items.length));
  const pages = Math.max(1, Math.ceil(items.length / size));
  const [chosen, setChosen] = useState<{ page: number; active: string } | null>(null);
  const page = Math.min(pages - 1, chosen && chosen.active === active ? chosen.page : Math.floor(at / size));
  const go = (next: number) => setChosen({ page: Math.max(0, Math.min(pages - 1, next)), active });
  const shown = items.slice(page * size, page * size + size);

  return <nav className={styles.nav} aria-label={label}>
    <div ref={bar} className={styles.bar}>
      {pages > 1 && <button type="button" className={styles.arrow} onClick={() => go(page - 1)} disabled={page === 0} aria-label="Previous sections"><ChevronLeft size={16} aria-hidden="true" /></button>}
      <div className={styles.track} style={{ "--per": size } as CSSProperties} key={page}>
        {shown.map(({ id, label: text, icon: Icon }) => { const i = items.findIndex(item => item.id === id); return <button key={id} type="button" data-section-pill={id} className={styles.pill} title={text} aria-current={active === id ? "true" : undefined} data-done={i < at || undefined}
          onClick={() => { setActive(id); document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }); }}>
          <span className={styles.pillIcon}><Icon size={12} aria-hidden="true" /></span><span className={styles.pillText}>{text}</span>
        </button>; })}
      </div>
      {pages > 1 && <button type="button" className={styles.arrow} onClick={() => go(page + 1)} disabled={page === pages - 1} aria-label="Next sections"><ChevronRight size={16} aria-hidden="true" /></button>}
      {pages > 1 && <div className={styles.pageInfo}>
        <span aria-live="polite">{page + 1} / {pages}</span>
        <span className={styles.dots}>{Array.from({ length: pages }, (_, i) => <button key={i} type="button" className={styles.dot} aria-label={`Sections page ${i + 1} of ${pages}`} aria-current={i === page ? "page" : undefined} onClick={() => go(i)} />)}</span>
      </div>}
    </div>
    <span className={styles.progress} aria-hidden="true"><i style={{ width: `${((at + 1) / Math.max(1, items.length)) * 100}%` }} /></span>
  </nav>;
}
