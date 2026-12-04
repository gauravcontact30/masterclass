"use client";
import { useId, useRef, useState, type CSSProperties } from "react";
import { createPortal } from "react-dom";
import { Info } from "lucide-react";
import styles from "./api-path-info.module.css";

/**
 * The info icon beside a module heading or an API name (user request 2026-12-04): hover or focus it to see the
 * module's full nested path and the actual name. The card is drawn in a portal at fixed coordinates, so the
 * accordion's rounded clip and the scrolling list panel never cut it off. Escape or leaving closes it.
 */
const TINT_VARS = ["--mod-wash", "--mod-edge", "--mod-ink", "--mod-chip", "--info-wash", "--info-edge", "--info-ink", "--info-chip"];

export type PathInfoLine = { label: string; value: string; code?: boolean };

export function ApiPathInfo({ title, lines, label }: { title: string; lines: PathInfoLine[]; label: string }) {
  const id = useId();
  const anchor = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState<{ top: number; left: number; below: boolean; tint: Record<string, string> } | null>(null);
  const show = () => {
    const box = anchor.current?.getBoundingClientRect(); if (!box) return;
    const width = Math.min(340, window.innerWidth - 16);
    const left = Math.max(8, Math.min(box.left + box.width / 2 - width / 2, window.innerWidth - width - 8));
    const below = box.top < 170;
    // The card lives in a portal, outside the accordion, so it carries the accordion's tint (--mod-*) with it.
    const style = anchor.current ? getComputedStyle(anchor.current) : undefined;
    const tint = Object.fromEntries(TINT_VARS.map(name => [name, style?.getPropertyValue(name).trim() ?? ""]).filter(([, value]) => value));
    setAt({ top: below ? box.bottom + 8 : box.top - 8, left, below, tint });
  };
  const hide = () => setAt(null);
  return <>
    <button ref={anchor} type="button" className={styles.trigger} aria-label={label} aria-describedby={at ? id : undefined} data-open={at ? "" : undefined}
      onMouseEnter={show} onMouseLeave={hide} onFocus={show} onBlur={hide} onKeyDown={event => { if (event.key === "Escape") hide(); }}
      onClick={event => { event.stopPropagation(); if (at) hide(); else show(); }}>
      <Info size={13} strokeWidth={2.4} aria-hidden="true" />
    </button>
    {at && typeof document !== "undefined" && createPortal(
      <div id={id} role="tooltip" className={styles.card} data-below={at.below ? "" : undefined} style={{ ...at.tint, top: at.top, left: at.left } as CSSProperties}>
        <p className={styles.title}>{title}</p>
        <dl>{lines.map(line => <div key={line.label}><dt>{line.label}</dt><dd>{line.code ? <code>{line.value}</code> : line.value}</dd></div>)}</dl>
      </div>, document.body)}
  </>;
}
