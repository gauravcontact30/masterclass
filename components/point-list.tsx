import type { CSSProperties, ReactNode } from "react";
import { Check, ListChecks } from "lucide-react";
import styles from "./point-list.module.css";

/**
 * Pointwise details (user request 2026-11-28), shared by every place that lists a lesson's or topic's points.
 *   steps   numbered cards ("01", "02", …), for what a video or lesson covers
 *   checks  light check bullets that inherit the text around them, for compact facts inside cards
 * The accent is --point-accent when set, else the surrounding --lab-accent or --accent, so each list takes its
 * section's colour; badges and checks use a pale tint of it so they stay light.
 */
export function PointList({ points, variant = "steps", title, label, accent, render, className }: {
  points: readonly string[]; variant?: "steps" | "checks";
  /** A small heading above the list, with the number of points. */
  title?: string;
  /** Accessible name of the list when there is no title. */
  label?: string; accent?: string;
  /** How a point's text is shown (e.g. with search words marked); plain text by default. */
  render?: (point: string) => ReactNode; className?: string;
}) {
  if (!points.length) return null;
  const style = accent ? { "--point-accent": accent } as CSSProperties : undefined;
  const list = variant === "steps"
    ? <ol className={`${styles.list} ${styles.steps}`} aria-label={title ? undefined : label} style={title ? undefined : style}>
        {points.map((point, n) => <li key={`${n}-${point}`}><span className={styles.no} aria-hidden="true">{String(n + 1).padStart(2, "0")}</span><span className={styles.text}>{render ? render(point) : point}</span></li>)}
      </ol>
    : <ul className={`${styles.list} ${styles.checks}`} aria-label={title ? undefined : label} style={title ? undefined : style}>
        {points.map((point, n) => <li key={`${n}-${point}`}><span className={styles.tick} aria-hidden="true"><Check size={11} strokeWidth={2.6} /></span><span className={styles.text}>{render ? render(point) : point}</span></li>)}
      </ul>;
  if (!title) return className ? <div className={className}>{list}</div> : list;
  return <div className={`${styles.block} ${className ?? ""}`} style={style}>
    <p className={styles.head}><ListChecks size={14} aria-hidden="true" />{title}<small>{points.length}</small></p>
    {list}
  </div>;
}
