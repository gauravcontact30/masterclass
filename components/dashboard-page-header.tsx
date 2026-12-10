import { RouteH1 } from "@/components/route-heading";
import type { ReactNode } from "react";
import styles from "./dashboard-design.module.css";

/** One short fact under a hero header's lead ("Today from 00:00 IST"), with its icon. */
export type HeaderHighlight = { icon: ReactNode; label: ReactNode };

/**
 * Shared page hierarchy for the learning tools and application monitoring.
 *
 * `variant="hero"` (the super admin console, user request 2026-12-10: "full width ... more creative and professional")
 * sets the header as a full-width banner: an icon tile and eyebrow, an optional live pill, a larger title, a one-line lead
 * and the details as short highlight chips rather than one long paragraph.
 */
export function DashboardPageHeader({ eyebrow, title, description, icon, actions, variant = "default", live = false, highlights }: {
  eyebrow: string; title: ReactNode; description?: ReactNode; icon?: ReactNode; actions?: ReactNode;
  variant?: "default" | "hero"; live?: boolean; highlights?: HeaderHighlight[];
}) {
  const hero = variant === "hero";
  return <header className={styles.header} data-variant={hero ? "hero" : undefined}>
    <div className={styles.heading}>
      <p className={styles.eyebrow}>
        {icon && <span className={hero ? styles.eyebrowTile : undefined} aria-hidden="true">{icon}</span>}
        <span className={styles.eyebrowText}>{eyebrow}</span>
        {hero && live && <em className={styles.livePill}><i aria-hidden="true" />Live</em>}
      </p>
      <RouteH1>{title}</RouteH1>
      {description && <p className={styles.description}>{description}</p>}
      {hero && highlights?.length ? <ul className={styles.highlights} aria-label="At a glance">
        {highlights.map((item, index) => <li key={index}><span aria-hidden="true">{item.icon}</span>{item.label}</li>)}
      </ul> : null}
    </div>
    {actions && <div className={styles.actions}>{actions}</div>}
  </header>;
}
