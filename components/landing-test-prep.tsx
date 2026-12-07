"use client";
/*
 * Test your preparation and its history (user requests 2026-12-07; the feature is explained in lib/test-prep.ts).
 *
 * The set reads like an exam paper with its OMR answer sheet beside it: pick an option (click, or press A–D or 1–4
 * on the question) and its bubble fills in pencil on the sheet; the question then shows the right answer, why, and
 * how other learners answered. One attempt per question, as in the exam hall; "Try again" clears the sheet.
 *
 * Backed by Supabase (supabase/migrations/0061_test_prep.sql): each week's sets are published there, a signed-in
 * learner's answers are kept there (so a set resumes on any device and the history shows each week's score), and
 * every learner's first picks are tallied for the "how others answered" bars. A guest's answers stay in this browser
 * (lib/test-prep-progress.ts). The current week's Tech interview sets arrive with the page (crawlable questions and
 * answers); the exam categories, shown in India only, every past week and all progress load when asked for.
 */
import Link from "@/components/site-link";
import { useCallback, useEffect, useId, useRef, useState, useSyncExternalStore, type KeyboardEvent, type RefObject } from "react";
import { Atom, BadgeCheck, BookA, BookOpen, BookOpenCheck, Bot, Braces, Briefcase, CalendarDays, Calculator, Check, ChevronLeft, ListChecks, Lock, Sparkles, MousePointerClick, Target, ChevronRight, ClipboardCheck, Cloud, CloudCheck, Code2, Cog, Copy,
  Eye, Flame, FlaskConical, GraduationCap, HardDrive, History as HistoryIcon, Landmark, Laptop, Layers, Lightbulb, Link2, LogIn, Network, PenLine, Receipt, RotateCcw, Scale, School, Server, Share2, Shield,
  Sigma, Smartphone, Stethoscope, Tag, TestTubes, Timer, TrainFront, Users, Wrench, X, type LucideIcon } from "lucide-react";
import { useIndiaAccess } from "./audience-provider";
import { useLanguage } from "./language-provider";
import { boardHi } from "@/lib/board-exams/hindi";
import { TechIcon } from "./tech-icon";
import { useStudyBuddyAccess, type StudyBuddyAccessState } from "@/lib/study-buddy-access";
import { nextWeekStart, weekStartDate } from "@/lib/ist-week";
import { boardSubjectOf, PREP_BOARDS, PREP_CATEGORIES, PREP_CLASSES, PREP_FREE, PREP_PAGE_SIZE, PREP_PER_WEEK, PREP_TRACKS, prepDate, prepHistoryWeeks, type PrepBoard, type PrepCategory, type PrepClass, type PrepQuestion, type PrepTrack, type PrepWeek } from "@/lib/test-prep";
import { clearLocal, localProgress, prepStreak, saveLocal, type PrepProgress, type PrepTallies } from "@/lib/test-prep-progress";
import frame from "./landing-section.module.css";
import home from "./landing-home.module.css";
import styles from "./landing-test-prep.module.css";

const LETTERS = ["A", "B", "C", "D", "E", "F"];
/** Subject chips per page in Board exams: all six subjects of a board at once. */
const PREP_BOARD_PAGE_SIZE = 6;

/*
 * Every tab, chip and button has its own light tone (user request 2026-12-07); the tones are defined once in the
 * stylesheet ([data-tone]) and handed out in turn, so neighbours never share a colour. Each also has an icon for what
 * it is: the technology's logo where there is one, otherwise a symbol for the subject or exam.
 */
const TONES = ["sky", "mint", "peach", "lilac", "lemon", "rose", "teal", "sand"] as const;
const toneAt = (i: number) => TONES[((i % TONES.length) + TONES.length) % TONES.length];
const CATEGORY_LOOK: Record<PrepCategory, { icon: LucideIcon; tone: (typeof TONES)[number] }> = {
  tech: { icon: Laptop, tone: "sky" }, board: { icon: School, tone: "mint" }, govt: { icon: Landmark, tone: "peach" },
};
const TRACK_ICON: Record<string, LucideIcon> = {
  "agentic-ai": Bot, aws: Cloud, nextjs: Layers, "flutter-dart": Smartphone, "ts-js": Braces, react: Atom, python: Code2, nodejs: Server,
  langchain: Link2, "system-design": Network, "board-math": Sigma, "board-physics": Atom, "board-organic": FlaskConical,
  "board-inorganic": TestTubes, "board-english": BookA, "board-commerce": Briefcase, nda: Shield, "bank-po": Landmark, ca: Calculator, "ias-pcs": Scale,
  railways: TrainFront, tet: GraduationCap, "income-tax": Receipt, mba: Briefcase, ssc: PenLine, jee: Cog, neet: Stethoscope,
  gate: Wrench, "ugc-net": BookOpenCheck, police: BadgeCheck,
};
/** A chip's tone: its place in the whole catalogue, so a set keeps its colour on every page and in every week. */
const trackTone = (id: string) => toneAt(PREP_TRACKS.findIndex(track => track.id === id));
function TrackMark({ id, name, techId }: { id: string; name: string; techId?: string }) {
  const Icon = TRACK_ICON[id] ?? TRACK_ICON[`board-${boardSubjectOf(id)}`] ?? BookOpen;
  // The logo where the catalogue has one (it is decorative: the chip's text names the set), else the subject's symbol.
  return techId && id !== "agentic-ai" && id !== "system-design" ? <TechIcon item={{ techId, technology: name }} size={16} /> : <Icon size={15} aria-hidden="true" className={styles.chipIcon} />;
}

/** An icon-only action: the label is its accessible name and the tooltip shown on hover and keyboard focus. */
function IconAction({ icon: Icon, label, tone, onClick, href, pressed }: { icon: LucideIcon; label: string; tone: (typeof TONES)[number]; onClick?: () => void; href?: string; pressed?: boolean }) {
  return href
    ? <Link className={styles.iconAction} data-tone={tone} data-tip={label} aria-label={label} href={href}><Icon size={17} aria-hidden="true" /></Link>
    : <button type="button" className={styles.iconAction} data-tone={tone} data-tip={label} aria-label={label} aria-pressed={pressed} onClick={onClick}><Icon size={17} aria-hidden="true" /></button>;
}

/* ---------- Pagination: 5 rows a page (PREP_PAGE_SIZE) ---------- */
/** Page numbers to show: all of them up to seven, otherwise the first, the last and the ones around the current page. */
function pageList(page: number, pages: number): (number | null)[] {
  if (pages <= 7) return Array.from({ length: pages }, (_, i) => i);
  const near = [0, page - 1, page, page + 1, pages - 1].filter(i => i >= 0 && i < pages);
  const list: (number | null)[] = [];
  [...new Set(near)].sort((a, b) => a - b).forEach((i, n, all) => { if (n && i - all[n - 1] > 1) list.push(null); list.push(i); });
  return list;
}
/** A round previous or next button, named for what it moves through ("Previous sets"), with a tooltip. */
function Step({ dir, disabled, onClick, noun, controls, className }: { dir: "prev" | "next"; disabled: boolean; onClick: () => void; noun: string; controls: string; className?: string }) {
  const label = `${dir === "prev" ? "Previous" : "Next"} ${noun}`;
  return <button type="button" className={`${styles.step} ${className ?? ""}`} data-dir={dir} data-tip={label} aria-label={label} aria-controls={controls} disabled={disabled} onClick={onClick}>
    {dir === "prev" ? <ChevronLeft size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
  </button>;
}
/**
 * Pages as dots (the current one a longer pill), with the range in words: "Sets 1–5 of 10". Arrows on either side
 * unless the caller places its own beside what they move (the set chips).
 */
function Pager({ page, pages, total, onPage, label, noun, controls, arrows = true, className }: { page: number; pages: number; total: number; onPage: (page: number) => void; label: string; noun: string; controls: string; arrows?: boolean; className?: string }) {
  if (pages < 2) return null;
  const from = page * PREP_PAGE_SIZE + 1, to = Math.min(total, (page + 1) * PREP_PAGE_SIZE);
  return <nav className={`${styles.pager} ${className ?? ""}`} aria-label={label}>
    {arrows && <Step dir="prev" disabled={page === 0} onClick={() => onPage(page - 1)} noun={noun} controls={controls} />}
    <div className={styles.dots}>
      {pageList(page, pages).map((at, n) => at === null ? <span key={`gap${n}`} className={styles.gap} aria-hidden="true">…</span>
        : <button type="button" key={at} aria-current={at === page ? "page" : undefined} aria-label={`${label}, page ${at + 1} of ${pages}`} aria-controls={controls} onClick={() => onPage(at)} />)}
    </div>
    {arrows && <Step dir="next" disabled={page === pages - 1} onClick={() => onPage(page + 1)} noun={noun} controls={controls} />}
    <span className={styles.range} role="status">{label} <b>{from}–{to}</b> of {total}</span>
  </nav>;
}

/** How much of a set is answered: a ring that fills, and a tick when it is done. */
function SetProgress({ done, total }: { done: number; total: number }) {
  if (!done) return null;
  const r = 7, c = 2 * Math.PI * r;
  return <span className={styles.setRing} data-done={done >= total || undefined} title={`${done} of ${total} answered`}>
    {done >= total ? <Check size={11} strokeWidth={3} aria-hidden="true" />
      : <svg viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r={r} /><circle cx="9" cy="9" r={r} strokeDasharray={`${(done / total) * c} ${c}`} /></svg>}
    <span className={styles.srOnly}>, {done} of {total} answered</span>
  </span>;
}

/** Arrow keys (and Home, End) move focus along a row of buttons; `edge` runs when they go past either end. */
function rove(event: KeyboardEvent<HTMLElement>, edge?: (dir: -1 | 1) => void) {
  const keys: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  const buttons = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("button")];
  const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
  if (at < 0) return;
  let next = at;
  if (event.key === "Home") next = 0; else if (event.key === "End") next = buttons.length - 1;
  else if (keys[event.key]) next = at + keys[event.key]; else return;
  event.preventDefault();
  if (next < 0 || next >= buttons.length) { edge?.(next < 0 ? -1 : 1); return; }
  buttons[next].focus(); buttons[next].click();
}

/* ---------- Data: a week's sets, the learner's progress, the section coming near ---------- */
type Entry = PrepTrack[] | "error";
/** One week's sets per category, fetched once each. Everyone starts from the public sets (the free questions open);
 *  once the visitor turns out to be a member, every set already loaded is fetched again in full. */
function useWeekSets(initial?: PrepWeek, member = false) {
  const [sets, setSets] = useState<Record<string, Entry>>(() => initial ? { [`${initial.week}:tech`]: initial.tracks } : {});
  const asked = useRef(new Set(initial ? [`${initial.week}:tech`] : []));
  const load = useCallback((week: number, category: PrepCategory, again = false) => {
    const key = `${week}:${category}`;
    if (asked.current.has(key) && !again) return;
    asked.current.add(key);
    fetch(member ? `/api/test-prep/sets?week=${week}&category=${category}` : `/api/landing/test-prep?week=${week}&category=${category}`, member ? { cache: "no-store", credentials: "same-origin" } : undefined)
      .then(response => response.ok ? response.json() as Promise<PrepWeek> : Promise.reject(new Error("test prep")))
      .then(data => setSets(current => ({ ...current, [key]: data.tracks })), () => { asked.current.delete(key); setSets(current => ({ ...current, [key]: "error" })); });
  }, [member]);
  // Found to be a member after the public sets loaded: those carry only the free questions, so fetch them again in
  // full. A page that knew from the start (the dashboard) served them in full already.
  const wasMember = useRef(member);
  useEffect(() => {
    if (!member || wasMember.current) return;
    wasMember.current = true;
    for (const key of [...asked.current]) { const [week, category] = key.split(":"); load(Number(week), category as PrepCategory, true); }
  }, [member, load]);
  const retry = useCallback((week: number, category: PrepCategory) => {
    setSets(current => { const next = { ...current }; delete next[`${week}:${category}`]; return next; });
    load(week, category);
  }, [load]);
  return { sets, load, retry };
}

/** True once the element is within 600px of the viewport: nothing personal or extra loads before that. */
function useNear(ref: RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || near) return;
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) setNear(true); }, { rootMargin: "600px 0px" });
    observer.observe(node);
    return () => observer.disconnect();
  }, [near, ref]);
  return near;
}

const NO_PROGRESS: PrepProgress = { signedIn: false, stored: false, answers: {}, scores: {} };
type Answered = { correct: boolean; tallies: number[] } | null;
/**
 * The learner's answers for `week` and their score in each of `weeks`: from the account when signed in, else from
 * this browser. `answer` records a pick (on the server, which checks it and returns the question's tallies) and
 * `clear` empties a set for Try again.
 */
function usePrepProgress(week: number, weeks: number[], enabled: boolean) {
  // Tagged with the week its answers belong to, so moving to another week never shows the last week's picks.
  const [state, setState] = useState<{ week: number; data: PrepProgress }>({ week, data: NO_PROGRESS });
  const progress = state.week === week ? state.data : { ...state.data, answers: {} };
  const setProgress = useCallback((update: (current: PrepProgress) => PrepProgress) =>
    setState(current => ({ week, data: update(current.week === week ? current.data : { ...current.data, answers: {} }) })), [week]);
  const weekList = weeks.join(",");
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    fetch(`/api/test-prep/progress?week=${week}&weeks=${weekList}`).then(response => response.ok ? response.json() as Promise<PrepProgress> : null).catch(() => null)
      .then(data => { if (!live) return;
        const loaded = data?.signedIn ? data : localProgress(week);
        // Picks made while this was loading are kept on top of what was stored.
        setProgress(current => ({ ...loaded, answers: Object.fromEntries([...new Set([...Object.keys(loaded.answers), ...Object.keys(current.answers)])].map(track => [track, { ...loaded.answers[track], ...current.answers[track] }])) }));
      });
    return () => { live = false; };
  }, [week, weekList, enabled, setProgress]);

  const answer = useCallback(async (track: string, item: PrepQuestion, chosen: number): Promise<Answered> => {
    const correct = chosen === item.correct;
    setProgress(current => {
      if (current.answers[track]?.[item.id] !== undefined) return current;
      const score = current.scores[week] ?? { answered: 0, right: 0, tracks: 0 };
      const tracks = Object.keys({ ...current.answers, [track]: true }).length;
      return { ...current, answers: { ...current.answers, [track]: { ...current.answers[track], [item.id]: chosen } }, scores: { ...current.scores, [week]: { answered: score.answered + 1, right: score.right + (correct ? 1 : 0), tracks } } };
    });
    if (!progress.signedIn) saveLocal(week, track, item.id, chosen, correct);
    try {
      const response = await fetch("/api/test-prep/answer", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ week, track, question: item.id, chosen }) });
      return response.ok ? await response.json() as { correct: boolean; tallies: number[] } : null;
    } catch { return null; }
  }, [week, progress.signedIn, setProgress]);

  const clear = useCallback((track: string) => {
    setProgress(current => {
      const removed = current.answers[track] ?? {};
      const score = current.scores[week];
      const answers = { ...current.answers }; delete answers[track];
      return { ...current, answers, scores: score ? { ...current.scores, [week]: { ...score, answered: Math.max(0, score.answered - Object.keys(removed).length) } } : current.scores };
    });
    if (progress.signedIn) void fetch("/api/test-prep/progress", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ week, track }) }).catch(() => {});
    else clearLocal(week, track);
  }, [week, progress.signedIn, setProgress]);

  return { progress, answer, clear };
}

/* ---------- The score dial ---------- */
function Dial({ right, total, answered }: { right: number; total: number; answered: number }) {
  const r = 30, c = 2 * Math.PI * r;
  const share = total ? right / total : 0;
  return <svg className={styles.dial} viewBox="0 0 72 72" aria-hidden="true">
    <circle cx="36" cy="36" r={r} className={styles.dialTrack} />
    <circle cx="36" cy="36" r={r} className={styles.dialDone} strokeOpacity={answered ? 1 : 0} strokeDasharray={`${(answered / Math.max(1, total)) * c} ${c}`} />
    <circle cx="36" cy="36" r={r} className={styles.dialRight} strokeOpacity={right ? 1 : 0} strokeDasharray={`${share * c} ${c}`} />
    <text x="36" y="34" className={styles.dialBig}>{right}</text>
    <text x="36" y="49" className={styles.dialSmall}>of {total}</text>
  </svg>;
}

/** Read only in event handlers (a pick), never while rendering. */
const clock = () => Date.now();
const seconds = (ms: number) => { const s = Math.round(ms / 1000); return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s`; };

/* ---------- One track's seven questions and its answer sheet ---------- */
type QuizProps = { track: PrepTrack; week: number; uid: string; chosen: Record<string, number>; progress: PrepProgress;
  onAnswer: (item: PrepQuestion, chosen: number) => Promise<Answered>; onClear: () => void; access: StudyBuddyAccessState };
/** The explanation without a leading sentence that only restates the answer ("Answer: X."); null when nothing is left. */
const plain = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
const same = (a: string, b: string) => { const x = plain(a); return x !== "" && x === plain(b); };
function reasonOf(why: string | undefined, answer: string) {
  if (!why) return null;
  const rest = why.trim().replace(/^(?:correct\s+)?answer\s*(?:is)?\s*[:\-–]\s*/i, "");
  if (same(rest, answer)) return null;
  // "Answer: <the option>. Because …" keeps only "Because …".
  const first = /^([\s\S]+?[.!?])\s+([\s\S]*)$/.exec(rest);
  if (first && same(first[1], answer)) return first[2].trim() || null;
  return rest === why.trim() ? why : rest.charAt(0).toUpperCase() + rest.slice(1);
}
function PrepQuiz({ track, week, uid, chosen, progress, onAnswer, onClear, access }: QuizProps) {
  const { b } = useBoardWords();
  const [reveal, setReveal] = useState(false);
  const [tallies, setTallies] = useState<PrepTallies | null>(null);
  const [started, setStarted] = useState<number | null>(null);
  const [took, setTook] = useState<number | null>(null);
  const [notice, setNotice] = useState("");
  // Five questions a page; the rest stay in the HTML, hidden, so the answers are still there for search engines.
  const [page, setPage] = useState(0);
  const list = useRef<HTMLOListElement>(null);
  const count = track.questions.length;
  const pages = Math.ceil(count / PREP_PAGE_SIZE);
  // Locked questions (a non-member's) are not part of the score: it counts the questions this visitor can answer.
  const open = track.questions.filter(item => !item.locked);
  const lockedCount = count - open.length;
  const total = open.length;
  const turnPage = (to: number) => {
    setPage(to);
    requestAnimationFrame(() => {
      const top = list.current?.getBoundingClientRect().top ?? 0;
      if (top < 80) list.current?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      list.current?.querySelector<HTMLElement>("li:not([hidden]) [role=group] button")?.focus({ preventScroll: true });
    });
  };
  const answered = open.filter(item => chosen[item.id] !== undefined).length;
  const right = open.filter(item => chosen[item.id] === item.correct).length;
  const finished = answered === total;
  const anyShown = reveal || answered > 0;
  const tallyAsked = useRef(false);
  // Everyone's picks, once there is an answer on show (a resumed set, or "Show all answers").
  useEffect(() => {
    if (!anyShown || tallyAsked.current) return;
    tallyAsked.current = true;
    fetch(`/api/test-prep/tallies?week=${week}&track=${track.id}`).then(response => response.ok ? response.json() as Promise<{ tallies: PrepTallies }> : null).catch(() => null)
      .then(data => { if (data) setTallies(current => ({ ...data.tallies, ...current })); });
  }, [anyShown, week, track.id]);

  const pick = (item: PrepQuestion, option: number) => {
    if (item.locked || chosen[item.id] !== undefined || reveal) return;
    const now = clock();
    const first = started ?? now;
    if (started === null) setStarted(now);
    if (answered + 1 === total) setTook(now - first);
    void onAnswer(item, option).then(result => { if (result?.tallies?.length) setTallies(current => ({ ...current, [item.id]: result.tallies })); });
  };
  const keyed = (item: PrepQuestion) => (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key = event.key.toUpperCase();
    const at = /^[1-6]$/.test(key) ? Number(key) - 1 : LETTERS.indexOf(key);
    if (at >= 0 && at < item.options.length) { event.preventDefault(); pick(item, at); }
  };
  const flash = (text: string) => { setNotice(text); window.setTimeout(() => setNotice(""), 2400); };
  const copy = async (item: PrepQuestion) => {
    const text = `${item.q}\n${item.options.map((option, i) => `${LETTERS[i]}. ${option}`).join("\n")}`;
    try { await navigator.clipboard.writeText(text); flash("Question copied"); } catch { flash("Copying is blocked in this browser"); }
  };
  const share = async (text: string) => {
    const url = `${window.location.origin}/#test-your-preparation`;
    try {
      if (navigator.share) { await navigator.share({ title: "Test your preparation · MasterClass Buddy", text, url }); return; }
      await navigator.clipboard.writeText(`${text} ${url}`); flash("Link copied");
    } catch { /* closed the share sheet */ }
  };
  const reset = () => { onClear(); setReveal(false); setStarted(null); setTook(null); };
  const percent = total ? Math.round((right / total) * 100) : 0;
  const onPage = track.questions.slice(page * PREP_PAGE_SIZE, (page + 1) * PREP_PAGE_SIZE);
  const firstLocked = onPage.find(item => item.locked)?.id;
  const signIn = access !== "subscription_required" && access !== "member";

  return <div className={styles.quiz}>
    <div className={styles.paper}>
    <ol ref={list} id={`${uid}-questions`} className={styles.questions} key={page}>
      {track.questions.map((item, n) => {
        const head = `${uid}-q${n + 1}`;
        const away = Math.floor(n / PREP_PAGE_SIZE) !== page;
        if (item.locked) return [
          item.id === firstLocked && <li key="unlock" className={styles.unlock}>
            <span className={styles.unlockIcon} aria-hidden="true"><Lock size={18} /></span>
            <div>
              <p className={styles.unlockTitle}>Questions {PREP_FREE + 1}–{count} of every set are for members</p>
              <p className={styles.unlockText}>The first {PREP_FREE} are free. A subscription opens all {count} each week, with the answers, why they are right and how other learners answered, here and in the history.</p>
            </div>
            <div className={styles.unlockActions}>
              <Link className={styles.unlockCta} href="/subscribe"><Sparkles size={14} aria-hidden="true" />Subscribe to unlock</Link>
              {signIn && <Link className={styles.unlockLink} href={SIGN_IN}>Already a member? Sign in</Link>}
            </div>
          </li>,
          <li key={item.id} className={styles.question} data-locked="" hidden={away}>
            <div className={styles.qTop}>
              <span className={styles.qNo} aria-hidden="true">Q{n + 1}</span>
              <div className={styles.qHead}><h4 id={head}>{item.q}</h4></div>
              <span className={styles.lockTag}><Lock size={12} aria-hidden="true" />Members</span>
            </div>
          </li>,
        ];
        const mine = chosen[item.id];
        const shown = reveal || mine !== undefined;
        const counts = tallies?.[item.id] ?? [];
        const votes = counts.reduce((sum, count) => sum + count, 0);
        return <li key={item.id} className={styles.question} hidden={away} onKeyDown={shown ? undefined : keyed(item)} data-result={mine === undefined ? undefined : mine === item.correct ? "right" : "wrong"}>
          <div className={styles.qTop}>
            <span className={styles.qNo} aria-hidden="true">Q{n + 1}</span>
            <div className={styles.qHead}>
              <h4 id={head}>{item.q}</h4>
              {item.topic && item.topic !== track.name && <span className={styles.qTopic}><Tag size={12} aria-hidden="true" />{b(item.topic)}</span>}
            </div>
            <div className={styles.qActions}>
              <IconAction icon={Copy} label="Copy question" tone="sky" onClick={() => void copy(item)} />
              <IconAction icon={Share2} label="Share question" tone="lilac" onClick={() => void share(`Can you answer this? ${item.q}`)} />
            </div>
          </div>
          {item.asked && <p className={styles.asked}>{item.asked}</p>}
          {item.code && <pre className={styles.code}><code>{item.code}</code></pre>}
          <div className={styles.options} role="group" aria-labelledby={head}>
            {item.options.map((option, i) => {
              const state = !shown ? undefined : i === item.correct ? "correct" : i === mine ? "wrong" : "rest";
              const share = votes ? Math.round((counts[i] ?? 0) / votes * 100) : null;
              return <button type="button" key={i} data-tone={toneAt(i)} data-state={state} aria-pressed={mine === i} disabled={shown} aria-keyshortcuts={`${LETTERS[i]} ${i + 1}`} onClick={() => pick(item, i)}>
                {shown && share !== null && <span className={styles.bar} style={{ width: `${share}%` }} aria-hidden="true" />}
                <kbd className={styles.bubble} aria-hidden="true">{LETTERS[i]}</kbd>
                <span className={styles.optionText}>{option}</span>
                {shown && share !== null && <span className={styles.pct}>{share}%</span>}
                {state === "correct" && <Check className={styles.mark} size={17} aria-label="Correct answer" />}
                {state === "wrong" && <X className={styles.mark} size={17} aria-label="Your answer" />}
              </button>;
            })}
          </div>
          {shown && votes > 0 && <p className={styles.crowd}><Users size={14} aria-hidden="true" />{votes === 1 ? "1 learner has" : `${votes} learners have`} answered: {Math.round((counts[item.correct] ?? 0) / votes * 100)}% got it right</p>}
          {/* In the HTML for readers and search engines; opens with the answer, and a reader can open it to check without answering. */}
          <details key={shown ? "open" : "shut"} open={shown} className={styles.answer}>
            <summary><Lightbulb size={16} aria-hidden="true" />{mine === undefined ? (shown ? `The answer is ${LETTERS[item.correct]}` : "Show the answer and why") : mine === item.correct ? "Correct, and here is why" : `Not quite: the answer is ${LETTERS[item.correct]}`}</summary>
            <div className={styles.answerBody}>
              <div className={styles.answerKey}>
                <span className={styles.answerLabel}>Correct answer</span>
                <p><kbd aria-hidden="true">{LETTERS[item.correct]}</kbd><span><span className={styles.srOnly}>Option {LETTERS[item.correct]}: </span>{item.options[item.correct]}</span><Check size={18} aria-hidden="true" /></p>
              </div>
              {reasonOf(item.why, item.options[item.correct]) && <div className={styles.answerWhy}>
                <span className={styles.answerLabel}><Lightbulb size={13} aria-hidden="true" />Why</span>
                <p>{reasonOf(item.why, item.options[item.correct])}</p>
              </div>}
            </div>
          </details>
        </li>;
      })}
    </ol>
    <Pager className={styles.quizPager} page={page} pages={pages} total={count} onPage={turnPage} label="Questions" noun="questions" controls={`${uid}-questions`} />
    </div>

    <aside className={styles.sheet} aria-label={`${b(track.name)} answer sheet`}>
      <div className={styles.sheetHead}>
        <span className={styles.omr}>OMR</span>
        <div>
          <strong>Answer sheet</strong>
          <span>Week of {prepDate(week).slice(4)}</span>
        </div>
        <span className={styles.sheetTrack} data-tone={trackTone(track.id)}><TrackMark id={track.id} name={track.name} techId={track.techId} /><span>{b(track.name)}</span></span>
      </div>
      <ol className={styles.grid} aria-hidden="true">
        {track.questions.map((item, n) => {
          const mine = chosen[item.id];
          const shown = reveal || mine !== undefined;
          if (item.locked) return <li key={item.id} data-locked="" data-here={Math.floor(n / PREP_PAGE_SIZE) === page || undefined} onClick={() => { if (Math.floor(n / PREP_PAGE_SIZE) !== page) turnPage(Math.floor(n / PREP_PAGE_SIZE)); }}>
            <span className={styles.gridNo}>{String(n + 1).padStart(2, "0")}</span>
            <span className={styles.gridLock}><Lock size={12} aria-hidden="true" />Members</span>
          </li>;
          return <li key={item.id} data-here={Math.floor(n / PREP_PAGE_SIZE) === page || undefined} onClick={() => { if (Math.floor(n / PREP_PAGE_SIZE) !== page) turnPage(Math.floor(n / PREP_PAGE_SIZE)); }}>
            <span className={styles.gridNo}>{String(n + 1).padStart(2, "0")}</span>
            {item.options.map((_, i) => <span key={i} className={styles.dot} data-filled={mine === i || undefined} data-key={shown && i === item.correct ? (mine === i ? "right" : "answer") : mine === i && shown ? "wrong" : undefined}>{LETTERS[i]}</span>)}
            <span className={styles.gridMark}>{mine === undefined ? "" : mine === item.correct ? <Check size={14} aria-hidden="true" /> : <X size={14} aria-hidden="true" />}</span>
          </li>;
        })}
      </ol>
      <div className={styles.scoreRow}>
        <Dial right={right} total={total} answered={answered} />
        <p className={styles.score} role="status">
          {answered === 0 ? <>Pick an answer to begin. Press A–D on a question to answer from the keyboard.</>
            : finished ? <><b>{percent}%</b>{percent === 100 ? "Full marks." : percent >= 60 ? "Well prepared." : "Worth another look."}</>
            : <><b>{answered}/{total}</b>answered so far</>}
          {finished && lockedCount > 0 && <span className={styles.took}><Lock size={13} aria-hidden="true" />{lockedCount} more with a subscription</span>}
          {took !== null && <span className={styles.took}><Timer size={13} aria-hidden="true" />Finished in {seconds(took)}</span>}
        </p>
      </div>
      <div className={styles.toolbar} role="toolbar" aria-label="Answer sheet actions">
        <IconAction icon={Eye} label="Show all answers" tone="lilac" pressed={reveal} onClick={() => setReveal(true)} />
        <IconAction icon={RotateCcw} label="Try again" tone="lemon" onClick={reset} />
        <IconAction icon={Share2} label="Share my score" tone="sky" onClick={() => void share(answered ? `I got ${right} of ${total} on this week's ${track.name} set.` : `This week's ${track.name} questions.`)} />
        <IconAction icon={BookOpen} label={`Practise more ${track.name} questions`} tone="mint" href={track.href} />
      </div>
      <p className={styles.sync}>
        {progress.signedIn
          ? (progress.stored ? <><CloudCheck size={15} aria-hidden="true" />Saved to your account</> : <><HardDrive size={15} aria-hidden="true" />Saved for this visit</>)
          : <><HardDrive size={15} aria-hidden="true" />Saved on this device. <Link href={SIGN_IN}><LogIn size={14} aria-hidden="true" />Sign in</Link> to keep it on every device.</>}
      </p>
      <p className={styles.notice} role="status">{notice}</p>
    </aside>
  </div>;
}

/** Board Exams names in the reader's language (user request 2026-12-07): boards, classes, subjects and chapter tags,
 *  and the category tabs beside them. A topic tag ("Class 10 · Triangles") is translated part by part. */
const CATEGORY_HI: Record<string, string> = { "Tech interviews": "टेक इंटरव्यू", "Top govt. exams": "प्रमुख सरकारी परीक्षाएँ" };
function useBoardWords() {
  const { language } = useLanguage(); const hi = language === "hi";
  return { hi, b: (text: string) => hi ? CATEGORY_HI[text] ?? boardHi(text, true).split(" · ").map(part => boardHi(part, true)).join(" · ") : text };
}

/* ---------- Categories, tracks and the chosen set ---------- */
type BrowserProps = { week: number; sets: Record<string, Entry>; load: (week: number, category: PrepCategory) => void; retry: (week: number, category: PrepCategory) => void; uid: string;
  enabled?: boolean; progress: PrepProgress; onAnswer: (track: string, item: PrepQuestion, chosen: number) => Promise<Answered>; onClear: (track: string) => void;
  /** Whether the visitor may open every question, and if not what unlocks them (sign in, or a plan). */
  access: StudyBuddyAccessState };
function PrepBrowser({ week, sets, load, retry, uid, enabled = true, progress, onAnswer, onClear, access }: BrowserProps) {
  const india = useIndiaAccess();
  const { hi, b } = useBoardWords();
  const categories = PREP_CATEGORIES.filter(item => india || !item.india);
  const [picked, setPicked] = useState<PrepCategory>("tech");
  const category = categories.some(item => item.id === picked) ? picked : "tech";
  // Board exams has a tab per board (UP, CBSE, ICSE), then a tab per class (9 to 12), each with its own subject sets
  // (user requests 2026-12-07); the chosen set and page are remembered per category and, in Board exams, per board and class.
  const [boardPick, setBoardPick] = useState<PrepBoard>("up");
  const [classPick, setClassPick] = useState<PrepClass>("10");
  const scope = category === "board" ? `board:${boardPick}:${classPick}` : category;
  const [trackOf, setTrackOf] = useState<Partial<Record<string, string>>>({});
  useEffect(() => { if (enabled) load(week, category); }, [enabled, week, category, load]);
  const entry = sets[`${week}:${category}`];
  const listed = PREP_TRACKS.filter(item => item.category === category && (category !== "board" || (item.board === boardPick && item.cls === classPick)));
  const tracks = Array.isArray(entry) ? entry.filter(item => listed.some(row => row.id === item.id)) : [];
  const trackId = trackOf[scope] ?? listed[0]?.id;
  const [pageOf, setPageOf] = useState<Partial<Record<string, number>>>({});
  // Board exams shows its six subjects on one page (user request 2026-12-07); the other categories page by PREP_PAGE_SIZE.
  const pageSize = category === "board" ? PREP_BOARD_PAGE_SIZE : PREP_PAGE_SIZE;
  const trackPages = Math.ceil(listed.length / pageSize);
  const trackPage = Math.min(pageOf[scope] ?? 0, Math.max(0, trackPages - 1));
  const trackRow = `${uid}-tracks`;
  const track = tracks.find(item => item.id === trackId) ?? tracks[0];
  const panel = `${uid}-panel`;
  const started = (id: PrepCategory) => PREP_TRACKS.filter(item => item.category === id && Object.keys(progress.answers[item.id] ?? {}).length).length;
  // Turning the page picks that page's first set (or last, going back by keyboard), so the questions below always
  // belong to a visible chip; `dir` slides the new chips in from the side they come from.
  const [dir, setDir] = useState<1 | -1>(1);
  const turn = (to: number, focusLast = false) => {
    if (to < 0 || to >= trackPages) return;
    setDir(to > trackPage ? 1 : -1);
    setPageOf(current => ({ ...current, [scope]: to }));
    const page = listed.slice(to * pageSize, (to + 1) * pageSize);
    setTrackOf(current => ({ ...current, [scope]: (focusLast ? page[page.length - 1] : page[0]).id }));
    if (focusLast || document.activeElement?.closest(`#${trackRow}`)) requestAnimationFrame(() => {
      const buttons = document.querySelectorAll<HTMLButtonElement>(`#${trackRow} button`);
      buttons[focusLast ? buttons.length - 1 : 0]?.focus();
    });
  };
  const tabId = (id: PrepCategory) => `${uid}-tab-${id}`;
  const railLabel = `${category === "board" ? `${b(PREP_BOARDS.find(item => item.id === boardPick)?.name ?? "")} ${b(`Class ${classPick}`)}` : categories.find(item => item.id === category)?.name} sets`;
  const rail = <div className={styles.railWrap}>
    <div className={styles.rail}>
      <Step className={styles.railStep} dir="prev" disabled={trackPage === 0} onClick={() => turn(trackPage - 1)} noun="sets" controls={trackRow} />
      <div id={trackRow} key={`${scope}:${trackPage}`} data-dir={dir} className={styles.tracks} role="group" aria-label={railLabel}
        onKeyDown={event => rove(event, step => turn(trackPage + step, step < 0))}>
        {listed.slice(trackPage * pageSize, (trackPage + 1) * pageSize).map(item => {
          const selected = item.id === (track?.id ?? trackId);
          return <button type="button" key={item.id} data-tone={trackTone(item.id)} aria-pressed={selected} tabIndex={selected ? 0 : -1} aria-controls={panel} onClick={() => setTrackOf(current => ({ ...current, [scope]: item.id }))}>
            <span className={styles.chipWell}><TrackMark id={item.id} name={item.name} techId={item.techId} /></span>
            <span className={styles.chipName}>{category === "board" ? b(item.name) : item.name}</span>
            <SetProgress done={Object.keys(progress.answers[item.id] ?? {}).length} total={access === "member" ? PREP_PER_WEEK : PREP_FREE} />
          </button>;
        })}
      </div>
      <Step className={styles.railStep} dir="next" disabled={trackPage >= trackPages - 1} onClick={() => turn(trackPage + 1)} noun="sets" controls={trackRow} />
    </div>
    <Pager className={styles.railPager} page={trackPage} pages={trackPages} total={listed.length} label="Sets" noun="sets" controls={trackRow} onPage={to => turn(to)} />
    </div>;
  return <div className={styles.browser}>
    {categories.length > 1 && <div className={styles.categories} role="tablist" aria-label="Category" onKeyDown={event => rove(event)}>
      {categories.map(item => {
        const look = CATEGORY_LOOK[item.id]; const selected = item.id === category; const count = PREP_TRACKS.filter(track => track.category === item.id).length; const begun = started(item.id);
        return <button type="button" role="tab" id={tabId(item.id)} key={item.id} data-tone={look.tone} aria-selected={selected} tabIndex={selected ? 0 : -1} aria-controls={panel} onClick={() => setPicked(item.id)}>
          <span className={styles.tabIcon} aria-hidden="true"><look.icon size={19} /></span>
          <span className={styles.tabName}>{b(item.name)}</span>
          <span className={styles.tabMeta}>{hi ? `${count} सेट${begun ? ` · ${begun} शुरू` : ""}` : `${count} sets${begun ? ` · ${begun} started` : ""}`}</span>
        </button>;
      })}
    </div>}
    {category === "board" ? <div className={styles.picker}>
      {/* Board exams, compact (user requests 2026-12-07): board and class side by side as two segmented controls with
          the week's set spelled out at the end of the row, then the subjects. */}
      <div className={styles.pickTop}>
        <div className={styles.pickGroup}>
          <span className={styles.pickLabel} aria-hidden="true">{b("Board")}</span>
          <div className={styles.boards} role="group" aria-label={b("Board")} onKeyDown={event => rove(event)}>
            {PREP_BOARDS.map((item, index) => {
              const selected = item.id === boardPick; const begun = PREP_TRACKS.filter(track => track.board === item.id && Object.keys(progress.answers[track.id] ?? {}).length).length;
              const sets = PREP_TRACKS.filter(track => track.board === item.id).length;
              const label = hi ? `${b(item.name)}, ${sets} सेट${begun ? `, ${begun} शुरू` : ""}` : `${item.name}, ${sets} sets${begun ? `, ${begun} started` : ""}`;
              return <button type="button" key={item.id} data-tone={toneAt(index + 1)} aria-pressed={selected} tabIndex={selected ? 0 : -1} aria-controls={panel} aria-label={label} title={label} onClick={() => setBoardPick(item.id)}>
                <span className={styles.boardBadge} aria-hidden="true">{item.name.replace(" Board", "")}</span>
                <span className={styles.boardName} aria-hidden="true">{b(item.name)}</span>
                {begun > 0 && <i aria-hidden="true">{begun}</i>}
              </button>;
            })}
          </div>
        </div>
        <div className={styles.pickGroup}>
          <span className={styles.pickLabel} aria-hidden="true">{b("Class")}</span>
          <div className={styles.classes} role="group" aria-label={b("Class")} onKeyDown={event => rove(event)}>
            {PREP_CLASSES.map(item => {
              const selected = item.id === classPick; const begun = PREP_TRACKS.filter(track => track.board === boardPick && track.cls === item.id && Object.keys(progress.answers[track.id] ?? {}).length).length;
              return <button type="button" key={item.id} aria-pressed={selected} tabIndex={selected ? 0 : -1} aria-controls={panel} aria-label={hi ? `${b(item.name)}${begun ? `, ${begun} शुरू` : ""}` : `${item.name}${begun ? `, ${begun} started` : ""}`} onClick={() => setClassPick(item.id)}>
                {item.id}{begun > 0 && <i aria-hidden="true" />}
              </button>;
            })}
          </div>
        </div>
        <p className={styles.pickSummary}><b>{hi ? `इस हफ़्ते ${PREP_PER_WEEK} प्रश्न` : `${PREP_PER_WEEK} questions this week`}</b><small>{b(PREP_BOARDS.find(item => item.id === boardPick)?.name ?? "")}, {b(`Class ${classPick}`)}, {b((track && listed.some(item => item.id === track.id) ? track : listed[0])?.name ?? "")}</small></p>
      </div>
      <div className={styles.pickSubjects}>
        <span className={styles.pickLabel} aria-hidden="true">{b("Subject")}</span>
        {rail}
      </div>
    </div> : rail}
    <div id={panel} className={styles.panel} role={categories.length > 1 ? "tabpanel" : undefined} aria-labelledby={categories.length > 1 ? tabId(category) : undefined} aria-live="polite" aria-busy={!entry}>
      {entry === "error" ? <div className={styles.note}><p>These questions did not load. Check your connection and try again.</p><button type="button" onClick={() => retry(week, category)}><RotateCcw size={15} aria-hidden="true" />Load the questions</button></div>
        : !track ? <div className={styles.skeleton} aria-label="Loading questions">{Array.from({ length: 3 }, (_, i) => <span key={i} />)}</div>
        : <PrepQuiz key={`${week}:${track.id}`} track={track} week={week} uid={`${uid}-${track.id}`} chosen={progress.answers[track.id] ?? {}} progress={progress} access={access}
            onAnswer={(item, option) => onAnswer(track.id, item, option)} onClear={() => onClear(track.id)} />}
    </div>
  </div>;
}

/* ---------- Time to the next set ---------- */
const minuteTicks = (notify: () => void) => { const timer = setInterval(notify, 30_000); return () => clearInterval(timer); };
/** This week at a glance: the countdown to the next set over a bar of the week gone by, then the set's numbers. */
function WeekPanel({ week, total, streak }: { week: number; total: number; streak: number }) {
  const minute = useSyncExternalStore(minuteTicks, () => Math.floor(Date.now() / 60_000), () => null);
  const left = minute === null ? null : nextWeekStart(minute * 60_000).getTime() - minute * 60_000;
  const days = left === null ? 0 : Math.floor(left / 86_400_000), hours = left === null ? 0 : Math.floor((left % 86_400_000) / 3_600_000);
  const gone = left === null ? 0 : Math.min(100, Math.max(0, 100 - (left / (7 * 86_400_000)) * 100));
  const next = prepDate(week + 1);
  return <aside className={styles.glance} aria-label="This week's sets">
    <div className={styles.panelTop}>
      <span className={styles.panelIcon} data-tone="sky" aria-hidden="true"><Timer size={18} /></span>
      <p><small>Next set opens in</small><b>{left !== null && left > 0 ? (days > 0 ? `${days}d ${hours}h` : `${hours}h ${Math.floor((left % 3_600_000) / 60_000)}m`) : next.slice(4, -5)}</b></p>
      <time className={styles.panelWhen} dateTime={weekStartDate(week + 1)}>{next.slice(0, -5)}, 00:00 IST</time>
    </div>
    <div className={styles.weekBar} role="img" aria-label={`${Math.round(gone)}% of this week gone`}><span style={{ width: `${gone}%` }} /></div>
    <p className={styles.weekEnds} aria-hidden="true"><span>{prepDate(week).slice(4, -5)}</span><span>{next.slice(4, -5)}</span></p>
    <dl className={styles.panelStats}>
      <div data-tone="lilac"><dt>Questions a set</dt><dd><ListChecks size={15} aria-hidden="true" />{PREP_PER_WEEK}</dd></div>
      <div data-tone="mint"><dt>Sets this week</dt><dd><Layers size={15} aria-hidden="true" />{total}</dd></div>
      <div data-tone="peach"><dt>Weeks in a row</dt><dd><Flame size={15} aria-hidden="true" />{streak}</dd></div>
    </dl>
  </aside>;
}

/** The learner's record across the earlier weeks: an accuracy ring, one cell per week (oldest left, its bar the
 * share right, a click opens it) and the totals in a line of chips. */
function RecordPanel({ weeks, scores, chosen, onPick }: { weeks: number[]; scores: PrepProgress["scores"]; chosen?: number; onPick: (week: number) => void }) {
  const taken = weeks.filter(at => scores[at]?.answered);
  const answered = taken.reduce((sum, at) => sum + scores[at].answered, 0), right = taken.reduce((sum, at) => sum + scores[at].right, 0);
  const percent = answered ? Math.round((right / answered) * 100) : 0;
  const r = 22, c = 2 * Math.PI * r;
  return <aside className={`${styles.glance} ${styles.record}`} aria-label="Your record">
    <div className={styles.recTop}>
      <span className={styles.recRing} aria-hidden="true">
        <svg viewBox="0 0 52 52"><circle cx="26" cy="26" r={r} /><circle cx="26" cy="26" r={r} strokeDasharray={`${(percent / 100) * c} ${c}`} strokeOpacity={percent ? 1 : 0} /></svg>
        <b>{answered ? `${percent}%` : <Target size={18} />}</b>
      </span>
      <p><small>Your record</small><b>{answered ? `${right} of ${answered} right` : "No week taken yet"}</b><span>{answered ? `Across ${taken.length} ${taken.length === 1 ? "week" : "weeks"}` : "Pick a week to start"}</span></p>
    </div>
    <ol className={styles.cells} aria-label="Weeks, oldest first">
      {weeks.slice(0, 8).reverse().map(at => {
        const score = scores[at], share = score?.answered ? Math.round((score.right / score.answered) * 100) : null;
        const [, day, month] = prepDate(at).split(" ");
        return <li key={at}><button type="button" aria-pressed={at === chosen} data-taken={share !== null || undefined} onClick={() => onPick(at)}
          aria-label={`Week of ${prepDate(at)}: ${score?.answered ? `${score.right} of ${score.answered} right` : "not taken"}`}>
          <span className={styles.cellDate}>{day} {month}</span>
          <span className={styles.cellBar}><i style={{ width: `${share ?? 0}%` }} /></span>
          <span className={styles.cellScore}>{score?.answered ? `${score.right}/${score.answered}` : "–"}</span>
        </button></li>;
      })}
    </ol>
    <dl className={styles.recStats}>
      <div data-tone="sky"><CalendarDays size={13} aria-hidden="true" /><dd>{weeks.length}</dd><dt>archived</dt></div>
      <div data-tone="lemon"><BadgeCheck size={13} aria-hidden="true" /><dd>{taken.length}</dd><dt>taken</dt></div>
      <div data-tone="rose"><PenLine size={13} aria-hidden="true" /><dd>{answered}</dd><dt>answers</dt></div>
    </dl>
  </aside>;
}

/* ---------- The sections ---------- */
/** Sign in, then land on the dashboard's Test your preparation page (signed-in visitors do not see the landing page). */
const SIGN_IN = "/sign-in?redirect=%2Flearning%2Ftest-your-preparation";
/** The visitor's access: from the server when the page already knows (the dashboard), otherwise checked once near. */
function usePrepAccess(near: boolean, member?: boolean): StudyBuddyAccessState {
  const checked = useStudyBuddyAccess(near && member === undefined);
  return member === undefined ? checked : member ? "member" : "subscription_required";
}
/** This week's sets. `initial`: the Tech interview sets, rendered with the page. `member`: given by a page that read
 *  it on the server (the Learning Dashboard), which then serves `initial` in full to members. `embedded`: inside a
 *  dashboard page with its own title, so the section drops its kicker and takes a smaller h2. */
export function LandingTestPrep({ week, initial, member, embedded = false }: Readonly<{ week: number; initial: PrepWeek; member?: boolean; embedded?: boolean }>) {
  const Title = embedded ? "h2" : "h3";
  const india = useIndiaAccess();
  const uid = useId().replace(/:/g, "");
  const section = useRef<HTMLElement>(null);
  const near = useNear(section);
  const access = usePrepAccess(near, member);
  const { sets, load, retry } = useWeekSets(initial, access === "member");
  const { progress, answer, clear } = usePrepProgress(week, prepHistoryWeeks(week), near);
  const streak = prepStreak(progress.scores, week);
  const total = PREP_TRACKS.filter(track => india || track.category === "tech").length;
  return <section ref={section} id="test-your-preparation" className={frame.section} data-embedded={embedded || undefined} data-ground="wash" aria-labelledby={`${uid}-title`}><div className={embedded ? undefined : home.inner}>
    <div className={styles.head}>
      <div className={styles.headCopy}>
        {!embedded && <p className={styles.kicker}><ClipboardCheck size={14} aria-hidden="true" />Weekly quiz<span>{total} sets · {(total * PREP_PER_WEEK).toLocaleString("en-IN")} questions</span></p>}
        <Title data-h2="" id={`${uid}-title`}>{embedded ? `This week's sets` : "Test your preparation"}</Title>
        {embedded ? <p className={styles.headLede}>{total} sets of {PREP_PER_WEEK} objective questions, opened on <b>{prepDate(week)}</b>. Answer on the sheet, then read why each answer is right.</p>
        : <p className={styles.headLede}>{PREP_PER_WEEK} new questions for each {india ? "technology and exam" : "technology"} every Monday at 00:00 IST, with the answer, why it is right and how others answered. The first {PREP_FREE} are free; members get all {PREP_PER_WEEK}. This week opened <b>{prepDate(week)}</b>.</p>}
        <ol className={styles.howTo} aria-label="How it works">
          <li data-tone="sky"><MousePointerClick size={14} aria-hidden="true" />Pick a set</li>
          <li data-tone="mint"><PenLine size={14} aria-hidden="true" />Fill in the sheet</li>
          <li data-tone="peach"><Lightbulb size={14} aria-hidden="true" />Read why</li>
        </ol>
      </div>
      <WeekPanel week={week} total={total} streak={streak} />
    </div>
    <PrepBrowser week={week} sets={sets} load={load} retry={retry} uid={uid} progress={progress} onAnswer={answer} onClear={clear} access={access} />
  </div></section>;
}

/** Every earlier week's sets, newest first, five dates a page, each with the learner's score. Nothing loads until the section is near. */
export function LandingTestPrepHistory({ week, member, embedded = false }: Readonly<{ week: number; member?: boolean; embedded?: boolean }>) {
  const india = useIndiaAccess();
  const uid = useId().replace(/:/g, "");
  const weeks = prepHistoryWeeks(week);
  const pages = Math.max(1, Math.ceil(weeks.length / PREP_PAGE_SIZE));
  const [page, setPage] = useState(0);
  const [chosen, setChosen] = useState(weeks[0]);
  const section = useRef<HTMLElement>(null);
  const near = useNear(section);
  const access = usePrepAccess(near, member);
  const { sets, load, retry } = useWeekSets(undefined, access === "member");
  const { progress, answer, clear } = usePrepProgress(chosen ?? week, weeks, near && weeks.length > 0);
  const shown = weeks.slice(page * PREP_PAGE_SIZE, (page + 1) * PREP_PAGE_SIZE);
  const turn = (to: number) => { setPage(to); setChosen(weeks[to * PREP_PAGE_SIZE]); };
  const pickWeek = (at: number) => { setPage(Math.floor(weeks.indexOf(at) / PREP_PAGE_SIZE)); setChosen(at); };
  const Title = embedded ? "h2" : "h3";
  return <section ref={section} id="test-your-preparation-history" className={frame.section} data-embedded={embedded || undefined} data-ground="paper" aria-labelledby={`${uid}-title`}><div className={embedded ? undefined : home.inner}>
    <div className={styles.head}>
      <div className={styles.headCopy}>
        {!embedded && <p className={styles.kicker}><HistoryIcon size={14} aria-hidden="true" />Archive<span>{weeks.length} {weeks.length === 1 ? "week" : "weeks"} · {(weeks.length * PREP_TRACKS.filter(track => india || track.category === "tech").length).toLocaleString("en-IN")} sets</span></p>}
        <Title data-h2="" id={`${uid}-title`}>{embedded ? "Earlier weeks" : "Test your preparation: history"}</Title>
        <p className={styles.headLede}>Every earlier weekly set, by the Monday it opened, with your score beside each date. Pick a week to answer its questions or check the answers you missed.</p>
      </div>
      {weeks.length > 0 && <RecordPanel weeks={weeks} scores={progress.scores} chosen={chosen} onPick={pickWeek} />}
    </div>
    {weeks.length === 0 ? <p className={styles.note}>The first sets move here on {prepDate(week + 1)}, when the next ones open.</p> :
    <div className={styles.history}>
      <nav className={styles.dates} aria-label="Weekly sets by date">
        <ol id={`${uid}-dates`}>
          {shown.map(item => {
            const score = progress.scores[item];
            const [, day, month, year] = prepDate(item).split(" ");
            return <li key={item}><button type="button" data-tone={toneAt(week - item - 1)} aria-pressed={item === chosen} onClick={() => setChosen(item)}>
              <span className={styles.leaf} aria-hidden="true"><i>{month}</i><b>{day}</b></span>
              <span className={styles.dateText}><strong><span className={styles.srOnly}>Week of Monday </span>{day} {month} {year}</strong><small>{item === week - 1 ? "Last week" : `${week - item} weeks ago`}</small></span>
              <em className={styles.dateScore} data-done={score?.answered ? true : undefined}>{score?.answered ? <><Check size={12} strokeWidth={3} aria-hidden="true" />{score.right}/{score.answered}</> : "Not taken"}</em>
            </button></li>;
          })}
        </ol>
        <Pager className={styles.datePager} page={page} pages={pages} total={weeks.length} onPage={turn} label="Weeks" noun="weeks" controls={`${uid}-dates`} />
      </nav>
      <div className={styles.historyBody}>
        <p className={styles.historyDate}><CalendarDays size={16} aria-hidden="true" />Week of <b>{prepDate(chosen)}</b></p>
        {/* Not keyed by the date: the category and track stay chosen while the reader moves between weeks. */}
        <PrepBrowser week={chosen} sets={sets} load={load} retry={retry} uid={`${uid}-${chosen}`} enabled={near} progress={progress} onAnswer={answer} onClear={clear} access={access} />
      </div>
    </div>}
  </div></section>;
}

