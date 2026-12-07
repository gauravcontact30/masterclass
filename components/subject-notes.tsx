"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "@/components/site-link";
import { toast } from "sonner";
import { ArrowUpRight, Atom, Bookmark, BookmarkCheck, BookOpenText, Calculator, Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock3, Copy, Eye, EyeOff, FileStack, FlaskConical, History, Languages, Lightbulb,
  ListChecks, Maximize2, Minimize2, NotebookPen, PanelLeftClose, PanelLeftOpen, PenLine, Receipt, RotateCcw, ScrollText, Search, Sigma, Sparkles, Star, Target, X, XCircle, type LucideIcon } from "lucide-react";
import { BRANCHES, loadNotes, NOTES_SUBJECTS, weightOf, type Branch, type NoteChapter, type NotesBook, type NotesSubject } from "@/lib/board-exams/notes";
import type { BoardId, ClassId } from "@/lib/board-exams/types";
import { boardHi } from "@/lib/board-exams/hindi";
import type { ExamDictionary } from "@/lib/exam-locale";
import { useExamLocale, useExamShards } from "./exam-locale";
import { useLanguage } from "./language-provider";
import styles from "./subject-notes.module.css";

/*
 * Subject Notes (Board Exams dashboard, user request 2026-12-07): every chapter of a board, class and subject as a study
 * workspace. Pick a board, class and subject (Chemistry splits into Organic, Inorganic and Physical; English into
 * Literature and Grammar & Writing; Commerce into Accountancy and Business Studies), then a chapter from the searchable
 * syllabus. Each chapter opens in six parts: the overview, what is worth remembering, formulas and worked detail, board
 * questions with model answers, a ten-question quiz, and that board's papers. Chapters can be marked done or
 * bookmarked (this browser), and focus mode hides the syllabus. Content: lib/board-exams/notes.ts.
 * Hindi: every label here is bilingual; the notes themselves come from the dashboard's Hindi shards where they exist.
 */
const BOARDS: { id: BoardId; name: string }[] = [{ id: "up", name: "UP Board" }, { id: "cbse", name: "CBSE" }, { id: "icse", name: "ICSE / ISC" }];
const CLASSES: ClassId[] = ["9", "10", "11", "12"];
const SUBJECT_ICON: Record<NotesSubject, LucideIcon> = { math: Sigma, physics: Atom, chemistry: FlaskConical, english: PenLine, commerce: Receipt };
const SUBJECT_LINE: Record<NotesSubject, [string, string]> = {
  math: ["Numbers to calculus", "संख्याओं से कलन तक"], physics: ["Motion to modern physics", "गति से आधुनिक भौतिकी तक"], chemistry: ["Organic to physical", "कार्बनिक से भौतिक तक"],
  english: ["Literature and writing", "साहित्य और लेखन"], commerce: ["Accounts and business", "लेखा और व्यवसाय"],
};
/** Shards of the dashboard's Hindi (lib/locales/hi) each subject reads. */
const PACKS: Record<NotesSubject, string[]> = { math: ["math"], physics: ["physics"], chemistry: ["organic", "inorganic"], english: ["english"], commerce: ["commerce"] };
const BRANCH_HI: Record<Branch, string> = { Organic: "कार्बनिक", Inorganic: "अकार्बनिक", Physical: "भौतिक", Literature: "साहित्य", "Grammar & Writing": "व्याकरण और लेखन", Accountancy: "लेखाशास्त्र", "Business Studies": "व्यवसाय अध्ययन" };
const UNIT_HI: Record<string, string> = { Author: "लेखक", "More chapters": "अन्य अध्याय", "Organic chemistry": "कार्बनिक रसायन", "Inorganic and physical chemistry": "अकार्बनिक और भौतिक रसायन",
  "First Flight: prose": "First Flight: गद्य", "First Flight: poems": "First Flight: कविताएँ", "Footprints without Feet": "Footprints without Feet (पूरक पाठ)",
  "Julius Caesar (Acts III–V)": "जूलियस सीज़र (अंक III–V)", "Treasure Chest: stories": "Treasure Chest: कहानियाँ", "Treasure Chest: poems": "Treasure Chest: कविताएँ",
  "Macbeth (Acts III–V)": "मैकबेथ (अंक III–V)", "Prism: stories": "Prism: कहानियाँ", "Rhapsody: poems": "Rhapsody: कविताएँ" };
const LETTERS = ["A", "B", "C", "D", "E"];
const SECTIONS = [["overview", "Overview", "सार"], ["remember", "Key points", "मुख्य बिंदु"], ["formulas", "Formulas & details", "सूत्र और विवरण"], ["questions", "Board Q&A", "बोर्ड प्रश्नोत्तर"], ["quiz", "10-Q quiz", "10 प्रश्नों की क्विज़"], ["papers", "Papers", "प्रश्न पत्र"]] as const;
const STORE = "mc:subject-notes:v1";
/** Whether this browser keeps the syllabus collapsed to its icon rail (desktop only). */
const RAIL_STORE = "mc:subject-notes:rail";
type Saved = { done: string[]; marked: string[] };
const readSaved = (): Saved => { try { const value = JSON.parse(localStorage.getItem(STORE) ?? "null") as Saved | null; return value && Array.isArray(value.done) && Array.isArray(value.marked) ? value : { done: [], marked: [] }; } catch { return { done: [], marked: [] }; } };

function useT() {
  const { language } = useLanguage(); const hi = language === "hi";
  return { hi, t: (en: string, hindi: string) => hi ? hindi : en, b: (text: string) => boardHi(text, hi) };
}
/** The notes in Hindi where the dictionary has them: every displayed string, never ids, branches or answer keys. */
const KEEP = new Set(["id", "branch", "correct", "b"]);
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

/** A worked step: "// " lines explain the step under them. */
const Step = ({ line }: { line: string }) => line.startsWith("// ") ? <li data-note="">{line.slice(3)}</li> : <li>{line}</li>;

export function SubjectNotes({ dashboardHref = "/exams/board-exams", dashboardName = "Board Exams", initial }: {
  dashboardHref?: string; dashboardName?: string; initial?: { board?: string; cls?: string; subject?: string } }) {
  const { hi, t, b } = useT();
  const { dictionary } = useExamLocale();
  const [board, setBoard] = useState<BoardId>(BOARDS.find(x => x.id === initial?.board)?.id ?? "cbse");
  const [cls, setCls] = useState<ClassId>(CLASSES.find(c => c === initial?.cls) ?? "10");
  const [subject, setSubject] = useState<NotesSubject>(NOTES_SUBJECTS.find(s => s.id === initial?.subject)?.id ?? "math");
  const [branch, setBranch] = useState<Branch | "all">("all");
  const [book, setBook] = useState<{ key: string; value: NotesBook } | { key: string; error: true } | null>(null);
  const [chapterId, setChapterId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [onlyMarked, setOnlyMarked] = useState(false);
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
    loadNotes(board, cls, subject).then(value => { if (live) setBook({ key, value }); }, () => { if (live) setBook({ key, error: true }); });
    return () => { live = false; };
  }, [board, cls, subject, key]);

  const raw = book?.key === key && "value" in book ? book.value : null;
  const loaded = useMemo(() => raw && hi ? localizeBook(raw, dictionary) : raw, [raw, hi, dictionary]);
  const failed = book?.key === key && "error" in book;
  const progressKey = (id: string) => `${key}:${id}`;
  const persist = (next: Saved) => { setSaved(next); try { localStorage.setItem(STORE, JSON.stringify(next)); } catch { /* private mode: progress lasts for this visit */ } };
  const toggle = (list: "done" | "marked", id: string) => { const k = progressKey(id); const has = saved[list].includes(k); persist({ ...saved, [list]: has ? saved[list].filter(x => x !== k) : [...saved[list], k] }); return !has; };

  const chapters = useMemo(() => loaded?.chapters.filter(c => branch === "all" || c.branch === branch) ?? [], [loaded, branch]);
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const visible = chapters.filter(c => (!onlyMarked || saved.marked.includes(progressKey(c.id))) && (!terms.length || terms.every(term => `${c.title} ${c.concepts.join(" ")} ${c.unit}`.toLowerCase().includes(term))));
  const chapter = chapters.find(c => c.id === chapterId) ?? chapters[0] ?? null;
  const doneCount = chapters.filter(c => saved.done.includes(progressKey(c.id))).length;
  const percent = chapters.length ? Math.round(doneCount / chapters.length * 100) : 0;
  const pick = (next: Partial<{ board: BoardId; cls: ClassId; subject: NotesSubject }>) => {
    if (next.board) setBoard(next.board); if (next.cls) setCls(next.cls);
    if (next.subject) { setSubject(next.subject); setBranch("all"); }
    setChapterId(null); setQuery("");
  };
  const openChapter = (id: string) => { setChapterId(id); setMenu(false); document.getElementById("notes-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const index = chapter ? chapters.indexOf(chapter) : -1;
  const SubjectIcon = SUBJECT_ICON[subject];
  const subjectInfo = NOTES_SUBJECTS.find(s => s.id === subject)!;
  const boardName = BOARDS.find(x => x.id === board)!.name;
  // Hindi notes come from the dashboard's translated packs: Class 10 and 12 science and maths so far. English is taught in English.
  const hindiPending = hi && subject !== "english" && (cls === "9" || cls === "11" || subject === "commerce");

  return <div className={styles.page} data-subject={subject} data-focus={focus || undefined} {...tips.handlers}>
    {tips.node}
    <nav className={styles.crumbs} aria-label={t("Breadcrumb", "ब्रेडक्रंब")}><ol>
      <li><Link href="/learning">{t("Dashboard", "डैशबोर्ड")}</Link></li>
      <li><Link href={dashboardHref}>{b(dashboardName)}</Link></li>
      <li aria-current="page">{t("Subject Notes", "विषयवार नोट्स")}</li>
    </ol></nav>

    <header className={styles.head}>
      <div className={styles.headText}>
        <h1>{t("Subject Notes", "विषयवार नोट्स")}</h1>
        <p>{t("Every chapter, explained for the board exam: the idea in short, what to remember, formulas, model answers, a ten-question quiz and the papers.",
          "हर अध्याय, बोर्ड परीक्षा के लिए समझाया गया: संक्षेप में विचार, याद रखने योग्य बातें, सूत्र, आदर्श उत्तर, दस प्रश्नों की क्विज़ और प्रश्न पत्र।")}</p>
      </div>

      {/* One desk for the three choices (user request 2026-12-07): board and class on one aligned row, then the
          subjects as five equal tabs, so every control lines up on the same grid. */}
      <div className={styles.desk}>
        <div className={styles.deskTop}>
          <div className={styles.field}>
            <span className={styles.fieldLabel} aria-hidden="true">{t("Board", "बोर्ड")}</span>
            <div className={styles.segment} role="group" aria-label={t("Board", "बोर्ड")}>{BOARDS.map(x => <button key={x.id} type="button" aria-pressed={x.id === board} onClick={() => pick({ board: x.id })}>{b(x.name)}</button>)}</div>
          </div>
          <div className={styles.field}>
            <span className={styles.fieldLabel} aria-hidden="true">{t("Class", "कक्षा")}</span>
            <div className={styles.segment} data-kind="class" role="group" aria-label={t("Class", "कक्षा")}>{CLASSES.map(c => <button key={c} type="button" aria-pressed={c === cls} aria-label={t(`Class ${c}`, `कक्षा ${c}`)} onClick={() => pick({ cls: c })}>{c}</button>)}</div>
          </div>
          <p className={styles.deskMeta} aria-live="polite">
            {loaded ? <><b>{loaded.chapters.length}</b>{t(" chapters", " अध्याय")}<span>{loaded.units.length}{t(" units", " इकाइयाँ")}</span></> : <span>{t("Loading the syllabus…", "पाठ्यक्रम लोड हो रहा है…")}</span>}
          </p>
        </div>
        <div className={styles.subjects} role="group" aria-label={t("Subject", "विषय")}>
          {NOTES_SUBJECTS.map(s => { const Icon = SUBJECT_ICON[s.id]; return <button key={s.id} type="button" data-subject={s.id} aria-pressed={s.id === subject} onClick={() => pick({ subject: s.id })}>
            <span className={styles.subjectIcon} aria-hidden="true"><Icon size={18} /></span>
            <span className={styles.subjectText}><b>{b(s.name)}</b><small>{SUBJECT_LINE[s.id][hi ? 1 : 0]}</small></span>
          </button>; })}
        </div>
      </div>

      {BRANCHES[subject] && <div className={styles.branches} role="group" aria-label={t("Branch", "शाखा")}>
        <button type="button" aria-pressed={branch === "all"} onClick={() => { setBranch("all"); setChapterId(null); }}>{t(`All ${subjectInfo.short}`, `पूरा ${b(subjectInfo.short)}`)}{loaded && <small>{loaded.chapters.length}</small>}</button>
        {BRANCHES[subject]!.map(x => { const count = loaded?.chapters.filter(c => c.branch === x).length ?? 0; return <button key={x} type="button" data-branch={x} aria-pressed={branch === x} disabled={!!loaded && !count} onClick={() => { setBranch(x); setChapterId(null); }}>{hi ? BRANCH_HI[x] : x}{loaded && <small>{count}</small>}</button>; })}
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
          <label className={styles.search}><Search size={15} aria-hidden="true" /><input ref={searchRef} type="search" value={query} onChange={e => setQuery(e.target.value)} placeholder={t("Search chapters and topics", "अध्याय और विषय खोजें")} aria-label={t("Search chapters and topics", "अध्याय और विषय खोजें")} />{query && <button type="button" aria-label={t("Clear search", "खोज साफ़ करें")} onClick={() => setQuery("")}><X size={14} /></button>}</label>
          <button type="button" className={styles.onlyMarked} aria-pressed={onlyMarked} onClick={() => setOnlyMarked(v => !v)}><Bookmark size={14} aria-hidden="true" />{t("Bookmarked for revision", "दोहराने के लिए बुकमार्क")}<small>{chapters.filter(c => saved.marked.includes(progressKey(c.id))).length}</small></button>
          {!loaded && !failed && <div className={styles.treeSkeleton} aria-label={t("Loading the syllabus", "पाठ्यक्रम लोड हो रहा है")}>{Array.from({ length: 7 }, (_, i) => <span key={i} />)}</div>}
          {failed && <p className={styles.empty}>{t("The syllabus did not load. Check your connection and pick the subject again.", "पाठ्यक्रम लोड नहीं हुआ। अपना कनेक्शन जाँचें और विषय फिर से चुनें।")}</p>}
          {loaded && <Tree units={loaded.units} chapters={visible} all={chapters} current={chapter?.id ?? null} done={id => saved.done.includes(progressKey(id))} marked={id => saved.marked.includes(progressKey(id))} onOpen={openChapter} terms={terms} />}
        </div>
      </aside>

      <main id="notes-workspace" className={styles.workspace} aria-live="polite" aria-busy={!loaded}>
        {!chapter ? <div className={styles.workspaceSkeleton} aria-hidden="true"><span /><span /><span /></div>
          : <Workspace key={`${key}:${chapter.id}`} chapter={chapter} number={index + 1} subject={subject} SubjectIcon={SubjectIcon}
              board={board} boardName={boardName} cls={cls} dashboardHref={dashboardHref} focus={focus} onFocus={() => setFocus(f => !f)}
              done={saved.done.includes(progressKey(chapter.id))} marked={saved.marked.includes(progressKey(chapter.id))}
              onDone={() => { const now = toggle("done", chapter.id); if (now) toast.success(t("Chapter marked done", "अध्याय पूरा हुआ")); }}
              onMark={() => { const now = toggle("marked", chapter.id); toast.success(now ? t("Bookmarked for revision", "दोहराने के लिए बुकमार्क किया") : t("Bookmark removed", "बुकमार्क हटाया")); }}
              prev={chapters[index - 1] ?? null} next={chapters[index + 1] ?? null} onOpen={openChapter} />}
      </main>
    </div>
  </div>;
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
            data-tip={`${number.get(c.id)}. ${c.title}${done ? t(" · done", " · पूरा") : ""}`} aria-label={`${c.title}${done ? t(", done", ", पूरा") : ""}`} onClick={() => onOpen(c.id)}>
            {done ? <Check size={14} aria-hidden="true" /> : number.get(c.id)}
            {isMarked(c.id) && <i className={styles.railMark} aria-hidden="true" />}
          </button>
        </li>; })}</ol>
      </li>)}
    </ol>
  </div>;
}

/** The syllabus: units, each with its chapters; a chapter shows its study points while it is open or matches a search. */
function Tree({ units, chapters, all, current, done, marked, onOpen, terms }: { units: string[]; chapters: NoteChapter[]; all: NoteChapter[]; current: string | null; done: (id: string) => boolean; marked: (id: string) => boolean; onOpen: (id: string) => void; terms: string[] }) {
  const { hi, t } = useT();
  const [shut, setShut] = useState<Set<string>>(new Set());
  if (!chapters.length) return <p className={styles.empty}>{terms.length ? t("No chapter matches that search.", "इस खोज से कोई अध्याय नहीं मिला।") : t("No chapters here yet.", "यहाँ अभी कोई अध्याय नहीं है।")}</p>;
  return <div className={styles.tree}>
    {units.filter(unit => chapters.some(c => c.unit === unit)).map(unit => {
      const rows = chapters.filter(c => c.unit === unit); const closed = shut.has(unit) && !terms.length;
      const total = all.filter(c => c.unit === unit).length, finished = all.filter(c => c.unit === unit && done(c.id)).length;
      return <section key={unit} className={styles.unit}>
        <button type="button" className={styles.unitHead} aria-expanded={!closed} onClick={() => setShut(s => { const n = new Set(s); if (n.has(unit)) n.delete(unit); else n.add(unit); return n; })}>
          <ChevronRight size={14} aria-hidden="true" /><b>{unit}</b><small>{finished}/{total}</small>
        </button>
        {!closed && <ol>{rows.map(c => { const open = c.id === current; return <li key={c.id}>
          <button type="button" aria-current={open ? "true" : undefined} data-done={done(c.id) || undefined} onClick={() => onOpen(c.id)}>
            <span className={styles.tick} aria-hidden="true">{done(c.id) ? <Check size={12} /> : null}</span>
            <span className={styles.chapterName}>{c.title}{c.branch && <em data-branch={c.branch}>{hi ? BRANCH_HI[c.branch] : c.branch}</em>}</span>
            {marked(c.id) && <BookmarkCheck size={14} className={styles.markIcon} aria-label={t("Bookmarked", "बुकमार्क")} />}
          </button>
          {(open || terms.length > 0) && c.concepts.length > 0 && <ul className={styles.points}>{c.concepts.map((point, i) => <li key={`${i}:${point}`}>{point}</li>)}</ul>}
        </li>; })}</ol>}
      </section>;
    })}
  </div>;
}

type WorkspaceProps = { chapter: NoteChapter; number: number; subject: NotesSubject; SubjectIcon: LucideIcon; board: BoardId; boardName: string; cls: ClassId; dashboardHref: string; focus: boolean; onFocus: () => void;
  done: boolean; marked: boolean; onDone: () => void; onMark: () => void; prev: NoteChapter | null; next: NoteChapter | null; onOpen: (id: string) => void };

const WEIGHT_HI = { high: "सबसे ज़्यादा पूछा जाने वाला", mid: "अक्सर पूछा जाता है", core: "मुख्य अध्याय" } as const;

/** One chapter's study workspace: the six parts, with a sticky bar of jump links that follows the reading. */
function Workspace({ chapter, number, subject, SubjectIcon, board, boardName, cls, dashboardHref, focus, onFocus, done, marked, onDone, onMark, prev, next, onOpen }: WorkspaceProps) {
  const { hi, t, b } = useT();
  const [active, setActive] = useState<string>("overview");
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || !root.current) return;
    const observer = new IntersectionObserver(entries => { const top = entries.filter(e => e.isIntersecting).sort((a, c) => a.boundingClientRect.top - c.boundingClientRect.top)[0]; if (top) setActive(top.target.id.replace("notes-", "")); }, { rootMargin: "-120px 0px -55% 0px" });
    root.current.querySelectorAll("section[id^='notes-']").forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  const weight = weightOf(chapter);
  const subjectName = b(NOTES_SUBJECTS.find(s => s.id === subject)!.name);
  const prose = chapter.branch === "Literature" || chapter.branch === "Grammar & Writing";
  const formulaTitle = prose ? t("Rules and frameworks", "नियम और ढाँचे") : chapter.branch === "Accountancy" || chapter.branch === "Business Studies" ? t("Formats, rules and formulas", "प्रारूप, नियम और सूत्र") : t("Formula sheet", "सूत्र पत्रक");
  const marksOf = (n: number) => hi ? `${n} अंक` : `${n} ${n === 1 ? "mark" : "marks"}`;

  return <div ref={root} className={styles.sheet}>
    <header className={styles.opener}>
      <span className={styles.chapterNo} aria-hidden="true">{String(number).padStart(2, "0")}</span>
      <div className={styles.openerText}>
        <p className={styles.tags}>
          <span className={styles.subjectTag}><SubjectIcon size={13} aria-hidden="true" />{subjectName}{chapter.branch && <> · {hi ? BRANCH_HI[chapter.branch] : chapter.branch}</>}</span>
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

    <nav className={styles.jump} aria-label={t("Sections of this chapter", "इस अध्याय के भाग")}>
      {SECTIONS.map(([id, en, hindi], i) => <a key={id} href={`#notes-${id}`} aria-current={active === id ? "true" : undefined} onClick={event => { event.preventDefault(); document.getElementById(`notes-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); setActive(id); }}><i aria-hidden="true">{i + 1}</i>{hi ? hindi : en}</a>)}
    </nav>

    <section id="notes-overview" className={styles.part} aria-labelledby="notes-overview-title">
      <h3 id="notes-overview-title"><Sparkles size={17} aria-hidden="true" />{t("Overview", "सार")}</h3>
      <p className={styles.lead}>{lead(chapter, hi)}</p>
      {chapter.concepts.length > 0 && <ul className={styles.concepts}>{chapter.concepts.map((point, i) => <li key={`${i}:${point}`}><i aria-hidden="true">{i + 1}</i>{point}</li>)}</ul>}
      {chapter.quick.length > 0 && <div className={styles.quick}>
        <h4>{t("Short answers", "लघु उत्तर")}</h4>
        <dl>{chapter.quick.map((row, i) => <div key={`${i}:${row.q}`}><dt>{row.q}</dt><dd>{row.a}</dd></div>)}</dl>
      </div>}
    </section>

    <section id="notes-remember" className={styles.part} aria-labelledby="notes-remember-title">
      <h3 id="notes-remember-title"><Lightbulb size={17} aria-hidden="true" />{t("Worth remembering", "याद रखने योग्य")}</h3>
      <div className={styles.callout}>
        {chapter.remember.length ? <ul>{chapter.remember.map((row, i) => <li key={`${i}:${row.q}`}><b>{row.q}</b><span>{row.a}</span></li>)}</ul> : <p>{t("The study points above are what this chapter's questions test.", "ऊपर के बिंदु ही इस अध्याय के प्रश्नों में पूछे जाते हैं।")}</p>}
        {chapter.tips.length > 0 && <div className={styles.traps}><h4><CircleHelp size={14} aria-hidden="true" />{t("Exam tips and traps", "परीक्षा के सुझाव और सावधानियाँ")}</h4><ul>{chapter.tips.map((tip, i) => <li key={`${i}:${tip}`}>{tip}</li>)}</ul></div>}
      </div>
    </section>

    <section id="notes-formulas" className={styles.part} aria-labelledby="notes-formulas-title">
      <h3 id="notes-formulas-title"><Calculator size={17} aria-hidden="true" />{prose ? t("Rules and detailed answer", "नियम और विस्तृत उत्तर") : t("Formulas and detailed answer", "सूत्र और विस्तृत उत्तर")}</h3>
      {chapter.formulas.length > 0 && <Formulas title={formulaTitle} blocks={chapter.formulas} shared={chapter.formulasShared} subjectName={subjectName} />}
      {chapter.worked.length > 0 ? chapter.worked.map((w, i) => <article key={w.q} className={styles.worked}>
        <p className={styles.workedHead}><span>{t(`Worked example ${i + 1}`, `हल किया गया उदाहरण ${i + 1}`)}</span><em>{marksOf(w.marks)}</em>{w.stars && <Stars count={w.stars} />}</p>
        <h4>{w.q}</h4>
        <ol className={styles.steps}>{w.steps.map((line, n) => <Step key={`${n}:${line}`} line={line} />)}</ol>
        <p className={styles.final}><CheckCircle2 size={15} aria-hidden="true" /><b>{t("Answer", "उत्तर")}</b>{w.answer}</p>
      </article>) : <p className={styles.note}>{prose ? t("Literature and language are tested through written answers: the model answers below show the length and the points examiners look for.", "साहित्य और भाषा लिखित उत्तरों से जाँचे जाते हैं: नीचे के आदर्श उत्तर लंबाई और परीक्षक द्वारा देखे जाने वाले बिंदु दिखाते हैं।")
        : t("This chapter is tested with short answers and objective questions; the board questions and the quiz below cover it.", "इस अध्याय से लघु उत्तरीय और वस्तुनिष्ठ प्रश्न आते हैं; नीचे के बोर्ड प्रश्न और क्विज़ इसे पूरा करते हैं।")}</p>}
    </section>

    <section id="notes-questions" className={styles.part} aria-labelledby="notes-questions-title">
      <h3 id="notes-questions-title"><NotebookPen size={17} aria-hidden="true" />{t("Board exam questions", "बोर्ड परीक्षा के प्रश्न")}</h3>
      {chapter.questions.length ? <div className={styles.questions}>{chapter.questions.map((q, i) => <BoardQ key={q.id} q={q} n={i + 1} />)}</div>
        : <p className={styles.note}>{t("Board papers test this chapter through objective questions: take the quiz below.", "बोर्ड पत्रों में यह अध्याय वस्तुनिष्ठ प्रश्नों से आता है: नीचे की क्विज़ हल करें।")}</p>}
    </section>

    <section id="notes-quiz" className={styles.part} aria-labelledby="notes-quiz-title">
      <h3 id="notes-quiz-title"><ListChecks size={17} aria-hidden="true" />{t("Most asked MCQs", "सबसे ज़्यादा पूछे जाने वाले बहुविकल्पीय प्रश्न")}</h3>
      <Quiz chapter={chapter} />
    </section>

    <section id="notes-papers" className={styles.part} aria-labelledby="notes-papers-title">
      <h3 id="notes-papers-title"><FileStack size={17} aria-hidden="true" />{t(`${boardName} papers`, `${b(boardName)} के प्रश्न पत्र`)}</h3>
      <Papers chapter={chapter} subject={subject} board={board} cls={cls} dashboardHref={dashboardHref} />
    </section>

    <nav className={styles.pager} aria-label={t("Other chapters", "अन्य अध्याय")}>
      {prev ? <button type="button" onClick={() => onOpen(prev.id)}><small>{t("Previous chapter", "पिछला अध्याय")}</small>{prev.title}</button> : <span />}
      {next && <button type="button" data-next="" onClick={() => onOpen(next.id)}><small>{t("Next chapter", "अगला अध्याय")}</small>{next.title}</button>}
    </nav>
  </div>;
}

/**
 * The board's papers for this subject, in the Board Exams dashboard: sample and model papers, previous years' papers,
 * solved and unsolved questions, and the most important questions (components/board-exams.tsx views).
 */
function Papers({ chapter, subject, board, cls, dashboardHref }: { chapter: NoteChapter; subject: NotesSubject; board: BoardId; cls: ClassId; dashboardHref: string }) {
  const { hi, t } = useT();
  const pack = subject === "chemistry" ? (chapter.id.startsWith("organic:") ? "organic" : "inorganic") : subject;
  const href = (view: string) => `${dashboardHref}?board=${board}&class=${cls}&subject=${pack}&view=${view}`;
  const boardYear = cls === "10" || cls === "12";
  const rows: { view: string; icon: LucideIcon; name: string; note: string }[] = [
    { view: "samples", icon: ScrollText, name: t("Sample papers", "नमूना प्रश्न पत्र"), note: t("Full papers on the current pattern, with marking", "वर्तमान पैटर्न पर पूरे प्रश्न पत्र, अंक योजना सहित") },
    { view: "papers", icon: History, name: t("Previous years' papers", "पिछले वर्षों के प्रश्न पत्र"), note: boardYear ? t("The board's own papers, year by year", "बोर्ड के अपने प्रश्न पत्र, वर्षवार") : t("Set by your school: practise with sample papers", "आपका स्कूल लेता है: नमूना पत्रों से अभ्यास करें") },
    { view: "practice", icon: PenLine, name: t("Solved and unsolved", "हल और अनहल प्रश्न"), note: t("Step-by-step solutions, then questions to try", "चरणबद्ध हल, फिर स्वयं हल करने के प्रश्न") },
    { view: "important", icon: Star, name: t("Most important questions", "सबसे महत्वपूर्ण प्रश्न"), note: t("Rated by how often boards ask them", "बोर्ड कितनी बार पूछते हैं, उसके अनुसार") },
  ];
  return <ul className={styles.papers}>
    {rows.map(row => <li key={row.view}><Link href={href(row.view)}>
      <span className={styles.paperIcon} aria-hidden="true"><row.icon size={18} /></span>
      <span><b>{row.name}</b><small>{row.note}</small></span>
      <ArrowUpRight size={16} aria-hidden="true" />
    </Link></li>)}
    <li className={styles.paperNote}>{hi ? "प्रश्न पत्र इस विषय के सभी अध्यायों को कवर करते हैं और बोर्ड परीक्षा डैशबोर्ड में खुलते हैं।" : "Papers cover every chapter of the subject and open in the Board Exams dashboard."}</li>
  </ul>;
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
  const { t } = useT();
  return <span className={styles.stars} role="img" aria-label={t(`Asked often: ${count} of 5`, `कितनी बार पूछा गया: 5 में से ${count}`)}>{[1, 2, 3, 4, 5].map(n => <Star key={n} size={12} aria-hidden="true" data-on={n <= count || undefined} />)}</span>;
}

/** The chalkboard: formula blocks, each line copyable. */
function Formulas({ title, blocks, shared, subjectName }: { title: string; blocks: NoteChapter["formulas"]; shared: boolean; subjectName: string }) {
  const { t } = useT();
  const copy = useCallback(async (text: string, what: string) => {
    try { await navigator.clipboard.writeText(text); toast.success(what); } catch { toast.error(t("Copying is blocked in this browser", "इस ब्राउज़र में कॉपी करना बंद है")); }
  }, [t]);
  return <div className={styles.board}>
    <p className={styles.boardHead}><b>{title}</b>{shared && <small>{t(`From the ${subjectName} sheet`, `${subjectName} पत्रक से`)}</small>}
      <button type="button" onClick={() => void copy(blocks.map(x => `${x.heading}\n${x.lines.join("\n")}`).join("\n\n"), t("Sheet copied", "पत्रक कॉपी हुआ"))}><Copy size={13} aria-hidden="true" />{t("Copy all", "सब कॉपी करें")}</button></p>
    <div className={styles.blocks}>{blocks.map(block => <div key={block.heading} className={styles.block}>
      <h4>{block.heading}</h4>
      <ul>{block.lines.map(line => <li key={line}><code>{line}</code><button type="button" aria-label={t(`Copy formula: ${line}`, `सूत्र कॉपी करें: ${line}`)} onClick={() => void copy(line, t("Formula copied", "सूत्र कॉपी हुआ"))}><Copy size={13} aria-hidden="true" /></button></li>)}</ul>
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
    {q.stars && <Stars count={q.stars} />}
    <button type="button" className={styles.reveal} aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}{open ? t("Hide model answer", "आदर्श उत्तर छिपाएँ") : t("View model answer & marking scheme", "आदर्श उत्तर और अंक योजना देखें")}</button>
    {open && <div className={styles.model}>
      {q.steps.length > 0 && <ol className={styles.steps}>{q.steps.map((line, i) => <Step key={`${i}:${line}`} line={line} />)}</ol>}
      <p className={styles.final}><CheckCircle2 size={15} aria-hidden="true" /><b>{t("Answer", "उत्तर")}</b>{q.answer}</p>
      <p className={styles.scheme}><Target size={14} aria-hidden="true" /><span><b>{t("How it is marked:", "अंक कैसे मिलते हैं:")}</b> {marks}{scheme}</span></p>
      {q.hint && <p className={styles.scheme}><Lightbulb size={14} aria-hidden="true" /><span><b>{t("Tip:", "सुझाव:")}</b> {q.hint}</span></p>}
    </div>}
  </article>;
}

/** Ten MCQs: pick an option for instant feedback and the reason; the score updates as you go. */
function Quiz({ chapter }: { chapter: NoteChapter }) {
  const { hi, t } = useT();
  const [answers, setAnswers] = useState<Record<string, number>>({});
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
    <ol className={styles.mcqs}>{chapter.mcqs.map((m, i) => {
      const mine = answers[m.id]; const shown = mine !== undefined;
      return <li key={m.id} data-result={!shown ? undefined : mine === m.correct ? "right" : "wrong"}>
        <p className={styles.mcqQ}><span>{i + 1}</span>{m.q}{m.from && <small>{t(`From ${m.from}`, `${m.from} से`)}</small>}</p>
        <div className={styles.options} role="group" aria-label={t(`Question ${i + 1} options`, `प्रश्न ${i + 1} के विकल्प`)}>
          {m.options.map((option, n) => { const state = !shown ? undefined : n === m.correct ? "correct" : n === mine ? "wrong" : "rest";
            return <button key={n} type="button" data-state={state} disabled={shown} aria-pressed={mine === n} onClick={() => setAnswers(a => ({ ...a, [m.id]: n }))}>
              <kbd aria-hidden="true">{LETTERS[n]}</kbd><span>{option}</span>
              {state === "correct" && <CheckCircle2 size={16} aria-label={t("Correct answer", "सही उत्तर")} />}{state === "wrong" && <XCircle size={16} aria-label={t("Your answer", "आपका उत्तर")} />}
            </button>; })}
        </div>
        {shown && <p className={styles.why}><b>{mine === m.correct ? t("Correct.", "सही।") : t(`The answer is ${LETTERS[m.correct]}.`, `सही उत्तर ${LETTERS[m.correct]} है।`)}</b> {m.why}</p>}
      </li>;
    })}</ol>
  </div>;
}
