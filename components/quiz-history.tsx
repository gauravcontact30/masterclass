"use client";
import { useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, Clock, Cloud, Eye, HardDrive, History, Trash2 } from "lucide-react";
import type { HistoryPage } from "@/lib/quiz-progress";
import { clock } from "@/lib/test-quiz";
import styles from "./test-quiz.module.css";

/*
 * A quiz's past attempts (user request 2026-12-01), ten to a page, newest first, from Supabase (lib/use-quiz-progress.ts):
 * the date, the test, the score, accuracy and time, with Review (reopens the attempt with every answer) and Delete, and
 * Clear history. Shared by the Test Quiz (components/test-quiz.tsx) and the IELTS vocabulary quiz.
 */
type Tr = (en: string, hi: string) => string;
export function QuizHistory({ tr, say = text => text, history, onPage, onOpen, onDelete, onClear, current }: {
  tr: Tr; say?: (text: string) => string; history: HistoryPage | null; onPage: (page: number) => void;
  onOpen?: (id: string) => void; onDelete: (id: string) => void; onClear: () => void; current?: string;
}) {
  const [confirmClear, setConfirmClear] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  if (!history) return <section className={styles.historyPanel} aria-busy="true"><h3><History size={17} aria-hidden="true" />{tr("Your past tests", "आपके पिछले टेस्ट")}</h3><p className={styles.muted}>{tr("Loading…", "लोड हो रहा है…")}</p></section>;
  const { attempts, total, page, pages, stored } = history;
  const date = (iso: string) => new Date(iso).toLocaleString(tr("en-IN", "hi-IN"), { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  return <section className={styles.historyPanel} aria-labelledby="qh-title">
    <header>
      <h3 id="qh-title"><History size={17} aria-hidden="true" />{tr("Your past tests", "आपके पिछले टेस्ट")}<small>{tr(`${total} saved`, `${total} सहेजे गए`)}</small></h3>
      <span className={styles.storedNote} data-stored={stored || undefined}>{stored ? <><Cloud size={13} aria-hidden="true" />{tr("Saved to your account", "आपके खाते में सहेजा गया")}</> : <><HardDrive size={13} aria-hidden="true" />{tr("Saved in this browser", "इस ब्राउज़र में सहेजा गया")}</>}</span>
      {total > 0 && (confirmClear
        ? <span className={styles.confirmClear}>{tr("Delete every saved test?", "सभी सहेजे टेस्ट हटाएँ?")}<button type="button" className={styles.danger} onClick={() => { setConfirmClear(false); onClear(); }}>{tr("Delete all", "सब हटाएँ")}</button><button type="button" className={styles.ghost} onClick={() => setConfirmClear(false)}>{tr("Cancel", "रद्द करें")}</button></span>
        : <button type="button" className={styles.ghost} onClick={() => setConfirmClear(true)}><Trash2 size={14} aria-hidden="true" />{tr("Clear history", "इतिहास साफ़ करें")}</button>)}
    </header>
    {attempts.length > 1 && <Trend tr={tr} attempts={attempts} />}
    {!attempts.length ? <p className={styles.muted}>{tr("No test yet. Your results appear here after you submit a test.", "अभी कोई टेस्ट नहीं। टेस्ट जमा करने के बाद आपके परिणाम यहाँ दिखेंगे।")}</p> : <>
      <div className={styles.historyWrap}><table className={styles.historyTable}>
        <thead><tr><th scope="col">{tr("Date", "तारीख")}</th><th scope="col">{tr("Test", "टेस्ट")}</th><th scope="col">{tr("Score", "स्कोर")}</th><th scope="col">{tr("Right / wrong / skipped", "सही / गलत / छोड़े")}</th><th scope="col">{tr("Time", "समय")}</th><th scope="col"><span className={styles.srOnly}>{tr("Actions", "कार्य")}</span></th></tr></thead>
        <tbody>{attempts.map(a => <tr key={a.id} data-current={a.id === current || undefined}>
          <td>{date(a.submittedAt)}</td>
          <th scope="row"><b>{say(a.sourceName)}</b><small>{a.settings.mode === "mock" && <span className={styles.mockBadge}>{tr("Mock", "मॉक")}</span>}{tr(`${a.count} questions`, `${a.count} प्रश्न`)}{a.timedOut && <> · <Clock size={11} aria-hidden="true" />{tr("time up", "समय पूरा")}</>}</small></th>
          <td><span className={styles.historyScore} data-level={a.percent >= 75 ? "good" : a.percent >= 50 ? "fair" : "low"}>{a.percent}%</span><small>{a.score}/{a.max}</small></td>
          <td className={styles.rws}><span data-tone="good">{a.correct}</span> / <span data-tone="bad">{a.wrong}</span> / <span>{a.skipped}</span></td>
          <td>{clock(a.seconds)}</td>
          <td className={styles.rowActions}>
            {onOpen && <button type="button" className={styles.ghost} onClick={() => onOpen(a.id)} aria-label={tr(`Review ${a.sourceName}`, `${a.sourceName} की समीक्षा`)}>{a.id === current ? <CheckCircle2 size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}{tr("Review", "समीक्षा")}</button>}
            <button type="button" className={styles.iconDanger} disabled={busy === a.id} onClick={() => { setBusy(a.id); onDelete(a.id); }} aria-label={tr(`Delete this ${a.sourceName} attempt`, `${a.sourceName} का यह प्रयास हटाएँ`)} title={tr("Delete", "हटाएँ")}><Trash2 size={14} aria-hidden="true" /></button>
          </td>
        </tr>)}</tbody>
      </table></div>
      {pages > 1 && <nav className={styles.pages} aria-label={tr("History pages", "इतिहास के पृष्ठ")}>
        <button type="button" className={styles.ghost} disabled={page === 0} onClick={() => onPage(page - 1)} aria-label={tr("Previous page", "पिछला पृष्ठ")}><ChevronLeft size={15} aria-hidden="true" /></button>
        {Array.from({ length: pages }, (_, p) => p).filter(p => p === 0 || p === pages - 1 || Math.abs(p - page) <= 2).map((p, i, all) => <span key={p} className={styles.pageGroup}>
          {i > 0 && p - all[i - 1] > 1 && <span className={styles.gap} aria-hidden="true">…</span>}
          <button type="button" aria-current={p === page ? "page" : undefined} onClick={() => onPage(p)} aria-label={tr(`Page ${p + 1}`, `पृष्ठ ${p + 1}`)}>{p + 1}</button></span>)}
        <button type="button" className={styles.ghost} disabled={page >= pages - 1} onClick={() => onPage(page + 1)} aria-label={tr("Next page", "अगला पृष्ठ")}><ChevronRight size={15} aria-hidden="true" /></button>
      </nav>}
    </>}
  </section>;
}

/** The scores on this page of history, oldest to newest, as a line: is the learner improving? */
function Trend({ tr, attempts }: { tr: Tr; attempts: HistoryPage["attempts"] }) {
  const rows = [...attempts].reverse();
  const w = 320, h = 72, pad = 6;
  const x = (i: number) => pad + (i * (w - pad * 2)) / Math.max(1, rows.length - 1);
  const y = (p: number) => h - pad - (p / 100) * (h - pad * 2);
  const points = rows.map((a, i) => `${x(i)},${y(a.percent)}`).join(" ");
  const change = rows.at(-1)!.percent - rows[0].percent;
  return <figure className={styles.trend}>
    <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={tr(`Scores of these ${rows.length} tests, oldest to newest: ${rows.map(a => `${a.percent}%`).join(", ")}`, `इन ${rows.length} टेस्ट के स्कोर, पुराने से नए: ${rows.map(a => `${a.percent}%`).join(", ")}`)}>
      {[25, 50, 75].map(p => <line key={p} x1={pad} x2={w - pad} y1={y(p)} y2={y(p)} className={styles.trendGrid} />)}
      <polyline points={points} className={styles.trendLine} />
      {rows.map((a, i) => <circle key={a.id} cx={x(i)} cy={y(a.percent)} r={3.5} className={styles.trendDot}><title>{`${a.sourceName}: ${a.percent}%`}</title></circle>)}
    </svg>
    <figcaption>{change > 0 ? tr(`Up ${change} points across these tests`, `इन टेस्ट में ${change} अंक की बढ़त`) : change < 0 ? tr(`Down ${-change} points across these tests`, `इन टेस्ट में ${-change} अंक की गिरावट`) : tr("Steady across these tests", "इन टेस्ट में स्थिर")}</figcaption>
  </figure>;
}
