"use client";
import dynamic from "next/dynamic";
import { useLanguage } from "./language-provider";
import { useIndiaAccess } from "./audience-provider";
import type { LabSection } from "@/lib/exam-lab";
import styles from "./streams.module.css";

// The placeholder carries the lab's anchor, so "Board Exams" in the labs row (landing-exam-labs-nav.tsx) lands before the code loads.
const LandingBoardLab = dynamic(() => import("./landing-board-lab").then(m => m.LandingBoardLab), { loading: () => <div id="board-lab" style={{ minHeight: 640, scrollMarginTop: 90 }} aria-busy="true" /> });
const LandingExamLabs = dynamic(() => import("./landing-exam-lab").then(m => m.LandingExamLabs), { loading: () => <div style={{ minHeight: 640 }} aria-busy="true" /> });

/**
 * Learning labs placed in their own category of the landing page (user request 2026-12-03: arrange the page so
 * visitors stay longer). They used to sit one after another at the end of MCB Streams, about 21,000px; now the
 * Technologies lab follows the Tech sections, IELTS sits with Word power, the Board Exam Lab opens Board Exams and the
 * exam labs follow Competitive Exams. `ids` picks the labs, in that order; `board` adds the Board Exam Lab first.
 * Exam labs and the Board Exam Lab are only for visitors with exam access (lib/exam-lab.ts labSectionsFor).
 */
export function LandingLabs({ ids = [], board = false, label }: { ids?: LabSection["id"][]; board?: boolean; label: string }) {
  const { language } = useLanguage(); const hi = language === "hi"; const tr = (en: string, hindi: string) => hi ? hindi : en;
  const india = useIndiaAccess();
  return <section className={`${styles.landing} ${styles.labsBlock}`} aria-label={label}>
    {board && india && <LandingBoardLab tr={tr} hi={hi} />}
    {ids.length > 0 && <LandingExamLabs tr={tr} india={india} ids={ids} />}
  </section>;
}
