"use client";
import type { CSSProperties } from "react";
import { ArrowDown, LayoutGrid } from "lucide-react";
import { labSectionsFor } from "@/lib/exam-lab";
import { SECTION_ICONS } from "./exam-lab-icons";
import styles from "./landing-exam-lab.module.css";

/**
 * A row of links to every learning lab further down the page (lib/exam-lab.ts; each sits in its own category since
 * 2026-12-03, components/landing-labs.tsx), so the labs are one click from the
 * top of the section. Exam labs are listed only where exam content is offered.
 */
export function ExamLabsNav({ tr, india }: { tr: (en: string, hi: string) => string; india: boolean }) {
  const sections = labSectionsFor(india);
  return <nav className={styles.nav} aria-label={tr("Exam Labs", "परीक्षा लैब")}>
    <p className={styles.navHead}><LayoutGrid size={15} aria-hidden="true" /><b>{tr(`${sections.length} more learning labs`, `${sections.length} और लर्निंग लैब`)}</b>
      <small>{tr("Each with video lessons, sample papers, questions with answers and quizzes. First sample paper free.", "हर लैब में वीडियो पाठ, सैंपल पेपर, उत्तर सहित प्रश्न और क्विज़। पहला सैंपल पेपर मुफ़्त।")}</small></p>
    <ul className={styles.navList}>
      {sections.map((s, i) => { const Icon = SECTION_ICONS[s.id];
        return <li key={s.id}><a href={`#lab-${s.id}`} style={{ "--dot": s.accent } as CSSProperties}>
          <span className={styles.navIcon} aria-hidden="true"><Icon size={18} strokeWidth={1.7} /></span>
          <span className={styles.navName}><span className={styles.navNo} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span><b>{tr(...s.short)}</b><small>{tr("Jump to the lab", "लैब पर जाएँ")}</small></span><ArrowDown size={15} aria-hidden="true" className={styles.navArrow} />
        </a></li>; })}
    </ul>
  </nav>;
}
