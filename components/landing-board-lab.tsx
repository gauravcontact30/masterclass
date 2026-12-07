"use client";
import { ResultReport } from "./result-report";
import { createContext, useContext, useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import Link from "@/components/site-link";
import Image from "@/components/responsive-image";
import { BookOpen, BookOpenCheck, ExternalLink, ListTree, NotebookPen, PlayCircle, Zap, CalendarDays, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock, CornerDownLeft, Crown, FileText, FilterX, Flame, Gift, GraduationCap, Hash, Languages, ListChecks, Loader2, Lock, LogIn, MonitorPlay, PencilLine, RotateCcw, Search, SearchX, Shapes, SlidersHorizontal, Sparkles, Star, X, XCircle } from "lucide-react";
import { Pager } from "./pager";
import { StepList, StreamPlayer, useStreamProgress } from "./streams-player";
import { canWatch, useStreamAccess } from "./streams-access";
import { QualityBadge } from "./streams-explorer";
import { clockTime, isFree, quality, type StreamStep } from "@/lib/streams";
import { filterQuery, LAB_CLASSES, type LabPaperInfo, LAB_PAGE, labSteps, labSyllabus, QUICK_PAGE, sheetName, type LabExam, type LabQuick, type LabSheet, type SyllabusChapter, MARKS_BANDS, matchesTerms, searchTerms, type LabContent, type LabFilters, type LabKind, type LabQuestion, type LabSummary, type MarksBand } from "@/lib/board-lab";
import type { BoardId, ClassId, SubjectId } from "@/lib/board-exams/types";
import type { Paper } from "@/lib/board-exams/sample-papers";
import { signInFor } from "@/lib/safe-redirect";
import styles from "./landing-board-lab.module.css";
import { PointList } from "@/components/point-list";

/*
 * The Board Exam Lab inside MCB Streams on the landing page (user requests 2026-11-28; lib/board-lab.ts): UP Board
 * (Hindi medium), CBSE and ICSE / ISC; Class 9 to 12; Maths, Physics, Organic and Inorganic Chemistry, English and
 * Commerce (Class 9, 11 and Commerce since 2026-12-07: syllabus, questions and notes, with videos where checked ones exist).
 * Ten tabs in four groups: Learn (video lessons, the full syllabus with topic notes), Practise (20 years of sample
 * papers, subjective and objective questions, quizzes), Revise (most asked questions, Quick Q&A, revision notes) and
 * Plan (exam pattern, dates and official links). The first video and the first sample paper are free, the syllabus
 * outline and exam details are public information; the rest unlock with a membership. Padlocks here are only a hint:
 * the server decides (/api/streams/play and /api/streams/board-lab). Shown only with exam access
 * (components/landing-streams.tsx). Nothing is fetched until the section is near the screen.
 *
 * Colours: each board has one accent, chosen to read on white and to carry white text (contrast 4.9:1 and above):
 * UP Board terracotta, CBSE navy, ICSE / ISC forest green. Everything else is the Streams warm paper and ink.
 */
export type Tr = (en: string, hi: string) => string;
export type Tab = "videos" | "syllabus" | "exam" | LabKind;
/** What the shared parts need from the lab around them: its anchor (ids, sign-in return) and whose lab it is. */
type LabScope = { anchor: string; scope: "board" | "exam" };
export const LabContext = createContext<LabScope>({ anchor: "board-lab", scope: "board" });
/** The parts of a summary the shared panels read (the Board Exam Lab's and the Exam Labs' summaries both have them). */
export type LabBasics = Pick<LabSummary, "member" | "signedIn" | "papers" | "counts" | "chapters">;
const BOARD_TABS: { id: BoardId; en: string; hi: string; sub: [string, string]; logo: string; accent: string; soft: string }[] = [
  { id: "up", en: "UP Board", hi: "यूपी बोर्ड", sub: ["Hindi medium · UPMSP", "हिन्दी माध्यम · UPMSP"], logo: "/images/exams/board-up.png", accent: "#b4532a", soft: "#fbeee6" },
  { id: "cbse", en: "CBSE Board", hi: "सीबीएसई बोर्ड", sub: ["NCERT syllabus", "एनसीईआरटी पाठ्यक्रम"], logo: "/images/exams/board-cbse.png", accent: "#1f4e8c", soft: "#e8eff9" },
  { id: "icse", en: "ICSE Board", hi: "आईसीएसई बोर्ड", sub: ["ICSE · ISC (CISCE)", "ICSE · ISC (CISCE)"], logo: "/images/exams/board-icse.png", accent: "#2f6b4f", soft: "#e6f2ec" },
];
const CLASS_NAME: Record<BoardId, Record<ClassId, [string, string]>> = {
  up: { "9": ["Class 9", "कक्षा 9"], "10": ["High School · Class 10", "हाईस्कूल · कक्षा 10"], "11": ["Class 11", "कक्षा 11"], "12": ["Intermediate · Class 12", "इंटरमीडिएट · कक्षा 12"] },
  cbse: { "9": ["Class 9", "कक्षा 9"], "10": ["Class 10", "कक्षा 10"], "11": ["Class 11", "कक्षा 11"], "12": ["Class 12", "कक्षा 12"] },
  icse: { "9": ["ICSE · Class 9", "ICSE · कक्षा 9"], "10": ["ICSE · Class 10", "ICSE · कक्षा 10"], "11": ["ISC · Class 11", "ISC · कक्षा 11"], "12": ["ISC · Class 12", "ISC · कक्षा 12"] },
};
const SUBJECT_TABS: { id: SubjectId; en: string; hi: string; mark: string }[] = [
  { id: "math", en: "Maths", hi: "गणित", mark: "∑" }, { id: "physics", en: "Physics", hi: "भौतिक विज्ञान", mark: "Φ" },
  { id: "organic", en: "Organic Chemistry", hi: "कार्बनिक रसायन", mark: "⌬" }, { id: "inorganic", en: "Inorganic Chemistry", hi: "अकार्बनिक रसायन", mark: "⚗" },
  { id: "english", en: "English", hi: "अंग्रेज़ी", mark: "Aa" }, { id: "commerce", en: "Commerce", hi: "वाणिज्य", mark: "₹" },
];
/** `en`/`hi` is the full name (tooltip and screen readers); `short` is what the chip shows, so no chip wraps. */
export type TabInfo = { id: Tab; en: string; hi: string; short: [string, string]; icon: typeof MonitorPlay };
export type TabGroup = { en: string; hi: string; caption: [string, string]; icon: typeof MonitorPlay; tabs: TabInfo[] };
const TAB_GROUPS: TabGroup[] = [
  { en: "Learn", hi: "सीखें", caption: ["Watch and read", "देखें और पढ़ें"], icon: MonitorPlay, tabs: [
    { id: "videos", en: "HD & Ultra HD videos", hi: "HD व अल्ट्रा HD वीडियो", short: ["Videos", "वीडियो"], icon: MonitorPlay },
    { id: "syllabus", en: "Syllabus & topic notes", hi: "पाठ्यक्रम व टॉपिक नोट्स", short: ["Syllabus", "पाठ्यक्रम"], icon: ListTree }] },
  { en: "Practise", hi: "अभ्यास", caption: ["Test yourself", "स्वयं को परखें"], icon: PencilLine, tabs: [
    { id: "papers", en: "20 years’ sample papers", hi: "20 वर्षों के सैंपल पेपर", short: ["Sample papers", "सैंपल पेपर"], icon: FileText },
    { id: "subjective", en: "Subjective Q&A", hi: "विषयनिष्ठ प्रश्नोत्तर", short: ["Subjective", "विषयनिष्ठ"], icon: PencilLine },
    { id: "objective", en: "Objective Q&A", hi: "वस्तुनिष्ठ प्रश्नोत्तर", short: ["Objective", "वस्तुनिष्ठ"], icon: ListChecks },
    { id: "quiz", en: "Quiz with answers", hi: "उत्तर सहित क्विज़", short: ["Quiz", "क्विज़"], icon: CircleHelp }] },
  { en: "Revise", hi: "दोहराएँ", caption: ["Final-week revision", "अंतिम सप्ताह की दोहराई"], icon: Flame, tabs: [
    { id: "asked", en: "Most asked Q&A", hi: "सबसे ज़्यादा पूछे गए", short: ["Most asked", "सर्वाधिक पूछे"], icon: Flame },
    { id: "quick", en: "Quick Q&A", hi: "त्वरित प्रश्नोत्तर", short: ["Quick Q&A", "त्वरित प्रश्न"], icon: Zap },
    { id: "notes", en: "Revision notes", hi: "रिवीज़न नोट्स", short: ["Notes", "नोट्स"], icon: NotebookPen }] },
  { en: "Plan", hi: "योजना", caption: ["Know your exam", "अपनी परीक्षा जानें"], icon: CalendarDays, tabs: [
    { id: "exam", en: "Exam pattern & dates", hi: "परीक्षा पैटर्न व तिथियाँ", short: ["Exam dates", "परीक्षा तिथियाँ"], icon: CalendarDays }] },
];
/** Tabs anyone may open; every other tab is for members (the server checks). */
const OPEN_TABS = new Set<Tab>(["videos", "syllabus", "papers", "exam"]);
const LETTER = ["a", "b", "c", "d", "e", "f"];
/** Rows per page in the video list. */
const VIDEO_PAGE = 6;

type Fetched<T> = { key: string; value: T } | { key: string; error: string };
/** GET a lab API address (/api/streams/board-lab or /api/streams/exam-lab); errors come back as the server's code ("signin_required", "subscription_required", …). */
async function getLab<T>(query: string): Promise<T> {
  const response = await fetch(query, { cache: "no-store", credentials: "same-origin" });
  const body = await response.json().catch(() => ({})) as { error?: string };
  if (!response.ok) throw new Error(body.error ?? (response.status === 401 ? "signin_required" : response.status === 402 ? "subscription_required" : "service_error"));
  return body as T;
}
export function useLab<T>(query: string | null): { data: T | null; error: string | null; loading: boolean } {
  const [state, setState] = useState<Fetched<T> | null>(null);
  useEffect(() => {
    if (!query) return;
    let live = true;
    getLab<T>(query).then(value => { if (live) setState({ key: query, value }); }, (error: Error) => { if (live) setState({ key: query, error: error.message }); });
    return () => { live = false; };
  }, [query]);
  if (!query) return { data: null, error: null, loading: false };
  if (!state || state.key !== query) return { data: null, error: null, loading: true };
  return "error" in state ? { data: null, error: state.error, loading: false } : { data: state.value, error: null, loading: false };
}

/** True once the element has come within a screen of the viewport (then stays true). */
export function useNear<T extends Element>() {
  const ref = useRef<T>(null); const [near, setNear] = useState(false);
  useEffect(() => {
    const node = ref.current; if (!node || near) return;
    if (typeof IntersectionObserver === "undefined") { setNear(true); return; } // eslint-disable-line react-hooks/set-state-in-effect -- old browsers: load at once.
    const observer = new IntersectionObserver(entries => { if (entries.some(e => e.isIntersecting)) { setNear(true); observer.disconnect(); } }, { rootMargin: "600px 0px" });
    observer.observe(node); return () => observer.disconnect();
  }, [near]);
  return [ref, near] as const;
}

export function LandingBoardLab({ tr, hi }: { tr: Tr; hi: boolean }) {
  const [board, setBoard] = useState<BoardId>("up");
  const [cls, setCls] = useState<ClassId>("10");
  const [subject, setSubject] = useState<SubjectId>("math");
  const [tab, setTab] = useState<Tab>("videos");
  // A topic's "Watch" in the syllabus opens that video in the Videos tab.
  const [jump, setJump] = useState<string | null>(null);
  // UP Board opens in Hindi medium; CBSE and ICSE follow the site language. Either can be switched.
  const [medium, setMedium] = useState<Partial<Record<BoardId, "hi" | "en">>>({});
  const lang = medium[board] ?? (board === "up" || hi ? "hi" : "en");
  const [ref, near] = useNear<HTMLDivElement>();
  const base = `/api/streams/board-lab?board=${board}&class=${cls}&subject=${subject}${lang === "hi" ? "&lang=hi" : ""}`;
  const summary = useLab<LabSummary>(near ? base : null);
  const syllabus = useMemo(() => labSyllabus(board, cls, subject), [board, cls, subject]);
  const topics = syllabus.reduce((n, c) => n + c.topics.length, 0);
  const steps = useMemo(() => labSteps(board, cls, subject), [board, cls, subject]);
  const videos = steps.length;

  const choose = (next: { board?: BoardId; cls?: ClassId; subject?: SubjectId }) => {
    if (next.board) setBoard(next.board); if (next.cls) setCls(next.cls); if (next.subject) setSubject(next.subject); setJump(null);
  };
  const subjectName = tr(SUBJECT_TABS.find(s => s.id === subject)!.en, SUBJECT_TABS.find(s => s.id === subject)!.hi);
  const boardTab = BOARD_TABS.find(b => b.id === board)!;
  const count = (id: Tab) => id === "videos" ? videos : id === "syllabus" ? topics : id === "exam" ? undefined : id === "papers" ? summary.data?.papers.length : summary.data?.counts[id];
  const questions = summary.data ? summary.data.counts.subjective + summary.data.counts.objective : null;
  const stats: [number | null, string, string][] = [[videos, "video lessons", "वीडियो पाठ"], [topics, "syllabus topics", "पाठ्यक्रम टॉपिक"], [summary.data?.papers.length ?? 20, "years of papers", "वर्षों के पेपर"],
    [questions, "questions with answers", "उत्तर सहित प्रश्न"], [summary.data?.counts.quick ?? null, "quick Q&A", "त्वरित प्रश्नोत्तर"]];
  const forLine = `${tr(boardTab.en, boardTab.hi)} · ${tr(...CLASS_NAME[board][cls])} · ${subjectName}`;

  return <div ref={ref} id="board-lab" className={styles.lab} data-board={board} style={{ "--accent": boardTab.accent, "--accent-soft": boardTab.soft } as CSSProperties} aria-labelledby="board-lab-title">
    <header className={styles.hero}>
      <div className={styles.heroText}>
        <p className={styles.kicker}><GraduationCap size={15} aria-hidden="true" />{tr("Board Exam Lab · MCB Streams", "बोर्ड परीक्षा लैब · MCB Streams")}</p>
        <h3 id="board-lab-title">{tr("Score higher in your ", "अपनी ")}<em>{tr("Class 9 to 12 exams.", "कक्षा 9 से 12 की परीक्षाओं में ज़्यादा अंक लाएँ।")}</em></h3>
        <p className={styles.lede}>{tr("UP Board, CBSE and ICSE in one place, for Maths, Physics, Chemistry, English and Commerce: video lessons, the full syllabus with topic notes, 20 years of sample papers, subjective and objective questions with answers, quizzes, most asked questions, quick Q&A, revision notes and your exam dates. UP Board comes in Hindi medium.",
          "यूपी बोर्ड, सीबीएसई और आईसीएसई एक ही जगह, गणित, भौतिकी, रसायन, अंग्रेज़ी और वाणिज्य के लिए: वीडियो पाठ, टॉपिक नोट्स सहित पूरा पाठ्यक्रम, 20 वर्षों के सैंपल पेपर, उत्तर सहित विषयनिष्ठ व वस्तुनिष्ठ प्रश्न, क्विज़, सबसे ज़्यादा पूछे गए प्रश्न, त्वरित प्रश्नोत्तर, रिवीज़न नोट्स और परीक्षा तिथियाँ। यूपी बोर्ड हिन्दी माध्यम में।")}</p>
        <ul className={styles.perks}>
          <li><Gift size={14} aria-hidden="true" />{tr("First video free", "पहला वीडियो मुफ़्त")}</li>
          <li><Gift size={14} aria-hidden="true" />{tr("First sample paper free", "पहला सैंपल पेपर मुफ़्त")}</li>
          <li><ListTree size={14} aria-hidden="true" />{tr("Syllabus & exam dates free", "पाठ्यक्रम व परीक्षा तिथियाँ मुफ़्त")}</li>
          <li><Crown size={14} aria-hidden="true" />{tr("Everything else with a membership", "बाकी सब सदस्यता के साथ")}</li>
        </ul>
      </div>
      <div className={styles.heroStats}>
        <p className={styles.heroFor}>{forLine}</p>
        <dl aria-label={forLine}>{stats.map(([value, en, hindi]) => <div key={en}><dt>{tr(en, hindi)}</dt><dd>{value == null ? "…" : value.toLocaleString("en-IN")}</dd></div>)}</dl>
      </div>
    </header>

    <div className={styles.pickers}>
      <div className={styles.boards} role="group" aria-label={tr("Board", "बोर्ड")}>
        {BOARD_TABS.map(b => <button key={b.id} type="button" aria-pressed={b.id === board} onClick={() => choose({ board: b.id })} style={{ "--b": b.accent, "--b-soft": b.soft } as CSSProperties}>
          <span className={styles.boardLogo}><Image src={b.logo} alt={`${b.en} logo`} aria-hidden="true" width={40} height={40} unoptimized /></span>
          <span className={styles.boardText}><b>{tr(b.en, b.hi)}</b><small>{tr(...b.sub)}</small></span>
          {b.id === board && <CheckCircle2 size={18} className={styles.boardCheck} aria-hidden="true" />}
        </button>)}
      </div>
      <div className={styles.row}>
        <div className={styles.segment} role="group" aria-label={tr("Class", "कक्षा")}>
          {LAB_CLASSES.map(c => <button key={c} type="button" aria-pressed={c === cls} onClick={() => choose({ cls: c })}>{tr(...CLASS_NAME[board][c])}</button>)}
        </div>
        <div className={styles.segment} role="group" aria-label={tr("Medium", "माध्यम")}>
          <Languages size={15} aria-hidden="true" className={styles.segmentIcon} />
          {(["hi", "en"] as const).map(l => <button key={l} type="button" aria-pressed={l === lang} onClick={() => setMedium(m => ({ ...m, [board]: l }))}>{l === "hi" ? "हिन्दी माध्यम" : "English medium"}</button>)}
        </div>
      </div>
      <div className={styles.subjects} role="group" aria-label={tr("Subject", "विषय")}>
        {SUBJECT_TABS.map(s => <button key={s.id} type="button" aria-pressed={s.id === subject} onClick={() => choose({ subject: s.id })}><em aria-hidden="true">{s.mark}</em>{tr(s.en, s.hi)}</button>)}
      </div>
    </div>

    {/* The tabs and panel render once the lab is near the screen (useNear): until then only the header and pickers,
        which carry the text search engines read, so a page of labs hydrates a fraction of its elements on load. */}
    {near ? <>
    <TabBar groups={TAB_GROUPS} tab={tab} onTab={setTab} label={forLine} tr={tr}
      count={count} locked={id => Boolean(summary.data && !summary.data.member && !OPEN_TABS.has(id))} />

    <section id="board-lab-panel" role="tabpanel" aria-labelledby={`board-lab-tab-${tab}`} className={styles.panel}>
      {tab === "videos" && !videos ? <><p className={styles.hint}>{tr("Video lessons for this class and subject are being prepared. Until then, study chapter by chapter from the syllabus below; questions, quizzes and notes are ready.", "इस कक्षा और विषय के वीडियो पाठ तैयार हो रहे हैं। तब तक नीचे दिए पाठ्यक्रम से अध्याय-दर-अध्याय पढ़ें; प्रश्न, क्विज़ और नोट्स तैयार हैं।")}</p>
          <Syllabus key={`${board}-${cls}-${subject}`} chapters={syllabus} tr={tr} onWatch={() => undefined} /></>
        : tab === "videos" ? <Videos key={`${board}-${cls}-${subject}-${jump ?? ""}`} steps={steps} initial={jump} topics={topics} tr={tr}
          onSyllabus={() => setTab("syllabus")} onPapers={() => setTab("papers")} />
        : tab === "syllabus" ? <Syllabus key={`${board}-${cls}-${subject}`} chapters={syllabus} tr={tr} onWatch={id => { setJump(id); setTab("videos"); document.getElementById("board-lab")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} />
        : summary.error ? <Problem code={summary.error} tr={tr} />
        : !summary.data ? <Loading tr={tr} />
        : tab === "exam" ? <ExamPlan exam={summary.data.exam} board={board} tr={tr} />
        : tab === "papers" ? <Papers key={base} base={base} summary={summary.data} tr={tr} />
        : !summary.data.member ? <Locked summary={summary.data} kind={tab} tr={tr} />
        : tab === "quiz" ? <Quiz key={base} base={base} chapters={summary.data.chapters} tr={tr} />
        : tab === "quick" ? <QuickQa key={base} base={base} topics={summary.data.quickTopics} tr={tr} />
        : tab === "notes" ? <Notes key={base} base={base} prose={subject === "english"} tr={tr} />
        : <QuestionPages key={`${base}-${tab}`} base={base} kind={tab} chapters={summary.data.chapters} tr={tr} />}
    </section>
    </> : <div className={styles.deferred} aria-hidden="true" />}
  </div>;
}

/** Tabs in numbered groups (01 Learn, 02 Practise, …), wrapping instead of scrolling; arrow keys move between them. */
export function TabBar({ groups, tab, onTab, label, count, locked, tr }: { groups: TabGroup[]; tab: Tab; onTab: (tab: Tab) => void; label: string;
  count: (id: Tab) => number | undefined; locked: (id: Tab) => boolean; tr: Tr }) {
  const { anchor } = useContext(LabContext);
  const tabs = groups.flatMap(g => g.tabs);
  return <div className={styles.tabGroups} role="tablist" aria-label={label} onKeyDown={event => {
    const at = tabs.findIndex(t => t.id === tab); const step = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 0;
    if (!step) return; event.preventDefault(); const next = tabs[(at + step + tabs.length) % tabs.length].id; onTab(next); document.getElementById(`${anchor}-tab-${next}`)?.focus();
  }}>
    {groups.map((group, g) => { const GroupIcon = group.icon; const current = group.tabs.some(t => t.id === tab);
      return <div key={group.en} className={styles.tabGroup} data-current={current || undefined} style={{ "--n": group.tabs.length } as CSSProperties}>
        <p className={styles.tabGroupName} aria-hidden="true">
          <span className={styles.tabGroupNo}>{String(g + 1).padStart(2, "0")}</span>
          <span className={styles.tabGroupTitle}><b><GroupIcon size={13} />{tr(group.en, group.hi)}</b><small>{tr(...group.caption)}</small></span>
        </p>
        <div className={styles.tabs}>
          {group.tabs.map(t => { const Icon = t.icon; const n = count(t.id); const lockedTab = locked(t.id); const full = tr(t.en, t.hi);
            return <button key={t.id} type="button" role="tab" id={`${anchor}-tab-${t.id}`} aria-selected={t.id === tab} tabIndex={t.id === tab ? 0 : -1} aria-controls={`${anchor}-panel`} onClick={() => onTab(t.id)}
              aria-label={`${full}${lockedTab ? ` · ${tr("Members", "सदस्य")}` : typeof n === "number" && n > 0 ? ` · ${n}` : ""}`} title={full}>
              <Icon size={15} aria-hidden="true" className={styles.tabIcon} /><span className={styles.tabLabel}>{tr(...t.short)}</span>
              {lockedTab ? <Lock size={12} className={styles.tabLock} aria-hidden="true" /> : typeof n === "number" && n > 0 && <small aria-hidden="true">{n}</small>}
            </button>; })}
        </div>
      </div>; })}
  </div>;
}

/* ---------------------------------------------------------------- Search, suggestions and filters */
type SuggestKind = "chapter" | "question" | "video" | "year" | "exam";
export type Suggestion = { id: string; kind: SuggestKind; label: string; hint?: string; pick: () => void };
const SUGGEST_ICON: Record<SuggestKind, typeof Search> = { chapter: BookOpen, question: CircleHelp, video: MonitorPlay, year: CalendarDays, exam: GraduationCap };

/** The search words of a query, for matching and for marking them in results. */
export const wordsOf = (query: string) => searchTerms(query);
/** `text` with every search word marked. */
export function Mark({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>;
  const pattern = new RegExp(`(${terms.map(t => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  return <>{text.split(pattern).map((part, i) => i % 2 ? <mark key={i} className={styles.hit}>{part}</mark> : part)}</>;
}

/** A search box with suggestions (keyboard: ↑ ↓ to move, Enter to choose, Esc to close) and a clear button. */
export function SearchBox({ value, onChange, onSubmit, suggestions, placeholder, tr }: {
  value: string; onChange: (value: string) => void; onSubmit: () => void; suggestions: Suggestion[]; placeholder: string; tr: Tr;
}) {
  const id = useId(); const [open, setOpen] = useState(false); const [active, setActive] = useState(-1);
  const input = useRef<HTMLInputElement>(null);
  const shown = open && value.trim().length > 0 && suggestions.length > 0;
  const choose = (s: Suggestion) => { s.pick(); setOpen(false); setActive(-1); };
  const terms = wordsOf(value);
  return <div className={styles.search} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpen(false); }}>
    <Search size={16} aria-hidden="true" className={styles.searchIcon} />
    <input ref={input} type="search" role="combobox" aria-expanded={shown} aria-controls={`${id}-list`} aria-autocomplete="list"
      aria-activedescendant={shown && active >= 0 ? `${id}-${active}` : undefined} value={value} placeholder={placeholder} aria-label={placeholder}
      onChange={event => { onChange(event.target.value); setOpen(true); setActive(-1); }} onFocus={() => setOpen(true)}
      onKeyDown={event => {
        if (event.key === "ArrowDown" && suggestions.length) { event.preventDefault(); setOpen(true); setActive(a => (a + 1) % suggestions.length); }
        else if (event.key === "ArrowUp" && suggestions.length) { event.preventDefault(); setActive(a => (a <= 0 ? suggestions.length : a) - 1); }
        else if (event.key === "Enter") { event.preventDefault(); if (shown && active >= 0) choose(suggestions[active]); else { onSubmit(); setOpen(false); } }
        else if (event.key === "Escape") { if (shown) setOpen(false); else if (value) onChange(""); }
      }} />
    {value && <button type="button" className={styles.clear} aria-label={tr("Clear search", "खोज साफ़ करें")} onClick={() => { onChange(""); onSubmit(); input.current?.focus(); }}><X size={15} aria-hidden="true" /></button>}
    {shown && <ul id={`${id}-list`} role="listbox" className={styles.suggest} aria-label={tr("Suggestions", "सुझाव")}>
      {suggestions.map((s, i) => { const Icon = SUGGEST_ICON[s.kind];
        return <li key={s.id} id={`${id}-${i}`} role="option" aria-selected={i === active} onMouseDown={event => event.preventDefault()} onClick={() => choose(s)} onMouseEnter={() => setActive(i)}>
          <span className={styles.suggestIcon} data-kind={s.kind}><Icon size={14} aria-hidden="true" /></span>
          <span className={styles.suggestText}><b><Mark text={s.label} terms={terms} /></b>{s.hint && <small>{s.hint}</small>}</span>
          <CornerDownLeft size={13} aria-hidden="true" className={styles.suggestEnter} />
        </li>; })}
    </ul>}
  </div>;
}

type ChipOption<T extends string> = { id: T; label: string; icon?: typeof Search };
/** One row of filter chips with an icon and a label; "all" is the cleared state. */
export function FilterChips<T extends string>({ label, icon: Icon, options, value, onChange }: { label: string; icon: typeof Search; options: ChipOption<T>[]; value: T; onChange: (value: T) => void }) {
  return <div className={styles.filterRow} role="group" aria-label={label}>
    <span className={styles.filterLabel}><Icon size={14} aria-hidden="true" />{label}</span>
    <span className={styles.chips}>{options.map(o => { const OptionIcon = o.icon;
      return <button key={o.id} type="button" aria-pressed={o.id === value} onClick={() => onChange(o.id)}>{OptionIcon && <OptionIcon size={13} aria-hidden="true" />}{o.label}</button>; })}</span>
  </div>;
}
/** A chapter picker: the chapters of the subject in a styled select. */
export function ChapterFilter({ chapters, value, onChange, tr }: { chapters: string[]; value: string; onChange: (value: string) => void; tr: Tr }) {
  return <label className={styles.filterRow}>
    <span className={styles.filterLabel}><BookOpen size={14} aria-hidden="true" />{tr("Chapter", "अध्याय")}</span>
    <span className={styles.selectWrap}><select value={value} onChange={event => onChange(event.target.value)}>
      <option value="">{tr(`All chapters (${chapters.length})`, `सभी अध्याय (${chapters.length})`)}</option>
      {chapters.map(c => <option key={c} value={c}>{c}</option>)}
    </select><ChevronDown size={14} aria-hidden="true" /></span>
  </label>;
}

/** The bar above a list: search, the Filters button (with how many are on) and, when open, the filter rows. */
export function Toolbar({ search, filters, active, onClearAll, tr }: { search: ReactNode; filters?: ReactNode; active: number; onClearAll: () => void; tr: Tr }) {
  const [open, setOpen] = useState(false); const panel = useId();
  return <div className={styles.toolbar}>
    <div className={styles.toolbarRow}>
      {search}
      {filters && <button type="button" className={styles.filterIcon} aria-expanded={open} aria-controls={panel} data-active={active || undefined} onClick={() => setOpen(o => !o)}
        aria-label={active ? tr(`Filters (${active} on)`, `फ़िल्टर (${active} लागू)`) : tr("Filters", "फ़िल्टर")} title={tr("Filters", "फ़िल्टर")}>
        <SlidersHorizontal size={17} aria-hidden="true" />{active > 0 && <span className={styles.filterCount} aria-hidden="true">{active}</span>}
      </button>}
      {active > 0 && <button type="button" className={styles.clearIcon} onClick={onClearAll} aria-label={tr("Clear all filters", "सभी फ़िल्टर हटाएँ")} title={tr("Clear all filters", "सभी फ़िल्टर हटाएँ")}><FilterX size={17} aria-hidden="true" /></button>}
    </div>
    {filters && open && <div id={panel} className={styles.filters}>{filters}</div>}
  </div>;
}

/** "Showing 9–16 of 465" above a paged list, with the search it is for. */
export function Showing({ from, to, total, query, noun, tr }: { from: number; to: number; total: number; query: string; noun: [string, string]; tr: Tr }) {
  return <p className={styles.showing} role="status">
    {total ? tr(`Showing ${from}–${to} of ${total} ${noun[0]}`, `${total} ${noun[1]} में से ${from}–${to}`) : tr(`No ${noun[0]} match`, `कोई ${noun[1]} नहीं मिला`)}
    {query && <> {tr("for", "खोज:")} <q>{query}</q></>}
  </p>;
}
/** A query typed into a box, applied to the list after a short pause (or at once with Enter). */
export function useApplied(delay = 300) {
  const [draft, setDraft] = useState(""); const [applied, setApplied] = useState("");
  useEffect(() => { const timer = setTimeout(() => setApplied(draft.trim()), delay); return () => clearTimeout(timer); }, [draft, delay]);
  return { draft, setDraft, applied, apply: () => setApplied(draft.trim()), set: (value: string) => { setDraft(value); setApplied(value.trim()); } };
}
export function NoMatch({ onClear, tr }: { onClear: () => void; tr: Tr }) {
  return <div className={styles.empty}><SearchX size={26} aria-hidden="true" /><b>{tr("Nothing matches this search and these filters.", "इस खोज और फ़िल्टर से कुछ नहीं मिला।")}</b>
    <button type="button" className={styles.secondary} onClick={onClear}><FilterX size={15} aria-hidden="true" />{tr("Clear search and filters", "खोज और फ़िल्टर हटाएँ")}</button></div>;
}

/* ---------------------------------------------------------------- Videos */
export function Videos({ steps, initial, topics, tr, onSyllabus, onPapers }: { steps: StreamStep[]; initial: string | null; topics: number; tr: Tr; onSyllabus: () => void; onPapers: () => void }) {
  const [stepId, setStepId] = useState<string | null>(initial); const [playing, setPlaying] = useState(false);
  const access = useStreamAccess(); const { progress } = useStreamProgress();
  const search = useApplied(150);
  const [chapter, setChapter] = useState(""); const [q, setQ] = useState<"all" | "4K" | "1440p" | "1080p">("all"); const [entry, setEntry] = useState<"all" | "free" | "members">("all");
  // Opened from the syllabus: start on the page that holds that video.
  const [page, setPage] = useState(() => Math.max(0, Math.floor(steps.findIndex(s => s.id === initial) / VIDEO_PAGE)));
  const terms = wordsOf(search.applied);
  const chapters = useMemo(() => [...new Set(steps.map(s => s.chapter.title))], [steps]);
  const matching = steps.filter(s => (!chapter || s.chapter.title === chapter) && (q === "all" || quality(s.id) === q)
    && (entry === "all" || (entry === "free") === isFree(s)) && (!terms.length || matchesTerms(`${s.title} ${s.chapter.title} ${s.points.join(" ")}`, terms)));
  const pages = Math.max(1, Math.ceil(matching.length / VIDEO_PAGE)); const safePage = Math.min(page, pages - 1);
  const shownSteps = matching.slice(safePage * VIDEO_PAGE, (safePage + 1) * VIDEO_PAGE);
  const active = (chapter ? 1 : 0) + (q !== "all" ? 1 : 0) + (entry !== "all" ? 1 : 0);
  const reset = () => { search.set(""); setChapter(""); setQ("all"); setEntry("all"); setPage(0); };
  const suggestions: Suggestion[] = terms.length ? [
    ...chapters.filter(c => matchesTerms(c, terms)).slice(0, 3).map(c => ({ id: `c-${c}`, kind: "chapter" as const, label: c, hint: tr("Filter by this chapter", "इस अध्याय से छाँटें"), pick: () => { setChapter(c); search.set(""); setPage(0); } })),
    ...steps.filter(s => matchesTerms(`${s.title} ${s.points.join(" ")}`, terms)).slice(0, 6).map(s => ({ id: s.id, kind: "video" as const, label: s.title, hint: `${s.chapter.title} · ${clockTime(s.seconds)}`, pick: () => { setStepId(s.id); setPlaying(false); search.set(s.title); setPage(0); } })),
  ] : [];
  const step = steps.find(s => s.id === stepId) ?? steps[0];
  const { scope } = useContext(LabContext);
  if (!step) return <div className={styles.empty}>
    <MonitorPlay size={28} aria-hidden="true" />
    <b>{scope === "exam" ? tr("Video lessons for this exam are being added.", "इस परीक्षा के वीडियो पाठ जोड़े जा रहे हैं।") : tr("Video lessons for this subject are being added.", "इस विषय के वीडियो पाठ जोड़े जा रहे हैं।")}</b>
    <p>{scope === "exam" && !topics ? tr("Each video is checked for Full HD or better before it goes in. Meanwhile, practise with the free sample paper and read the exam pattern.", "हर वीडियो को जोड़ने से पहले फ़ुल HD या बेहतर गुणवत्ता के लिए जाँचा जाता है। तब तक मुफ़्त सैंपल पेपर से अभ्यास करें और परीक्षा पैटर्न पढ़ें।") : tr(`Each video is checked for Full HD or better before it goes in. Meanwhile, study all ${topics} syllabus topics with their notes, and practise with the free sample paper.`, `हर वीडियो को जोड़ने से पहले फ़ुल HD या बेहतर गुणवत्ता के लिए जाँचा जाता है। तब तक नोट्स सहित सभी ${topics} पाठ्यक्रम टॉपिक पढ़ें और मुफ़्त सैंपल पेपर से अभ्यास करें।`)}</p>
    <span className={styles.lockActions}>
      {topics > 0 && <button type="button" className={styles.primary} onClick={onSyllabus}><ListTree size={15} aria-hidden="true" />{tr("Study the syllabus topics", "पाठ्यक्रम टॉपिक पढ़ें")}</button>}
      <button type="button" className={styles.secondary} onClick={onPapers}><FileText size={15} aria-hidden="true" />{tr("Open the free sample paper", "मुफ़्त सैंपल पेपर खोलें")}</button>
    </span>
  </div>;
  const stepWord = tr("Step", "चरण");
  const locked = steps.filter(s => !canWatch(s, access)).length;
  return <div className={styles.videos}>
    <div className={styles.videoMain}>
      <StreamPlayer step={step} playing={playing} onPlay={() => setPlaying(true)} label={tr("Play", "चलाएँ")} stepWord={stepWord} tr={tr} />
      <div className={styles.nowPlaying}>
        <p className={styles.meta}><span>{step.chapter.title}</span><span><Clock size={12} aria-hidden="true" />{clockTime(step.seconds)}</span><QualityBadge value={quality(step.id)} />
          {isFree(step) ? <span className={styles.free}><Gift size={12} aria-hidden="true" />{tr("Free", "मुफ़्त")}</span> : !canWatch(step, access) && <span className={styles.members}><Lock size={12} aria-hidden="true" />{tr("Members", "सदस्य")}</span>}</p>
        <h4>{step.title}</h4>
        <PointList points={step.points} title={tr("What you'll learn", "आप क्या सीखेंगे")} />
      </div>
    </div>
    <aside className={styles.videoSide} aria-label={tr("Video lessons", "वीडियो पाठ")}>
      <p className={styles.sideHead}><b>{steps.length} {tr("video lessons", "वीडियो पाठ")}</b><small>{locked ? tr(`First video free · ${locked} for members`, `पहला वीडियो मुफ़्त · ${locked} सदस्यों के लिए`) : tr("Every video unlocked", "हर वीडियो खुला")}</small></p>
      <Toolbar tr={tr} active={active} onClearAll={reset}
        search={<SearchBox value={search.draft} onChange={value => { search.setDraft(value); setPage(0); }} onSubmit={search.apply} suggestions={suggestions} placeholder={tr("Search videos or chapters", "वीडियो या अध्याय खोजें")} tr={tr} />}
        filters={<>
          {chapters.length > 1 && <ChapterFilter chapters={chapters} value={chapter} onChange={value => { setChapter(value); setPage(0); }} tr={tr} />}
          <FilterChips label={tr("Quality", "गुणवत्ता")} icon={MonitorPlay} value={q} onChange={value => { setQ(value); setPage(0); }} options={[
            { id: "all", label: tr("All", "सभी") }, { id: "4K", label: "4K Ultra HD", icon: Sparkles }, { id: "1440p", label: "QHD 1440p" }, { id: "1080p", label: "Full HD" }]} />
          <FilterChips label={tr("Access", "पहुँच")} icon={Lock} value={entry} onChange={value => { setEntry(value); setPage(0); }} options={[
            { id: "all", label: tr("All", "सभी") }, { id: "free", label: tr("Free", "मुफ़्त"), icon: Gift }, { id: "members", label: tr("Members", "सदस्य"), icon: Crown }]} />
        </>} />
      {matching.length ? <>
        <Showing from={safePage * VIDEO_PAGE + 1} to={safePage * VIDEO_PAGE + shownSteps.length} total={matching.length} query={search.applied} noun={["videos", "वीडियो"]} tr={tr} />
        <StepList steps={shownSteps} active={step.id} done={progress.done} onPick={s => { setStepId(s.id); setPlaying(true); }} label={tr("Video lessons", "वीडियो पाठ")} stepWord={stepWord} tr={tr} />
        {pages > 1 && <Pager page={safePage} pages={pages} onPage={setPage} label={tr("Video pages", "वीडियो पृष्ठ")} />}
      </> : <NoMatch onClear={reset} tr={tr} />}
    </aside>
  </div>;
}

/* ---------------------------------------------------------------- Papers */
/** Papers per page in the list (user request 2026-12-04). */
export const PAPERS_PAGE = 20;
export function Papers({ base, summary, tr }: { base: string; summary: LabBasics; tr: Tr }) {
  const [index, setIndex] = useState(0);
  const search = useApplied(150);
  const [period, setPeriod] = useState<"all" | "recent" | "older" | "sample" | "mock" | "year">("all");
  // Exam Labs mix sample papers, a test series (full mock, subject and chapter tests) and year-wise papers; the Board
  // Exam Lab has 20 years of papers. The filter offers the kinds this exam has.
  const kinds = (["sample", "mock", "year"] as const).filter(kind => summary.papers.some(p => p.kind === kind));
  const mixed = kinds.length > 1;
  // A paper's number within its kind: "Paper 2", "Test 5".
  const nth = (p: LabPaperInfo) => summary.papers.filter(other => other.kind === p.kind && other.index <= p.index).length;
  const years = summary.papers.filter(p => p.year).map(p => p.year); const [entry, setEntry] = useState<"all" | "free" | "members">("all");
  const terms = wordsOf(search.applied);
  const matching = summary.papers.filter(p => (period === "all" || (period === "sample" || period === "mock" || period === "year" ? p.kind === period : (period === "recent") === (p.year >= 2016)))
    && (entry === "all" || (entry === "free") === p.free) && (!terms.length || matchesTerms(`${p.year || ""} ${p.title}`, terms)));
  const active = (period !== "all" ? 1 : 0) + (entry !== "all" ? 1 : 0);
  const reset = () => { search.set(""); setPeriod("all"); setEntry("all"); };
  // The page belongs to the filters it was turned under: changing a filter or the search starts again at page 1.
  const filterKey = `${period}|${entry}|${search.applied}`;
  const [paging, setPaging] = useState({ key: filterKey, page: 0 });
  const pages = Math.max(1, Math.ceil(matching.length / PAPERS_PAGE));
  const page = paging.key === filterKey ? Math.min(paging.page, pages - 1) : 0;
  const shownPapers = matching.slice(page * PAPERS_PAGE, (page + 1) * PAPERS_PAGE);
  const suggestions: Suggestion[] = terms.length ? summary.papers.filter(p => matchesTerms(`${p.year || ""} ${p.title}`, terms)).slice(0, 6).map(p => ({
    id: `y-${p.index}`, kind: "year" as const, label: p.year ? `${p.year} · ${p.title}` : p.title, hint: tr(`${p.marks} marks · ${p.questions} questions${p.free ? " · Free" : ""}`, `${p.marks} अंक · ${p.questions} प्रश्न${p.free ? " · मुफ़्त" : ""}`),
    pick: () => { setIndex(p.index); search.set(p.year ? String(p.year) : p.title); } })) : [];
  const info = summary.papers[index];
  const open = info && (info.free || summary.member);
  const paper = useLab<Extract<LabContent, { kind: "papers" }>>(open ? `${base}&kind=papers&index=${index}` : null);
  return <div className={styles.papers}>
    <div className={styles.paperSide}>
    <Toolbar tr={tr} active={active} onClearAll={reset}
      search={<SearchBox value={search.draft} onChange={search.setDraft} onSubmit={search.apply} suggestions={suggestions} placeholder={mixed ? tr("Search a paper, test or year", "पेपर, टेस्ट या वर्ष खोजें") : tr("Search a year, e.g. 2019", "वर्ष खोजें, जैसे 2019")} tr={tr} />}
      filters={<>
        {mixed ? <FilterChips label={tr("Papers", "पेपर")} icon={CalendarDays} value={period} onChange={setPeriod} options={[
          { id: "all", label: tr(`All ${summary.papers.length}`, `सभी ${summary.papers.length}`) },
          ...kinds.map(kind => kind === "sample" ? { id: kind, label: tr("Sample papers", "सैंपल पेपर"), icon: FileText }
            : kind === "mock" ? { id: kind, label: tr("Test series", "टेस्ट सीरीज़"), icon: ListChecks }
            : { id: kind, label: tr(`Year-wise ${Math.min(...years)}–${Math.max(...years)}`, `वर्षवार ${Math.min(...years)}–${Math.max(...years)}`), icon: CalendarDays })]} />
        : years.length === summary.papers.length && <FilterChips label={tr("Years", "वर्ष")} icon={CalendarDays} value={period} onChange={setPeriod} options={[
          { id: "all", label: tr(`All ${summary.papers.length}`, `सभी ${summary.papers.length}`) }, { id: "recent", label: "2016–2025" }, { id: "older", label: "2006–2015" }]} />}
        <FilterChips label={tr("Access", "पहुँच")} icon={Lock} value={entry} onChange={setEntry} options={[
          { id: "all", label: tr("All", "सभी") }, { id: "free", label: tr("Free", "मुफ़्त"), icon: Gift }, { id: "members", label: tr("Members", "सदस्य"), icon: Crown }]} />
      </>} />
    {/* 20 papers a page (user request 2026-12-04; it was every paper at once). */}
    {!matching.length ? <NoMatch onClear={reset} tr={tr} /> : <Showing from={page * PAPERS_PAGE + 1} to={page * PAPERS_PAGE + shownPapers.length} total={matching.length} query={search.applied} noun={["papers", "पेपर"]} tr={tr} />}
    <ol className={styles.paperList} aria-label={tr("Sample papers", "सैंपल पेपर")}>
      {shownPapers.map(p => { const lockedPaper = !p.free && !summary.member;
        return <li key={p.index}><button type="button" aria-current={p.index === index || undefined} data-locked={lockedPaper || undefined} onClick={() => setIndex(p.index)}>
          <b>{p.year || (p.kind === "mock" ? tr(`Test ${nth(p)}`, `टेस्ट ${nth(p)}`) : tr(`Paper ${nth(p)}`, `पेपर ${nth(p)}`))}</b>
          <span className={styles.paperMeta}>{p.kind === "mock" ? <span className={styles.paperTitle}>{p.title}</span> : p.series ? <span className={styles.paperTitle}>{p.series}</span> : !p.year && `${tr("Sample", "सैंपल")} · `}{tr(`${p.marks} marks · ${p.questions} questions`, `${p.marks} अंक · ${p.questions} प्रश्न`)}</span>
          {p.free ? <small className={styles.free}><Gift size={12} aria-hidden="true" />{tr("Free", "मुफ़्त")}</small> : lockedPaper ? <small className={styles.members}><Lock size={12} aria-hidden="true" />{tr("Members", "सदस्य")}</small> : <small className={styles.open}><CheckCircle2 size={12} aria-hidden="true" />{tr("Open", "खुला")}</small>}
        </button></li>; })}
    </ol>
    {pages > 1 && <Pager page={page} pages={pages} onPage={next => setPaging({ key: filterKey, page: next })} label={tr("Paper list pages", "पेपर सूची पृष्ठ")} />}
    </div>
    <div className={styles.paperView}>
      {!info ? null : !open ? <Locked summary={summary} kind="papers" tr={tr} paperYear={info.year || undefined} />
        : paper.error ? <Problem code={paper.error} tr={tr} /> : !paper.data ? <Loading tr={tr} /> : <PaperSheet key={paper.data.paper.id} paper={paper.data.paper} tr={tr} />}
    </div>
  </div>;
}

/**
 * A sample paper, PAPER_QUESTIONS questions per page (user request 2026-11-28). Answers start hidden and open one by one, or all at once with "Show all answers". Questions keep
 * the paper's section order and numbering; a section that runs onto the next page repeats its heading, marked
 * "continued". The section chips jump to the page where each section starts.
 */
const PAPER_QUESTIONS = 5;
export function PaperSheet({ paper, tr }: { paper: Paper; tr: Tr }) {
  const sections = [...new Set(paper.questions.map(q => q.section))];
  const ordered = useMemo(() => sections.flatMap(section => paper.questions.filter(q => q.section === section)).map((q, i) => ({ q, no: i + 1 })),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `sections` comes from `paper`
    [paper]);
  const [page, setPage] = useState(0); const [answers, setAnswers] = useState(false);
  const top = useRef<HTMLElement>(null); const { scope } = useContext(LabContext);
  const pages = Math.max(1, Math.ceil(ordered.length / PAPER_QUESTIONS)); const safePage = Math.min(page, pages - 1);
  const shown = ordered.slice(safePage * PAPER_QUESTIONS, (safePage + 1) * PAPER_QUESTIONS);
  const go = (next: number) => { setPage(next); top.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const startOf = (section: string) => Math.floor(ordered.findIndex(row => row.q.section === section) / PAPER_QUESTIONS);
  const onPage = [...new Set(shown.map(row => row.q.section))];
  const sectionName = (section: string) => `${tr("Section", "खंड")} ${section}${paper.sectionNames?.[section] ? ` · ${paper.sectionNames[section]}` : ""}`;
  const pager = pages > 1 && <Pager page={safePage} pages={pages} onPage={go} label={tr("Paper pages", "पेपर पृष्ठ")} />;
  return <article ref={top} className={styles.sheet} aria-label={paper.title}>
    <header className={styles.sheetHead}>
      <div><p>{paper.year ? tr(`Sample paper in the ${paper.year} exam pattern`, `${paper.year} परीक्षा पैटर्न पर सैंपल पेपर`) : tr("Sample paper in the current exam pattern", "वर्तमान परीक्षा पैटर्न पर सैंपल पेपर")}</p><h4>{paper.title}</h4></div>
      <dl><div><dt>{tr("Marks", "अंक")}</dt><dd>{paper.marks}</dd></div><div><dt>{tr("Time", "समय")}</dt><dd>{Math.floor(paper.minutes / 60)} h{paper.minutes % 60 ? ` ${paper.minutes % 60} min` : ""}</dd></div><div><dt>{tr("Questions", "प्रश्न")}</dt><dd>{paper.questions.length}</dd></div></dl>
    </header>
    <p className={styles.sheetNote}>{scope === "exam" ? paper.note ?? tr("A practice paper in the exam's pattern from our question bank, with answers. It is not the exam's own question paper.", "हमारे प्रश्न बैंक से परीक्षा के पैटर्न पर बना अभ्यास पेपर, उत्तर सहित। यह परीक्षा का अपना प्रश्न पत्र नहीं है।")
      : tr("A practice paper set in the board's pattern from our question bank, with worked answers. It is not the board's own question paper.", "हमारे प्रश्न बैंक से बोर्ड के पैटर्न पर बना अभ्यास पेपर, हल सहित। यह बोर्ड का अपना प्रश्न पत्र नहीं है।")}</p>
    <div className={styles.sheetBar}>
      <div className={styles.sectionJump} role="group" aria-label={tr("Go to section", "खंड पर जाएँ")}>
        {sections.map(section => <button key={section} type="button" aria-pressed={onPage.includes(section)} onClick={() => go(startOf(section))} title={sectionName(section)}>
          {tr("Section", "खंड")} {section}<small>{paper.questions.filter(q => q.section === section).length}</small>
        </button>)}
      </div>
      {/* Unsolved to practise, solved to check: every paper in both forms (user request 2026-12-04). */}
      <div className={styles.sectionJump} role="group" aria-label={tr("Paper form", "पेपर का रूप")}>
        <button type="button" aria-pressed={!answers} onClick={() => setAnswers(false)}><PencilLine size={14} aria-hidden="true" />{tr("Unsolved", "बिना हल")}</button>
        <button type="button" aria-pressed={answers} onClick={() => setAnswers(true)}><BookOpenCheck size={14} aria-hidden="true" />{tr("Solved", "हल सहित")}</button>
      </div>
    </div>
    <div className={styles.sheetPaging}>
      <Showing from={safePage * PAPER_QUESTIONS + 1} to={safePage * PAPER_QUESTIONS + shown.length} total={ordered.length} query="" noun={["questions", "प्रश्न"]} tr={tr} />
      {pager}
    </div>
    {onPage.map(section => { const rows = shown.filter(row => row.q.section === section); const continued = rows[0].no > 1 && ordered[rows[0].no - 2].q.section === section;
      return <section key={section} className={styles.sheetSection}>
        <h5>{sectionName(section)}{continued && <small className={styles.continued}>{tr(" (continued)", " (जारी)")}</small>}</h5>
        <ol className={styles.questions}>{rows.map(({ q, no }) =>
          <QuestionCard key={`${q.id}-${answers}`} no={no} tr={tr} open={answers} question={{ id: q.id, ch: q.ch, q: q.q, marks: q.marks, options: q.options, correct: q.correct, answer: q.answer, steps: q.steps, hint: q.hint, stars: q.stars, negative: q.negative, context: q.context, contextLabel: q.contextLabel }} />)}</ol>
      </section>; })}
    {pages > 1 && <div className={styles.sheetPaging}>
      <span className={styles.showing}>{tr(`Page ${safePage + 1} of ${pages}`, `पृष्ठ ${safePage + 1} / ${pages}`)}</span>
      {safePage < pages - 1 ? <button type="button" className={styles.primary} onClick={() => go(safePage + 1)}>{tr(`Next ${Math.min(PAPER_QUESTIONS, ordered.length - (safePage + 1) * PAPER_QUESTIONS)} questions`, `अगले ${Math.min(PAPER_QUESTIONS, ordered.length - (safePage + 1) * PAPER_QUESTIONS)} प्रश्न`)}<ChevronRight size={15} aria-hidden="true" /></button> : <span className={styles.showing}>{tr("End of paper", "पेपर समाप्त")}</span>}
      {pager}
    </div>}
  </article>;
}

/* ---------------------------------------------------------------- Question lists */
/** Question texts from the server that contain the search words (members only), fetched a moment after typing stops. */
function useSuggestions(base: string, kind: "subjective" | "objective" | "asked", query: string) {
  const [state, setState] = useState<{ key: string; list: string[] }>({ key: "", list: [] });
  const key = `${base}&kind=suggest&list=${kind}&q=${encodeURIComponent(query.trim())}`;
  useEffect(() => {
    if (searchTerms(query).length === 0) return;
    let live = true;
    const timer = setTimeout(() => { getLab<{ suggestions: string[] }>(key).then(data => { if (live) setState({ key, list: data.suggestions }); }, () => { if (live) setState({ key, list: [] }); }); }, 220);
    return () => { live = false; clearTimeout(timer); };
  }, [key, query]);
  return searchTerms(query).length && state.key === key ? state.list : [];
}

export function QuestionPages({ base, kind, chapters, tr }: { base: string; kind: "subjective" | "objective" | "asked"; chapters: string[]; tr: Tr }) {
  const { scope } = useContext(LabContext);
  const [page, setPage] = useState(0);
  const search = useApplied();
  const [chapter, setChapter] = useState(""); const [marks, setMarks] = useState<MarksBand | "all">("all");
  const [type, setType] = useState<"all" | "subjective" | "objective">("all"); const [stars, setStars] = useState<"all" | "4" | "5">("all");
  const top = useRef<HTMLDivElement>(null);
  const filters: LabFilters = { q: search.applied || undefined, ch: chapter || undefined, marks: marks === "all" ? undefined : marks,
    type: type === "all" ? undefined : type, stars: stars === "all" ? undefined : Number(stars) as 4 | 5 };
  const result = useLab<Extract<LabContent, { kind: "subjective" | "objective" | "asked" }>>(`${base}&kind=${kind}&index=${page}${filterQuery(filters)}`);
  const remote = useSuggestions(base, kind, search.draft);
  const terms = wordsOf(search.draft);
  const suggestions: Suggestion[] = terms.length ? [
    ...chapters.filter(c => matchesTerms(c, terms)).slice(0, 3).map(c => ({ id: `c-${c}`, kind: "chapter" as const, label: c, hint: tr("Show this chapter's questions", "इस अध्याय के प्रश्न दिखाएँ"), pick: () => { setChapter(c); search.set(""); setPage(0); } })),
    ...remote.map((text, i) => ({ id: `q-${i}`, kind: "question" as const, label: text.length > 120 ? `${text.slice(0, 117)}…` : text, hint: tr("Search for this question", "यह प्रश्न खोजें"), pick: () => { search.set(text.slice(0, 120)); setPage(0); } })),
  ] : [];
  const active = (chapter ? 1 : 0) + (marks !== "all" ? 1 : 0) + (type !== "all" ? 1 : 0) + (stars !== "all" ? 1 : 0);
  const reset = () => { search.set(""); setChapter(""); setMarks("all"); setType("all"); setStars("all"); setPage(0); };
  const go = (next: number) => { setPage(next); top.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const toolbar = <Toolbar tr={tr} active={active} onClearAll={reset}
    search={<SearchBox value={search.draft} onChange={value => { search.setDraft(value); setPage(0); }} onSubmit={() => { search.apply(); setPage(0); }} suggestions={suggestions}
      placeholder={tr("Search questions, answers or chapters", "प्रश्न, उत्तर या अध्याय खोजें")} tr={tr} />}
    filters={<>
      {chapters.length > 1 && <ChapterFilter chapters={chapters} value={chapter} onChange={value => { setChapter(value); setPage(0); }} tr={tr} />}
      {kind !== "objective" && scope === "board" && <FilterChips label={tr("Marks", "अंक")} icon={Hash} value={marks} onChange={value => { setMarks(value); setPage(0); }} options={[
        { id: "all", label: tr("Any", "कोई भी") }, ...MARKS_BANDS.map(b => ({ id: b, label: tr(`${b} marks`, `${b} अंक`) }))]} />}
      {kind === "asked" && <FilterChips label={tr("Type", "प्रकार")} icon={Shapes} value={type} onChange={value => { setType(value); setPage(0); }} options={[
        { id: "all", label: tr("Both", "दोनों") }, { id: "subjective", label: tr("Subjective", "विषयनिष्ठ"), icon: PencilLine }, { id: "objective", label: tr("Objective", "वस्तुनिष्ठ"), icon: ListChecks }]} />}
      {kind === "asked" && <FilterChips label={tr("Rating", "रेटिंग")} icon={Star} value={stars} onChange={value => { setStars(value); setPage(0); }} options={[
        { id: "all", label: tr("Any", "कोई भी") }, { id: "4", label: tr("4★ and up", "4★ और ऊपर") }, { id: "5", label: tr("5★ only", "केवल 5★") }]} />}
    </>} />;
  if (result.error) return <div className={styles.listWrap}>{toolbar}<Problem code={result.error} tr={tr} /></div>;
  if (!result.data) return <div className={styles.listWrap}>{toolbar}<Loading tr={tr} /></div>;
  const { questions, pages, total } = result.data; const first = result.data.page * LAB_PAGE;
  const marked = wordsOf(search.applied);
  return <div ref={top} className={styles.listWrap}>
    {toolbar}
    {total ? <Showing from={first + 1} to={first + questions.length} total={total} query={search.applied} noun={["questions", "प्रश्न"]} tr={tr} /> : <NoMatch onClear={reset} tr={tr} />}
    {!active && !search.applied && <p className={styles.listHead}>{kind === "asked" && scope === "exam" ? <><Flame size={15} aria-hidden="true" />{tr(`${total} most asked questions, highest rated first. Ratings are our study guide from past papers and interviews, not an official count.`, `${total} सबसे ज़्यादा पूछे गए प्रश्न, सबसे ऊँची रेटिंग पहले। रेटिंग पिछले पेपरों व इंटरव्यू पर आधारित हमारी अध्ययन-मार्गदर्शिका है, आधिकारिक गिनती नहीं।`)}</>
      : kind === "asked" ? <><Flame size={15} aria-hidden="true" />{tr(`${total} most asked questions, highest rated first. Ratings are our study guide from 25 years of board papers, not an official count.`, `${total} सबसे ज़्यादा पूछे गए प्रश्न, सबसे ऊँची रेटिंग पहले। रेटिंग 25 वर्षों के बोर्ड पेपरों पर आधारित हमारी अध्ययन-मार्गदर्शिका है, आधिकारिक गिनती नहीं।`)}</>
      : kind === "objective" ? <><ListChecks size={15} aria-hidden="true" />{tr(`${total} objective questions with the right option and why.`, `${total} वस्तुनिष्ठ प्रश्न, सही विकल्प और कारण सहित।`)}</>
      : <><PencilLine size={15} aria-hidden="true" />{tr(`${total} subjective questions with full answers.`, `${total} विषयनिष्ठ प्रश्न, पूरे उत्तर सहित।`)}</>}</p>}
    <ol className={styles.questions}>{questions.map((q, i) => <QuestionCard key={q.id} no={first + i + 1} question={q} terms={marked} tr={tr} />)}</ol>
    {pages > 1 && <Pager page={result.data.page} pages={pages} onPage={go} label={tr("Question pages", "प्रश्न पृष्ठ")} />}
  </div>;
}

/** One question: its chapter, marks and rating, options for objective questions, and the answer on demand. */
export function QuestionCard({ question: q, no, tr, terms = [], open = false }: { question: LabQuestion; no: number; tr: Tr; terms?: string[]; open?: boolean }) {
  const [shown, setShown] = useState(open);
  return <li className={styles.question}>
    <p className={styles.qMeta}><span className={styles.qNo}>{no}</span><span>{q.ch}</span>
      {q.marks > 0 && <span>{q.negative ? `+${q.marks} · −${q.negative}` : `${q.marks} ${q.marks === 1 ? tr("mark", "अंक") : tr("marks", "अंक")}`}</span>}
      {q.stars && <span className={styles.stars} aria-label={`${q.stars} ${tr("stars", "स्टार")}`}>{Array.from({ length: q.stars }, (_, i) => <Star key={i} size={11} aria-hidden="true" />)}</span>}
      {q.asked && <span className={styles.asked}>{q.asked}</span>}</p>
    {q.context && <details className={styles.context}><summary>{q.contextLabel ?? tr("Passage", "गद्यांश")}</summary><p>{q.context}</p></details>}
    <p className={styles.qText}><Mark text={q.q} terms={terms} /></p>
    {q.code && <pre className={styles.code}><code>{q.code}</code></pre>}
    {q.options && <ol className={styles.options}>{q.options.map((o, i) => <li key={i} data-correct={shown && i === q.correct || undefined}><span>{LETTER[i]}</span>{o}</li>)}</ol>}
    <button type="button" className={styles.reveal} aria-expanded={shown} onClick={() => setShown(s => !s)}><BookOpenCheck size={14} aria-hidden="true" />{shown ? tr("Hide answer", "उत्तर छिपाएँ") : tr("Show answer", "उत्तर देखें")}</button>
    {shown && <Answer q={q} tr={tr} />}
  </li>;
}
function Answer({ q, tr }: { q: LabQuestion; tr: Tr }) {
  return <div className={styles.answer}>
    <p><b>{tr("Answer:", "उत्तर:")}</b> {q.answer}</p>
    {q.steps.length > 0 && <ol className={styles.steps}>{q.steps.map((line, i) => line.startsWith("// ") ? <li key={i} className={styles.why}>{line.slice(3)}</li> : <li key={i}>{line}</li>)}</ol>}
    {q.hint && <p className={styles.hint}><b>{tr("Hint:", "संकेत:")}</b> {q.hint}</p>}
  </div>;
}

/* ---------------------------------------------------------------- Quiz */
export function Quiz({ base, chapters, tr }: { base: string; chapters: string[]; tr: Tr }) {
  const [set, setSet] = useState(0); const [chapter, setChapter] = useState("");
  const result = useLab<Extract<LabContent, { kind: "quiz" }>>(`${base}&kind=quiz&index=${set}${filterQuery({ ch: chapter || undefined })}`);
  return <div className={styles.listWrap}>
    <Toolbar tr={tr} active={chapter ? 1 : 0} onClearAll={() => { setChapter(""); setSet(0); }}
      search={<div className={styles.quizPicker}>
        {chapters.length > 1 && <ChapterFilter chapters={chapters} value={chapter} onChange={value => { setChapter(value); setSet(0); }} tr={tr} />}
        {result.data && <Pager page={set} pages={result.data.sets} onPage={setSet} label={tr("Quizzes", "क्विज़")} />}
      </div>} />
    {result.error ? <Problem code={result.error} tr={tr} /> : !result.data ? <Loading tr={tr} />
      : <QuizSheet key={`${set}-${chapter}`} quiz={result.data} tr={tr} onNext={() => setSet(s => (s + 1) % result.data!.sets)} />}
  </div>;
}
function QuizSheet({ quiz, tr, onNext }: { quiz: Extract<LabContent, { kind: "quiz" }>; tr: Tr; onNext: () => void }) {
  const [picked, setPicked] = useState<Record<string, number>>({});
  const [done, setDone] = useState(false);
  const score = quiz.mcqs.filter(q => picked[q.id] === q.correct).length;
  return <div className={styles.quiz}>
    <header className={styles.quizHead}>
      <p><CircleHelp size={15} aria-hidden="true" />{tr(`Quiz ${quiz.set + 1} of ${quiz.sets}: ${quiz.mcqs.length} objective and ${quiz.written.length} subjective questions`, `क्विज़ ${quiz.set + 1} / ${quiz.sets}: ${quiz.mcqs.length} वस्तुनिष्ठ और ${quiz.written.length} विषयनिष्ठ प्रश्न`)}</p>
      {done && <b className={styles.score} role="status">{tr(`You scored ${score} / ${quiz.mcqs.length}`, `आपके अंक ${score} / ${quiz.mcqs.length}`)}</b>}
    </header>
    {done && <ResultReport tr={tr} title={tr(`Quiz ${quiz.set + 1} of ${quiz.sets}`, `क्विज़ ${quiz.set + 1} / ${quiz.sets}`)} subtitle={tr("Part A · Objective", "भाग अ · वस्तुनिष्ठ")}
      rows={quiz.mcqs.map(q => ({ status: picked[q.id] === undefined ? "skipped" : picked[q.id] === q.correct ? "correct" : "wrong", subject: q.ch }))}
      onJump={i => document.getElementById(`lab-q-${quiz.mcqs[i].id}`)?.scrollIntoView({ behavior: "smooth", block: "center" })} />}
    <h5 className={styles.quizPart}>{tr("Part A · Objective", "भाग अ · वस्तुनिष्ठ")}</h5>
    <ol className={styles.questions}>{quiz.mcqs.map((q, n) => { const mine = picked[q.id];
      return <li key={q.id} id={`lab-q-${q.id}`} className={styles.question}>
        <p className={styles.qMeta}><span className={styles.qNo}>{n + 1}</span><span>{q.ch}</span>
          {done && (mine === q.correct ? <span className={styles.right}><CheckCircle2 size={12} aria-hidden="true" />{tr("Correct", "सही")}</span> : <span className={styles.wrong}><XCircle size={12} aria-hidden="true" />{mine === undefined ? tr("Not answered", "उत्तर नहीं दिया") : tr("Wrong", "गलत")}</span>)}</p>
        {q.context && <details className={styles.context}><summary>{q.contextLabel ?? tr("Passage", "गद्यांश")}</summary><p>{q.context}</p></details>}
        <p className={styles.qText}>{q.q}</p>
        {q.code && <pre className={styles.code}><code>{q.code}</code></pre>}
        <div className={styles.choices} role="radiogroup" aria-label={`${tr("Question", "प्रश्न")} ${n + 1}`}>
          {q.options!.map((o, i) => <button key={i} type="button" role="radio" aria-checked={mine === i} disabled={done} onClick={() => setPicked(p => ({ ...p, [q.id]: i }))}
            data-correct={done && i === q.correct || undefined} data-wrong={done && mine === i && i !== q.correct || undefined}><span>{LETTER[i]}</span>{o}</button>)}
        </div>
        {done && <Answer q={q} tr={tr} />}
      </li>; })}</ol>
    <h5 className={styles.quizPart}>{tr("Part B · Subjective", "भाग ब · विषयनिष्ठ")}</h5>
    <ol className={styles.questions}>{quiz.written.map((q, n) => <QuestionCard key={q.id} no={quiz.mcqs.length + n + 1} question={q} tr={tr} />)}</ol>
    <div className={styles.quizActions}>
      {!done ? <button type="button" className={styles.primary} onClick={() => setDone(true)}><CheckCircle2 size={15} aria-hidden="true" />{tr("Submit and see answers", "जमा करें और उत्तर देखें")}</button>
        : <button type="button" className={styles.primary} onClick={onNext}><RotateCcw size={15} aria-hidden="true" />{tr("Next quiz", "अगला क्विज़")}</button>}
    </div>
  </div>;
}

/* ---------------------------------------------------------------- Syllabus */
/** Minutes to read a chapter's topics and study points at 200 words a minute, at least 1. */
const readMinutes = (topics: readonly { title: string; points: readonly string[] }[]) =>
  Math.max(1, Math.round(topics.reduce((n, t) => n + `${t.title} ${t.points.join(" ")}`.split(/\s+/).length, 0) / 200));
/**
 * Every chapter and topic of the subject (lib/board-lab.ts labSyllabus) with our three study points, open to everyone.
 * Topics with a checked video have "Watch"; the rest say the video is on its way, so nothing in the syllabus is hidden
 * because its video is not ready.
 */
export function Syllabus({ chapters, tr, onWatch }: { chapters: SyllabusChapter[]; tr: Tr; onWatch: (stepId: string) => void }) {
  const search = useApplied(150);
  const [show, setShow] = useState<"all" | "video" | "coming">("all");
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const terms = wordsOf(search.applied);
  const total = chapters.reduce((n, c) => n + c.topics.length, 0);
  const withVideo = chapters.reduce((n, c) => n + c.topics.filter(t => t.step).length, 0);
  const filtered = chapters.map((chapter, index) => ({ chapter, index, topics: chapter.topics.filter(t => (show === "all" || (show === "video") === Boolean(t.step))
    && (!terms.length || matchesTerms(`${t.title} ${t.points.join(" ")} ${chapter.title}`, terms))) })).filter(c => c.topics.length > 0);
  const searching = terms.length > 0 || show !== "all";
  // A syllabus with no video lessons at all (B.Com, M.Com) shows its topics and study points only, with no video meter.
  const noVideos = withVideo === 0;
  const reset = () => { search.set(""); setShow("all"); };
  const suggestions: Suggestion[] = terms.length ? chapters.flatMap(c => c.topics.filter(t => matchesTerms(`${t.title} ${t.points.join(" ")}`, terms)).map(t => ({ t, c }))).slice(0, 7)
    .map(({ t, c }) => ({ id: `t-${t.no}`, kind: t.step ? "video" as const : "chapter" as const, label: t.title, hint: c.title, pick: () => search.set(t.title) })) : [];
  if (!chapters.length) return <div className={styles.empty}><ListTree size={26} aria-hidden="true" /><b>{tr("The syllabus for this subject is being prepared.", "इस विषय का पाठ्यक्रम तैयार किया जा रहा है।")}</b></div>;
  return <div className={styles.listWrap}>
    <div className={styles.syllabusHead}>
      {noVideos ? <div className={styles.meterBox}>
        <b>{tr(`${total} topics in ${chapters.length} chapters`, `${chapters.length} अध्यायों में ${total} टॉपिक`)}</b>
        <small>{tr("Every topic with its study points. Open a chapter, or expand them all, to read them.", "हर टॉपिक अपने अध्ययन बिंदुओं के साथ। पढ़ने के लिए कोई अध्याय खोलें या सभी खोलें।")}</small>
      </div> : <div className={styles.meterBox}>
        <b>{tr(`${withVideo} of ${total} topics have a video lesson`, `${total} में से ${withVideo} टॉपिक का वीडियो पाठ उपलब्ध`)}</b>
        <span className={styles.meterBar} aria-hidden="true"><span style={{ width: `${total ? (withVideo / total) * 100 : 0}%` }} /></span>
        <small>{tr("Every topic has study notes now; the remaining videos are added once each is checked for Full HD or better.", "हर टॉपिक के अध्ययन नोट्स अभी उपलब्ध हैं; बाकी वीडियो फ़ुल HD या बेहतर जाँच के बाद जोड़े जाते हैं।")}</small>
      </div>}
      {!searching && <div className={styles.expandAll}>
        <button type="button" className={styles.secondary} onClick={() => setOpen(new Set(chapters.map((_, i) => i)))}>{tr("Expand all", "सभी खोलें")}</button>
        <button type="button" className={styles.secondary} onClick={() => setOpen(new Set())}>{tr("Collapse all", "सभी बंद करें")}</button>
      </div>}
    </div>
    <Toolbar tr={tr} active={show !== "all" ? 1 : 0} onClearAll={reset}
      search={<SearchBox value={search.draft} onChange={search.setDraft} onSubmit={search.apply} suggestions={suggestions} placeholder={tr("Search topics and notes", "टॉपिक और नोट्स खोजें")} tr={tr} />}
      filters={noVideos ? undefined : <FilterChips label={tr("Topics", "टॉपिक")} icon={MonitorPlay} value={show} onChange={setShow} options={[
        { id: "all", label: tr(`All ${total}`, `सभी ${total}`) }, { id: "video", label: tr(`With video (${withVideo})`, `वीडियो सहित (${withVideo})`), icon: PlayCircle },
        { id: "coming", label: tr(`Video coming (${total - withVideo})`, `वीडियो आने वाला (${total - withVideo})`), icon: Clock }]} />} />
    {!filtered.length ? <NoMatch onClear={reset} tr={tr} /> : <ol className={styles.chapters2}>
      {filtered.map(({ chapter, index, topics }) => { const expanded = searching || open.has(index);
        return <li key={chapter.title} className={styles.chapterCard} data-open={expanded || undefined}>
          {/* The chapter at a glance (user request 2026-12-04: more core and detailed information, in accordion form):
              what it covers, its topics, study points, video lessons and reading time, all counted from the syllabus. */}
          <button type="button" className={styles.chapterToggle} aria-expanded={expanded} onClick={() => setOpen(o => { const n = new Set(o); if (n.has(index)) n.delete(index); else n.add(index); return n; })}>
            <span className={styles.chapterNo}><small>{tr("Ch", "अ")}</small>{String(index + 1).padStart(2, "0")}</span>
            <span className={styles.chapterText}><b><Mark text={chapter.title} terms={terms} /></b><small>{chapter.summary}</small>
              <span className={styles.chapterCovers}><em>{tr("Covers", "शामिल")}</em>{chapter.topics.slice(0, 3).map(t => t.title).join(" · ")}{chapter.topics.length > 3 ? tr(` · +${chapter.topics.length - 3} more`, ` · +${chapter.topics.length - 3} और`) : ""}</span></span>
            <span className={styles.chapterMeta}>
              <span><ListTree size={12} aria-hidden="true" />{tr(`${topics.length} topics`, `${topics.length} टॉपिक`)}</span>
              <span><Clock size={12} aria-hidden="true" />{tr(`${readMinutes(chapter.topics)} min read`, `${readMinutes(chapter.topics)} मिनट`)}</span>
              <span className={styles.levelPill}><GraduationCap size={12} aria-hidden="true" />{chapter.level}</span>
            </span>
            <ChevronDown size={16} className={styles.chev} aria-hidden="true" />
          </button>
          {expanded && <div className={styles.chapterBody}>
            {(() => { const points = chapter.topics.reduce((n, t) => n + t.points.length, 0), videos = chapter.topics.filter(t => t.step).length;
              return <dl className={styles.glance} aria-label={tr("Chapter at a glance", "अध्याय एक नज़र में")}>
                <div><dt><ListTree size={14} aria-hidden="true" />{tr("Topics", "टॉपिक")}</dt><dd>{chapter.topics.length}</dd></div>
                <div><dt><CheckCircle2 size={14} aria-hidden="true" />{tr("Study points", "अध्ययन बिंदु")}</dt><dd>{points}</dd></div>
                {!noVideos && <div><dt><PlayCircle size={14} aria-hidden="true" />{tr("Video lessons", "वीडियो पाठ")}</dt><dd>{videos}<small>/{chapter.topics.length}</small></dd>
                  <span className={styles.glanceBar} aria-hidden="true"><span style={{ width: `${(videos / chapter.topics.length) * 100}%` }} /></span></div>}
                <div><dt><Clock size={14} aria-hidden="true" />{tr("Reading time", "पढ़ने का समय")}</dt><dd>{readMinutes(chapter.topics)}<small> min</small></dd></div>
              </dl>; })()}
            {/* Each topic folds on its own: the first is open, every one while searching. */}
            <ol className={styles.topicList} key={searching ? "search" : "browse"}>{topics.map((t, i) => <li key={t.no} className={styles.topic}>
              <details open={searching || i === 0}>
                <summary>
                  <span className={styles.topicNo}>{t.no}</span>
                  <span className={styles.topicHead}><b><Mark text={t.title} terms={terms} /></b><small>{tr(`${t.points.length} study points`, `${t.points.length} अध्ययन बिंदु`)}{t.step ? tr(" · video lesson", " · वीडियो पाठ") : ""}</small></span>
                  <ChevronDown size={15} className={styles.topicChev} aria-hidden="true" />
                </summary>
                <div className={styles.topicBody}>
                  <PointList points={t.points} variant="checks" label={t.title} render={point => <Mark text={point} terms={terms} />} />
                  {t.step ? <button type="button" className={styles.watch} onClick={() => onWatch(t.step!.id)}><PlayCircle size={15} aria-hidden="true" />{tr("Watch the lesson", "पाठ देखें")}{isFree(t.step) && <em>{tr("Free", "मुफ़्त")}</em>}</button>
                    : !noVideos && <span className={styles.coming}><Clock size={13} aria-hidden="true" />{tr("Video coming", "वीडियो जल्द")}</span>}
                </div>
              </details>
            </li>)}</ol>
          </div>}
        </li>; })}
    </ol>}
  </div>;
}

/* ---------------------------------------------------------------- Quick Q&A */
export function QuickQa({ base, topics, tr }: { base: string; topics: string[]; tr: Tr }) {
  const [page, setPage] = useState(0);
  const search = useApplied();
  const [topic, setTopic] = useState("");
  const [reveal, setReveal] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const result = useLab<Extract<LabContent, { kind: "quick" }>>(`${base}&kind=quick&index=${page}${filterQuery({ q: search.applied || undefined, ch: topic || undefined })}`);
  const terms = wordsOf(search.draft);
  const suggestions: Suggestion[] = terms.length ? topics.filter(t => matchesTerms(t, terms)).slice(0, 6).map(t => ({ id: `qt-${t}`, kind: "chapter" as const, label: t, hint: tr("Show this topic", "यह टॉपिक दिखाएँ"), pick: () => { setTopic(t); search.set(""); setPage(0); } })) : [];
  const reset = () => { search.set(""); setTopic(""); setPage(0); };
  const go = (next: number) => { setPage(next); top.current?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const toolbar = <Toolbar tr={tr} active={topic ? 1 : 0} onClearAll={reset}
    search={<SearchBox value={search.draft} onChange={value => { search.setDraft(value); setPage(0); }} onSubmit={() => { search.apply(); setPage(0); }} suggestions={suggestions} placeholder={tr("Search quick questions", "त्वरित प्रश्न खोजें")} tr={tr} />}
    filters={<ChapterFilter chapters={topics} value={topic} onChange={value => { setTopic(value); setPage(0); }} tr={tr} />} />;
  if (result.error) return <div className={styles.listWrap}>{toolbar}<Problem code={result.error} tr={tr} /></div>;
  if (!result.data) return <div className={styles.listWrap}>{toolbar}<Loading tr={tr} /></div>;
  const { items, pages, total } = result.data; const first = result.data.page * QUICK_PAGE;
  const marked = wordsOf(search.applied);
  return <div ref={top} className={styles.listWrap}>
    {toolbar}
    <div className={styles.sheetPaging}>
      {total ? <Showing from={first + 1} to={first + items.length} total={total} query={search.applied} noun={["quick questions", "त्वरित प्रश्न"]} tr={tr} /> : <span />}
      <button type="button" className={styles.filterButton} aria-pressed={reveal} onClick={() => setReveal(r => !r)}><BookOpenCheck size={15} aria-hidden="true" />{reveal ? tr("Hide all answers", "सभी उत्तर छिपाएँ") : tr("Show all answers", "सभी उत्तर दिखाएँ")}</button>
    </div>
    {!total ? <NoMatch onClear={reset} tr={tr} /> : <ol className={styles.quickGrid}>{items.map((item, i) => <QuickCard key={`${item.id}-${reveal}`} item={item} no={first + i + 1} open={reveal} terms={marked} tr={tr} />)}</ol>}
    {pages > 1 && <Pager page={result.data.page} pages={pages} onPage={go} label={tr("Quick Q&A pages", "त्वरित प्रश्नोत्तर पृष्ठ")} />}
  </div>;
}
function QuickCard({ item, no, open, terms, tr }: { item: LabQuick; no: number; open: boolean; terms: string[]; tr: Tr }) {
  const [shown, setShown] = useState(open);
  return <li className={styles.quickCard}>
    <p className={styles.qMeta}><span className={styles.qNo}>{no}</span><span>{item.topic}</span></p>
    <p className={styles.quickQ}><Mark text={item.q} terms={terms} /></p>
    {shown ? <p className={styles.quickA}><CheckCircle2 size={14} aria-hidden="true" /><span>{item.a}</span></p>
      : <button type="button" className={styles.reveal} onClick={() => setShown(true)}><BookOpenCheck size={14} aria-hidden="true" />{tr("Show answer", "उत्तर देखें")}</button>}
  </li>;
}

/* ---------------------------------------------------------------- Revision notes */
function Notes({ base, prose, tr }: { base: string; prose: boolean; tr: Tr }) {
  const result = useLab<Extract<LabContent, { kind: "notes" }>>(`${base}&kind=notes&index=0`);
  const search = useApplied(150);
  const terms = wordsOf(search.applied);
  if (result.error) return <Problem code={result.error} tr={tr} />;
  if (!result.data) return <Loading tr={tr} />;
  const sheets = result.data.sheets.map(sheet => ({ ...sheet, lines: terms.length ? sheet.lines.filter(line => matchesTerms(line, terms)) : sheet.lines }))
    .filter(sheet => !terms.length || sheet.lines.length > 0 || matchesTerms(sheetName(sheet.title), terms));
  const suggestions: Suggestion[] = terms.length ? result.data.sheets.filter(s => matchesTerms(`${sheetName(s.title)} ${s.lines.join(" ")}`, terms)).slice(0, 6)
    .map(s => ({ id: `s-${s.title}`, kind: "chapter" as const, label: sheetName(s.title), hint: tr(`${s.lines.length} lines`, `${s.lines.length} पंक्तियाँ`), pick: () => search.set(sheetName(s.title)) })) : [];
  return <div className={styles.listWrap}>
    <Toolbar tr={tr} active={0} onClearAll={() => search.set("")}
      search={<SearchBox value={search.draft} onChange={search.setDraft} onSubmit={search.apply} suggestions={suggestions} placeholder={prose ? tr("Search rules and formats", "नियम और प्रारूप खोजें") : tr("Search formulas and rules", "सूत्र और नियम खोजें")} tr={tr} />} />
    <p className={styles.listHead}><NotebookPen size={15} aria-hidden="true" />{prose ? tr(`${result.data.sheets.length} revision sheets: grammar rules, letter and writing formats.`, `${result.data.sheets.length} रिवीज़न शीट: व्याकरण नियम, पत्र व लेखन प्रारूप।`) : tr(`${result.data.sheets.length} revision sheets with every formula and rule, for the last week before the exam.`, `${result.data.sheets.length} रिवीज़न शीट, हर सूत्र और नियम के साथ, परीक्षा से पहले के अंतिम सप्ताह के लिए।`)}</p>
    {!sheets.length ? <NoMatch onClear={() => search.set("")} tr={tr} /> : <div className={styles.notesGrid}>{sheets.map((sheet: LabSheet) => <article key={sheet.title} className={styles.noteSheet} data-prose={prose || undefined}>
      <h5><NotebookPen size={14} aria-hidden="true" />{sheetName(sheet.title)}</h5>
      <ul>{sheet.lines.map((line, i) => line.startsWith("// ") ? <li key={i} className={styles.noteHead}>{line.slice(3)}</li> : <li key={i}><Mark text={line} terms={terms} /></li>)}</ul>
    </article>)}</div>}
  </div>;
}

/* ---------------------------------------------------------------- Exam pattern & dates */
const longDate = (iso: string) => new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Kolkata" }).format(new Date(`${iso}T00:00:00+05:30`));
function ExamPlan({ exam, board, tr }: { exam: LabExam; board: BoardId; tr: Tr }) {
  // Read once when the tab opens: a countdown in days does not need to tick.
  const [now] = useState(() => Date.now());
  const days = exam.next.date ? Math.ceil((Date.parse(`${exam.next.date}T00:00:00+05:30`) - now) / 86_400_000) : null;
  return <div className={styles.examGrid}>
    <article className={styles.examCard} data-tone="date">
      <p className={styles.examLabel}><CalendarDays size={15} aria-hidden="true" />{tr("Your next paper", "आपका अगला पेपर")}</p>
      {exam.next.date ? <>
        <b className={styles.examBig}>{longDate(exam.next.date)}</b>
        <p>{exam.next.shift} · {exam.next.paper}</p>
        {days != null && days > 0 && <p className={styles.countdown}><Clock size={14} aria-hidden="true" />{tr(`${days} days to go`, `${days} दिन शेष`)}</p>}
        <small className={styles.examSource}><CheckCircle2 size={13} aria-hidden="true" />{exam.window.source}</small>
      </> : <>
        <b className={styles.examBig}>{exam.window.status === "school" ? tr("Set by your school", "विद्यालय द्वारा निर्धारित") : tr("Date sheet awaited", "डेट शीट की प्रतीक्षा")}</b>
        <p>{exam.window.window}</p>
        <small className={styles.examSource}>{exam.window.source}</small>
      </>}
    </article>
    <article className={styles.examCard}>
      <p className={styles.examLabel}><FileText size={15} aria-hidden="true" />{tr("Paper pattern", "प्रश्न पत्र का पैटर्न")}</p>
      <b className={styles.examBig}>{exam.paper}</b>
      <dl className={styles.examFacts}><div><dt>{tr("Marks", "अंक")}</dt><dd>{exam.marks}</dd></div><div><dt>{tr("Time", "समय")}</dt><dd>{Math.floor(exam.minutes / 60)} h{exam.minutes % 60 ? ` ${exam.minutes % 60} min` : ""}</dd></div></dl>
      <p>{exam.sections}</p>
      <small className={styles.examSource}>{exam.exam}</small>
    </article>
    <article className={styles.examCard}>
      <p className={styles.examLabel}><ExternalLink size={15} aria-hidden="true" />{tr("Official papers and notices", "आधिकारिक पेपर व सूचनाएँ")}</p>
      <ul className={styles.examLinks}>{exam.links.map(link => <li key={link.label}><a href={link.href} target="_blank" rel="noopener noreferrer"><b>{link.label}</b><small>{link.note}</small><ExternalLink size={13} aria-hidden="true" /></a></li>)}</ul>
      <small className={styles.examSource}>{tr(`Window: ${exam.window.title}, ${exam.window.window}`, `अवधि: ${exam.window.title}, ${exam.window.window}`)}</small>
    </article>
    {board !== "up" && <p className={styles.examNote}>{tr("Dates are shown only once the board publishes its date sheet; until then this card links to the official site instead of guessing.", "बोर्ड द्वारा डेट शीट जारी होने पर ही तिथियाँ दिखाई जाती हैं; तब तक यह कार्ड अनुमान लगाने की बजाय आधिकारिक साइट से जोड़ता है।")}</p>}
  </div>;
}

/* ---------------------------------------------------------------- States */
export function Locked({ summary, kind, tr, paperYear }: { summary: LabBasics; kind: LabKind; tr: Tr; paperYear?: number }) {
  const { anchor, scope } = useContext(LabContext);
  const here = typeof window === "undefined" ? "/" : `${window.location.pathname}${window.location.search}#${anchor}`;
  const what = kind === "papers" ? paperYear ? tr(`The ${paperYear} sample paper and ${summary.papers.length - 1} more papers`, `${paperYear} का सैंपल पेपर और ${summary.papers.length - 1} और पेपर`)
      : tr(`This paper and ${Math.max(0, summary.papers.length - 2)} more papers`, `यह पेपर और ${Math.max(0, summary.papers.length - 2)} और पेपर`)
    : kind === "subjective" ? tr(`${summary.counts.subjective} subjective questions with full answers`, `${summary.counts.subjective} विषयनिष्ठ प्रश्न, पूरे उत्तर सहित`)
    : kind === "objective" ? tr(`${summary.counts.objective} objective questions with answers`, `${summary.counts.objective} वस्तुनिष्ठ प्रश्न, उत्तर सहित`)
    : kind === "quiz" ? tr(`${summary.counts.quiz} quizzes with answers`, `उत्तर सहित ${summary.counts.quiz} क्विज़`)
    : kind === "quick" ? tr(`${summary.counts.quick} quick questions with short answers`, `छोटे उत्तर सहित ${summary.counts.quick} त्वरित प्रश्न`)
    : kind === "notes" ? tr(`${summary.counts.notes} revision sheets with every formula and rule`, `हर सूत्र और नियम के साथ ${summary.counts.notes} रिवीज़न शीट`)
    : tr(`${summary.counts.asked} most asked questions, star rated`, `${summary.counts.asked} सबसे ज़्यादा पूछे गए प्रश्न, स्टार रेटिंग सहित`);
  return <div className={styles.locked}>
    <span className={styles.lockIcon}><Lock size={22} aria-hidden="true" /></span>
    <b>{what}</b>
    <p>{scope === "exam" ? tr("Unlock with a membership. The first sample paper of every exam stays free.", "सदस्यता से खोलें। हर परीक्षा का पहला सैंपल पेपर मुफ़्त रहता है।")
      : tr("Unlock with a membership. The first video and the first sample paper of every subject stay free.", "सदस्यता से खोलें। हर विषय का पहला वीडियो और पहला सैंपल पेपर मुफ़्त रहता है।")}</p>
    {kind !== "papers" && summary.chapters.length > 1 && <ul className={styles.chapters} aria-label={scope === "exam" ? tr("Subjects covered", "शामिल विषय") : tr("Chapters covered", "शामिल अध्याय")}>{summary.chapters.slice(0, 10).map(c => <li key={c}>{c}</li>)}{summary.chapters.length > 10 && <li>+{summary.chapters.length - 10}</li>}</ul>}
    <span className={styles.lockActions}>
      {!summary.signedIn && <Link href={signInFor(here)} prefetch={false} className={styles.secondary}><LogIn size={15} aria-hidden="true" />{tr("Sign in", "साइन इन")}</Link>}
      <Link href="/subscribe" prefetch={false} className={styles.primary}><Crown size={15} aria-hidden="true" />{tr("See membership plans", "सदस्यता योजनाएँ देखें")}</Link>
    </span>
  </div>;
}
export function Loading({ tr }: { tr: Tr }) {
  return <p className={styles.loading} aria-busy="true"><Loader2 size={18} className={styles.spin} aria-hidden="true" />{tr("Loading…", "लोड हो रहा है…")}</p>;
}
export function Problem({ code, tr }: { code: string; tr: Tr }) {
  const { anchor } = useContext(LabContext);
  if (code === "signin_required" || code === "subscription_required") return <div className={styles.locked}>
    <span className={styles.lockIcon}><Lock size={22} aria-hidden="true" /></span>
    <b>{code === "signin_required" ? tr("Sign in to continue", "जारी रखने के लिए साइन इन करें") : tr("This is for members", "यह सदस्यों के लिए है")}</b>
    <span className={styles.lockActions}>
      {code === "signin_required" && <Link href={signInFor(`/#${anchor}`)} prefetch={false} className={styles.secondary}><LogIn size={15} aria-hidden="true" />{tr("Sign in", "साइन इन")}</Link>}
      <Link href="/subscribe" prefetch={false} className={styles.primary}><Crown size={15} aria-hidden="true" />{tr("See membership plans", "सदस्यता योजनाएँ देखें")}</Link>
    </span>
  </div>;
  return <p className={styles.loading} role="alert">{tr("This could not load. Check your connection and try again.", "यह लोड नहीं हो सका। कनेक्शन जाँचें और फिर कोशिश करें।")}</p>;
}
