"use client";
import type { CSSProperties } from "react";
import { ArrowDown, GraduationCap, LayoutGrid, type LucideIcon } from "lucide-react";
import { labSectionsFor } from "@/lib/exam-lab";
import { SECTION_ICONS } from "./exam-lab-icons";
import styles from "./landing-exam-lab.module.css";

/**
 * A row of links to every learning lab further down the page (lib/exam-lab.ts; each sits in its own category since
 * 2026-12-03, components/landing-labs.tsx), so the labs are one click from the
 * top of the section. Exam labs are listed only where exam content is offered.
 * The Board Exam Lab (components/landing-board-lab.tsx, anchor #board-lab) leads the row since 2026-12-07, for
 * UP Board, CBSE and ICSE / ISC, Class 9 to 12, including Commerce.
 */
type NavItem = { key: string; href: string; name: [string, string]; sub: [string, string]; accent: string; Icon: LucideIcon };
export function ExamLabsNav({ tr, india }: { tr: (en: string, hi: string) => string; india: boolean }) {
  const items: NavItem[] = [
    ...(india ? [{ key: "board", href: "#board-lab", name: ["Board Exams", "बोर्ड परीक्षाएँ"], sub: ["Class 9 to 12 · UP, CBSE, ICSE", "कक्षा 9 से 12 · UP, CBSE, ICSE"], accent: "#1f4e8c", Icon: GraduationCap } satisfies NavItem] : []),
    ...labSectionsFor(india).map((s): NavItem => ({ key: s.id, href: `#lab-${s.id}`, name: s.short, sub: ["Jump to the lab", "लैब पर जाएँ"], accent: s.accent, Icon: SECTION_ICONS[s.id] })),
  ];
  return <nav className={styles.nav} aria-label={tr("Exam Labs", "परीक्षा लैब")}>
    <p className={styles.navHead}><LayoutGrid size={15} aria-hidden="true" /><b>{tr(`${items.length} more learning labs`, `${items.length} और लर्निंग लैब`)}</b>
      <small>{tr("Each with video lessons, sample papers, questions with answers and quizzes. First sample paper free.", "हर लैब में वीडियो पाठ, सैंपल पेपर, उत्तर सहित प्रश्न और क्विज़। पहला सैंपल पेपर मुफ़्त।")}</small></p>
    <ul className={styles.navList}>
      {items.map(({ key, href, name, sub, accent, Icon }, i) =>
        <li key={key}><a href={href} style={{ "--dot": accent } as CSSProperties}>
          <span className={styles.navIcon} aria-hidden="true"><Icon size={18} strokeWidth={1.7} /></span>
          <span className={styles.navName}><span className={styles.navNo} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span><b>{tr(...name)}</b><small>{tr(...sub)}</small></span><ArrowDown size={15} aria-hidden="true" className={styles.navArrow} />
        </a></li>)}
    </ul>
  </nav>;
}
