"use client";
import type { ReactNode } from "react";
import { Award, BarChart3, CheckCircle2, CircleSlash, Clock, Flame, Gauge, Lightbulb, Printer, Target, TrendingUp, Trophy, XCircle } from "lucide-react";
import { clock, gradeOf } from "@/lib/test-quiz";
import styles from "./result-report.module.css";

/*
 * The result of any objective quiz or test, as a report card (user request 2026-12-02: "for any objective quiz and
 * test result always show after submit in a more detailed, creative and professional format"). Every quiz hands in its
 * answers as rows; the report works out the score (with negative marking when rows carry marks), grade, accuracy,
 * speed, an answer strip with one cell per question, subject-wise bars, strengths, areas to improve and next steps.
 * Used by the board, competitive, sample-paper, certification, study-guide, Techy, IELTS vocabulary and landing
 * quizzes; the Test Quiz (test-quiz.tsx) has its own, larger result page.
 */
export type ReportRow = { status: "correct" | "wrong" | "skipped"; subject?: string; marks?: number; earned?: number };
type Tr = (en: string, hi: string) => string;
const english: Tr = en => en;

export function summarise(rows: ReportRow[]) {
  const correct = rows.filter(r => r.status === "correct").length, wrong = rows.filter(r => r.status === "wrong").length, skipped = rows.length - correct - wrong;
  const marked = rows.some(r => r.marks !== undefined);
  const max = marked ? rows.reduce((n, r) => n + (r.marks ?? 1), 0) : rows.length;
  const score = Math.round((marked ? rows.reduce((n, r) => n + (r.earned ?? (r.status === "correct" ? r.marks ?? 1 : 0)), 0) : correct) * 100) / 100;
  const percent = max ? Math.max(0, Math.round((score / max) * 100)) : 0;
  const attempted = correct + wrong;
  const names = [...new Set(rows.map(r => r.subject).filter((s): s is string => Boolean(s)))];
  const subjects = names.map(subject => {
    const own = rows.filter(r => r.subject === subject); const right = own.filter(r => r.status === "correct").length;
    return { subject, total: own.length, correct: right, percent: Math.round((right / own.length) * 100) };
  }).sort((a, b) => b.percent - a.percent || b.total - a.total);
  return { correct, wrong, skipped, score, max, percent, accuracy: attempted ? Math.round((correct / attempted) * 100) : 0, attempted, subjects, marked, grade: gradeOf(percent) };
}

/** The longest run of right answers in a row. */
const bestStreak = (rows: ReportRow[]) => rows.reduce(([best, run], r) => { const next = r.status === "correct" ? run + 1 : 0; return [Math.max(best, next), next]; }, [0, 0])[0];

export function ResultReport({ title, subtitle, rows, seconds, tr = english, actions, onJump, printable = true }: {
  title: string; subtitle?: string; rows: ReportRow[]; seconds?: number; tr?: Tr; actions?: ReactNode;
  /** Opens a question's review when its cell in the answer strip is chosen. */
  onJump?: (index: number) => void; printable?: boolean;
}) {
  const s = summarise(rows);
  const streak = bestStreak(rows);
  const perQuestion = seconds && rows.length ? Math.round(seconds / rows.length) : null;
  const circumference = 2 * Math.PI * 46;
  const strong = s.subjects.filter(x => x.percent >= 75 && x.total >= 1).slice(0, 3);
  const weak = [...s.subjects].reverse().filter(x => x.percent < 60).slice(0, 3);
  const tips: string[] = [];
  if (s.wrong > 0 && s.marked && rows.some(r => (r.earned ?? 0) < 0)) tips.push(tr("Negative marking cost you marks: answer only when you can rule out two options.", "ऋणात्मक अंकन से अंक कटे: उत्तर तभी दें जब दो विकल्प हटा सकें।"));
  if (s.skipped > rows.length / 4) tips.push(tr(`You left ${s.skipped} questions. Attempt the easy ones first, then return to the rest.`, `आपने ${s.skipped} प्रश्न छोड़े। पहले आसान प्रश्न हल करें, फिर बाकी पर लौटें।`));
  if (weak.length) tips.push(tr(`Revise ${weak.map(w => w.subject).join(", ")} first, then take a short test on just those.`, `पहले ${weak.map(w => w.subject).join(", ")} दोहराएँ, फिर केवल उन पर छोटा टेस्ट दें।`));
  if (s.accuracy >= 85 && s.percent < 85) tips.push(tr("Your accuracy is high: speed up and attempt more questions.", "आपकी सटीकता अच्छी है: गति बढ़ाएँ और अधिक प्रश्न हल करें।"));
  if (!tips.length) tips.push(s.percent >= 90 ? tr("Exam ready. Keep it sharp with a timed full-length test each week.", "परीक्षा के लिए तैयार। हर हफ़्ते एक पूर्ण समयबद्ध टेस्ट देते रहें।") : tr("Read the explanations of the questions you missed, then retake this test.", "गलत प्रश्नों की व्याख्या पढ़ें, फिर यह टेस्ट दोबारा दें।"));
  const verdict = s.percent >= 90 ? tr("Outstanding", "उत्कृष्ट") : s.percent >= 75 ? tr("Very good", "बहुत अच्छा") : s.percent >= 60 ? tr("Good", "अच्छा") : s.percent >= 40 ? tr("Fair", "ठीक") : tr("Keep practising", "अभ्यास जारी रखें");

  return <section className={styles.report} data-grade={s.grade.mark} aria-label={tr(`Result: ${title}`, `परिणाम: ${title}`)}>
    <header className={styles.top}>
      <div className={styles.ring} aria-hidden="true">
        <svg viewBox="0 0 110 110"><circle cx="55" cy="55" r="46" className={styles.track} /><circle cx="55" cy="55" r="46" className={styles.value} strokeDasharray={`${(s.percent / 100) * circumference} ${circumference}`} /></svg>
        <span><b>{s.percent}%</b><small>{s.grade.mark}</small></span>
      </div>
      <div className={styles.heading}>
        <p className={styles.kicker}><Award size={14} aria-hidden="true" />{tr("Result report", "परिणाम रिपोर्ट")}{subtitle && <> · {subtitle}</>}</p>
        <h3>{title}</h3>
        <p className={styles.verdict}><span className={styles.badge}>{verdict}</span>{tr(s.grade.en, s.grade.hi)}</p>
        <p className={styles.big}>{tr(`${s.score} out of ${s.max} ${s.marked ? "marks" : "correct"}`, `${s.max} में से ${s.score} ${s.marked ? "अंक" : "सही"}`)}</p>
      </div>
    </header>

    <dl className={styles.tiles}>
      <div data-tone="good"><dt><CheckCircle2 size={14} aria-hidden="true" />{tr("Correct", "सही")}</dt><dd>{s.correct}</dd></div>
      <div data-tone="bad"><dt><XCircle size={14} aria-hidden="true" />{tr("Wrong", "गलत")}</dt><dd>{s.wrong}</dd></div>
      <div><dt><CircleSlash size={14} aria-hidden="true" />{tr("Skipped", "छोड़े")}</dt><dd>{s.skipped}</dd></div>
      <div><dt><Target size={14} aria-hidden="true" />{tr("Accuracy", "सटीकता")}</dt><dd>{s.accuracy}%</dd></div>
      <div><dt><Flame size={14} aria-hidden="true" />{tr("Best streak", "लगातार सही")}</dt><dd>{streak}</dd></div>
      {seconds ? <div><dt><Clock size={14} aria-hidden="true" />{tr("Time", "समय")}</dt><dd>{clock(seconds)}</dd></div> : null}
      {perQuestion !== null ? <div><dt><Gauge size={14} aria-hidden="true" />{tr("Per question", "प्रति प्रश्न")}</dt><dd>{perQuestion}s</dd></div> : null}
    </dl>

    <div className={styles.meter} role="img" aria-label={tr(`${s.correct} correct, ${s.wrong} wrong, ${s.skipped} skipped`, `${s.correct} सही, ${s.wrong} गलत, ${s.skipped} छोड़े`)}>
      {s.correct > 0 && <i data-tone="good" style={{ flexGrow: s.correct }} />}{s.wrong > 0 && <i data-tone="bad" style={{ flexGrow: s.wrong }} />}{s.skipped > 0 && <i style={{ flexGrow: s.skipped }} />}
    </div>

    <div className={styles.strip}>
      <p className={styles.label}><BarChart3 size={14} aria-hidden="true" />{tr("Question by question", "प्रश्न दर प्रश्न")}</p>
      <ol>{rows.map((r, i) => <li key={i}>{onJump
        ? <button type="button" data-status={r.status} onClick={() => onJump(i)} aria-label={tr(`Question ${i + 1}: ${r.status}`, `प्रश्न ${i + 1}: ${r.status === "correct" ? "सही" : r.status === "wrong" ? "गलत" : "छोड़ा"}`)}>{i + 1}</button>
        : <span data-status={r.status} title={`${i + 1}: ${r.status}`}>{i + 1}</span>}</li>)}</ol>
    </div>

    {s.subjects.length > 1 && <div className={styles.subjects}>
      <p className={styles.label}><TrendingUp size={14} aria-hidden="true" />{tr("Subject-wise", "विषयवार")}</p>
      <ul>{s.subjects.map(x => <li key={x.subject} data-level={x.percent >= 75 ? "strong" : x.percent >= 50 ? "fair" : "weak"}>
        <span>{x.subject}<small>{x.correct}/{x.total}</small></span><span className={styles.bar}><i style={{ width: `${x.percent}%` }} /></span><b>{x.percent}%</b></li>)}</ul>
    </div>}

    <div className={styles.cards}>
      {(strong.length > 0 || weak.length > 0) && <div className={styles.card}>
        {strong.length > 0 && <p><Trophy size={14} aria-hidden="true" /><b>{tr("Strong: ", "मज़बूत: ")}</b>{strong.map(x => `${x.subject} (${x.percent}%)`).join(", ")}</p>}
        {weak.length > 0 && <p><Target size={14} aria-hidden="true" /><b>{tr("Improve: ", "सुधारें: ")}</b>{weak.map(x => `${x.subject} (${x.percent}%)`).join(", ")}</p>}
      </div>}
      <div className={styles.card}>
        <p className={styles.label}><Lightbulb size={14} aria-hidden="true" />{tr("Next steps", "अगले कदम")}</p>
        <ul className={styles.tips}>{tips.map(t => <li key={t}>{t}</li>)}</ul>
      </div>
    </div>

    {(actions || printable) && <div className={styles.actions}>{actions}{printable && <button type="button" className={styles.ghost} onClick={() => window.print()}><Printer size={14} aria-hidden="true" />{tr("Print or save PDF", "प्रिंट या PDF")}</button>}</div>}
  </section>;
}
