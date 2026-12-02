"use client";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  Clock, ArrowLeft, ArrowRight, BarChart3, BookmarkCheck, Bookmark, CheckCircle2, ChevronLeft, ChevronRight, CircleSlash, ClipboardCheck, Crown, Eraser, Flag, Flame, Gauge,
  History, LayoutGrid, Layers, ListChecks, Loader2, Medal, Play, PlayCircle, Printer, RotateCcw, Scale, Search, Send, Sparkles, Square, Star, Target, Timer, Hourglass, Trash2, Trophy, XCircle,
  Maximize2, Minimize2, ShieldAlert, Users, FileText, GraduationCap, Dumbbell,
} from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogTitle } from "./ui/dialog";
import { useLanguage } from "./language-provider";
import { useExamLocale, useExamShards } from "./exam-locale";
import {
  askedChips, clock, eligible, mockSize, pickMock, pickQuestions, QUESTION_COUNTS, scoreQuiz, sectionOf, testSeconds, timeReport, TIMERS,
  type Answers, type MockPattern, type QuizQuestion, type QuizResult, type QuizSource, type Rating, type TimerChoice,
} from "@/lib/test-quiz";
import { attemptDetail, useQuizHistory, useQuizSession, useQuizStanding } from "@/lib/use-quiz-progress";
import type { AttemptDetail, AttemptInput, HistoryPage, QuizDashboardId, QuizMode, QuizSession, Standing } from "@/lib/quiz-progress";
import { QuizHistory } from "./quiz-history";
import { quizSources, type QuizDashboard } from "@/lib/test-quiz-sources";
import styles from "./test-quiz.module.css";

/*
 * Test Quiz (user request 2026-12-01), a sidebar page in the Tech Learning, Board Exams, Government Exams and IELTS
 * dashboards: choose a bank, subjects, number of questions, timer and rating; take the test (any order, mark for review,
 * a question palette, a countdown that submits on time); then the result: score with negative marking, grade, score
 * board of your attempts, subject-wise strengths and areas to improve, and every question with your answer, the right
 * answer, marks and where it was asked before. The engine is lib/test-quiz.ts, the banks lib/test-quiz-sources.ts.
 * Ten questions to a page (or one at a time). Every attempt, with each answer, is saved to the learner's account in
 * Supabase (supabase/migrations/0059_quiz_progress.sql, lib/use-quiz-progress.ts) and listed ten to a page for review,
 * and the test in progress is saved as they answer, so it resumes after a reload or on another device.
 */
type Tr = (en: string, hi: string) => string;
type Phase = "setup" | "instructions" | "test" | "result";
const LETTERS = ["A", "B", "C", "D", "E", "F"];
const DASHBOARD: Record<QuizDashboard, [string, string]> = {
  tech: ["Tech Learning", "टेक लर्निंग"], boards: ["Board Exams", "बोर्ड परीक्षाएँ"], exams: ["Government Exams", "सरकारी परीक्षाएँ"], ielts: ["IELTS Preparation", "आईईएलटीएस तैयारी"],
};
const signed = (n: number) => n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0";
/** Questions per page while testing and in the answer review. */
export const QUIZ_PAGE = 10;
type Layout = "page" | "single";
type Pending = { kind: "resume"; session: QuizSession } | { kind: "review"; attempt: AttemptDetail };
const LAYOUT_KEY = "mc-quiz-layout";

export function TestQuiz({ dashboard }: { dashboard: QuizDashboard }) {
  const { language } = useLanguage(); const hi = language === "hi";
  const tr: Tr = useCallback((en, hindi) => hi ? hindi : en, [hi]);
  const { dictionary, localize } = useExamLocale();
  const say = useCallback((text: string) => dictionary[text] ?? text, [dictionary]);
  const sources = useMemo(() => quizSources(dashboard), [dashboard]);
  // Attempts and the test in progress live in Supabase (lib/use-quiz-progress.ts), or this browser until it is ready.
  const progress = useQuizHistory(dashboard);
  const session = useQuizSession(dashboard);

  // ----- Setup
  const [sourceId, setSourceId] = useState(sources[0].id);
  const source = sources.find(s => s.id === sourceId) ?? sources[0];
  useExamShards(source.shards ?? []);
  const [pool, setPool] = useState<{ id: string; rows: QuizQuestion[] } | { id: string; error: true } | null>(null);
  useEffect(() => {
    let live = true;
    source.load().then(rows => { if (live) setPool({ id: source.id, rows }); }, () => { if (live) setPool({ id: source.id, error: true }); });
    return () => { live = false; };
  }, [source]);
  const loaded = pool?.id === source.id && "rows" in pool ? pool.rows : null;
  const failed = pool?.id === source.id && "error" in pool;
  const [subjects, setSubjects] = useState<string[]>([]);
  const [rating, setRating] = useState<Rating>("any");
  const [count, setCount] = useState(20);
  const [timer, setTimer] = useState<TimerChoice>("pace");
  const [layout, setLayout] = useState<Layout>("page");
  // Practice (choose everything) or a full-length mock on the paper's official pattern (user request 2026-12-02).
  const [modeChoice, setMode] = useState<QuizMode>("practice");
  const mode: QuizMode = source.mock ? modeChoice : "practice";
  useEffect(() => { try { const saved = localStorage.getItem(LAYOUT_KEY); if (saved === "page" || saved === "single") setLayout(saved); } catch {} }, []); // eslint-disable-line react-hooks/set-state-in-effect -- browser storage is only readable after hydration.
  const chooseLayout = (next: Layout) => { setLayout(next); try { localStorage.setItem(LAYOUT_KEY, next); } catch {} };

  // ----- Test
  const [phase, setPhase] = useState<Phase>("setup");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [answers, setAnswers] = useState<Answers>({});
  const [marked, setMarked] = useState<Set<string>>(new Set());
  const [visited, setVisited] = useState<Set<string>>(new Set());
  const [index, setIndex] = useState(0);
  const [startedAt, setStartedAt] = useState(0);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [now, setNow] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const submitting = useRef(false);
  // The mode the running test was started in, seconds spent per question, and how often the test window was left.
  const [testMode, setTestMode] = useState<QuizMode>("practice");
  const spent = useRef<Record<string, number>>({});
  const cursor = useRef<{ id: string; at: number } | null>(null);
  const [switches, setSwitches] = useState(0);
  const [away, setAway] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  /** Adds the time since the current question was opened to it, and starts timing `next` (none: stop timing). */
  const lap = useCallback((next?: string) => {
    const t = Date.now(); const c = cursor.current;
    // Never negative, even if the system clock moves back.
    if (c) spent.current[c.id] = (spent.current[c.id] ?? 0) + Math.max(0, t - c.at) / 1000;
    cursor.current = next ? { id: next, at: t } : null;
  }, []);
  const secondsOf = useCallback(() => Object.fromEntries(Object.entries(spent.current).map(([id, n]) => [id, Math.round(n)])), []);
  // The seconds per question as the result shows them, fixed when the result opens.
  const [resultSeconds, setResultSeconds] = useState<Record<string, number>>({});

  // ----- Result
  const [result, setResult] = useState<QuizResult | null>(null);
  const [attempt, setAttempt] = useState<AttemptDetail | null>(null);
  const [reviewing, setReviewing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [timeUp, setTimeUp] = useState(false);
  const [pending, setPending] = useState<Pending | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const top = useRef<HTMLDivElement>(null);
  const toTop = () => top.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const begin = useCallback((rows: QuizQuestion[], seconds: number | null, runMode: QuizMode) => {
    const start = Date.now();
    const end = seconds ? start + seconds * 1000 : null;
    setQuestions(rows); setAnswers({}); setMarked(new Set()); setVisited(new Set(rows[0] ? [rows[0].id] : [])); setIndex(0);
    setStartedAt(start); setNow(start); setDeadline(end); setTimeUp(false); setResult(null); setAttempt(null); setReviewing(false); setNotice(null);
    spent.current = {}; cursor.current = rows[0] ? { id: rows[0].id, at: start } : null; setSwitches(0); setAway(false); setTestMode(runMode);
    submitting.current = false; setPhase("test"); requestAnimationFrame(toTop);
    // A mock runs full screen, like the exam hall's computer (the browser may refuse; the test runs either way).
    if (runMode === "mock") document.documentElement.requestFullscreen?.().catch(() => {});
    session.put({ sourceId: source.id, questionIds: rows.map(q => q.id), answers: {}, marked: [], index: 0, startedAt: start, deadline: end, settings: { timer, rating, subjects, mode: runMode, spent: {}, switches: 0 } }, true);
  }, [session, source.id, rating, subjects, timer]);
  const paced = (rows: QuizQuestion[]) => testSeconds(timer, rows.length, source.pace);
  const start = () => {
    if (!loaded) return;
    if (mode === "mock") { setPhase("instructions"); requestAnimationFrame(toTop); return; }
    const rows = pickQuestions(loaded, { subjects, rating, count, seed: Date.now() }); begin(rows, paced(rows), "practice");
  };
  const startMock = () => { if (loaded && source.mock) begin(pickMock(loaded, source.mock, Date.now()), source.mock.minutes * 60, "mock"); };

  // Every answer, mark and move is saved (debounced) so a reload or another device resumes the test.
  useEffect(() => {
    if (phase !== "test" || !questions.length) return;
    session.put({ sourceId: source.id, questionIds: questions.map(q => q.id), answers: Object.fromEntries(Object.entries(answers).filter(([, v]) => v !== undefined)) as Record<string, number>,
      marked: [...marked], index, startedAt, deadline, settings: { timer, rating, subjects, mode: testMode, spent: secondsOf(), switches } });
  }, [phase, questions, answers, marked, index, switches]); // eslint-disable-line react-hooks/exhaustive-deps -- saved on the learner's own changes only.

  const submit = useCallback(async (auto: boolean) => {
    if (submitting.current) return; submitting.current = true;
    lap(); const seconds = secondsOf(); setResultSeconds(seconds);
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {});
    const scored = scoreQuiz(questions, answers);
    const mock = testMode === "mock" && source.mock ? source.mock : null;
    const input: AttemptInput = { dashboard, sourceId: source.id, sourceName: mock ? `${source.name} · Full mock` : source.name,
      settings: { questionIds: questions.map(q => q.id), timer: mock ? "mock" : timer, rating, subjects, mode: testMode, switches, ...(mock ? { paper: mock.paper } : {}) },
      score: scored.score, max: scored.max, percent: scored.percent, correct: scored.correct, wrong: scored.wrong, skipped: scored.skipped,
      seconds: Math.min(86400, Math.max(0, Math.round((Date.now() - startedAt) / 1000))), timedOut: auto,
      subjects: scored.subjects.map(({ subject, total, correct, wrong, skipped, score, max, percent }) => ({ subject, total, correct, wrong, skipped, score, max, percent })),
      answers: scored.rows.map(r => ({ id: r.question.id, subject: r.question.subject, chosen: r.chosen ?? null, correct: r.question.correct, status: r.status, earned: r.earned, marks: r.question.marks, seconds: Math.min(86400, seconds[r.question.id] ?? 0) })),
      startedAt: new Date(startedAt).toISOString() };
    setResult(scored); setAttempt(attemptDetail(input, "pending")); setTimeUp(auto); setReviewing(false); setConfirming(false); setPhase("result"); setSaving(true); requestAnimationFrame(toTop);
    session.clear();
    setAttempt(await progress.save(input)); setSaving(false);
  }, [questions, answers, source, startedAt, dashboard, timer, rating, subjects, session, progress, lap, secondsOf, testMode, switches]);

  // The countdown: ticks every second and submits the whole test when time is up.
  const submitRef = useRef(submit); useEffect(() => { submitRef.current = submit; }, [submit]);
  useEffect(() => {
    if (phase !== "test") return;
    const id = setInterval(() => { const t = Date.now(); setNow(t); if (deadline && t >= deadline) void submitRef.current(true); }, 1000);
    return () => clearInterval(id);
  }, [phase, deadline]);
  // Leaving the page mid-test asks first (the answers are saved either way).
  useEffect(() => {
    if (phase !== "test") return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); };
    window.addEventListener("beforeunload", warn); return () => window.removeEventListener("beforeunload", warn);
  }, [phase]);
  // In a mock, leaving the test window (another tab or app) is counted and shown, as an exam invigilator would note it.
  useEffect(() => {
    if (phase !== "test" || testMode !== "mock") return;
    const onVisibility = () => { if (document.hidden) { setSwitches(n => n + 1); setAway(true); } };
    document.addEventListener("visibilitychange", onVisibility); return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [phase, testMode]);
  useEffect(() => {
    const onChange = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange); return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
  const toggleFullscreen = () => { if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); else document.documentElement.requestFullscreen?.().catch(() => {}); };

  // Resuming a saved test or opening a past attempt waits for its question bank, then rebuilds the questions by id.
  /* eslint-disable react-hooks/set-state-in-effect -- the questions can only be rebuilt once their bank has loaded. */
  useEffect(() => {
    if (!pending || !loaded) return;
    const wanted = pending.kind === "resume" ? pending.session.sourceId : pending.attempt.sourceId;
    if (source.id !== wanted) return;
    const byId = new Map(loaded.map(q => [q.id, q]));
    setPending(null);
    if (pending.kind === "resume") {
      const s = pending.session; const rows = s.questionIds.map(id => byId.get(id)).filter((q): q is QuizQuestion => Boolean(q));
      if (rows.length !== s.questionIds.length) { session.clear(); setNotice(tr("That test's questions have changed since, so it could not be resumed.", "उस टेस्ट के प्रश्न बदल गए हैं, इसलिए वह फिर से शुरू नहीं हो सका।")); return; }
      const at = Math.min(s.index, rows.length - 1);
      setQuestions(rows); setAnswers(s.answers); setMarked(new Set(s.marked)); setVisited(new Set(rows.slice(0, at + 1).map(q => q.id))); setIndex(at);
      setStartedAt(s.startedAt); setNow(Date.now()); setDeadline(s.deadline); setTimeUp(false); setResult(null); setAttempt(null); setReviewing(false);
      const extra = s.settings as { mode?: QuizMode; spent?: Record<string, number>; switches?: number };
      setTestMode(extra.mode === "mock" ? "mock" : "practice"); spent.current = { ...(extra.spent ?? {}) }; cursor.current = { id: rows[at].id, at: Date.now() };
      setSwitches(extra.switches ?? 0); setAway(false);
      submitting.current = false; setPhase("test");
    } else {
      const a = pending.attempt; const rows = a.answers.map(r => byId.get(r.id)).filter((q): q is QuizQuestion => Boolean(q));
      if (!rows.length) { setNotice(tr("That test's questions are no longer in the bank.", "उस टेस्ट के प्रश्न अब बैंक में नहीं हैं।")); return; }
      const chosen: Answers = Object.fromEntries(a.answers.filter(r => r.chosen !== null).map(r => [r.id, r.chosen as number]));
      setResultSeconds(Object.fromEntries(a.answers.filter(r => r.seconds !== undefined).map(r => [r.id, r.seconds as number])));
      setTestMode(a.settings.mode === "mock" ? "mock" : "practice");
      setQuestions(rows); setAnswers(chosen); setResult(scoreQuiz(rows, chosen)); setAttempt(a); setTimeUp(a.timedOut); setReviewing(true); setSaving(false); setPhase("result");
    }
    requestAnimationFrame(toTop);
  }, [pending, loaded, source.id, session, tr]);
  /* eslint-enable react-hooks/set-state-in-effect */
  const resume = () => {
    const s = session.saved; if (!s) return;
    if (!sources.some(x => x.id === s.sourceId)) { session.clear(); return; }
    setSourceId(s.sourceId);
    const saved = s.settings as { timer?: TimerChoice | "mock"; rating?: Rating; subjects?: string[]; mode?: QuizMode };
    if (saved.timer !== undefined && saved.timer !== "mock") setTimer(saved.timer); if (saved.mode) setMode(saved.mode); if (saved.rating) setRating(saved.rating); if (saved.subjects) setSubjects(saved.subjects);
    setPending({ kind: "resume", session: s });
  };
  const openAttempt = async (id: string) => {
    const a = await progress.open(id);
    if (!a || !sources.some(x => x.id === a.sourceId)) { setNotice(tr("That attempt could not be opened.", "वह प्रयास खुल नहीं सका।")); return; }
    setNotice(null); setSourceId(a.sourceId); setPending({ kind: "review", attempt: a });
  };

  const go = useCallback((next: number) => {
    const q = questions[next]; if (!q) return;
    if (cursor.current?.id !== q.id) lap(q.id);
    setIndex(next); setVisited(current => current.has(q.id) ? current : new Set(current).add(q.id));
  }, [questions, lap]);
  const answer = useCallback((id: string, option: number) => setAnswers(current => ({ ...current, [id]: option })), []);
  const clearAnswer = useCallback((id: string) => setAnswers(current => { const next = { ...current }; delete next[id]; return next; }), []);
  const toggleMark = useCallback((id: string) => setMarked(current => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; }), []);
  // Keys while testing: A–D or 1–4 answer the current question, ← → move, M marks it for review.
  useEffect(() => {
    if (phase !== "test" || confirming) return;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.metaKey || event.ctrlKey || event.altKey || target?.closest("input, textarea, select, [contenteditable=true]")) return;
      const q = questions[index]; if (!q) return;
      const key = event.key.toLowerCase();
      const option = "1234".indexOf(key) >= 0 ? "1234".indexOf(key) : "abcd".indexOf(key);
      if (option >= 0 && option < q.options.length) { event.preventDefault(); answer(q.id, option); }
      else if (key === "arrowright") go(index + 1);
      else if (key === "arrowleft") go(index - 1);
      else if (key === "m") toggleMark(q.id);
    };
    window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey);
  }, [phase, confirming, questions, index, answer, go, toggleMark]);

  // Shown in the reader's language; scoring reads ids and option numbers, so translation never changes a mark.
  const shown = useMemo(() => localize(questions), [questions, localize]);
  const history = <QuizHistory tr={tr} say={say} history={progress.history} onPage={progress.setPage} onOpen={id => void openAttempt(id)} onDelete={id => void progress.remove(id)} onClear={() => void progress.remove()} current={attempt?.id} />;

  return <div ref={top} className={styles.root} lang={hi ? "hi" : "en"}>
    {notice && <p className={styles.notice} role="status">{notice}</p>}
    {pending && <p className={styles.muted}><Loader2 size={15} className={styles.spin} aria-hidden="true" />{tr("Opening…", "खुल रहा है…")}</p>}
    {phase === "setup" && <Setup {...{ tr, say, dashboard, sources, source, loaded, failed, subjects, rating, count, timer, layout, stats: progress.history?.stats ?? null, history }}
      resume={session.saved && !pending ? { session: session.saved, name: sources.find(s => s.id === session.saved!.sourceId)?.name ?? "" } : null} onResume={resume} onDiscard={session.clear}
      mode={mode} onMode={setMode}
      onSource={id => { setSourceId(id); setSubjects([]); setRating("any"); }} onSubjects={setSubjects} onRating={setRating} onCount={setCount} onTimer={setTimer} onLayout={chooseLayout} onStart={start} />}
    {phase === "instructions" && source.mock && <Instructions tr={tr} say={say} source={source} mock={source.mock} size={loaded ? pickMock(loaded, source.mock, 1).length : 0}
      onBack={() => setPhase("setup")} onBegin={startMock} />}
    {phase === "test" && <Test {...{ tr, say, source, questions: shown, answers, marked, visited, index, now, startedAt, deadline }} layout={testMode === "mock" ? "single" : layout}
      mock={testMode === "mock" ? source.mock : undefined} switches={switches} away={away} onDismissAway={() => setAway(false)} fullscreen={fullscreen} onFullscreen={toggleFullscreen}
      onAnswer={answer} onClear={clearAnswer} onMark={toggleMark} onGo={go} onLayout={chooseLayout} onSubmit={() => setConfirming(true)} />}
    {phase === "result" && result && attempt && <Result {...{ tr, say, source, result, attempt, timeUp, localize, reviewing, saving, history, dashboard }} stats={progress.history?.stats ?? null} stored={progress.history?.stored ?? false}
      mode={testMode} seconds={resultSeconds}
      onRetakeWrong={() => { const rows = result.rows.filter(r => r.status !== "correct").map(r => r.question); begin(rows, paced(rows), "practice"); }}
      onRetake={() => begin(questions, testMode === "mock" && source.mock ? source.mock.minutes * 60 : paced(questions), testMode)}
      onPractise={weak => { setSubjects(weak); setPhase("setup"); requestAnimationFrame(toTop); }}
      onNew={() => { setPhase("setup"); setReviewing(false); requestAnimationFrame(toTop); }} />}

    <Dialog open={confirming} onOpenChange={setConfirming}>
      <DialogContent className={styles.confirm}>
        <DialogTitle>{tr("Submit the whole test?", "पूरा टेस्ट जमा करें?")}</DialogTitle>
        <DialogDescription>{tr("You cannot change answers after submitting. Your result, score board and answer review open at once and are saved to your account.", "जमा करने के बाद उत्तर नहीं बदल सकते। परिणाम, स्कोर बोर्ड और उत्तरों की समीक्षा तुरंत खुलेगी और आपके खाते में सहेजी जाएगी।")}</DialogDescription>
        <SubmitSummary tr={tr} questions={questions} answers={answers} marked={marked} mock={testMode === "mock" ? source.mock : undefined} />
        <DialogFooter>
          <button type="button" className={styles.ghost} onClick={() => setConfirming(false)}><ArrowLeft size={15} aria-hidden="true" />{tr("Keep answering", "उत्तर देते रहें")}</button>
          <button type="button" className={styles.primary} onClick={() => void submit(false)}><Send size={15} aria-hidden="true" />{tr("Submit test", "टेस्ट जमा करें")}</button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>;
}

/* ================================================================ Setup */
function Setup({ tr, say, dashboard, sources, source, loaded, failed, subjects, rating, count, timer, layout, stats, history, resume, mode, onMode, onResume, onDiscard, onSource, onSubjects, onRating, onCount, onTimer, onLayout, onStart }: {
  tr: Tr; say: (text: string) => string; dashboard: QuizDashboard; sources: QuizSource[]; source: QuizSource; loaded: QuizQuestion[] | null; failed: boolean;
  mode: QuizMode; onMode: (mode: QuizMode) => void;
  subjects: string[]; rating: Rating; count: number; timer: TimerChoice; layout: Layout; stats: HistoryPage["stats"] | null; history: ReactNode;
  resume: { session: QuizSession; name: string } | null; onResume: () => void; onDiscard: () => void;
  onSource: (id: string) => void; onSubjects: (subjects: string[]) => void; onRating: (rating: Rating) => void; onCount: (count: number) => void; onTimer: (timer: TimerChoice) => void; onLayout: (layout: Layout) => void; onStart: () => void;
}) {
  const groups = [...new Set(sources.map(s => s.group))];
  const [group, setGroup] = useState(source.group);
  const [query, setQuery] = useState("");
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const listed = sources.filter(s => (terms.length ? true : s.group === group) && terms.every(term => `${s.name} ${say(s.name)} ${s.hint ?? ""} ${s.group}`.toLowerCase().includes(term)));
  const subjectCounts = useMemo(() => { const map = new Map<string, number>(); for (const q of loaded ?? []) map.set(q.subject, (map.get(q.subject) ?? 0) + 1); return [...map].sort((a, b) => b[1] - a[1]); }, [loaded]);
  const available = loaded ? eligible(loaded, { subjects, rating }) : [];
  const size = Math.min(count, available.length);
  const seconds = testSeconds(timer, size, source.pace);
  const marks = available.length ? [...new Set(available.map(q => `${q.marks}|${q.negative}`))] : [];
  // (In a mock every bank question can appear, so `available` already spans its marks.)
  const markLine = marks.length === 1 ? (() => { const [m, n] = marks[0].split("|").map(Number); return n ? tr(`+${m} right · −${n} wrong`, `सही +${m} · गलत −${n}`) : tr(`+${m} each · no negative marking`, `हर प्रश्न +${m} · कोई ऋणात्मक अंकन नहीं`); })()
    : marks.length ? tr("The exam's own marks per subject, with negative marking", "विषय के अनुसार परीक्षा के अपने अंक, ऋणात्मक अंकन सहित") : "–";
  const maxMarks = Math.round(available.slice(0, size).reduce((n, q) => n + q.marks, 0) * 100) / 100;
  const ratingCount = (r: Rating) => loaded ? eligible(loaded, { subjects, rating: r }).length : 0;
  // A full-length mock: the paper as the bank can fill it, its time and maximum marks.
  const mock = mode === "mock" ? source.mock : undefined;
  const mockRows = useMemo(() => mock && loaded ? pickMock(loaded, mock, 1) : [], [mock, loaded]);
  const mockSections = useMemo(() => mock ? mock.sections.map(section => ({ ...section, filled: mockRows.filter(q => sectionOf(mock, q.subject) === section.name).length })) : [], [mock, mockRows]);
  const shownSize = mock ? mockRows.length : size;
  const shownMax = mock ? Math.round(mockRows.reduce((n, q) => n + q.marks, 0) * 100) / 100 : maxMarks;
  const shownSeconds = mock ? mock.minutes * 60 : seconds;
  const toggle = (subject: string) => onSubjects(subjects.includes(subject) ? subjects.filter(s => s !== subject) : [...subjects, subject]);

  return <div className={styles.setup}>
    <header className={styles.hero}>
      <div className={styles.heroText}>
        <p className={styles.kicker}><ClipboardCheck size={15} aria-hidden="true" />{tr(`Test Quiz · ${DASHBOARD[dashboard][0]}`, `टेस्ट क्विज़ · ${DASHBOARD[dashboard][1]}`)}</p>
        <h1>{tr("Test yourself, ", "परीक्षा की तरह, ")}<em>{tr("exactly like the exam.", "खुद को परखें।")}</em></h1>
        <p>{tr("Pick the questions, the number and the timer. Answer in any order, mark questions for review, then submit the whole test for your score, grade, strong and weak areas and a full answer review.",
          "प्रश्न, संख्या और टाइमर चुनें। किसी भी क्रम में उत्तर दें, समीक्षा के लिए चिह्नित करें, फिर पूरा टेस्ट जमा करें: स्कोर, ग्रेड, मज़बूत व कमज़ोर विषय और हर उत्तर की समीक्षा।")}</p>
        <ul className={styles.perks}>
          <li><Timer size={14} aria-hidden="true" />{tr("Timed like the exam", "परीक्षा जैसा समय")}</li>
          <li><Scale size={14} aria-hidden="true" />{tr("Real marking, negative too", "असली अंकन, ऋणात्मक भी")}</li>
          <li><Trophy size={14} aria-hidden="true" />{tr("Score board", "स्कोर बोर्ड")}</li>
          <li><Target size={14} aria-hidden="true" />{tr("Areas to improve", "सुधार के विषय")}</li>
        </ul>
      </div>
      <dl className={styles.heroStats} aria-label={tr("Your score board", "आपका स्कोर बोर्ड")}>
        <div><dt>{tr("Tests taken", "दिए गए टेस्ट")}</dt><dd>{stats?.attempts ?? "–"}</dd></div>
        <div><dt>{tr("Best score", "सर्वश्रेष्ठ स्कोर")}</dt><dd>{stats?.best != null ? `${stats.best}%` : "–"}</dd></div>
        <div><dt>{tr("Average", "औसत")}</dt><dd>{stats?.average != null ? `${stats.average}%` : "–"}</dd></div>
      </dl>
    </header>

    {resume && <ResumeBanner resume={resume} tr={tr} say={say} onResume={onResume} onDiscard={onDiscard} />}

    <div className={styles.setupGrid}>
      <div className={styles.steps}>
        <section className={styles.step} aria-labelledby="tq-step-1">
          <h2 id="tq-step-1"><span>1</span>{tr("Choose the test", "टेस्ट चुनें")}</h2>
          <div className={styles.sourceTools}>
            <label className={styles.search}><Search size={15} aria-hidden="true" /><input value={query} onChange={event => setQuery(event.target.value)} placeholder={tr(`Search ${sources.length} tests`, `${sources.length} टेस्ट खोजें`)} aria-label={tr("Search tests", "टेस्ट खोजें")} /></label>
            {!terms.length && groups.length > 1 && <div className={styles.chips} role="group" aria-label={tr("Test groups", "टेस्ट समूह")}>
              {groups.map(g => <button key={g} type="button" aria-pressed={g === group} onClick={() => setGroup(g)}>{say(g)}</button>)}
            </div>}
          </div>
          <div className={styles.sources} role="radiogroup" aria-label={tr("Tests", "टेस्ट")}>
            {listed.map(s => <button key={s.id} type="button" role="radio" aria-checked={s.id === source.id} onClick={() => onSource(s.id)}>
              <b>{say(s.name)}</b>{s.hint && <small>{say(s.hint)}</small>}
              {s.id === source.id && <CheckCircle2 size={16} className={styles.check} aria-hidden="true" />}
            </button>)}
            {!listed.length && <p className={styles.muted}>{tr("No test matches. Try another word.", "कोई टेस्ट मेल नहीं खाता। कोई और शब्द आज़माएँ।")}</p>}
          </div>
        </section>

        {source.mock && <section className={styles.step} aria-labelledby="tq-step-mode">
          <h2 id="tq-step-mode"><span><GraduationCap size={13} aria-hidden="true" /></span>{tr("Test type", "टेस्ट का प्रकार")}</h2>
          <div className={styles.modeCards} role="radiogroup" aria-label={tr("Test type", "टेस्ट का प्रकार")}>
            <button type="button" role="radio" aria-checked={mode === "practice"} onClick={() => onMode("practice")}>
              <Dumbbell size={18} aria-hidden="true" /><b>{tr("Practice test", "अभ्यास टेस्ट")}</b>
              <small>{tr("Choose subjects, number of questions, timer and rating.", "विषय, प्रश्नों की संख्या, टाइमर और रेटिंग चुनें।")}</small>
            </button>
            <button type="button" role="radio" aria-checked={mode === "mock"} onClick={() => onMode("mock")}>
              <GraduationCap size={18} aria-hidden="true" /><b>{tr("Full-length mock", "पूर्ण मॉक टेस्ट")}</b>
              <small>{tr(`${say(source.mock.paper)}: ${mockSize(source.mock)} questions, ${source.mock.minutes} minutes, official sections and marking, rank among all students.`,
                `${say(source.mock.paper)}: ${mockSize(source.mock)} प्रश्न, ${source.mock.minutes} मिनट, आधिकारिक खंड और अंकन, सभी विद्यार्थियों में रैंक।`)}</small>
            </button>
          </div>
        </section>}

        {mock ? <section className={styles.step} aria-labelledby="tq-step-pattern" aria-busy={!loaded}>
          <h2 id="tq-step-pattern"><span>2</span>{tr("Paper pattern", "प्रश्नपत्र का स्वरूप")}<small>{say(mock.paper)}</small></h2>
          <table className={styles.patternTable}>
            <thead><tr><th scope="col">{tr("Section", "खंड")}</th><th scope="col">{tr("Questions", "प्रश्न")}</th><th scope="col">{tr("Marks", "अंक")}</th></tr></thead>
            <tbody>{mockSections.map(section => { const own = mockRows.filter(q => sectionOf(mock, q.subject) === section.name);
              return <tr key={section.name}><th scope="row">{say(section.name)}</th>
                <td>{loaded ? section.filled : "…"}{loaded && section.filled < section.count && <small>{tr(` of ${section.count}`, ` / ${section.count}`)}</small>}</td>
                <td>{loaded ? Math.round(own.reduce((n, q) => n + q.marks, 0) * 100) / 100 : "…"}</td></tr>; })}</tbody>
          </table>
          {mock.note && <p className={styles.patternNote}><FileText size={14} aria-hidden="true" />{say(mock.note)}</p>}
          {loaded && mockRows.length < mockSize(mock) && <p className={styles.patternNote}>{tr(`The question bank fills ${mockRows.length} of the paper's ${mockSize(mock)} questions; the time stays the paper's own.`, `प्रश्न बैंक से प्रश्नपत्र के ${mockSize(mock)} में से ${mockRows.length} प्रश्न बनते हैं; समय प्रश्नपत्र जितना ही रहेगा।`)}</p>}
        </section> : <>
        <section className={styles.step} aria-labelledby="tq-step-2" aria-busy={!loaded}>
          <h2 id="tq-step-2"><span>2</span>{tr("Subjects", "विषय")}<small>{loaded ? tr(`${loaded.length} questions in ${say(source.name)}`, `${say(source.name)} में ${loaded.length} प्रश्न`) : ""}</small></h2>
          {failed ? <p className={styles.muted}>{tr("These questions could not load. Check your connection and choose the test again.", "प्रश्न लोड नहीं हो सके। कनेक्शन जाँचें और टेस्ट फिर से चुनें।")}</p>
            : !loaded ? <p className={styles.muted}><Loader2 size={15} className={styles.spin} aria-hidden="true" />{tr("Loading questions…", "प्रश्न लोड हो रहे हैं…")}</p>
            : <div className={styles.chips} role="group" aria-label={tr("Subjects", "विषय")}>
              <button type="button" aria-pressed={!subjects.length} onClick={() => onSubjects([])}><Layers size={14} aria-hidden="true" />{tr("All subjects", "सभी विषय")}<i>{loaded.length}</i></button>
              {subjectCounts.map(([subject, n]) => <button key={subject} type="button" aria-pressed={subjects.includes(subject)} onClick={() => toggle(subject)}>{say(subject)}<i>{n}</i></button>)}
            </div>}
        </section>

        <section className={styles.step} aria-labelledby="tq-step-3">
          <h2 id="tq-step-3"><span>3</span>{tr("Number of questions", "प्रश्नों की संख्या")}</h2>
          <div className={styles.chips} role="radiogroup" aria-label={tr("Number of questions", "प्रश्नों की संख्या")}>
            {QUESTION_COUNTS.map(n => <button key={n} type="button" role="radio" aria-checked={count === n} disabled={Boolean(loaded) && n > available.length && n !== QUESTION_COUNTS[0]} onClick={() => onCount(n)}>{n}</button>)}
            {loaded && available.length > 0 && available.length <= 200 && !QUESTION_COUNTS.includes(available.length as never) && <button type="button" role="radio" aria-checked={count === available.length} onClick={() => onCount(available.length)}>{tr(`All ${available.length}`, `सभी ${available.length}`)}</button>}
          </div>
        </section>

        <section className={styles.step} aria-labelledby="tq-step-4">
          <h2 id="tq-step-4"><span>4</span>{tr("Timer", "टाइमर")}</h2>
          <div className={styles.chips} role="radiogroup" aria-label={tr("Timer", "टाइमर")}>
            {TIMERS.map(t => <button key={String(t)} type="button" role="radio" aria-checked={timer === t} onClick={() => onTimer(t)}>
              {t === "pace" ? <><Gauge size={14} aria-hidden="true" />{tr(`Exam pace · ${clock(testSeconds("pace", Math.max(size, 1), source.pace) ?? 0)}`, `परीक्षा की गति · ${clock(testSeconds("pace", Math.max(size, 1), source.pace) ?? 0)}`)}</>
                : t === 0 ? <><Hourglass size={14} aria-hidden="true" />{tr("No timer", "बिना टाइमर")}</> : tr(`${t} min`, `${t} मिनट`)}
            </button>)}
          </div>
        </section>

        <section className={styles.step} aria-labelledby="tq-step-5">
          <h2 id="tq-step-5"><span>5</span>{tr("Which questions", "कौन-से प्रश्न")}</h2>
          <div className={styles.chips} role="radiogroup" aria-label={tr("Question rating", "प्रश्न रेटिंग")}>
            {([["any", tr("All questions", "सभी प्रश्न"), Layers], ["4", tr("Often asked · 4★ and up", "अक्सर पूछे गए · 4★ और ऊपर"), Star], ["5", tr("Most asked · 5★", "सबसे ज़्यादा पूछे गए · 5★"), Flame]] as const)
              .map(([id, label, Icon]) => <button key={id} type="button" role="radio" aria-checked={rating === id} disabled={Boolean(loaded) && !ratingCount(id)} onClick={() => onRating(id)}><Icon size={14} aria-hidden="true" />{label}{loaded && <i>{ratingCount(id)}</i>}</button>)}
          </div>
        </section>

        <section className={styles.step} aria-labelledby="tq-step-6">
          <h2 id="tq-step-6"><span>6</span>{tr("Layout", "लेआउट")}</h2>
          <div className={styles.chips} role="radiogroup" aria-label={tr("Layout", "लेआउट")}>
            <button type="button" role="radio" aria-checked={layout === "page"} onClick={() => onLayout("page")}><LayoutGrid size={14} aria-hidden="true" />{tr(`${QUIZ_PAGE} questions per page`, `हर पृष्ठ पर ${QUIZ_PAGE} प्रश्न`)}</button>
            <button type="button" role="radio" aria-checked={layout === "single"} onClick={() => onLayout("single")}><Square size={13} aria-hidden="true" />{tr("One question at a time", "एक बार में एक प्रश्न")}</button>
          </div>
        </section>
        </>}
      </div>

      <aside className={styles.summary} aria-label={tr("Your test", "आपका टेस्ट")}>
        <p className={styles.summaryKicker}>{tr("Your test", "आपका टेस्ट")}</p>
        <h3>{say(source.name)}{mock && <span className={styles.mockBadge}>{tr("Full mock", "पूर्ण मॉक")}</span>}</h3>
        <dl>
          <div><dt><ListChecks size={14} aria-hidden="true" />{tr("Questions", "प्रश्न")}</dt><dd>{loaded ? shownSize : "…"}</dd></div>
          <div><dt><Trophy size={14} aria-hidden="true" />{tr("Maximum marks", "पूर्णांक")}</dt><dd>{loaded ? shownMax : "…"}</dd></div>
          <div><dt><Clock size={14} aria-hidden="true" />{tr("Time", "समय")}</dt><dd>{shownSeconds ? clock(shownSeconds) : tr("No limit", "असीमित")}</dd></div>
          <div><dt><Scale size={14} aria-hidden="true" />{tr("Marking", "अंकन")}</dt><dd>{markLine}</dd></div>
        </dl>
        <button type="button" className={styles.startButton} disabled={!loaded || !shownSize} onClick={onStart}>{mock ? <><FileText size={17} aria-hidden="true" />{tr("Read instructions", "निर्देश पढ़ें")}</> : <><Play size={17} aria-hidden="true" />{tr("Start the test", "टेस्ट शुरू करें")}</>}</button>
        <ul className={styles.rules}>
          <li>{tr("Answer in any order; change an answer any time before you submit.", "किसी भी क्रम में उत्तर दें; जमा करने से पहले उत्तर कभी भी बदलें।")}</li>
          <li>{tr("Mark a question for review and come back from the palette.", "प्रश्न को समीक्षा के लिए चिह्नित करें और पैलेट से लौटें।")}</li>
          <li>{tr("When the timer ends, the test is submitted for you.", "टाइमर खत्म होते ही टेस्ट अपने-आप जमा हो जाएगा।")}</li>
          <li>{tr("Keys: A–D or 1–4 answer, ← → move, M marks for review.", "कुंजियाँ: A–D या 1–4 उत्तर, ← → आगे-पीछे, M समीक्षा के लिए।")}</li>
          <li>{tr("Your answers are saved as you go, and every result is saved to your account.", "आपके उत्तर साथ-साथ सहेजे जाते हैं और हर परिणाम आपके खाते में सहेजा जाता है।")}</li>
        </ul>
      </aside>
    </div>
    {history}
  </div>;
}

/**
 * The exam's instructions page before a full-length mock (as NTA, UPSC and SSC computer-based tests show them): the
 * paper, its sections and marking, the timer, the palette colours, the buttons, and a declaration to tick before
 * "I am ready to begin".
 */
function Instructions({ tr, say, source, mock, size, onBack, onBegin }: { tr: Tr; say: (text: string) => string; source: QuizSource; mock: MockPattern; size: number; onBack: () => void; onBegin: () => void }) {
  const [agreed, setAgreed] = useState(false);
  return <section className={styles.instructions} aria-labelledby="tq-instructions">
    <header>
      <p className={styles.kicker}><FileText size={15} aria-hidden="true" />{tr("General instructions", "सामान्य निर्देश")} · {say(source.name)}</p>
      <h1 id="tq-instructions">{say(mock.paper)}</h1>
      <dl className={styles.instructionFacts}>
        <div><dt>{tr("Questions", "प्रश्न")}</dt><dd>{size}</dd></div>
        <div><dt>{tr("Duration", "अवधि")}</dt><dd>{tr(`${mock.minutes} minutes`, `${mock.minutes} मिनट`)}</dd></div>
        <div><dt>{tr("Sections", "खंड")}</dt><dd>{mock.sections.length}</dd></div>
      </dl>
    </header>
    <ol className={styles.instructionList}>
      <li>{tr(`The clock at the top counts down from ${mock.minutes} minutes. When it reaches zero, the paper is submitted for you with the answers you have saved.`, `ऊपर की घड़ी ${mock.minutes} मिनट से उल्टी गिनती करती है। शून्य होते ही सहेजे गए उत्तरों के साथ प्रश्नपत्र अपने-आप जमा हो जाएगा।`)}</li>
      <li>{tr("The paper is in sections. Use the section tabs above the question to move between them; you can return to any section until you submit.", "प्रश्नपत्र खंडों में है। खंडों के बीच जाने के लिए प्रश्न के ऊपर के टैब का उपयोग करें; जमा करने तक किसी भी खंड में लौट सकते हैं।")}</li>
      <li>{tr("The question palette on the right shows each question's status:", "दाईं ओर का प्रश्न पैलेट हर प्रश्न की स्थिति दिखाता है:")}
        <ul className={styles.legend} data-inline="">
          <li data-state="new">{tr("Not visited", "नहीं देखा")}</li>
          <li data-state="skipped">{tr("Not answered", "उत्तर नहीं दिया")}</li>
          <li data-state="answered">{tr("Answered", "उत्तर दिया")}</li>
          <li data-state="marked">{tr("Marked for review", "समीक्षा हेतु")}</li>
          <li data-state="marked-answered">{tr("Answered & marked for review (will be evaluated)", "उत्तर दिया व समीक्षा हेतु (मूल्यांकन होगा)")}</li>
        </ul>
      </li>
      <li>{tr("Save & Next saves your answer and opens the next question. Mark for Review & Next flags the question to look at again. Clear Response removes your answer.", "सहेजें व अगला उत्तर सहेजकर अगला प्रश्न खोलता है। समीक्षा हेतु चिह्नित करें व अगला प्रश्न को दोबारा देखने के लिए चिह्नित करता है। उत्तर हटाएँ आपका उत्तर मिटा देता है।")}</li>
      <li>{tr("An answered question marked for review is evaluated. A question marked without an answer is not.", "समीक्षा हेतु चिह्नित उत्तर दिया गया प्रश्न जाँचा जाएगा। बिना उत्तर वाला चिह्नित प्रश्न नहीं।")}</li>
      <li>{tr("The test opens full screen. Leaving the test window (another tab or app) is counted and shown on your result.", "टेस्ट पूर्ण स्क्रीन में खुलेगा। टेस्ट विंडो छोड़ना (दूसरा टैब या ऐप) गिना जाएगा और परिणाम में दिखेगा।")}</li>
      <li>{tr("Your answers are saved as you go, so a lost connection or reload resumes the paper where you left it, with the same time left.", "आपके उत्तर साथ-साथ सहेजे जाते हैं, इसलिए कनेक्शन टूटने या रीलोड होने पर प्रश्नपत्र उतने ही बचे समय के साथ वहीं से जारी होगा।")}</li>
      <li>{tr("After you submit, you get your score, your rank and percentile among every student who took this mock, section-wise analysis, time analysis and every answer explained.", "जमा करने के बाद आपको स्कोर, इस मॉक को देने वाले सभी विद्यार्थियों में रैंक व पर्सेंटाइल, खंडवार विश्लेषण, समय विश्लेषण और हर उत्तर की व्याख्या मिलेगी।")}</li>
    </ol>
    <h2 className={styles.instructionHead}><Scale size={16} aria-hidden="true" />{tr("Sections and marking", "खंड और अंकन")}</h2>
    <ul className={styles.instructionSections}>{mock.sections.map((section, i) => <li key={section.name}><span>{i + 1}</span><b>{say(section.name)}</b><small>{tr(`${section.count} questions`, `${section.count} प्रश्न`)}</small></li>)}</ul>
    {mock.note && <p className={styles.patternNote}><FileText size={14} aria-hidden="true" />{say(mock.note)}</p>}
    <label className={styles.declaration}>
      <input type="checkbox" checked={agreed} onChange={event => setAgreed(event.target.checked)} />
      <span>{tr("I have read and understood the instructions. I will not use any unfair means during this test, and I am ready to begin.", "मैंने निर्देश पढ़ और समझ लिए हैं। मैं इस टेस्ट में कोई अनुचित साधन नहीं अपनाऊँगा/अपनाऊँगी, और मैं शुरू करने के लिए तैयार हूँ।")}</span>
    </label>
    <div className={styles.instructionActions}>
      <button type="button" className={styles.ghost} onClick={onBack}><ArrowLeft size={15} aria-hidden="true" />{tr("Back", "वापस")}</button>
      <button type="button" className={styles.startButton} disabled={!agreed || !size} onClick={onBegin}><Play size={17} aria-hidden="true" />{tr("I am ready to begin", "मैं शुरू करने के लिए तैयार हूँ")}</button>
    </div>
  </section>;
}

/** An unfinished test from earlier (this or another device): resume it or discard it. */
function ResumeBanner({ resume, tr, say, onResume, onDiscard }: { resume: { session: QuizSession; name: string }; tr: Tr; say: (text: string) => string; onResume: () => void; onDiscard: () => void }) {
  const s = resume.session; const answered = Object.keys(s.answers).length; const total = s.questionIds.length;
  const [opened] = useState(() => Date.now());
  const left = s.deadline ? Math.max(0, Math.round((s.deadline - opened) / 1000)) : null;
  return <section className={styles.resume} aria-labelledby="tq-resume">
    <span className={styles.resumeIcon} aria-hidden="true"><PlayCircle size={22} /></span>
    <div>
      <h2 id="tq-resume">{tr("You have an unfinished test", "आपका एक टेस्ट अधूरा है")}</h2>
      <p>{say(resume.name)} · {tr(`${answered} of ${total} answered`, `${total} में से ${answered} उत्तर दिए`)}{left !== null && (left > 0 ? tr(` · ${clock(left)} left`, ` · ${clock(left)} बचा`) : tr(" · time is up: resuming submits it", " · समय पूरा: जारी करते ही जमा होगा"))}</p>
    </div>
    <button type="button" className={styles.primary} onClick={onResume}><Play size={15} aria-hidden="true" />{tr("Resume test", "टेस्ट जारी रखें")}</button>
    <button type="button" className={styles.ghost} onClick={onDiscard}><Trash2 size={14} aria-hidden="true" />{tr("Discard", "छोड़ दें")}</button>
  </section>;
}

/* ================================================================ Test */
/** Page buttons: every page when there are few, otherwise the first, the last and two either side of the current one. */
export function PageButtons({ page, pages, onPage, tr, label }: { page: number; pages: number; onPage: (page: number) => void; tr: Tr; label: string }) {
  if (pages < 2) return null;
  const shown = [...new Set([0, pages - 1, page - 2, page - 1, page, page + 1, page + 2].filter(p => p >= 0 && p < pages))].sort((a, b) => a - b);
  return <nav className={styles.pages} aria-label={label}>
    <button type="button" className={styles.ghost} disabled={page === 0} onClick={() => onPage(page - 1)} aria-label={tr("Previous page", "पिछला पृष्ठ")}><ChevronLeft size={15} aria-hidden="true" /></button>
    {shown.map((p, i) => <span key={p} className={styles.pageGroup}>{i > 0 && p - shown[i - 1] > 1 && <span className={styles.gap} aria-hidden="true">…</span>}
      <button type="button" aria-current={p === page ? "page" : undefined} onClick={() => onPage(p)} aria-label={tr(`Page ${p + 1}`, `पृष्ठ ${p + 1}`)}>{p + 1}</button></span>)}
    <button type="button" className={styles.ghost} disabled={page === pages - 1} onClick={() => onPage(page + 1)} aria-label={tr("Next page", "अगला पृष्ठ")}><ChevronRight size={15} aria-hidden="true" /></button>
  </nav>;
}

function Test({ tr, say, source, questions, answers, marked, visited, index, now, startedAt, deadline, layout, mock, switches, away, fullscreen, onDismissAway, onFullscreen, onAnswer, onClear, onMark, onGo, onLayout, onSubmit }: {
  tr: Tr; say: (text: string) => string; source: QuizSource; questions: QuizQuestion[]; answers: Answers; marked: Set<string>; visited: Set<string>; index: number; now: number; startedAt: number; deadline: number | null; layout: Layout;
  mock?: MockPattern; switches: number; away: boolean; fullscreen: boolean; onDismissAway: () => void; onFullscreen: () => void;
  onAnswer: (id: string, option: number) => void; onClear: (id: string) => void; onMark: (id: string) => void; onGo: (index: number) => void; onLayout: (layout: Layout) => void; onSubmit: () => void;
}) {
  // A mock is in sections (the paper's own order); the palette shows the current section, as computer-based tests do.
  const sections = useMemo(() => {
    if (!mock) return [];
    const out: { name: string; from: number; to: number }[] = [];
    questions.forEach((x, i) => { const name = sectionOf(mock, x.subject); const last = out.at(-1); if (last?.name === name) last.to = i; else out.push({ name, from: i, to: i }); });
    return out;
  }, [mock, questions]);
  const section = sections.find(x => index >= x.from && index <= x.to);
  const answered = questions.filter(x => answers[x.id] !== undefined).length;
  const left = deadline ? Math.max(0, Math.ceil((deadline - now) / 1000)) : null;
  const total = deadline ? Math.round((deadline - startedAt) / 1000) : null;
  const state = (x: QuizQuestion) => marked.has(x.id) ? (answers[x.id] !== undefined ? "marked-answered" : "marked") : answers[x.id] !== undefined ? "answered" : visited.has(x.id) ? "skipped" : "new";
  const pages = Math.ceil(questions.length / QUIZ_PAGE); const page = Math.floor(index / QUIZ_PAGE);
  const onPage = questions.slice(page * QUIZ_PAGE, (page + 1) * QUIZ_PAGE);
  const goPage = (next: number) => { onGo(next * QUIZ_PAGE); requestAnimationFrame(() => document.getElementById("tq-page")?.scrollIntoView({ behavior: "smooth", block: "start" })); };
  const jump = (i: number) => { onGo(i); if (layout === "page") requestAnimationFrame(() => document.getElementById(`tq-q-${i}`)?.scrollIntoView({ behavior: "smooth", block: "center" })); };
  const q = questions[index];
  if (!q) return null;
  return <div className={styles.test}>
    <div className={styles.testBar}>
      <div className={styles.testTitle}><b>{say(source.name)}</b><small>{layout === "page"
        ? tr(`Page ${page + 1} of ${pages} · ${answered} of ${questions.length} answered`, `पृष्ठ ${page + 1} / ${pages} · ${questions.length} में से ${answered} उत्तर दिए`)
        : tr(`Question ${index + 1} of ${questions.length} · ${answered} answered`, `प्रश्न ${index + 1} / ${questions.length} · ${answered} उत्तर दिए`)}</small></div>
      <div className={styles.progress} aria-hidden="true"><span style={{ width: `${(answered / questions.length) * 100}%` }} /></div>
      {left !== null ? <span className={styles.clock} data-low={left <= 60 || undefined} role="timer" aria-live={left <= 60 ? "polite" : "off"} aria-label={tr(`Time left ${clock(left)}`, `बचा समय ${clock(left)}`)}>
        <Timer size={16} aria-hidden="true" />{clock(left)}{total ? <i style={{ width: `${(left / total) * 100}%` }} aria-hidden="true" /> : null}</span>
        : <span className={styles.clock}><History size={16} aria-hidden="true" />{clock((now - startedAt) / 1000)}</span>}
      {mock && <button type="button" className={styles.ghost} onClick={onFullscreen} aria-pressed={fullscreen}>{fullscreen ? <Minimize2 size={15} aria-hidden="true" /> : <Maximize2 size={15} aria-hidden="true" />}{fullscreen ? tr("Exit full screen", "पूर्ण स्क्रीन बंद") : tr("Full screen", "पूर्ण स्क्रीन")}</button>}
      <button type="button" className={styles.primary} onClick={onSubmit}><Send size={15} aria-hidden="true" />{tr("Submit test", "टेस्ट जमा करें")}</button>
    </div>
    {away && <p className={styles.awayWarning} role="alert"><ShieldAlert size={16} aria-hidden="true" />
      <span>{tr(`You left the test window (${switches} time${switches === 1 ? "" : "s"}). In the real exam this is not allowed; it is recorded on your result.`, `आपने टेस्ट विंडो छोड़ी (${switches} बार)। असली परीक्षा में इसकी अनुमति नहीं है; यह आपके परिणाम में दर्ज होगा।`)}</span>
      <button type="button" className={styles.ghost} onClick={onDismissAway}>{tr("Back to the test", "टेस्ट पर लौटें")}</button></p>}
    {sections.length > 1 && <div className={styles.sectionTabs} role="group" aria-label={tr("Sections", "खंड")}>
      {sections.map(x => { const own = questions.slice(x.from, x.to + 1); const done = own.filter(q => answers[q.id] !== undefined).length;
        return <button key={x.name} type="button" aria-pressed={x === section} onClick={() => onGo(x.from)}>{say(x.name)}<small>{done}/{own.length}</small></button>; })}
    </div>}

    <div className={styles.testGrid}>
      <div id="tq-page" className={styles.testMain}>
        {!mock && <div className={styles.layoutBar}>
          <div className={styles.segment} role="radiogroup" aria-label={tr("Layout", "लेआउट")}>
            <button type="button" role="radio" aria-checked={layout === "page"} onClick={() => onLayout("page")}><LayoutGrid size={14} aria-hidden="true" />{tr(`${QUIZ_PAGE} per page`, `हर पृष्ठ पर ${QUIZ_PAGE}`)}</button>
            <button type="button" role="radio" aria-checked={layout === "single"} onClick={() => onLayout("single")}><Square size={13} aria-hidden="true" />{tr("One at a time", "एक बार में एक")}</button>
          </div>
          {layout === "page" && <PageButtons page={page} pages={pages} onPage={goPage} tr={tr} label={tr("Test pages", "टेस्ट के पृष्ठ")} />}
        </div>}

        {layout === "page" ? <>
          <ol className={styles.pageQuestions} start={page * QUIZ_PAGE + 1}>
            {onPage.map((x, k) => { const i = page * QUIZ_PAGE + k;
              return <li key={x.id} id={`tq-q-${i}`} data-current={i === index || undefined} onFocusCapture={() => { if (i !== index) onGo(i); }}>
                <QuestionBody q={x} no={i + 1} tr={tr} chosen={answers[x.id]} marked={marked.has(x.id)} onAnswer={option => { onGo(i); onAnswer(x.id, option); }} onClear={() => onClear(x.id)} onMark={() => onMark(x.id)} />
              </li>; })}
          </ol>
          <div className={styles.pageFoot}>
            <button type="button" className={styles.ghost} onClick={() => goPage(page - 1)} disabled={page === 0}><ArrowLeft size={15} aria-hidden="true" />{tr("Previous page", "पिछला पृष्ठ")}</button>
            <span>{tr(`Questions ${page * QUIZ_PAGE + 1}–${page * QUIZ_PAGE + onPage.length} of ${questions.length}`, `${questions.length} में से प्रश्न ${page * QUIZ_PAGE + 1}–${page * QUIZ_PAGE + onPage.length}`)}</span>
            {page < pages - 1 ? <button type="button" className={styles.primary} onClick={() => goPage(page + 1)}>{tr("Save & next page", "सहेजें व अगला पृष्ठ")}<ArrowRight size={15} aria-hidden="true" /></button>
              : <button type="button" className={styles.primary} onClick={onSubmit}><Send size={15} aria-hidden="true" />{tr("Finish & submit", "समाप्त कर जमा करें")}</button>}
          </div>
        </> : <article className={styles.question} aria-labelledby={`tq-text-${index + 1}`}>
          <QuestionBody q={q} no={index + 1} tr={tr} chosen={answers[q.id]} marked={marked.has(q.id)} onAnswer={option => onAnswer(q.id, option)} onClear={() => onClear(q.id)} onMark={() => onMark(q.id)} big />
          <div className={styles.qActions}>
            {mock && <>
              <button type="button" className={styles.markNext} onClick={() => { if (!marked.has(q.id)) onMark(q.id); onGo(Math.min(index + 1, questions.length - 1)); }}><Bookmark size={14} aria-hidden="true" />{tr("Mark for review & next", "समीक्षा हेतु चिह्नित करें व अगला")}</button>
              <button type="button" className={styles.ghost} onClick={() => onClear(q.id)} disabled={answers[q.id] === undefined}><Eraser size={14} aria-hidden="true" />{tr("Clear response", "उत्तर हटाएँ")}</button>
            </>}
            <span className={styles.grow} />
            <button type="button" className={styles.ghost} onClick={() => onGo(index - 1)} disabled={index === 0}><ArrowLeft size={15} aria-hidden="true" />{tr("Previous", "पिछला")}</button>
            {index < questions.length - 1 ? <button type="button" className={styles.primary} onClick={() => onGo(index + 1)}>{tr("Save & next", "सहेजें व अगला")}<ArrowRight size={15} aria-hidden="true" /></button>
              : <button type="button" className={styles.primary} onClick={onSubmit}><Send size={15} aria-hidden="true" />{tr("Finish & submit", "समाप्त कर जमा करें")}</button>}
          </div>
        </article>}
      </div>

      <aside className={styles.palette} aria-label={tr("Question palette", "प्रश्न पैलेट")}>
        <h3>{tr("Question palette", "प्रश्न पैलेट")}{section && sections.length > 1 && <small>{say(section.name)}</small>}</h3>
        <ol start={section && sections.length > 1 ? section.from + 1 : 1}>{questions.map((x, i) => ({ x, i })).filter(({ i }) => !section || sections.length < 2 || (i >= section.from && i <= section.to)).map(({ x, i }) => <li key={x.id} data-page-start={!mock && i % QUIZ_PAGE === 0 && i > 0 || undefined}><button type="button" data-state={state(x)} aria-current={i === index ? "step" : undefined}
          data-onpage={layout === "page" && Math.floor(i / QUIZ_PAGE) === page || undefined} onClick={() => jump(i)} aria-label={tr(`Question ${i + 1}`, `प्रश्न ${i + 1}`)}>{i + 1}</button></li>)}</ol>
        <ul className={styles.legend}>
          <li data-state="answered">{tr("Answered", "उत्तर दिया")} · {questions.filter(x => state(x) === "answered").length}</li>
          <li data-state="skipped">{tr("Not answered", "उत्तर नहीं दिया")} · {questions.filter(x => state(x) === "skipped").length}</li>
          <li data-state="marked">{tr("Marked for review", "समीक्षा हेतु")} · {questions.filter(x => state(x) === "marked").length}</li>
          <li data-state="marked-answered">{tr("Answered & marked (evaluated)", "उत्तर दिया व चिह्नित (मूल्यांकन होगा)")} · {questions.filter(x => state(x) === "marked-answered").length}</li>
          <li data-state="new">{tr("Not visited", "नहीं देखा")} · {questions.filter(x => state(x) === "new").length}</li>
        </ul>
        <p className={styles.saved}><CheckCircle2 size={13} aria-hidden="true" />{tr("Your answers are saved as you go. You can leave and resume this test later.", "आपके उत्तर साथ-साथ सहेजे जा रहे हैं। आप बाद में यह टेस्ट जारी रख सकते हैं।")}</p>
      </aside>
    </div>
  </div>;
}

/** One question: its chapter, marks and rating, the options, and mark-for-review and clear. */
function QuestionBody({ q, no, tr, chosen, marked, onAnswer, onClear, onMark, big = false }: { q: QuizQuestion; no: number; tr: Tr; chosen: number | undefined; marked: boolean; onAnswer: (option: number) => void; onClear: () => void; onMark: () => void; big?: boolean }) {
  return <>
    <p className={styles.qMeta}>
      <span className={styles.qNo}>{tr(`Q${no}`, `प्र${no}`)}</span>
      <span className={styles.tag}>{q.subject}</span>
      <span className={styles.marks}>{q.negative ? `+${q.marks} · −${q.negative}` : tr(`+${q.marks} mark${q.marks === 1 ? "" : "s"}`, `+${q.marks} अंक`)}</span>
      {q.stars ? <span className={styles.stars} aria-label={tr(`${q.stars} stars`, `${q.stars} स्टार`)}>{Array.from({ length: q.stars }, (_, i) => <Star key={i} size={11} aria-hidden="true" />)}</span> : null}
      {marked && <span className={styles.markedTag}><BookmarkCheck size={12} aria-hidden="true" />{tr("For review", "समीक्षा हेतु")}</span>}
    </p>
    {q.context && <details className={styles.context} open={big}><summary>{q.contextLabel ?? tr("Read the passage", "गद्यांश पढ़ें")}</summary><p>{q.context}</p></details>}
    <p id={`tq-text-${no}`} className={big ? styles.qText : styles.qTextSmall}>{q.q}</p>
    {q.code && <pre className={styles.code}><code>{q.code}</code></pre>}
    <div className={styles.options} data-compact={!big || undefined} role="radiogroup" aria-labelledby={`tq-text-${no}`}>
      {q.options.map((option, i) => <button key={i} type="button" role="radio" aria-checked={chosen === i} onClick={() => onAnswer(i)}><span>{LETTERS[i]}</span>{option}</button>)}
    </div>
    <div className={styles.qTools}>
      <button type="button" className={styles.ghost} onClick={onMark} aria-pressed={marked}>{marked ? <BookmarkCheck size={14} aria-hidden="true" /> : <Bookmark size={14} aria-hidden="true" />}{marked ? tr("Marked for review", "समीक्षा हेतु चिह्नित") : tr("Mark for review", "समीक्षा हेतु चिह्नित करें")}</button>
      <button type="button" className={styles.ghost} onClick={onClear} disabled={chosen === undefined}><Eraser size={14} aria-hidden="true" />{tr("Clear answer", "उत्तर हटाएँ")}</button>
    </div>
  </>;
}

function SubmitSummary({ tr, questions, answers, marked, mock }: { tr: Tr; questions: QuizQuestion[]; answers: Answers; marked: Set<string>; mock?: MockPattern }) {
  const answered = questions.filter(q => answers[q.id] !== undefined).length;
  const names = mock ? [...new Set(questions.map(q => sectionOf(mock, q.subject)))] : [];
  return <>
    <dl className={styles.submitStats}>
      <div data-tone="good"><dt>{tr("Answered", "उत्तर दिए")}</dt><dd>{answered}</dd></div>
      <div data-tone="warn"><dt>{tr("Not answered", "बिना उत्तर")}</dt><dd>{questions.length - answered}</dd></div>
      <div data-tone="info"><dt>{tr("Marked for review", "समीक्षा हेतु")}</dt><dd>{marked.size}</dd></div>
    </dl>
    {names.length > 1 && <table className={styles.patternTable}>
      <thead><tr><th scope="col">{tr("Section", "खंड")}</th><th scope="col">{tr("Answered", "उत्तर दिए")}</th><th scope="col">{tr("Not answered", "बिना उत्तर")}</th><th scope="col">{tr("Marked", "चिह्नित")}</th></tr></thead>
      <tbody>{names.map(name => { const own = questions.filter(q => sectionOf(mock!, q.subject) === name); const done = own.filter(q => answers[q.id] !== undefined).length;
        return <tr key={name}><th scope="row">{name}</th><td>{done}</td><td>{own.length - done}</td><td>{own.filter(q => marked.has(q.id)).length}</td></tr>; })}</tbody>
    </table>}
  </>;
}

/* ================================================================ Result */
type Filter = "all" | "correct" | "wrong" | "skipped";
function Result({ tr, say, source, result, attempt, history, stats, stored, timeUp, reviewing, saving, localize, dashboard, mode, seconds, onRetakeWrong, onRetake, onPractise, onNew }: {
  tr: Tr; say: (text: string) => string; source: QuizSource; result: QuizResult; attempt: AttemptDetail; history: ReactNode; stats: HistoryPage["stats"] | null; stored: boolean;
  dashboard: QuizDashboardId; mode: QuizMode; seconds: Record<string, number>;
  timeUp: boolean; reviewing: boolean; saving: boolean; localize: <T>(value: T) => T;
  onRetakeWrong: () => void; onRetake: () => void; onPractise: (subjects: string[]) => void; onNew: () => void;
}) {
  const [filter, setFilter] = useState<Filter>("all");
  const [reviewPage, setReviewPage] = useState(0);
  const reviewTop = useRef<HTMLDivElement>(null);
  const personalBest = !reviewing && !saving && (stats?.attempts ?? 0) > 1 && attempt.percent >= (stats?.best ?? 101);
  const rows = result.rows.filter(r => filter === "all" || r.status === filter);
  const reviewPages = Math.max(1, Math.ceil(rows.length / QUIZ_PAGE)); const safeReview = Math.min(reviewPage, reviewPages - 1);
  const goReview = (next: number) => { setReviewPage(next); reviewTop.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const circumference = 2 * Math.PI * 52;
  const counts: Record<Filter, number> = { all: result.rows.length, correct: result.correct, wrong: result.wrong, skipped: result.skipped };
  const average = result.rows.length ? Math.round(attempt.seconds / result.rows.length) : 0;
  // Rank and percentile among every student's best on this test (saved attempts only: a browser-only one has no rank).
  const standing = useQuizStanding(dashboard, attempt.sourceId, mode, attempt.percent, !saving && !attempt.id.startsWith("local-") && attempt.id !== "pending");
  const times = useMemo(() => timeReport(result.rows, seconds), [result.rows, seconds]);
  const timed = times.total > 0;
  const switches = Number(attempt.settings.switches ?? 0);
  return <div className={styles.result}>
    {timeUp && <p className={styles.timeUp} role="status"><Clock size={16} aria-hidden="true" />{tr("Time was up, so your test was submitted with the answers you had given.", "समय पूरा हुआ, इसलिए दिए गए उत्तरों के साथ टेस्ट जमा हो गया।")}</p>}
    {switches > 0 && <p className={styles.awayWarning} role="status"><ShieldAlert size={16} aria-hidden="true" /><span>{tr(`The test window was left ${switches} time${switches === 1 ? "" : "s"} during this mock. In the exam hall that would be reported.`, `इस मॉक के दौरान टेस्ट विंडो ${switches} बार छोड़ी गई। परीक्षा केंद्र में इसकी सूचना दी जाती।`)}</span></p>}
    <section className={styles.scoreCard} aria-labelledby="tq-score">
      <div className={styles.ring} data-grade={result.grade.mark}>
        <svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" className={styles.ringTrack} /><circle cx="60" cy="60" r="52" className={styles.ringValue} strokeDasharray={`${(result.percent / 100) * circumference} ${circumference}`} /></svg>
        <span><b>{result.percent}%</b><small>{tr("score", "स्कोर")}</small></span>
      </div>
      <div className={styles.scoreText}>
        <p className={styles.kicker}><Sparkles size={15} aria-hidden="true" />{reviewing ? tr(`Review · ${new Date(attempt.submittedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`, `समीक्षा · ${new Date(attempt.submittedAt).toLocaleDateString("hi-IN", { day: "numeric", month: "short", year: "numeric" })}`) : tr("Your result", "आपका परिणाम")} · {say(source.name)}</p>
        <p className={styles.savedLine}>{saving ? <><Loader2 size={13} className={styles.spin} aria-hidden="true" />{tr("Saving to your account…", "आपके खाते में सहेजा जा रहा है…")}</>
          : reviewing ? null : <><CheckCircle2 size={13} aria-hidden="true" />{stored && !attempt.id.startsWith("local-") ? tr("Saved to your account", "आपके खाते में सहेजा गया") : tr("Saved in this browser", "इस ब्राउज़र में सहेजा गया")}</>}</p>
        <h2 id="tq-score"><span className={styles.gradeMark}>{result.grade.mark}</span>{tr(result.grade.en, result.grade.hi)}</h2>
        <p className={styles.bigScore}>{tr(`${result.score} out of ${result.max} marks`, `${result.max} में से ${result.score} अंक`)}{personalBest && <span className={styles.best}><Crown size={14} aria-hidden="true" />{tr("New personal best", "नया व्यक्तिगत सर्वश्रेष्ठ")}</span>}</p>
        <dl className={styles.scoreStats}>
          <div data-tone="good"><dt><CheckCircle2 size={14} aria-hidden="true" />{tr("Correct", "सही")}</dt><dd>{result.correct}</dd></div>
          <div data-tone="bad"><dt><XCircle size={14} aria-hidden="true" />{tr("Wrong", "गलत")}</dt><dd>{result.wrong}</dd></div>
          <div><dt><CircleSlash size={14} aria-hidden="true" />{tr("Skipped", "छोड़े")}</dt><dd>{result.skipped}</dd></div>
          <div><dt><Target size={14} aria-hidden="true" />{tr("Accuracy", "सटीकता")}</dt><dd>{result.accuracy}%</dd></div>
          <div><dt><History size={14} aria-hidden="true" />{tr("Time taken", "लगा समय")}</dt><dd>{clock(attempt.seconds)}</dd></div>
          <div><dt><Gauge size={14} aria-hidden="true" />{tr("Per question", "प्रति प्रश्न")}</dt><dd>{tr(`${average}s`, `${average} से.`)}</dd></div>
        </dl>
      </div>
    </section>

    <div className={styles.resultGrid}>
      <section className={styles.panel} aria-labelledby="tq-board">
        <h3 id="tq-board"><Medal size={17} aria-hidden="true" />{tr("Score board", "स्कोर बोर्ड")}</h3>
        <dl className={styles.boardStats}>
          <div><dt>{reviewing ? tr("That test", "वह टेस्ट") : tr("This test", "यह टेस्ट")}</dt><dd>{attempt.percent}%</dd></div>
          <div><dt>{tr("Best", "सर्वश्रेष्ठ")}</dt><dd>{stats?.best != null ? `${stats.best}%` : "–"}</dd></div>
          <div><dt>{tr("Average", "औसत")}</dt><dd>{stats?.average != null ? `${stats.average}%` : "–"}</dd></div>
          <div><dt>{tr("Tests taken", "दिए गए टेस्ट")}</dt><dd>{stats?.attempts ?? 1}</dd></div>
        </dl>
        <p className={styles.boardNote}>{stats?.best != null && attempt.percent >= stats.best ? tr("This is your best score on this dashboard.", "यह इस डैशबोर्ड पर आपका सर्वश्रेष्ठ स्कोर है।")
          : stats?.best != null ? tr(`${stats.best - attempt.percent} points below your best. Your full history is below.`, `आपके सर्वश्रेष्ठ से ${stats.best - attempt.percent} अंक कम। पूरा इतिहास नीचे है।`) : null}</p>
      </section>

      <StandingPanel tr={tr} standing={standing} percent={attempt.percent} mode={mode} india={dashboard === "exams" || dashboard === "boards"} />

      <section className={styles.panel} aria-labelledby="tq-subjects">
        <h3 id="tq-subjects"><BarChart3 size={17} aria-hidden="true" />{tr("Subject-wise performance", "विषयवार प्रदर्शन")}</h3>
        <ul className={styles.subjects}>
          {result.subjects.map(s => <li key={s.subject} data-level={s.percent >= 80 ? "strong" : s.percent >= 60 ? "fair" : "weak"}>
            <span className={styles.subjectName}><b>{say(localize({ subject: s.subject }).subject)}</b><small>{tr(`${s.correct} right · ${s.wrong} wrong · ${s.skipped} skipped · ${s.score}/${s.max} marks`, `${s.correct} सही · ${s.wrong} गलत · ${s.skipped} छोड़े · ${s.score}/${s.max} अंक`)}</small></span>
            <span className={styles.bar}><i style={{ width: `${s.percent}%` }} /></span><b>{s.percent}%</b>
          </li>)}
        </ul>
      </section>
    </div>

    {timed && <section className={styles.panel} aria-labelledby="tq-time">
      <h3 id="tq-time"><Timer size={17} aria-hidden="true" />{tr("Time analysis", "समय विश्लेषण")}</h3>
      <dl className={styles.boardStats}>
        <div><dt>{tr("Per question", "प्रति प्रश्न")}</dt><dd>{times.average}s</dd></div>
        <div><dt>{tr("On right answers", "सही उत्तरों पर")}</dt><dd>{times.byStatus.correct}s</dd></div>
        <div><dt>{tr("On wrong answers", "गलत उत्तरों पर")}</dt><dd>{times.byStatus.wrong}s</dd></div>
        <div><dt>{tr("On skipped", "छोड़े गए पर")}</dt><dd>{times.byStatus.skipped}s</dd></div>
      </dl>
      <div className={styles.timeGrid}>
        <div>
          <p className={styles.muted}>{tr("Average time by subject, slowest first", "विषय के अनुसार औसत समय, सबसे धीमा पहले")}</p>
          <ul className={styles.subjects}>{times.bySubject.slice(0, 8).map(row => <li key={row.subject} data-level="fair">
            <span className={styles.subjectName}><b>{say(localize({ subject: row.subject }).subject)}</b><small>{tr(`${clock(row.seconds)} in all`, `कुल ${clock(row.seconds)}`)}</small></span>
            <span className={styles.bar}><i style={{ width: `${Math.min(100, (row.average / Math.max(1, times.bySubject[0].average)) * 100)}%` }} /></span><b>{row.average}s</b></li>)}</ul>
        </div>
        {times.slowest.length > 0 && <div>
          <p className={styles.muted}>{tr("Questions that took longest", "सबसे ज़्यादा समय लेने वाले प्रश्न")}</p>
          <ol className={styles.slowest}>{times.slowest.map(row => <li key={row.id} data-status={row.status}><b>{tr(`Q${row.no}`, `प्र${row.no}`)}</b><span>{clock(row.seconds)}</span>
            <small>{row.status === "correct" ? tr("right", "सही") : row.status === "wrong" ? tr("wrong", "गलत") : tr("skipped", "छोड़ा")}</small></li>)}</ol>
        </div>}
      </div>
      <p className={styles.boardNote}>{times.byStatus.wrong > times.byStatus.correct * 1.4 && result.wrong > 0
        ? tr("You spent much longer on questions you got wrong. In the exam, skip a question after a minute and come back to it.", "आपने गलत हुए प्रश्नों पर काफ़ी ज़्यादा समय लगाया। परीक्षा में एक मिनट बाद प्रश्न छोड़कर बाद में लौटें।")
        : tr("Your time was spread evenly. Keep the same pace and attempt more questions.", "आपका समय संतुलित रहा। यही गति रखें और अधिक प्रश्न हल करें।")}</p>
    </section>}

    <section className={styles.improve} aria-labelledby="tq-improve">
      <div>
        <h3 id="tq-improve"><Target size={17} aria-hidden="true" />{result.improve.length ? tr("Where to improve", "कहाँ सुधार करें") : tr("No weak area in this test", "इस टेस्ट में कोई कमज़ोर विषय नहीं")}</h3>
        {result.improve.length ? <ul>{result.improve.map(s => <li key={s.subject}><b>{say(localize({ subject: s.subject }).subject)}</b> · {s.percent}% · {tr(`${s.wrong} wrong and ${s.skipped} skipped of ${s.total}. Revise this first, then test it on its own.`, `${s.total} में से ${s.wrong} गलत और ${s.skipped} छोड़े। पहले इसे दोहराएँ, फिर अलग से टेस्ट दें।`)}</li>)}</ul>
          : <p>{tr("Every subject scored 60% or more. Try a longer test or the most asked questions next.", "हर विषय में 60% या अधिक। अगली बार लंबा टेस्ट या सबसे ज़्यादा पूछे गए प्रश्न आज़माएँ।")}</p>}
        {result.strong.length > 0 && <p className={styles.strong}><Trophy size={14} aria-hidden="true" />{tr("Strong: ", "मज़बूत: ")}{result.strong.map(s => `${say(localize({ subject: s.subject }).subject)} (${s.percent}%)`).join(", ")}</p>}
      </div>
      <div className={styles.improveActions}>
        {result.improve.length > 0 && <button type="button" className={styles.primary} onClick={() => onPractise(result.improve.map(s => s.subject))}><Target size={15} aria-hidden="true" />{tr("Test my weak subjects", "कमज़ोर विषयों का टेस्ट दें")}</button>}
        {result.correct < result.rows.length && <button type="button" className={styles.ghost} onClick={onRetakeWrong}><RotateCcw size={15} aria-hidden="true" />{tr(`Retake ${result.wrong + result.skipped} wrong & skipped`, `${result.wrong + result.skipped} गलत व छोड़े फिर से दें`)}</button>}
        <button type="button" className={styles.ghost} onClick={onRetake}><RotateCcw size={15} aria-hidden="true" />{tr("Retake this test", "यही टेस्ट फिर दें")}</button>
        <button type="button" className={styles.ghost} onClick={onNew}><Play size={15} aria-hidden="true" />{tr("New test", "नया टेस्ट")}</button>
        <button type="button" className={styles.ghost} onClick={() => window.print()}><Printer size={15} aria-hidden="true" />{tr("Print or save as PDF", "प्रिंट या PDF सहेजें")}</button>
      </div>
    </section>

    <section ref={reviewTop} className={styles.review} aria-labelledby="tq-review">
      <div className={styles.reviewHead}>
        <h3 id="tq-review"><ListChecks size={17} aria-hidden="true" />{tr("Answer review", "उत्तरों की समीक्षा")}</h3>
        <div className={styles.chips} role="tablist" aria-label={tr("Show", "दिखाएँ")}>
          {(["all", "correct", "wrong", "skipped"] as Filter[]).map(f => <button key={f} type="button" role="tab" aria-selected={filter === f} data-filter={f} onClick={() => { setFilter(f); setReviewPage(0); }}>
            {f === "all" ? tr("All", "सभी") : f === "correct" ? tr("Correct", "सही") : f === "wrong" ? tr("Wrong", "गलत") : tr("Skipped", "छोड़े")}<i>{counts[f]}</i></button>)}
        </div>
      </div>
      {!rows.length && <p className={styles.muted}>{tr("No question here.", "यहाँ कोई प्रश्न नहीं।")}</p>}
      {rows.length > 0 && <div className={styles.reviewPaging}><span>{tr(`Showing ${safeReview * QUIZ_PAGE + 1}–${Math.min(rows.length, (safeReview + 1) * QUIZ_PAGE)} of ${rows.length}`, `${rows.length} में से ${safeReview * QUIZ_PAGE + 1}–${Math.min(rows.length, (safeReview + 1) * QUIZ_PAGE)}`)}</span>
        <PageButtons page={safeReview} pages={reviewPages} onPage={goReview} tr={tr} label={tr("Review pages", "समीक्षा के पृष्ठ")} /></div>}
      <ol className={styles.reviewList}>
        {rows.slice(safeReview * QUIZ_PAGE, (safeReview + 1) * QUIZ_PAGE).map(row => { const q = localize(row.question); const no = result.rows.indexOf(row) + 1; const asked = askedChips(row.question.asked);
          return <li key={q.id} data-status={row.status}>
            <p className={styles.qMeta}>
              <span className={styles.qNo}>{no}</span><span className={styles.tag}>{q.subject}</span>
              <span className={styles.status}>{row.status === "correct" ? <><CheckCircle2 size={13} aria-hidden="true" />{tr("Correct", "सही")}</> : row.status === "wrong" ? <><XCircle size={13} aria-hidden="true" />{tr("Wrong", "गलत")}</> : <><CircleSlash size={13} aria-hidden="true" />{tr("Skipped", "छोड़ा")}</>}</span>
              <span className={styles.earned} data-sign={row.earned > 0 ? "plus" : row.earned < 0 ? "minus" : "zero"}>{tr(`${signed(row.earned)} of ${q.marks} mark${q.marks === 1 ? "" : "s"}`, `${q.marks} में ${signed(row.earned)} अंक`)}</span>
              {seconds[q.id] ? <span className={styles.tag}><Timer size={11} aria-hidden="true" />{clock(seconds[q.id])}</span> : null}
              {q.stars ? <span className={styles.stars} aria-label={tr(`${q.stars} stars`, `${q.stars} स्टार`)}>{Array.from({ length: q.stars }, (_, i) => <Star key={i} size={11} aria-hidden="true" />)}</span> : null}
            </p>
            {q.context && <details className={styles.context}><summary>{q.contextLabel ?? tr("Passage", "गद्यांश")}</summary><p>{q.context}</p></details>}
            <p className={styles.reviewQ}>{q.q}</p>
            {q.code && <pre className={styles.code}><code>{q.code}</code></pre>}
            <ul className={styles.reviewOptions}>
              {q.options.map((option, i) => <li key={i} data-right={i === q.correct || undefined} data-chosen={i === row.chosen || undefined}>
                <span>{LETTERS[i]}</span>{option}
                {i === q.correct && <em><CheckCircle2 size={13} aria-hidden="true" />{i === row.chosen ? tr("Correct answer · your answer", "सही उत्तर · आपका उत्तर") : tr("Correct answer", "सही उत्तर")}</em>}
                {i === row.chosen && i !== q.correct && <em><XCircle size={13} aria-hidden="true" />{tr("Your answer", "आपका उत्तर")}</em>}
              </li>)}
            </ul>
            {q.why && <p className={styles.why}><b>{tr("Why: ", "कारण: ")}</b>{q.why}</p>}
            {(asked.exams.length > 0 || asked.note) && <p className={styles.asked}><Flag size={13} aria-hidden="true" /><b>{tr("Previously asked: ", "पहले पूछा गया: ")}</b>
              {asked.exams.length ? asked.exams.map(e => <span key={e.exam} className={styles.askedChip}>{e.exam} · {e.years.join(", ")}</span>) : <span>{say(asked.note ?? "")}</span>}</p>}
          </li>; })}
      </ol>
      {reviewPages > 1 && <div className={styles.reviewPaging}><PageButtons page={safeReview} pages={reviewPages} onPage={goReview} tr={tr} label={tr("Review pages", "समीक्षा के पृष्ठ")} /></div>}
    </section>
    {history}
  </div>;
}

/**
 * Where this score stands among every student who took the same test (supabase/migrations/0060_quiz_standing.sql):
 * rank, NTA-style percentile, the topper's and the average score, and a bar per 10% band with the student's own band.
 */
function StandingPanel({ tr, standing, percent, mode, india }: { tr: Tr; standing: Standing | null | undefined; percent: number; mode: QuizMode; india: boolean }) {
  const band = Math.min(9, Math.floor(percent / 10));
  const top = standing ? Math.max(1, ...standing.buckets) : 1;
  return <section className={styles.panel} aria-labelledby="tq-standing" aria-busy={standing === undefined}>
    <h3 id="tq-standing"><Users size={17} aria-hidden="true" />{mode === "mock" && india ? tr("All-India standing", "अखिल भारतीय स्थिति") : tr("Among all students", "सभी विद्यार्थियों में")}</h3>
    {standing === undefined ? <p className={styles.muted}><Loader2 size={15} className={styles.spin} aria-hidden="true" />{tr("Comparing with every student…", "सभी विद्यार्थियों से तुलना हो रही है…")}</p>
      : !standing ? <p className={styles.muted}>{tr("Your rank appears here once this result is saved to your account.", "यह परिणाम आपके खाते में सहेजे जाने पर आपकी रैंक यहाँ दिखेगी।")}</p>
      : <>
        <dl className={styles.boardStats}>
          <div><dt>{tr("Rank", "रैंक")}</dt><dd>#{standing.rank.toLocaleString("en-IN")}<small>{tr(` of ${standing.candidates.toLocaleString("en-IN")}`, ` / ${standing.candidates.toLocaleString("en-IN")}`)}</small></dd></div>
          <div><dt>{tr("Percentile", "पर्सेंटाइल")}</dt><dd>{standing.percentile.toFixed(2)}</dd></div>
          <div><dt>{tr("Topper", "टॉपर")}</dt><dd>{standing.topper}%</dd></div>
          <div><dt>{tr("Average", "औसत")}</dt><dd>{standing.average}%</dd></div>
        </dl>
        <div className={styles.bands} role="img" aria-label={tr(`Scores of ${standing.candidates} students in 10% bands; yours is in ${band * 10}–${band * 10 + 10}%`, `${standing.candidates} विद्यार्थियों के स्कोर 10% समूहों में; आपका ${band * 10}–${band * 10 + 10}% में`)}>
          {standing.buckets.map((n, i) => <span key={i} data-you={i === band || undefined} title={`${i * 10}–${i * 10 + 10}%: ${n}`}><i style={{ height: `${Math.max(4, (n / top) * 100)}%` }} /><small>{i * 10}</small></span>)}
        </div>
        <p className={styles.boardNote}>{tr(`You scored better than or equal to ${standing.percentile.toFixed(1)}% of the ${standing.candidates.toLocaleString("en-IN")} students who took this ${mode === "mock" ? "mock" : "test"} (each counted once, with their best).`,
          `इस ${mode === "mock" ? "मॉक" : "टेस्ट"} को देने वाले ${standing.candidates.toLocaleString("en-IN")} विद्यार्थियों में से ${standing.percentile.toFixed(1)}% से आपका स्कोर बराबर या बेहतर है (हर विद्यार्थी एक बार, अपने सर्वश्रेष्ठ के साथ)।`)}</p>
      </>}
  </section>;
}
