"use client";
/*
 * /learning/test-your-preparation (user request 2026-12-07): the landing page's Test your preparation and its history
 * under the Learning Dashboard's page header. A bar of two view tabs and a note of what this account opens, then the
 * sections (components/landing-test-prep.tsx) in their embedded form. `member` is read on the server, so a member's
 * sets arrive in full and nothing is locked or checked in the browser.
 */
import { useId, useState, type KeyboardEvent } from "react";
import { BadgeCheck, ClipboardCheck, History, Lock, Sparkles } from "lucide-react";
import Link from "@/components/site-link";
import { LandingTestPrep, LandingTestPrepHistory } from "./landing-test-prep";
import { PREP_FREE, PREP_PER_WEEK, prepDate, prepHistoryWeeks, type PrepWeek } from "@/lib/test-prep";
import { landingFont } from "./landing-fonts";
import { useLanguage } from "./language-provider";
import home from "./landing-home.module.css";
import styles from "./learning-test-prep.module.css";

type View = "week" | "history";
const VIEWS = [
  { id: "week", name: "This week", icon: ClipboardCheck, tone: "sky" },
  { id: "history", name: "History", icon: History, tone: "lilac" },
] as const;

export function LearningTestPrep({ week, initial, member }: Readonly<{ week: number; initial: PrepWeek; member: boolean }>) {
  const uid = useId().replace(/:/g, "");
  // The landing sections read the landing tokens (--nb-*) and typeface, scoped to the landing root class.
  const font = landingFont(useLanguage().language === "hi");
  const [view, setView] = useState<View>("week");
  // The history mounts when first opened and then stays, so its chosen week and answers survive switching back.
  const [historyOpened, setHistoryOpened] = useState(false);
  const past = prepHistoryWeeks(week).length;
  const pick = (id: View) => { setView(id); if (id === "history") setHistoryOpened(true); };
  // Arrow keys move between the two tabs and open the one reached.
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next: View = event.key === "Home" ? "week" : event.key === "End" ? "history" : view === "week" ? "history" : "week";
    pick(next);
    document.getElementById(`${uid}-${next}`)?.focus();
  };
  return <div className={`${home.home} ${font.variable} ${font.className} ${styles.page}`}>
    <div className={styles.bar}>
      <div className={styles.views} role="tablist" aria-label="Test your preparation" onKeyDown={keys}>
        {VIEWS.map(({ id, name, icon: Icon, tone }) => <button key={id} type="button" role="tab" id={`${uid}-${id}`} aria-controls={`${uid}-${id}-panel`} aria-selected={view === id} tabIndex={view === id ? 0 : -1} data-tone={tone} onClick={() => pick(id)}>
          <span className={styles.viewIcon} aria-hidden="true"><Icon size={16} /></span>
          <span className={styles.viewName}>{name}<small>{id === "week" ? `Opened ${prepDate(week).slice(4, -5)}` : `${past} earlier ${past === 1 ? "week" : "weeks"}`}</small></span>
        </button>)}
      </div>
      {member
        ? <p className={styles.access} data-open=""><BadgeCheck size={16} aria-hidden="true" />All {PREP_PER_WEEK} questions open in every set</p>
        : <p className={styles.access}><Lock size={15} aria-hidden="true" />{PREP_FREE} of {PREP_PER_WEEK} open on the free plan<Link href="/learning/plans"><Sparkles size={13} aria-hidden="true" />See plans</Link></p>}
    </div>
    <div id={`${uid}-week-panel`} role="tabpanel" aria-labelledby={`${uid}-week`} hidden={view !== "week"}>
      <LandingTestPrep week={week} initial={initial} member={member} embedded />
    </div>
    <div id={`${uid}-history-panel`} role="tabpanel" aria-labelledby={`${uid}-history`} hidden={view !== "history"}>
      {historyOpened && <LandingTestPrepHistory week={week} member={member} embedded />}
    </div>
  </div>;
}
