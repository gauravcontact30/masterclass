"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { createPortal } from "react-dom";
import Link from "@/components/site-link";
import { toast } from "sonner";
import { Atom, Bookmark, BookmarkCheck, BookOpenText, Calculator, Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock3, Copy, Eye, EyeOff, FileStack, FlaskConical, Languages, Lightbulb,
  Briefcase, GraduationCap, Landmark, SlidersHorizontal, ArrowDownWideNarrow, ListOrdered, BookCheck, PencilRuler, FunctionSquare, ListChecks, School, Lock, LockKeyhole, LockOpen, Maximize2, TrendingUp, Minimize2, NotebookPen, PanelLeftClose, PanelLeftOpen, PenLine, Receipt, RotateCcw, Search, Sigma, Sparkles, Star, Target, XCircle, type LucideIcon } from "lucide-react";
import { BRANCHES, NOTES_SUBJECTS, offered, STREAM_BRANCH, weightOf, type Branch, type NoteChapter, type NotesBook, type NotesSubject, type PracticeQ } from "@/lib/board-exams/notes-meta";
import type { NotesDictionary, NotesLocale } from "@/lib/board-exams/notes-dictionaries";
import type { HubSubject } from "@/lib/board-exams/formula-hub";
import { requestJson } from "@/lib/client";
import type { BoardId, ClassId } from "@/lib/board-exams/types";
import { boardHi } from "@/lib/board-exams/hindi";
import type { ExamDictionary } from "@/lib/exam-locale";
import { useExamLocale, useExamShards } from "./exam-locale";
import { savedLanguage, useLanguage } from "./language-provider";
import { PapersLibrary } from "./subject-notes-library";
import { JumpNav } from "./section-jump-nav";
import { PillPager } from "./pill-pager";
import { SmartSearch } from "./smart-search";
import styles from "./subject-notes.module.css";
import { toPoints } from "@/lib/board-exams/points";

/** The formula hub loads as its own chunk, after the notes (it is a section of its own below them). */
const FormulaHub = dynamic(() => import("./formula-hub").then(m => m.FormulaHub), { ssr: false, loading: () => <div className={styles.workspaceSkeleton} aria-hidden="true"><span /><span /></div> });

/*
 * Subject Notes (Board Exams dashboard, user request 2026-12-07): every chapter of a board, class and subject as a study
 * workspace. Pick a board, class and subject (Chemistry splits into Organic, Inorganic and Physical; English into
 * Literature and Grammar & Writing; Commerce into Accountancy, Business Studies, Banking and Financial Markets Management,
 * each of which is also a subject tab of its own), then a chapter from the searchable
 * syllabus. Each chapter opens in six parts: the overview, what is worth remembering, formulas and worked detail, board
 * questions with model answers, a ten-question quiz, and that board's papers. Chapters can be marked done or
 * bookmarked (this browser), and focus mode hides the syllabus. Content: lib/board-exams/notes.ts.
 * Hindi: every label here is bilingual; the notes themselves come from the dashboard's Hindi shards where they exist.
 */
const BOARDS: { id: BoardId; name: string }[] = [{ id: "up", name: "UP Board" }, { id: "cbse", name: "CBSE" }, { id: "icse", name: "ICSE / ISC" }];
const CLASSES: ClassId[] = ["9", "10", "11", "12"];
/** The classes by school stage, as the boards group them (the bar shows the two stages side by side). */
const STAGES: { en: string; hi: string; classes: ClassId[] }[] = [{ en: "Secondary", hi: "माध्यमिक", classes: ["9", "10"] }, { en: "Senior secondary", hi: "उच्च माध्यमिक", classes: ["11", "12"] }];
const BOARD_MARK: Record<BoardId, string> = { up: "U", cbse: "C", icse: "I" };
const SUBJECT_ICON: Record<NotesSubject, LucideIcon> = { math: Sigma, physics: Atom, chemistry: FlaskConical, english: PenLine, commerce: Receipt,
  accounts: Calculator, business: Briefcase, banking: Landmark, fmm: TrendingUp };
const SUBJECT_LINE: Record<NotesSubject, [string, string]> = {
  math: ["Numbers to calculus", "संख्याओं से कलन तक"], physics: ["Motion to modern physics", "गति से आधुनिक भौतिकी तक"], chemistry: ["Organic to physical", "कार्बनिक से भौतिक तक"],
  english: ["Literature and writing", "साहित्य और लेखन"], commerce: ["Accounts, business and markets", "लेखा, व्यवसाय और बाज़ार"],
  accounts: ["Journal to final accounts", "जर्नल से अंतिम खाते तक"], business: ["Business, firms and trade", "व्यवसाय, संगठन और व्यापार"],
  banking: ["Banks, RBI and payments", "बैंक, RBI और भुगतान"], fmm: ["Markets, SEBI and investing", "बाज़ार, SEBI और निवेश"],
};
/** Shards of the dashboard's Hindi (lib/locales/hi) each subject reads. */
const PACKS: Record<NotesSubject, string[]> = { math: ["math"], physics: ["physics"], chemistry: ["organic", "inorganic"], english: ["english"], commerce: ["commerce"],
  accounts: ["commerce"], business: ["commerce"], banking: ["commerce"], fmm: ["commerce"] };
const BRANCH_HI: Record<Branch, string> = { Organic: "कार्बनिक", Inorganic: "अकार्बनिक", Physical: "भौतिक", Literature: "साहित्य", "Grammar & Writing": "व्याकरण और लेखन", Accountancy: "लेखाशास्त्र", "Business Studies": "व्यवसाय अध्ययन", Banking: "बैंकिंग", "Financial Markets Management": "वित्तीय बाज़ार प्रबंधन" };
const UNIT_HI: Record<string, string> = { Author: "लेखक", "More chapters": "अन्य अध्याय", "Organic chemistry": "कार्बनिक रसायन", "Inorganic and physical chemistry": "अकार्बनिक और भौतिक रसायन",
  "First Flight: prose": "First Flight: गद्य", "First Flight: poems": "First Flight: कविताएँ", "Footprints without Feet": "Footprints without Feet (पूरक पाठ)",
  "Julius Caesar (Acts III–V)": "जूलियस सीज़र (अंक III–V)", "Treasure Chest: stories": "Treasure Chest: कहानियाँ", "Treasure Chest: poems": "Treasure Chest: कविताएँ",
  "Macbeth (Acts III–V)": "मैकबेथ (अंक III–V)", "Prism: stories": "Prism: कहानियाँ", "Rhapsody: poems": "Rhapsody: कविताएँ" };
const LETTERS = ["A", "B", "C", "D", "E"];
const SECTIONS = [["overview", "Overview", "सार"], ["remember", "Key points", "मुख्य बिंदु"], ["formulas", "Formulas & details", "सूत्र और विवरण"], ["questions", "Board Q&A", "बोर्ड प्रश्नोत्तर"],
  ["practice", "Solved & unsolved", "हल और अनहल"], ["quiz", "MCQ quiz", "MCQ क्विज़"], ["papers", "Papers & practice", "प्रश्न पत्र और अभ्यास"]] as const;
/** Questions a page in every numbered list: board questions, practice and the quiz (user request 2026-12-08). */
const Q_PAGE = 10;
/** The formula hub's subject for each notes subject (English opens on Maths). */
const HUB_OF: Record<NotesSubject, HubSubject> = { math: "math", physics: "physics", chemistry: "chemistry", english: "math", commerce: "commerce", accounts: "commerce", business: "commerce", banking: "commerce", fmm: "commerce" };
const BOARD_NAME: Record<BoardId, string> = { cbse: "CBSE", up: "UP Board", icse: "ICSE / ISC" };
/** The page's labels in the reader's language, from the dictionaries the server loaded (lib/board-exams/notes-dictionaries.ts). */
const DictContext = createContext<NotesDictionary | null>(null);
function useDict() { const d = useContext(DictContext); if (!d) throw new Error("Subject Notes dictionaries missing"); return d; }
const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));
/** A list shown ten at a time: the page, its rows, and the number of the first row (questions are numbered across pages). */
function usePaged<T>(rows: T[], per = Q_PAGE) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(rows.length / per)), at = Math.min(page, pages - 1);
  return { page: at, pages, rows: rows.slice(at * per, (at + 1) * per), offset: at * per, setPage, total: rows.length };
}
const BRANCH_ICON: Record<Branch, LucideIcon> = { Organic: FlaskConical, Inorganic: Atom, Physical: Sigma, Literature: BookOpenText, "Grammar & Writing": PenLine,
  Accountancy: Calculator, "Business Studies": Briefcase, Banking: Landmark, "Financial Markets Management": TrendingUp };
/** Names shown with their short form first (user request 2026-12-07): "FMM - Financial Markets Management". */
const ABBR: Record<string, string> = { "Financial Markets Management": "FMM" };
const named = (name: string, local: string) => ABBR[name] ? `${ABBR[name]} - ${local}` : local;
const STORE = "mc:subject-notes:v1";
const NO_CHAPTERS: NoteChapter[] = [];
/** Chapters a page in the syllabus list. */
const LIST_PAGE = 10;
type Sort = "syllabus" | "popular";
const STATUS = [["all", ListChecks, "All chapters", "सभी अध्याय"], ["todo", Clock3, "To study", "पढ़ना बाकी"], ["done", CheckCircle2, "Done", "पूरे"], ["marked", Bookmark, "Bookmarked", "बुकमार्क"]] as const;
type Status = (typeof STATUS)[number][0];
/** Whether this browser keeps the syllabus collapsed to its icon rail (desktop only). */
const RAIL_STORE = "mc:subject-notes:rail";
type Saved = { done: string[]; marked: string[] };
const readSaved = (): Saved => { try { const value = JSON.parse(localStorage.getItem(STORE) ?? "null") as Saved | null; return value && Array.isArray(value.done) && Array.isArray(value.marked) ? value : { done: [], marked: [] }; } catch { return { done: [], marked: [] }; } };

function useT() {
  const { language } = useLanguage(); const hi = language === "hi";
  return { hi, t: (en: string, hindi: string) => hi ? hindi : en, b: (text: string) => boardHi(text, hi) };
}
/** The notes in Hindi where the dictionary has them: every displayed string, never ids, branches or answer keys. */
const KEEP = new Set(["id", "branch", "correct", "b", "kind", "section", "hi", "hiComplete", "boards", "years", "solved", "stars"]);
function localizeBook<T>(value: T, dictionary: ExamDictionary, key = ""): T {
  if (KEEP.has(key)) return value;
  if (typeof value === "string") return (dictionary[value] ?? dictionary[value.trim()] ?? UNIT_HI_DICT(value)) as T;
  if (Array.isArray(value)) return value.map(item => localizeBook(item, dictionary, key)) as T;
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, item]) => [k, localizeBook(item, dictionary, k)])) as T;
  return value;
}
const UNIT_HI_DICT = (value: string) => UNIT_HI[value] ?? value;

type Tip = { text: string; x: number; y: number; side: "right" | "bottom" };
/**
 * One tooltip for the whole page (user request 2026-12-07): any element with data-tip shows it on hover or keyboard
 * focus, to its right (or below with data-tip-side="bottom"). It is portalled to <body> with the top z-index, so no
 * sidebar scroll area, sticky bar or dashboard header can clip or cover it. Buttons keep the same text as aria-label.
 */
function usePageTips() {
  const [tip, setTip] = useState<Tip | null>(null);
  const show = useCallback((target: EventTarget | null) => {
    const el = (target as HTMLElement | null)?.closest?.<HTMLElement>("[data-tip]");
    if (!el?.dataset.tip) return setTip(null);
    const box = el.getBoundingClientRect(), side = el.dataset.tipSide === "bottom" ? "bottom" : "right";
    setTip(side === "bottom" ? { text: el.dataset.tip, x: box.left + box.width / 2, y: box.bottom + 10, side } : { text: el.dataset.tip, x: box.right + 10, y: box.top + box.height / 2, side });
  }, []);
  const hide = useCallback(() => setTip(null), []);
  useEffect(() => {
    if (!tip) return;
    window.addEventListener("scroll", hide, { capture: true, passive: true }); window.addEventListener("resize", hide);
    return () => { window.removeEventListener("scroll", hide, { capture: true }); window.removeEventListener("resize", hide); };
  }, [tip, hide]);
  const handlers = { onPointerOver: (e: React.PointerEvent) => show(e.target), onPointerLeave: hide, onFocus: (e: React.FocusEvent) => show(e.target), onBlur: hide };
  const node = tip && typeof document !== "undefined" ? createPortal(<span role="tooltip" className={styles.tip} data-side={tip.side} style={{ left: tip.x, top: tip.y }}>{tip.text}</span>, document.body) : null;
  return { handlers, node };
}

/** An answer shown pointwise: a list when it has two or more points, otherwise the text itself. */
function Points({ text, className }: { text: string; className?: string }) {
  const points = toPoints(text);
  if (points.length < 2) return <span className={className}>{text}</span>;
  return <ul className={`${styles.pointList}${className ? ` ${className}` : ""}`}>{points.map((point, i) => <li key={`${i}:${point}`}>{point}</li>)}</ul>;
}

/**
 * The chapter overview (user request 2026-12-08): the chapter in one line with its rating, the study points as rated
 * cards, and the short answers as numbered question cards, each saying how often it is tested and by which boards.
 */
function Overview({ chapter, lead }: { chapter: NoteChapter; lead: string }) {
  const d = useDict();
  const { t } = useT();
  const must = (chapter.conceptMeta ?? []).filter(m => m.stars === 5).length + chapter.quick.filter(q => q.stars === 5).length;
  return <div className={styles.overview}>
    <div className={styles.ovLead}>
      <p className={styles.ovKicker}><Sparkles size={13} aria-hidden="true" />{t("In this chapter", "इस अध्याय में")}</p>
      <p className={styles.lead}>{lead}</p>
      <p className={styles.ovStats}>
        <span><Stars count={chapter.stars} />{t("Chapter rating", "अध्याय रेटिंग")}</span>
        {chapter.concepts.length > 0 && <span><b>{chapter.concepts.length}</b>{t("key ideas", "मुख्य विचार")}</span>}
        {chapter.quick.length > 0 && <span><b>{chapter.quick.length}</b>{t("short answers", "लघु उत्तर")}</span>}
        {must > 0 && <span data-tone="gold"><b>{must}</b>{d.tier5}</span>}
      </p>
    </div>
    {chapter.concepts.length > 0 && <ol className={styles.ovConcepts}>{chapter.concepts.map((point, i) => {
      const meta = chapter.conceptMeta?.[i];
      return <li key={`${i}:${point}`} data-stars={meta?.stars ?? 3}>
        <span className={styles.ovNo} aria-hidden="true">{i + 1}</span>
        <div><p>{point}</p>{meta && <PointMeta stars={meta.stars} boards={meta.boards} />}</div>
      </li>;
    })}</ol>}
    {chapter.quick.length > 0 && <div className={styles.ovQuick}>
      <h4><ListChecks size={15} aria-hidden="true" />{t("Short answers", "लघु उत्तर")}</h4>
      <ol>{chapter.quick.map((row, i) => <li key={`${i}:${row.q}`} data-stars={row.stars ?? 3}>
        <p className={styles.ovQHead}><span>{t("Q", "प्र")}{i + 1}</span><PointMeta stars={row.stars ?? 3} boards={row.boards} years={row.years} /></p>
        <h5>{row.q}</h5>
        <p className={styles.ovAnswer}><CheckCircle2 size={15} aria-hidden="true" /><Points text={row.a} /></p>
      </li>)}</ol>
    </div>}
    <p className={styles.recallNote}>{d.ratingNote}</p>
  </div>;
}

/** A point's stars, the boards that test it and how often, with checked years where a paper was verified. */
function PointMeta({ stars, boards, years }: { stars: number; boards?: BoardId[]; years?: string[] }) {
  const d = useDict();
  const { b } = useT();
  const band = stars >= 5 ? d.band5 : stars === 4 ? d.band4 : d.band3;
  return <span className={styles.pointMeta} title={d.ratingNote}>
    <Stars count={stars} />
    <span className={styles.pointBoards}>{(boards?.length ? boards : (["cbse", "up", "icse"] as BoardId[])).map(id => <i key={id} data-board={id}>{b(BOARD_NAME[id])}</i>)}</span>
    <span className={styles.pointBand}>{band}</span>
    {years && years.length > 0 && <span className={styles.years}>{years.map(year => <i key={year}>{year}</i>)}</span>}
  </span>;
}

/**
 * "Worth remembering" (user request 2026-12-08): numbered fact cards, each with its star rating and tier, most
 * important first, and a must-know filter when the chapter mixes tiers.
 */
function Remember({ rows }: { rows: NoteChapter["remember"] }) {
  const d = useDict();
  const [mustOnly, setMustOnly] = useState(false);
  const must = rows.filter(row => row.stars === 5).length;
  const list = mustOnly ? rows.filter(row => row.stars === 5) : rows;
  const tier = (stars: number) => stars >= 5 ? d.tier5 : stars === 4 ? d.tier4 : d.tier3;
  return <div className={styles.recall}>
    <div className={styles.recallBar}>
      <p><b>{fill(d.rememberCount, { n: rows.length })}</b>{must > 0 && <span>{fill(d.rememberMust, { n: must })}</span>}</p>
      {must > 0 && must < rows.length && <div className={styles.recallFilter} role="group">
        <button type="button" aria-pressed={!mustOnly} onClick={() => setMustOnly(false)}>{d.rememberAll}</button>
        <button type="button" aria-pressed={mustOnly} onClick={() => setMustOnly(true)}><Star size={12} aria-hidden="true" />{d.rememberMustOnly}</button>
      </div>}
    </div>
    <ol className={styles.recallGrid}>{list.map((row, i) => <li key={`${i}:${row.q}`} data-stars={row.stars}>
      <span className={styles.recallNo} aria-hidden="true">{String(rows.indexOf(row) + 1).padStart(2, "0")}</span>
      <div className={styles.recallBody}>
        <p className={styles.recallMeta}><Stars count={row.stars} /><em>{tier(row.stars)}</em></p>
        <h4>{row.q}</h4>
        <Points text={row.a} className={styles.recallAnswer} />
      </div>
    </li>)}</ol>
    <p className={styles.recallNote}>{d.rememberNote}</p>
  </div>;
}

/** A worked step: "// " lines explain the step under them. */
const Step = ({ line }: { line: string }) => line.startsWith("// ") ? <li data-note="">{line.slice(3)}</li> : <li>{line}</li>;

/** What the notes API serves: the book, and whether this account reads every chapter or only the free one. */
type Served = { book: NotesBook; access: { unlocked: boolean; free: string | null } };

/** `plansHref`: where a learner without a membership buys one (the portal's Plans page). */
/**
 * `dictionaries`: the page's labels in English and Hindi, loaded on the server (lib/board-exams/notes-dictionaries.ts);
 * `locale`: the language the request asked for (?lang= or Accept-Language), applied once; `forceLocale` when the link
 * named it, so it also becomes this browser's choice.
 */
export function SubjectNotes({ dashboardHref = "/exams/board-exams", dashboardName = "Board Exams", plansHref = "/exams/board-exams/plans", initial, dictionaries, locale = null, forceLocale = false }: {
  dashboardHref?: string; dashboardName?: string; plansHref?: string; initial?: { board?: string; cls?: string; subject?: string };
  dictionaries: Record<NotesLocale, NotesDictionary>; locale?: NotesLocale | null; forceLocale?: boolean }) {
  const { hi, t, b } = useT();
  const { setLanguage } = useLanguage();
  // The request's language, once: a "?lang=" link always; Accept-Language only when this browser never chose.
  useEffect(() => { if (locale && (forceLocale || !savedLanguage())) setLanguage(locale, forceLocale); }, []); // eslint-disable-line react-hooks/exhaustive-deps -- applied on arrival only.
  const d = dictionaries[hi ? "hi" : "en"];
  const [sort, setSort] = useState<Sort>("syllabus");
  const [hubOpen, setHubOpen] = useState(true);
  const { dictionary } = useExamLocale();
  const [board, setBoard] = useState<BoardId>(BOARDS.find(x => x.id === initial?.board)?.id ?? "cbse");
  const [cls, setCls] = useState<ClassId>(CLASSES.find(c => c === initial?.cls) ?? "10");
  const [subject, setSubject] = useState<NotesSubject>(() => { const id = NOTES_SUBJECTS.find(s => s.id === initial?.subject)?.id ?? "math"; return offered(id, CLASSES.find(c => c === initial?.cls) ?? "10") ? id : "commerce"; });
  const [branch, setBranch] = useState<Branch | "all">("all");
  const [book, setBook] = useState<{ key: string; value: NotesBook; access: Served["access"] } | { key: string; error: true } | null>(null);
  const [chapterId, setChapterId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  // The chapter list's status filter (icon chips under its search) and its page of ten.
  const [status, setStatus] = useState<Status>("all");
  const onlyMarked = status === "marked";
  const setOnlyMarked = (toggle: (on: boolean) => boolean) => { setStatus(s => toggle(s === "marked") ? "marked" : "all"); setListPage(0); };
  const [listPage, setListPage] = useState(0);
  const [focus, setFocus] = useState(false);
  const [menu, setMenu] = useState(false);
  const [rail, setRail] = useState(false);
  const [findSoon, setFindSoon] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const tips = usePageTips();
  const [saved, setSaved] = useState<Saved>({ done: [], marked: [] });
  const key = `${board}-${cls}-${subject}`;
  useExamShards(useMemo(() => PACKS[subject].map(pack => `board-${cls}-${pack}`), [subject, cls]));

  useEffect(() => { setSaved(readSaved()); try { setRail(localStorage.getItem(RAIL_STORE) === "1"); } catch { /* private mode */ } }, []); // eslint-disable-line react-hooks/set-state-in-effect -- read this browser's progress and layout once, after hydration.
  // The rail's search icon opens the syllabus and puts the cursor in the search box once it is on screen.
  useEffect(() => { if (findSoon && !rail) { searchRef.current?.focus(); setFindSoon(false); } }, [findSoon, rail]); // eslint-disable-line react-hooks/set-state-in-effect -- one-shot focus after expanding.
  const setRailSaved = (next: boolean) => { setRail(next); try { localStorage.setItem(RAIL_STORE, next ? "1" : "0"); } catch { /* private mode */ } };
  useEffect(() => {
    let live = true;
    // Served by app/api/exams/notes, which reads the account's membership in Supabase and locks all but the first chapter without one.
    requestJson<Served>(`/api/exams/notes?board=${board}&class=${cls}&subject=${subject}`).then(({ book: value, access }) => { if (live) setBook({ key, value, access }); }, () => { if (live) setBook({ key, error: true }); });
    return () => { live = false; };
  }, [board, cls, subject, key]);

  const raw = book?.key === key && "value" in book ? book.value : null;
  const access = book?.key === key && "access" in book ? book.access : null;
  const lockedCount = raw?.chapters.filter(c => c.locked).length ?? 0;
  const freeId = lockedCount > 0 ? access?.free ?? null : null;
  // A book written in both languages brings its own Hindi (Class 11 Commerce); the dashboard's shards cover the rest.
  const words = useMemo(() => raw?.hi ? { ...dictionary, ...raw.hi } : dictionary, [raw, dictionary]);
  const loaded = useMemo(() => raw && hi ? localizeBook(raw, words) : raw, [raw, hi, words]);
  const localize = useCallback(<T,>(value: T): T => hi ? localizeBook(value, words) : value, [hi, words]);
  const failed = book?.key === key && "error" in book;
  const freeTitle = loaded?.chapters.find(c => c.id === freeId)?.title ?? "";
  const progressKey = (id: string) => `${key}:${id}`;
  const persist = (next: Saved) => { setSaved(next); try { localStorage.setItem(STORE, JSON.stringify(next)); } catch { /* private mode: progress lasts for this visit */ } };
  const toggle = (list: "done" | "marked", id: string) => { const k = progressKey(id); const has = saved[list].includes(k); persist({ ...saved, [list]: has ? saved[list].filter(x => x !== k) : [...saved[list], k] }); return !has; };

  const chapters = useMemo(() => loaded?.chapters.filter(c => branch === "all" || c.branch === branch) ?? [], [loaded, branch]);
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const isDoneId = (id: string) => saved.done.includes(progressKey(id)), isMarkedId = (id: string) => saved.marked.includes(progressKey(id));
  const statusOk = (c: NoteChapter) => status === "all" || (status === "marked" ? isMarkedId(c.id) : status === "done" ? isDoneId(c.id) : !isDoneId(c.id));
  const matched = chapters.filter(c => statusOk(c) && (!terms.length || terms.every(term => `${c.title} ${c.concepts.join(" ")} ${c.unit}`.toLowerCase().includes(term))));
  // "Most asked" (user request 2026-12-08): five-star topics first, syllabus order within each star level.
  const visible = sort === "popular" ? [...matched].sort((a, c) => c.stars - a.stars || chapters.indexOf(a) - chapters.indexOf(c)) : matched;
  const chapter = chapters.find(c => c.id === chapterId) ?? chapters[0] ?? null;
  const listPages = Math.max(1, Math.ceil(visible.length / LIST_PAGE)), page = Math.min(listPage, listPages - 1);
  const suggestions = useMemo(() => chapters.flatMap(c => [{ value: c.title, detail: c.unit, icon: BookOpenText }, ...c.concepts.map(point => ({ value: point, detail: c.title, icon: Sparkles }))]), [chapters]);
  const doneCount = chapters.filter(c => saved.done.includes(progressKey(c.id))).length;
  const percent = chapters.length ? Math.round(doneCount / chapters.length * 100) : 0;
  const pick = (next: Partial<{ board: BoardId; cls: ClassId; subject: NotesSubject }>) => {
    if (next.board) setBoard(next.board); if (next.cls) setCls(next.cls);
    // Banking and FMM are Class 11 subjects, Accountancy and Business Studies Class 11 and 12: another class shows Commerce.
    if (next.cls && !next.subject && !offered(subject, next.cls)) { setSubject("commerce"); setBranch("all"); }
    if (next.subject) { setSubject(next.subject); setBranch("all"); }
    setChapterId(null); setQuery(""); setListPage(0);
  };
  const openChapter = (id: string) => { setChapterId(id); setMenu(false); document.getElementById("notes-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const index = chapter ? chapters.indexOf(chapter) : -1;
  const SubjectIcon = SUBJECT_ICON[subject];
  const subjectInfo = NOTES_SUBJECTS.find(s => s.id === subject)!;
  const subjects = NOTES_SUBJECTS.filter(s => offered(s.id, cls));
  const boardName = BOARDS.find(x => x.id === board)!.name;
  // Hindi notes come from the dashboard's translated packs: Class 10 and 12 science and maths so far. English is taught in English.
  const hindiPending = hi && subject !== "english" && !raw?.hiComplete && (cls === "9" || cls === "11" || PACKS[subject][0] === "commerce");
  // Branch tabs with chapters in this class (Banking and Financial Markets Management are Class 11 only).
  const branches = (BRANCHES[subject] ?? []).filter(x => !loaded || loaded.chapters.some(c => c.branch === x));

  return <DictContext.Provider value={d}><div className={styles.page} data-subject={subject} data-focus={focus || undefined} {...tips.handlers}>
    {tips.node}
    <nav className={styles.crumbs} aria-label={t("Breadcrumb", "ब्रेडक्रंब")}><ol>
      <li><Link href="/learning">{t("Dashboard", "डैशबोर्ड")}</Link></li>
      <li><Link href={dashboardHref}>{b(dashboardName)}</Link></li>
      <li aria-current="page">{t("Subject Notes", "विषयवार नोट्स")}</li>
    </ol></nav>

    <header className={styles.head}>
      <div className={styles.headText}>
        <h1>{t("Subject Notes", "विषयवार नोट्स")}</h1>
        <p>{t("Every chapter, explained for the board exam: the idea in short, key points, formulas, star-rated board questions, solved and unsolved practice, an MCQ quiz and the papers.",
          "हर अध्याय, बोर्ड परीक्षा के लिए समझाया गया: संक्षेप में विचार, मुख्य बिंदु, सूत्र, सितारा-रेटेड बोर्ड प्रश्न, हल और अनहल अभ्यास, MCQ क्विज़ और प्रश्न पत्र।")}</p>
        <a href="#formula-hub" className={styles.hubJump} onClick={event => { event.preventDefault(); setHubOpen(true); requestAnimationFrame(() => document.getElementById("formula-hub")?.scrollIntoView({ behavior: "smooth", block: "start" })); }}><FunctionSquare size={15} aria-hidden="true" />{d.formulaHub}</a>
      </div>

      {/* One desk for the three choices (user request 2026-12-07): board and class on one aligned row, then the
          subjects as five equal tabs, so every control lines up on the same grid. */}
      <div className={styles.desk}>
        <div className={styles.deskTop}>
          {/* The board and class bar (user request 2026-12-07): each choice with its mark, classes by school stage,
              and the syllabus at a glance with this browser's progress. */}
          <div className={styles.field}>
            <span className={styles.fieldLabel} aria-hidden="true"><School size={15} />{t("Board", "बोर्ड")}</span>
            <div className={styles.segment} role="group" aria-label={t("Board", "बोर्ड")}>{BOARDS.map(x => <button key={x.id} type="button" aria-pressed={x.id === board} onClick={() => pick({ board: x.id })}>
              <span className={styles.boardMark} aria-hidden="true">{BOARD_MARK[x.id]}</span>{b(x.name)}</button>)}</div>
          </div>
          <div className={styles.field}>
            <span className={styles.fieldLabel} aria-hidden="true"><GraduationCap size={15} />{t("Class", "कक्षा")}</span>
            {/* One compact control; a hairline divides the school stages, named in each button's tooltip. */}
            <div className={styles.segment} data-kind="class" role="group" aria-label={t("Class", "कक्षा")}>{STAGES.map((stage, i) => [
              i > 0 && <i key={`gap-${stage.en}`} className={styles.stageGap} aria-hidden="true" />,
              ...stage.classes.map(c => { const name = hi ? `कक्षा ${c} · ${stage.hi}` : `Class ${c} · ${stage.en}`; return <button key={c} type="button" aria-pressed={c === cls} aria-label={name} data-tip={name} data-tip-side="bottom" onClick={() => pick({ cls: c })}>{c}</button>; }),
            ])}</div>
          </div>
          <div className={styles.deskMeta} aria-live="polite">
            {loaded ? <>
              <span className={styles.deskRing} role="img" aria-label={hi ? `${chapters.length} में से ${doneCount} अध्याय पूरे` : `${doneCount} of ${chapters.length} chapters done`}>
                <svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" /><circle cx="18" cy="18" r="15" style={{ strokeDasharray: 2 * Math.PI * 15, strokeDashoffset: 2 * Math.PI * 15 * (1 - percent / 100) }} /></svg>
                <b aria-hidden="true">{percent}%</b>
              </span>
              <span className={styles.deskCount}><b>{loaded.chapters.length}</b>{t(" chapters", " अध्याय")}<small>{loaded.units.length}{t(" units", " इकाइयाँ")}</small><small>{hi ? `${doneCount} पूरे` : `${doneCount} done`}</small></span>
            </> : <span className={styles.deskCount}><small>{t("Loading the syllabus…", "पाठ्यक्रम लोड हो रहा है…")}</small></span>}
          </div>
        </div>
        <div className={styles.subjects} role="group" aria-label={t("Subject", "विषय")}>
          {subjects.map(s => { const Icon = SUBJECT_ICON[s.id]; return <button key={s.id} type="button" data-subject={s.id} aria-pressed={s.id === subject} onClick={() => pick({ subject: s.id })}>
            <span className={styles.subjectIcon} aria-hidden="true"><Icon size={18} /></span>
            <span className={styles.subjectText}><b>{named(s.name, b(s.name))}</b><small>{SUBJECT_LINE[s.id][hi ? 1 : 0]}</small></span>
          </button>; })}
        </div>
      </div>

      {branches.length > 1 && <div className={styles.branches} role="group" aria-label={t("Branch", "शाखा")}>
        <button type="button" aria-pressed={branch === "all"} onClick={() => { setBranch("all"); setChapterId(null); setListPage(0); }}>{t(`All ${subjectInfo.short}`, `पूरा ${b(subjectInfo.short)}`)}{loaded && <small>{loaded.chapters.length}</small>}</button>
        {branches.map(x => { const count = loaded?.chapters.filter(c => c.branch === x).length ?? 0; const Icon = BRANCH_ICON[x]; return <button key={x} type="button" data-branch={x} aria-pressed={branch === x} onClick={() => { setBranch(x); setChapterId(null); setListPage(0); }}><Icon size={14} aria-hidden="true" />{named(x, hi ? BRANCH_HI[x] : x)}{loaded && <small>{count}</small>}</button>; })}
      </div>}
      {/* One free chapter, the rest locked until the account has a membership (user request 2026-12-07; app/api/exams/notes). */}
      {lockedCount > 0 && <div className={styles.unlockBar} role="note">
        <span className={styles.unlockIcon} aria-hidden="true"><LockKeyhole size={18} /></span>
        <p><b>{hi ? `“${freeTitle}” मुफ़्त में पढ़ें।` : `“${freeTitle}” is free to study.`}</b>
          {hi ? ` बाकी ${lockedCount} अध्याय, उनके नोट्स, बोर्ड प्रश्न, क्विज़ और प्रश्न पत्रों के साथ, सदस्यता लेने पर खुलेंगे।` : ` Subscribe to unlock the other ${lockedCount} chapters, with their notes, board questions, quizzes and papers.`}</p>
        <Link href={plansHref} className={styles.unlockCta}><LockOpen size={15} aria-hidden="true" />{t("Unlock all chapters", "सभी अध्याय अनलॉक करें")}</Link>
      </div>}
      {hindiPending && <p className={styles.langNote}><Languages size={15} aria-hidden="true" />इस कक्षा और विषय के नोट्स का हिंदी अनुवाद तैयार हो रहा है; तब तक अध्यायों की सामग्री अंग्रेज़ी में दिखती है।</p>}
    </header>

    <div className={styles.body} data-rail={rail || undefined}>
      <aside id="notes-syllabus" data-tooltip-disabled="" className={styles.syllabus} aria-label={t("Syllabus", "पाठ्यक्रम")} data-open={menu || undefined} data-rail={rail || undefined}>
        {/* Collapsed (user request 2026-12-07): an icon rail with tooltips; the full syllabus is hidden, not unmounted, so search and scroll survive. */}
        <Rail units={loaded?.units ?? []} chapters={visible} current={chapter?.id ?? null} percent={percent} doneCount={doneCount} total={chapters.length}
          marked={chapters.filter(c => saved.marked.includes(progressKey(c.id))).length} onlyMarked={onlyMarked}
          isDone={id => saved.done.includes(progressKey(id))} isMarked={id => saved.marked.includes(progressKey(id))}
          onExpand={() => setRailSaved(false)} onSearch={() => { setRailSaved(false); setFindSoon(true); }} onMarked={() => setOnlyMarked(v => !v)} onOpen={openChapter} />
        <button type="button" className={styles.menuToggle} aria-expanded={menu} onClick={() => setMenu(m => !m)}><BookOpenText size={16} aria-hidden="true" />{t("Chapters", "अध्याय")}{chapter && <span>{chapter.title}</span>}<ChevronDown size={16} aria-hidden="true" /></button>
        <div className={styles.syllabusInner}>
          <div className={styles.progress}>
            <button type="button" className={styles.collapse} aria-controls="notes-syllabus" aria-expanded="true" aria-label={t("Collapse sidebar", "साइडबार छोटा करें")} data-tip={t("Collapse sidebar", "साइडबार छोटा करें")} data-tip-side="bottom" onClick={() => setRailSaved(true)}><PanelLeftClose size={16} aria-hidden="true" /></button>
            <p>{hi ? <><b>{chapters.length} में से {doneCount}</b> अध्याय पूरे</> : <><b>{doneCount} of {chapters.length}</b> chapters done</>}<span>{percent}%</span></p>
            <span className={styles.bar} role="progressbar" aria-label={t("Chapters done", "पूरे अध्याय")} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${percent}%` }} /></span>
          </div>
          {/* Search with suggestions (chapters and their topics) and a clear button; the status filter is an icon button
              on its right that opens a small menu (user request 2026-12-07). */}
          <div className={styles.searchRow}>
            <SmartSearch ref={searchRef} value={query} onValueChange={value => { setQuery(value); setListPage(0); }} icon historyKey="subject-notes-chapters" suggestions={suggestions} className={styles.searchInput}
              placeholder={t("Search chapters", "अध्याय खोजें")} aria-label={t("Search chapters and topics", "अध्याय और विषय खोजें")} wrapperClassName={styles.searchBox} />
            <StatusFilter value={status} onChange={id => { setStatus(id); setListPage(0); }}
              counts={Object.fromEntries(STATUS.map(([id]) => [id, chapters.filter(c => id === "all" || (id === "marked" ? isMarkedId(c.id) : id === "done" ? isDoneId(c.id) : !isDoneId(c.id))).length])) as Record<Status, number>} />
          </div>
          <div className={styles.sortRow} role="group" aria-label={d.sortLabel}>
            <button type="button" aria-pressed={sort === "syllabus"} onClick={() => { setSort("syllabus"); setListPage(0); }}><ListOrdered size={13} aria-hidden="true" />{d.sortSyllabus}</button>
            <button type="button" aria-pressed={sort === "popular"} onClick={() => { setSort("popular"); setListPage(0); }}><ArrowDownWideNarrow size={13} aria-hidden="true" />{d.sortPopular}</button>
          </div>
          {!loaded && !failed && <div className={styles.treeSkeleton} aria-label={t("Loading the syllabus", "पाठ्यक्रम लोड हो रहा है")}>{Array.from({ length: 7 }, (_, i) => <span key={i} />)}</div>}
          {failed && <p className={styles.empty}>{t("The syllabus did not load. Check your connection and pick the subject again.", "पाठ्यक्रम लोड नहीं हुआ। अपना कनेक्शन जाँचें और विषय फिर से चुनें।")}</p>}
          {loaded && <Tree units={loaded.units} chapters={visible.slice(page * LIST_PAGE, (page + 1) * LIST_PAGE)} all={chapters} current={chapter?.id ?? null} done={id => saved.done.includes(progressKey(id))} marked={id => saved.marked.includes(progressKey(id))} onOpen={openChapter} terms={terms} free={freeId} flat={sort === "popular"} />}
          {loaded && <PillPager className={styles.listPager} page={page} pages={listPages} total={visible.length} perPage={LIST_PAGE} onPage={setListPage} label={t("Chapters", "अध्याय")} noun={t("page", "पृष्ठ")} compact of={t("of", "में से")} />}
        </div>
      </aside>

      <main id="notes-workspace" className={styles.workspace} aria-live="polite" aria-busy={!loaded}>
        {!chapter ? <div className={styles.workspaceSkeleton} aria-hidden="true"><span /><span /><span /></div>
          : chapter.locked ? <LockedChapter key={`${key}:${chapter.id}`} chapter={chapter} number={index + 1} SubjectIcon={SubjectIcon} subjectName={named(subjectInfo.name, b(subjectInfo.name))}
              total={chapters.length} plansHref={plansHref} free={loaded?.chapters.find(c => c.id === freeId) ?? null} onOpen={openChapter} />
          : <Workspace key={`${key}:${chapter.id}:${hi ? "hi" : "en"}`} chapter={chapter} number={index + 1} subject={subject} SubjectIcon={SubjectIcon}
              board={board} boardName={boardName} cls={cls} dashboardHref={dashboardHref} localize={localize} book={raw?.chapters ?? NO_CHAPTERS} limited={lockedCount > 0} focus={focus} onFocus={() => setFocus(f => !f)}
              done={saved.done.includes(progressKey(chapter.id))} marked={saved.marked.includes(progressKey(chapter.id))}
              onDone={() => { const now = toggle("done", chapter.id); if (now) toast.success(t("Chapter marked done", "अध्याय पूरा हुआ")); }}
              onMark={() => { const now = toggle("marked", chapter.id); toast.success(now ? t("Bookmarked for revision", "दोहराने के लिए बुकमार्क किया") : t("Bookmark removed", "बुकमार्क हटाया")); }}
              prev={chapters[index - 1] ?? null} next={chapters[index + 1] ?? null} onOpen={openChapter} />}
      </main>
    </div>

    {/* The formula hub (user request 2026-12-08): the most used Maths, Physics, Chemistry and Commerce formulas, a section of their own. */}
    <section id="formula-hub" className={styles.hubSection} aria-labelledby="formula-hub-title">
      <header className={styles.hubHead}>
        <span className={styles.hubBadge} aria-hidden="true"><FunctionSquare size={20} /></span>
        <div><h2 id="formula-hub-title">{d.formulaHubTitle}</h2><p>{fill(d.formulaHubLead, { cls })}</p></div>
        <button type="button" aria-expanded={hubOpen} aria-controls="formula-hub-body" onClick={() => setHubOpen(o => !o)}>{hubOpen ? d.formulaHubClose : d.formulaHubOpen}<ChevronDown size={15} aria-hidden="true" /></button>
      </header>
      {hubOpen && <div id="formula-hub-body"><FormulaHub key={HUB_OF[subject]} cls={cls} hi={hi} d={d} initial={HUB_OF[subject]} /></div>}
    </section>
  </div></DictContext.Provider>;
}

type RailProps = { units: string[]; chapters: NoteChapter[]; current: string | null; percent: number; doneCount: number; total: number; marked: number; onlyMarked: boolean;
  isDone: (id: string) => boolean; isMarked: (id: string) => boolean; onExpand: () => void; onSearch: () => void; onMarked: () => void; onOpen: (id: string) => void };

/**
 * The collapsed syllabus: icons only, each named by a tooltip. Expand, progress, search, the bookmark filter, then every
 * chapter as a numbered stop grouped by unit, showing done, open and bookmarked at a glance. Tooltips come from the
 * page-level usePageTips (data-tip), portalled above everything.
 */
function Rail({ units, chapters, current, percent, doneCount, total, marked, onlyMarked, isDone, isMarked, onExpand, onSearch, onMarked, onOpen }: RailProps) {
  const { hi, t } = useT();
  const number = new Map(chapters.map((c, i) => [c.id, i + 1]));
  const ring = 2 * Math.PI * 15;
  return <div className={styles.rail}>
    <button type="button" className={styles.railTool} aria-controls="notes-syllabus" aria-expanded="false" data-tip={t("Expand sidebar", "साइडबार बड़ा करें")} aria-label={t("Expand sidebar", "साइडबार बड़ा करें")} onClick={onExpand}><PanelLeftOpen size={18} aria-hidden="true" /></button>
    <span className={styles.railRing} role="img" tabIndex={0} data-tip={hi ? `${total} में से ${doneCount} अध्याय पूरे` : `${doneCount} of ${total} chapters done`} aria-label={hi ? `${total} में से ${doneCount} अध्याय पूरे` : `${doneCount} of ${total} chapters done`}>
      <svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" /><circle cx="18" cy="18" r="15" style={{ strokeDasharray: ring, strokeDashoffset: ring * (1 - percent / 100) }} /></svg>
      <b aria-hidden="true">{percent}</b>
    </span>
    <button type="button" className={styles.railTool} data-tip={t("Search chapters and topics", "अध्याय और विषय खोजें")} aria-label={t("Search chapters and topics", "अध्याय और विषय खोजें")} onClick={onSearch}><Search size={18} aria-hidden="true" /></button>
    <button type="button" className={styles.railTool} aria-pressed={onlyMarked} data-tip={`${t("Bookmarked for revision", "दोहराने के लिए बुकमार्क")} (${marked})`} aria-label={`${t("Bookmarked for revision", "दोहराने के लिए बुकमार्क")} (${marked})`} onClick={onMarked}>
      <Bookmark size={18} aria-hidden="true" />{marked > 0 && <small aria-hidden="true">{marked}</small>}
    </button>
    <ol className={styles.railList} aria-label={t("Chapters", "अध्याय")}>
      {units.filter(unit => chapters.some(c => c.unit === unit)).map(unit => <li key={unit}>
        <span className={styles.railUnit} data-tip={unit} aria-hidden="true" />
        <ol>{chapters.filter(c => c.unit === unit).map(c => { const done = isDone(c.id); return <li key={c.id}>
          <button type="button" className={styles.railChapter} aria-current={c.id === current ? "true" : undefined} data-done={done || undefined}
            data-locked={c.locked || undefined} data-tip={`${number.get(c.id)}. ${c.title}${c.locked ? t(" · locked", " · लॉक") : done ? t(" · done", " · पूरा") : ""}`} aria-label={`${c.title}${c.locked ? t(", locked", ", लॉक") : done ? t(", done", ", पूरा") : ""}`} onClick={() => onOpen(c.id)}>
            {c.locked ? <Lock size={12} aria-hidden="true" /> : done ? <Check size={14} aria-hidden="true" /> : number.get(c.id)}
            {isMarked(c.id) && <i className={styles.railMark} aria-hidden="true" />}
          </button>
        </li>; })}</ol>
      </li>)}
    </ol>
  </div>;
}

/**
 * The chapter status filter: an icon button beside the search box (its icon is the chosen filter) opening a menu of
 * the four filters with their counts. Escape or a click outside closes it; arrow keys move between the options.
 */
function StatusFilter({ value, counts, onChange }: { value: Status; counts: Record<Status, number>; onChange: (id: Status) => void }) {
  const { hi, t } = useT();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const current = STATUS.find(([id]) => id === value)!;
  const Icon = value === "all" ? SlidersHorizontal : current[1];
  useEffect(() => {
    if (!open) return;
    root.current?.querySelector<HTMLButtonElement>('[role="menuitemradio"][aria-checked="true"]')?.focus();
    const away = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  const label = `${t("Filter chapters", "अध्याय फ़िल्टर करें")}: ${hi ? current[3] : current[2]}`;
  const keys = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { setOpen(false); root.current?.querySelector<HTMLButtonElement>("button")?.focus(); return; }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [...(root.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLButtonElement);
    items[(at + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length]?.focus();
  };
  return <div ref={root} className={styles.filter} onKeyDown={keys}>
    <button type="button" className={styles.filterButton} aria-haspopup="menu" aria-expanded={open} aria-label={label} data-tip={label} data-tip-side="bottom" data-active={value !== "all" || undefined} onClick={() => setOpen(o => !o)}>
      <Icon size={16} aria-hidden="true" />{value !== "all" && <small aria-hidden="true">{counts[value]}</small>}
    </button>
    {open && <div className={styles.filterMenu} role="menu" aria-label={t("Show chapters", "अध्याय दिखाएँ")}>
      {STATUS.map(([id, ItemIcon, en, hindi]) => <button key={id} type="button" role="menuitemradio" aria-checked={id === value} onClick={() => { onChange(id); setOpen(false); }}>
        <span className={styles.filterIcon} aria-hidden="true"><ItemIcon size={14} /></span>{hi ? hindi : en}<small>{counts[id]}</small>{id === value && <Check size={14} aria-hidden="true" />}
      </button>)}
    </div>}
  </div>;
}

/** The syllabus: units, each with its chapters; a chapter shows its study points while it is open or matches a search. */
function Tree({ units, chapters, all, current, done, marked, onOpen, terms, free, flat }: { units: string[]; chapters: NoteChapter[]; all: NoteChapter[]; current: string | null; done: (id: string) => boolean; marked: (id: string) => boolean; onOpen: (id: string) => void; terms: string[];
  /** The free chapter while the others are locked. */ free: string | null;
  /** "Most asked" order: one ranked list, without unit headings. */ flat: boolean }) {
  const { hi, t } = useT();
  const d = useDict();
  const [shut, setShut] = useState<Set<string>>(new Set());
  const order = new Map(all.map((c, i) => [c.id, i + 1]));
  if (!chapters.length) return <p className={styles.empty}>{terms.length ? t("No chapter matches that search.", "इस खोज से कोई अध्याय नहीं मिला।") : t("No chapters here yet.", "यहाँ अभी कोई अध्याय नहीं है।")}</p>;
  /** A topic row (user request 2026-12-08): number, title with its branch, its star rating and question count. */
  const row = (c: NoteChapter) => { const open = c.id === current; const count = c.questions.length + c.practice.length + c.mcqs.filter(m => !m.from).length; return <li key={c.id}>
    <button type="button" aria-current={open ? "true" : undefined} data-done={done(c.id) || undefined} data-locked={c.locked || undefined} data-stars={c.stars} onClick={() => onOpen(c.id)}
      aria-label={`${c.title}, ${fill(d.topicStars, { n: c.stars })}${c.locked ? `, ${t("locked", "लॉक")}` : ""}`}>
      <span className={styles.tick} aria-hidden="true">{c.locked ? <Lock size={10} /> : done(c.id) ? <Check size={12} /> : order.get(c.id)}</span>
      <span className={styles.chapterName}><span className={styles.chapterTitle}>{c.title}</span>
        <span className={styles.topicMeta} aria-hidden="true">
          <MiniStars count={c.stars} />
          {count > 0 && <small>{fill(d.topicMeta, { q: count })}</small>}
          {c.branch && <em data-branch={c.branch}>{hi ? BRANCH_HI[c.branch] : c.branch}</em>}{c.id === free && <em className={styles.freeTag}>{t("Free", "मुफ़्त")}</em>}
        </span>
      </span>
      {marked(c.id) && <BookmarkCheck size={14} className={styles.markIcon} aria-label={t("Bookmarked", "बुकमार्क")} />}
    </button>
    {(open || terms.length > 0) && c.concepts.length > 0 && <ul className={styles.points}>{c.concepts.map((point, i) => <li key={`${i}:${point}`}>{point}</li>)}</ul>}
  </li>; };
  if (flat) return <div className={styles.tree}><section className={styles.unit} data-flat=""><ol>{chapters.map(row)}</ol></section></div>;
  return <div className={styles.tree}>
    {units.filter(unit => chapters.some(c => c.unit === unit)).map(unit => {
      const rows = chapters.filter(c => c.unit === unit); const closed = shut.has(unit) && !terms.length;
      const total = all.filter(c => c.unit === unit).length, finished = all.filter(c => c.unit === unit && done(c.id)).length;
      return <section key={unit} className={styles.unit}>
        <button type="button" className={styles.unitHead} aria-expanded={!closed} onClick={() => setShut(s => { const n = new Set(s); if (n.has(unit)) n.delete(unit); else n.add(unit); return n; })}>
          <ChevronRight size={14} aria-hidden="true" /><b>{unit}</b>
          <small><span className={styles.unitBar} aria-hidden="true"><i style={{ width: `${total ? finished / total * 100 : 0}%` }} /></span>{finished}/{total}</small>
        </button>
        {!closed && <ol>{rows.map(row)}</ol>}
      </section>;
    })}
  </div>;
}

/**
 * A locked chapter (no membership): its name and place in the syllabus, what unlocking brings, the way to the Plans
 * page and back to the free chapter. Its notes were never sent (app/api/exams/notes).
 */
function LockedChapter({ chapter, number, SubjectIcon, subjectName, total, plansHref, free, onOpen }: {
  chapter: NoteChapter; number: number; SubjectIcon: LucideIcon; subjectName: string; total: number; plansHref: string; free: NoteChapter | null; onOpen: (id: string) => void }) {
  const { hi, t } = useT();
  const brings: [LucideIcon, string, string][] = [[Sparkles, "The chapter in short, with its key ideas and short answers", "संक्षेप में अध्याय, मुख्य विचार और लघु उत्तर"],
    [Lightbulb, "What to remember, formulas and worked examples", "याद रखने योग्य बातें, सूत्र और हल किए गए उदाहरण"], [NotebookPen, "Board exam questions with model answers", "आदर्श उत्तरों के साथ बोर्ड परीक्षा के प्रश्न"],
    [Target, "A ten-question quiz with instant marking", "तुरंत जाँच वाली दस प्रश्नों की क्विज़"], [FileStack, "Sample papers, previous years and most important questions", "नमूना प्रश्न पत्र, पिछले वर्ष और सबसे महत्वपूर्ण प्रश्न"]];
  return <article className={styles.locked} aria-labelledby="notes-locked-title">
    <div className={styles.lockedHead}>
      <span className={styles.chapterNo} aria-hidden="true">{String(number).padStart(2, "0")}</span>
      <div>
        <p className={styles.lockedMeta}><span className={styles.subjectTag}><SubjectIcon size={13} aria-hidden="true" />{subjectName}</span><span>{chapter.unit}</span></p>
        <h2 id="notes-locked-title">{chapter.title}</h2>
      </div>
    </div>
    <div className={styles.lockedBody}>
      <span className={styles.lockedIcon} aria-hidden="true"><LockKeyhole size={26} /></span>
      <h3>{t("This chapter unlocks with a subscription", "यह अध्याय सदस्यता लेने पर खुलेगा")}</h3>
      <p>{hi ? `सदस्यता से इस विषय के सभी ${total} अध्याय खुल जाते हैं, हर अध्याय में:` : `A subscription opens all ${total} chapters of this subject, each with:`}</p>
      <ul>{brings.map(([Icon, en, hindi]) => <li key={en}><Icon size={15} aria-hidden="true" />{hi ? hindi : en}</li>)}</ul>
      <div className={styles.lockedActions}>
        <Link href={plansHref} className={styles.unlockCta}><LockOpen size={15} aria-hidden="true" />{t("Unlock all chapters", "सभी अध्याय अनलॉक करें")}</Link>
        {free && <button type="button" className={styles.lockedFree} onClick={() => onOpen(free.id)}><BookOpenText size={15} aria-hidden="true" />{hi ? `मुफ़्त अध्याय पढ़ें: ${free.title}` : `Read the free chapter: ${free.title}`}</button>}
      </div>
    </div>
  </article>;
}

type WorkspaceProps = { chapter: NoteChapter; number: number; subject: NotesSubject; SubjectIcon: LucideIcon; board: BoardId; boardName: string; cls: ClassId; dashboardHref: string; localize: <T>(value: T) => T; focus: boolean; onFocus: () => void;
  /** The book's chapters in English, for the papers built from the notes. */
  book: NoteChapter[];
  /** No membership: the papers list keeps to this (free) chapter. */
  limited: boolean;
  done: boolean; marked: boolean; onDone: () => void; onMark: () => void; prev: NoteChapter | null; next: NoteChapter | null; onOpen: (id: string) => void };

const WEIGHT_HI = { high: "सबसे ज़्यादा पूछा जाने वाला", mid: "अक्सर पूछा जाता है", core: "मुख्य अध्याय" } as const;

/** One chapter's study workspace: the six parts, with a sticky bar of jump links that follows the reading. */
function Workspace({ chapter, number, subject, SubjectIcon, board, boardName, cls, dashboardHref, localize, book, limited, focus, onFocus, done, marked, onDone, onMark, prev, next, onOpen }: WorkspaceProps) {
  const { hi, t, b } = useT();
  const d = useDict();
  const [active, setActive] = useState<string>("overview");
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || !root.current) return;
    const observer = new IntersectionObserver(entries => { const top = entries.filter(e => e.isIntersecting).sort((a, c) => a.boundingClientRect.top - c.boundingClientRect.top)[0]; if (top) setActive(top.target.id.replace("notes-", "")); }, { rootMargin: "-120px 0px -55% 0px" });
    root.current.querySelectorAll("section[id^='notes-']").forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  const weight = weightOf(chapter);
  const subjectName = (name => named(name, b(name)))(NOTES_SUBJECTS.find(s => s.id === subject)!.name);
  const prose = chapter.branch === "Literature" || chapter.branch === "Grammar & Writing";
  const formulaTitle = prose ? t("Rules and frameworks", "नियम और ढाँचे") : chapter.branch === "Accountancy" || chapter.branch === "Business Studies" || chapter.branch === "Banking" || chapter.branch === "Financial Markets Management" ? t("Formats, rules and formulas", "प्रारूप, नियम और सूत्र") : t("Formula sheet", "सूत्र पत्रक");
  const marksOf = (n: number) => hi ? `${n} अंक` : `${n} ${n === 1 ? "mark" : "marks"}`;

  return <div ref={root} className={styles.sheet}>
    <header className={styles.opener}>
      <span className={styles.chapterNo} aria-hidden="true">{String(number).padStart(2, "0")}</span>
      <div className={styles.openerText}>
        <p className={styles.tags}>
          <span className={styles.subjectTag}><SubjectIcon size={13} aria-hidden="true" />{subjectName}{chapter.branch && !STREAM_BRANCH[subject] && <> · {hi ? BRANCH_HI[chapter.branch] : chapter.branch}</>}</span>
          <span><Clock3 size={13} aria-hidden="true" />{t(`${chapter.minutes} min read`, `${chapter.minutes} मिनट का पाठ`)}</span>
          <span className={styles.weight} data-tone={weight.tone}><Target size={13} aria-hidden="true" />{hi ? WEIGHT_HI[weight.tone] : weight.label}{chapter.topRated > 0 && <small>{hi ? `${chapter.topRated} पाँच-सितारा प्रश्न` : `${chapter.topRated} five-star ${chapter.topRated === 1 ? "question" : "questions"}`}</small>}</span>
        </p>
        <h2>{chapter.title}</h2>
        <p className={styles.where}>{b(boardName)} · {t(`Class ${cls}`, `कक्षा ${cls}`)} · {chapter.unit}</p>
      </div>
      <div className={styles.openerActions}>
        <button type="button" aria-pressed={done} onClick={onDone} data-kind="done">{done ? <CheckCircle2 size={16} aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}{done ? t("Completed", "पूरा हुआ") : t("Mark completed", "पूरा चिह्नित करें")}</button>
        <button type="button" aria-pressed={marked} onClick={onMark} data-kind="mark">{marked ? <BookmarkCheck size={16} aria-hidden="true" /> : <Bookmark size={16} aria-hidden="true" />}{marked ? t("Bookmarked", "बुकमार्क किया") : t("Bookmark for revision", "दोहराने के लिए बुकमार्क")}</button>
        <button type="button" aria-pressed={focus} onClick={onFocus} data-kind="focus">{focus ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}{focus ? t("Exit focus", "फ़ोकस से बाहर") : t("Focus mode", "फ़ोकस मोड")}</button>
      </div>
    </header>

    <JumpNav prefix="notes-" label={t("Sections of this chapter", "इस अध्याय के भाग")} prevLabel={t("Previous sections", "पिछले भाग")} nextLabel={t("More sections", "और भाग")}
      items={SECTIONS.map(([id, en, hindi]) => ({ id, label: hi ? hindi : en }))} active={active}
      onJump={id => { document.getElementById(`notes-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); setActive(id); }} />

    <section id="notes-overview" className={styles.part} aria-labelledby="notes-overview-title">
      <h3 id="notes-overview-title"><Sparkles size={17} aria-hidden="true" />{t("Overview", "सार")}</h3>
      <Overview chapter={chapter} lead={lead(chapter, hi)} />
    </section>

    <section id="notes-remember" className={styles.part} aria-labelledby="notes-remember-title">
      <h3 id="notes-remember-title"><Lightbulb size={17} aria-hidden="true" />{t("Worth remembering", "याद रखने योग्य")}</h3>
      <div className={styles.callout}>
        {chapter.remember.length ? <Remember rows={chapter.remember} /> : <p>{t("The study points above are what this chapter's questions test.", "ऊपर के बिंदु ही इस अध्याय के प्रश्नों में पूछे जाते हैं।")}</p>}
        {chapter.tips.length > 0 && <div className={styles.traps}><h4><CircleHelp size={14} aria-hidden="true" />{t("Exam tips and traps", "परीक्षा के सुझाव और सावधानियाँ")}</h4><ul>{chapter.tips.map((tip, i) => <li key={`${i}:${tip}`}>{tip}</li>)}</ul></div>}
      </div>
    </section>

    <section id="notes-formulas" className={styles.part} aria-labelledby="notes-formulas-title">
      <h3 id="notes-formulas-title"><Calculator size={17} aria-hidden="true" />{prose ? t("Rules and detailed answer", "नियम और विस्तृत उत्तर") : t("Formulas and detailed answer", "सूत्र और विस्तृत उत्तर")}</h3>
      {chapter.formulas.length > 0 && <Formulas title={formulaTitle} blocks={chapter.formulas} shared={chapter.formulasShared} subjectName={subjectName} />}
      {chapter.worked.length > 0 ? chapter.worked.map((w, i) => <article key={`${i}:${w.q}`} className={styles.worked}>
        <p className={styles.workedHead}><span>{t(`Worked example ${i + 1}`, `हल किया गया उदाहरण ${i + 1}`)}</span><em>{marksOf(w.marks)}</em>{w.stars && <Stars count={w.stars} />}</p>
        <h4>{w.q}</h4>
        <ol className={styles.steps}>{w.steps.map((line, n) => <Step key={`${n}:${line}`} line={line} />)}</ol>
        <p className={styles.final}><CheckCircle2 size={15} aria-hidden="true" /><b>{t("Answer", "उत्तर")}</b>{w.answer}</p>
      </article>) : <p className={styles.note}>{prose ? t("Literature and language are tested through written answers: the model answers below show the length and the points examiners look for.", "साहित्य और भाषा लिखित उत्तरों से जाँचे जाते हैं: नीचे के आदर्श उत्तर लंबाई और परीक्षक द्वारा देखे जाने वाले बिंदु दिखाते हैं।")
        : t("This chapter is tested with short answers and objective questions; the board questions and the quiz below cover it.", "इस अध्याय से लघु उत्तरीय और वस्तुनिष्ठ प्रश्न आते हैं; नीचे के बोर्ड प्रश्न और क्विज़ इसे पूरा करते हैं।")}</p>}
    </section>

    <section id="notes-questions" className={styles.part} aria-labelledby="notes-questions-title">
      <h3 id="notes-questions-title"><NotebookPen size={17} aria-hidden="true" />{t("Most asked board questions", "सबसे ज़्यादा पूछे गए बोर्ड प्रश्न")}{chapter.questions.length > 0 && <small className={styles.partCount}>{chapter.questions.length}</small>}</h3>
      {chapter.questions.length ? <BoardQuestions questions={chapter.questions} />
        : <p className={styles.note}>{t("Board papers test this chapter through objective questions: take the quiz below.", "बोर्ड पत्रों में यह अध्याय वस्तुनिष्ठ प्रश्नों से आता है: नीचे की क्विज़ हल करें।")}</p>}
    </section>

    <section id="notes-practice" className={styles.part} aria-labelledby="notes-practice-title">
      <h3 id="notes-practice-title"><PencilRuler size={17} aria-hidden="true" />{d.practiceTitle}{chapter.practice.length > 0 && <small className={styles.partCount}>{chapter.practice.length}</small>}</h3>
      <Practice rows={chapter.practice} />
    </section>

    <section id="notes-quiz" className={styles.part} aria-labelledby="notes-quiz-title">
      <h3 id="notes-quiz-title"><ListChecks size={17} aria-hidden="true" />{t("Most asked MCQs", "सबसे ज़्यादा पूछे जाने वाले बहुविकल्पीय प्रश्न")}{chapter.mcqs.length > 0 && <small className={styles.partCount}>{chapter.mcqs.length}</small>}</h3>
      <Quiz chapter={chapter} />
    </section>

    <section id="notes-papers" className={styles.part} aria-labelledby="notes-papers-title">
      <h3 id="notes-papers-title"><FileStack size={17} aria-hidden="true" />{t(`${boardName} papers and practice`, `${b(boardName)} प्रश्न पत्र और अभ्यास`)}</h3>
      <PapersLibrary board={board} cls={cls} subject={subject} chapter={chapter} book={book} limited={limited} dashboardHref={dashboardHref} localize={localize} />
    </section>

    <nav className={styles.pager} aria-label={t("Other chapters", "अन्य अध्याय")}>
      {prev ? <button type="button" onClick={() => onOpen(prev.id)}><small>{t("Previous chapter", "पिछला अध्याय")}</small>{prev.title}</button> : <span />}
      {next && <button type="button" data-next="" onClick={() => onOpen(next.id)}><small>{t("Next chapter", "अगला अध्याय")}</small>{next.title}</button>}
    </nav>
  </div>;
}

/** The overview's opening sentence, from the chapter's study points. */
function lead(chapter: NoteChapter, hi: boolean) {
  const points = chapter.concepts.map(p => p.replace(/[.?।]$/, ""));
  if (hi) {
    if (!points.length) return `${chapter.title}: बोर्ड परीक्षा में सबसे ज़्यादा पूछे जाने वाले विचार, उत्तर और प्रश्न।`;
    return `${chapter.title} में आप सीखेंगे: ${points.length === 1 ? points[0] : `${points.slice(0, -1).join("; ")} और ${points[points.length - 1]}`}।`;
  }
  // Lower-case each point's first letter, unless it starts an abbreviation or a formula ("SN1", "pH") or a name.
  const lower = points.map(p => /^[A-Z][a-z]/.test(p) && !/^[A-Z][a-z]+[:']/.test(p) ? p.charAt(0).toLowerCase() + p.slice(1) : p);
  if (!lower.length) return `${chapter.title}: the ideas, answers and questions boards ask most.`;
  const list = lower.length === 1 ? lower[0] : `${lower.slice(0, -1).join("; ")}; and ${lower[lower.length - 1]}`;
  return `In ${chapter.title} you learn ${list}.`;
}

function Stars({ count }: { count: number }) {
  const d = useDict();
  return <span className={styles.stars} role="img" aria-label={fill(d.starsLabel, { n: count })}>{[1, 2, 3, 4, 5].map(n => <Star key={n} size={12} aria-hidden="true" data-on={n <= count || undefined} />)}</span>;
}
/** The sidebar's star rating: compact, with the count for screen readers on the row itself. */
const MiniStars = ({ count }: { count: number }) => <span className={styles.miniStars} data-stars={count}>{[1, 2, 3, 4, 5].map(n => <Star key={n} size={10} data-on={n <= count || undefined} />)}</span>;

/**
 * How a question has come up (user request 2026-12-08): its stars, subjective or objective, and the boards that set
 * it with how often over the last twelve years; exact papers ("CBSE 2023") where they were checked.
 */
function Asked({ stars, boards, years, kind }: { stars?: number; boards?: BoardId[]; years?: string[]; kind: "subjective" | "objective" | "solved" | "unsolved" }) {
  const d = useDict();
  const { b } = useT();
  const count = Math.min(5, Math.max(3, stars ?? 3));
  const band = count === 5 ? d.band5 : count === 4 ? d.band4 : d.band3;
  const names = (boards?.length ? boards : (["cbse", "up", "icse"] as BoardId[])).map(id => b(BOARD_NAME[id]));
  const tag = kind === "subjective" ? d.subjective : kind === "objective" ? d.objective : kind === "solved" ? d.solvedTag : d.unsolvedTag;
  return <p className={styles.asked} title={d.ratingNote}>
    <Stars count={count} />
    <span className={styles.kindTag} data-kind={kind}>{tag}</span>
    <span className={styles.askedText}><b>{d.askedIn}:</b> {names.join(" · ")} <span>({band})</span></span>
    {years && years.length > 0 && <span className={styles.years}>{years.map(year => <i key={year}>{year}</i>)}</span>}
  </p>;
}

/** A numbered list's pager (10 to a page): scrolls the list's top into view when the page changes. */
function QPager({ paged, label, anchor }: { paged: { page: number; pages: number; total: number; setPage: (page: number) => void }; label: string; anchor: string }) {
  const d = useDict();
  if (paged.pages < 2) return null;
  return <PillPager className={styles.listPager} page={paged.page} pages={paged.pages} total={paged.total} perPage={Q_PAGE} label={label} noun={d.page} of={d.of} compact
    onPage={next => { paged.setPage(next); document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" }); }} />;
}

/** Every board question of the chapter, numbered across pages, ten to a page. */
function BoardQuestions({ questions }: { questions: NoteChapter["questions"] }) {
  const d = useDict();
  const paged = usePaged(questions);
  return <div className={styles.questions} id="notes-questions-list">
    <p className={styles.ratingNote}><Star size={13} aria-hidden="true" />{d.ratingNote}</p>
    {paged.rows.map((q, i) => <BoardQ key={q.id} q={q} n={paged.offset + i + 1} />)}
    <QPager paged={paged} label={d.questionsPage} anchor="notes-questions" />
  </div>;
}

/** Solved and unsolved practice (user request 2026-12-08): a filter, then the questions numbered ten to a page. */
function Practice({ rows }: { rows: PracticeQ[] }) {
  const d = useDict();
  const [show, setShow] = useState<"all" | "solved" | "unsolved">("all");
  const list = useMemo(() => rows.filter(q => show === "all" || (show === "solved") === q.solved), [rows, show]);
  const paged = usePaged(list);
  if (!rows.length) return <p className={styles.note}>{d.practiceEmpty}</p>;
  const counts = { all: rows.length, solved: rows.filter(q => q.solved).length, unsolved: rows.filter(q => !q.solved).length };
  return <div className={styles.questions}>
    <p className={styles.lead}>{d.practiceIntro}</p>
    <div className={styles.practiceTabs} role="group" aria-label={d.practiceTitle}>
      {([["all", ListChecks, d.practiceAll], ["solved", BookCheck, d.practiceSolved], ["unsolved", PencilRuler, d.practiceUnsolved]] as const).map(([id, Icon, label]) =>
        <button key={id} type="button" aria-pressed={show === id} disabled={counts[id] === 0} onClick={() => { setShow(id); paged.setPage(0); }}><Icon size={14} aria-hidden="true" />{label}<small>{counts[id]}</small></button>)}
    </div>
    {paged.rows.map((q, i) => <PracticeCard key={`${show}:${q.id}`} q={q} n={paged.offset + i + 1} />)}
    <QPager paged={paged} label={d.practicePage} anchor="notes-practice" />
  </div>;
}

function PracticeCard({ q, n }: { q: PracticeQ; n: number }) {
  const d = useDict();
  const { hi } = useT();
  const [open, setOpen] = useState(false);
  const marks = hi ? `${q.marks} अंक` : `${q.marks} ${q.marks === 1 ? "mark" : "marks"}`;
  return <article className={styles.boardQ} data-open={open || undefined} data-practice={q.solved ? "solved" : "unsolved"}>
    <div className={styles.boardQHead}>
      <span className={styles.qNo} aria-label={fill(d.questionNo, { n })}>{hi ? "प्र" : "Q"}{n}</span>
      <h4>{q.q}</h4>
      <span className={styles.marks} data-marks={q.marks >= 5 ? "5" : q.marks >= 3 ? "3" : "2"}>{marks}</span>
    </div>
    <Asked stars={q.stars} boards={q.boards} years={q.years} kind={q.solved ? "solved" : "unsolved"} />
    <button type="button" className={styles.reveal} aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
      {q.solved ? (open ? d.hideSolution : d.showSolution) : (open ? d.hideAnswer : d.showAnswer)}</button>
    {open && <div className={styles.model}>
      {q.steps.length > 0 && <ol className={styles.steps}>{q.steps.map((line, i) => <Step key={`${i}:${line}`} line={line} />)}</ol>}
      {q.answer && <div className={styles.final}><CheckCircle2 size={15} aria-hidden="true" /><b>{d.answer}</b><Points text={q.answer} /></div>}
      {q.hint && <p className={styles.scheme}><Lightbulb size={14} aria-hidden="true" /><span><b>{d.hint}</b> {q.hint}</span></p>}
    </div>}
  </article>;
}

/** The chalkboard: formula blocks, each line copyable. */
function Formulas({ title, blocks, shared, subjectName }: { title: string; blocks: NoteChapter["formulas"]; shared: boolean; subjectName: string }) {
  const { t } = useT();
  const copy = useCallback(async (text: string, what: string) => {
    try { await navigator.clipboard.writeText(text); toast.success(what); } catch { toast.error(t("Copying is blocked in this browser", "इस ब्राउज़र में कॉपी करना बंद है")); }
  }, [t]);
  const count = blocks.reduce((sum, block) => sum + block.lines.length, 0);
  // Formulas are numbered across the sheet (1, 2, 3 …), and each takes the next light tint.
  const firstOf = blocks.map((_, i) => blocks.slice(0, i).reduce((sum, block) => sum + block.lines.length, 0));
  // A light formula sheet (user request 2026-12-07): each block a card in its own tint, formulas set in a math face.
  return <div className={styles.board}>
    <p className={styles.boardHead}><span className={styles.boardIcon} aria-hidden="true"><Sigma size={16} /></span>
      <span className={styles.boardTitle}><b>{title}</b><small>{shared ? t(`From the ${subjectName} sheet · ${count} formulas`, `${subjectName} पत्रक से · ${count} सूत्र`) : t(`${count} formulas in this chapter`, `इस अध्याय के ${count} सूत्र`)}</small></span>
      <button type="button" onClick={() => void copy(blocks.map(x => `${x.heading}\n${x.lines.join("\n")}`).join("\n\n"), t("Sheet copied", "पत्रक कॉपी हुआ"))}><Copy size={13} aria-hidden="true" />{t("Copy all", "सब कॉपी करें")}</button></p>
    {/* One block fills the sheet's width with its formulas in two columns (user request 2026-12-08: no empty right side). */}
    <div className={styles.blocks} data-single={blocks.length === 1 || undefined}>{blocks.map((block, i) => <div key={`${i}:${block.heading}`} className={styles.block}>
      <h4>{block.heading}</h4>
      <ol start={firstOf[i] + 1}>{block.lines.map((line, n) => <li key={`${n}:${line}`} data-tone={(firstOf[i] + n) % 6}><span className={styles.formulaNo} aria-hidden="true">{firstOf[i] + n + 1}</span><code>{line}</code><button type="button" aria-label={t(`Copy formula: ${line}`, `सूत्र कॉपी करें: ${line}`)} onClick={() => void copy(line, t("Formula copied", "सूत्र कॉपी हुआ"))}><Copy size={13} aria-hidden="true" /></button></li>)}</ol>
    </div>)}</div>
  </div>;
}

/** A board question with its model answer and how it is marked. */
function BoardQ({ q, n }: { q: NoteChapter["questions"][number]; n: number }) {
  const { hi, t } = useT();
  const [open, setOpen] = useState(false);
  const steps = q.steps.filter(line => !line.startsWith("// "));
  const marks = hi ? `${q.marks} अंक` : `${q.marks} ${q.marks === 1 ? "mark" : "marks"}`;
  const scheme = steps.length > 1 ? t(`, given step by step across the ${steps.length} steps above; write each step, not only the final answer.`, `, ऊपर के ${steps.length} चरणों में चरणवार दिए जाते हैं; केवल अंतिम उत्तर नहीं, हर चरण लिखें।`)
    : q.marks >= 5 ? t(", for an introduction, three or four key points in order and a conclusion.", ", भूमिका, क्रम से तीन-चार मुख्य बिंदु और निष्कर्ष के लिए।")
    : q.marks >= 3 ? t(", for the key points in order, each in its own sentence.", ", क्रम से मुख्य बिंदुओं के लिए, हर बिंदु अलग वाक्य में।") : t(", for the correct answer with its reason.", ", सही उत्तर और उसके कारण के लिए।");
  return <article className={styles.boardQ} data-open={open || undefined}>
    <div className={styles.boardQHead}>
      <span className={styles.qNo}>{t("Q", "प्र")}{n}</span>
      <h4>{q.q}</h4>
      <span className={styles.marks} data-marks={q.marks >= 5 ? "5" : q.marks >= 3 ? "3" : "2"}>{marks}</span>
    </div>
    <Asked stars={q.stars} boards={q.boards} years={q.years} kind="subjective" />
    <button type="button" className={styles.reveal} aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}{open ? t("Hide model answer", "आदर्श उत्तर छिपाएँ") : t("View model answer & marking scheme", "आदर्श उत्तर और अंक योजना देखें")}</button>
    {open && <div className={styles.model}>
      {q.steps.length > 0 && <ol className={styles.steps}>{q.steps.map((line, i) => <Step key={`${i}:${line}`} line={line} />)}</ol>}
      <div className={styles.final}><CheckCircle2 size={15} aria-hidden="true" /><b>{t("Answer", "उत्तर")}</b><Points text={q.answer} /></div>
      <p className={styles.scheme}><Target size={14} aria-hidden="true" /><span><b>{t("How it is marked:", "अंक कैसे मिलते हैं:")}</b> {marks}{scheme}</span></p>
      {q.hint && <p className={styles.scheme}><Lightbulb size={14} aria-hidden="true" /><span><b>{t("Tip:", "सुझाव:")}</b> {q.hint}</span></p>}
    </div>}
  </article>;
}

/** Ten MCQs: pick an option for instant feedback and the reason; the score updates as you go. */
function Quiz({ chapter }: { chapter: NoteChapter }) {
  const { hi, t } = useT();
  const d = useDict();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const paged = usePaged(chapter.mcqs);
  const total = chapter.mcqs.length, taken = Object.keys(answers).length;
  const right = chapter.mcqs.filter(m => answers[m.id] === m.correct).length;
  if (!total) return <p className={styles.note}>{t("No objective questions for this chapter yet.", "इस अध्याय के वस्तुनिष्ठ प्रश्न अभी नहीं हैं।")}</p>;
  const verdict = right === total ? t("Full marks.", "पूरे अंक।") : right >= total * 0.7 ? t("Well done.", "बहुत बढ़िया।") : t("Read the reasons, then try again.", "कारण पढ़ें, फिर दोबारा कोशिश करें।");
  return <div className={styles.quiz}>
    <div className={styles.score} role="status">
      <span className={styles.scoreRing} style={{ ["--p" as string]: `${taken ? right / total * 100 : 0}%` }}><b>{right}</b><small>{hi ? `${total} में से` : `of ${total}`}</small></span>
      <p><b>{taken === total ? verdict : hi ? `${total} में से ${taken} हल किए` : `${taken} of ${total} answered`}</b><span>{taken === total ? (hi ? `आपके ${total} में से ${right} सही हैं।` : `You scored ${right} of ${total}.`) : t("Pick an option to see if it is right, and why.", "विकल्प चुनें: सही है या नहीं, और क्यों, तुरंत दिखेगा।")}</span></p>
      <button type="button" onClick={() => setAnswers({})} disabled={!taken}><RotateCcw size={14} aria-hidden="true" />{t("Retake quiz", "क्विज़ दोबारा दें")}</button>
    </div>
    <ol className={styles.mcqs} start={paged.offset + 1}>{paged.rows.map((m, at) => {
      const i = paged.offset + at;
      const mine = answers[m.id]; const shown = mine !== undefined;
      return <li key={m.id} data-result={!shown ? undefined : mine === m.correct ? "right" : "wrong"}>
        <p className={styles.mcqQ}><span>{i + 1}</span>{m.q}{m.from && <small>{t(`From ${m.from}`, `${m.from} से`)}</small>}</p>
        <Asked stars={m.stars} boards={m.boards} years={m.years} kind="objective" />
        <div className={styles.options} role="group" aria-label={t(`Question ${i + 1} options`, `प्रश्न ${i + 1} के विकल्प`)}>
          {m.options.map((option, n) => { const state = !shown ? undefined : n === m.correct ? "correct" : n === mine ? "wrong" : "rest";
            return <button key={n} type="button" data-state={state} disabled={shown} aria-pressed={mine === n} onClick={() => setAnswers(a => ({ ...a, [m.id]: n }))}>
              <kbd aria-hidden="true">{LETTERS[n]}</kbd><span>{option}</span>
              {state === "correct" && <CheckCircle2 size={16} aria-label={t("Correct answer", "सही उत्तर")} />}{state === "wrong" && <XCircle size={16} aria-label={t("Your answer", "आपका उत्तर")} />}
            </button>; })}
        </div>
        {/* Pointwise (user request 2026-12-08): the verdict, the right option, then each reason as its own point. */}
        {shown && <div className={styles.why}>
          <p className={styles.whyHead}><b>{mine === m.correct ? t("Correct.", "सही।") : t(`The answer is ${LETTERS[m.correct]}.`, `सही उत्तर ${LETTERS[m.correct]} है।`)}</b></p>
          <ul className={styles.pointList}>
            <li data-kind="answer"><b>{t("Answer", "उत्तर")}:</b> {LETTERS[m.correct]}. {m.options[m.correct]}</li>
            {mine !== m.correct && <li data-kind="yours"><b>{t("Your choice", "आपका उत्तर")}:</b> {LETTERS[mine]}. {m.options[mine]}</li>}
            {m.why && toPoints(m.why).map((point, n) => <li key={`${n}:${point}`}>{point}</li>)}
          </ul>
        </div>}
      </li>;
    })}</ol>
    <QPager paged={paged} label={d.quizPage} anchor="notes-quiz" />
  </div>;
}
