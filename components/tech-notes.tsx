"use client";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "@/components/site-link";
import { toast } from "sonner";
import { Bot, ChevronLeft, Copy, FileCode2, Database, FlaskConical, LayoutTemplate, Network, Server, ShieldCheck, Workflow, ArrowDownWideNarrow, Flame, ListOrdered, PanelLeftClose, PanelLeftOpen, Search, Bookmark, BookmarkCheck, BookOpenText, Check, CheckCircle2, ChevronDown, ChevronRight, CircleHelp, Clock3, Code2, Eye, EyeOff, Layers, Lightbulb, ListChecks,
  Lock, LockKeyhole, LockOpen, Maximize2, Minimize2, NotebookPen, RotateCcw, Sparkles, Star, Target, XCircle, Award, Briefcase, GraduationCap, ScanEye, Route, Gem, MessagesSquare, SpellCheck, Volume2, Languages, Quote, Footprints, ArrowRightLeft } from "lucide-react";
import { TECH_CATEGORIES, TECHNOLOGIES, techInfo, type Level, type TechBook, type TechCategoryId, type TechId, type TechProfile, type TechTopic, type Asked, type VocabWord } from "@/lib/tech-notes/meta";
import { speak, speakHindi } from "./english-speech";
import { requestJson } from "@/lib/client";
import { useLanguage } from "./language-provider";
import { PillPager } from "./pill-pager";
import { CodeFiles } from "./code-files";
import { topicCodebase } from "@/lib/tech-notes/codebase";
import { highlightLines } from "@/lib/code-highlight";
import type { Walkthrough } from "@/lib/tech-notes/walkthroughs";
import type { WalkLevel, WalkProject } from "@/lib/tech-notes/walk-projects";
import { SmartSearch } from "./smart-search";
import { JumpNav } from "./section-jump-nav";
import { TechNotesPath } from "./tech-notes-path";
import styles from "./subject-notes.module.css";
import own from "./tech-notes.module.css";

/*
 * Tech Notes (Tech Pro dashboard, user request 2026-12-08): the Subject Notes study desk (components/subject-notes.tsx,
 * its stylesheet reused as is) for 55 technologies. Pick a category, then a technology (TanStack splits into its
 * libraries), then a topic from the searchable syllabus. Each topic opens in nine parts, all written in-app with no
 * external links (user request 2026-12-08): the overview (with the technology's profile), core features, what is worth
 * remembering, key takeaways, code, interview questions, a question bank (subjective and objective, this topic or the
 * whole technology, ten a page), real use cases with implementation steps, and vocabulary for workplace English
 * (meaning, examples, synonyms, antonyms, idioms, audio and an English/Hindi switch). Topics can be marked
 * done or bookmarked (this browser), and focus mode hides the syllabus. Served by app/api/tech-notes: one free topic
 * per technology, the rest with a membership. Notes are in English (the Tech platform is global); the labels follow the
 * dashboard's language.
 */
const STORE = "mc:tech-notes:v1";
const CATEGORY_ICON: Record<TechCategoryId, typeof Bot> = { agentic: Bot, languages: Code2, frontend: LayoutTemplate, backend: Server, data: Database, auth: ShieldCheck, testing: FlaskConical, aitesting: ScanEye, automation: Workflow, foundations: Network };
/** Whether this browser keeps the topic sidebar collapsed to its icon rail. */
const RAIL_STORE = "mc:tech-notes:rail";
/** Questions a page in the interview and quiz lists. */
const Q_PAGE = 10;
const ASKED: Record<Asked, [string, string]> = { most: ["Most asked in interviews", "इंटरव्यू में सबसे ज़्यादा पूछा जाता"], often: ["Often asked in interviews", "इंटरव्यू में अक्सर पूछा जाता"], sometimes: ["Sometimes asked", "कभी-कभी पूछा जाता"] };
const ASKED_RANK: Record<Asked, number> = { most: 3, often: 2, sometimes: 1 };
type Sort = "syllabus" | "popular";
function usePaged<T>(rows: T[], per = Q_PAGE) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(rows.length / per)), at = Math.min(page, pages - 1);
  return { page: at, pages, rows: rows.slice(at * per, (at + 1) * per), offset: at * per, setPage, total: rows.length };
}

type Tip = { text: string; x: number; y: number; side: "right" | "bottom" };
/**
 * One tooltip for the page (as Subject Notes): any element with data-tip shows it on hover or keyboard focus, to its
 * right or below. Portalled to <body> with the top z-index (subject-notes.module.css .tip), so nothing clips or covers it.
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
const LIST_PAGE = 10;
const LETTERS = ["A", "B", "C", "D", "E"];
const SECTIONS = [["overview", "Overview", "सार"], ["notes", "Study notes", "अध्ययन नोट्स"], ["features", "Core features", "मुख्य विशेषताएँ"], ["remember", "Worth remembering", "याद रखें"], ["takeaways", "Key takeaways", "मुख्य सीख"],
  ["code", "Code", "कोड"], ["interview", "Interview questions", "इंटरव्यू प्रश्न"], ["bank", "Question bank", "प्रश्न बैंक"], ["prep", "Interview prep", "इंटरव्यू तैयारी"], ["cases", "Real use cases", "वास्तविक उपयोग"], ["vocab", "Vocabulary", "शब्दावली"]] as const;
const LEVEL: Record<Level, [string, string, string]> = { basic: ["Basic", "बुनियादी", "2"], mid: ["Intermediate", "मध्यम", "3"], senior: ["Senior", "सीनियर", "5"] };
type Saved = { done: string[]; marked: string[] };
type Served = { book: TechBook; access: { unlocked: boolean; free: string | null } };
const readSaved = (): Saved => { try { const v = JSON.parse(localStorage.getItem(STORE) ?? "null") as Saved | null; return v && Array.isArray(v.done) && Array.isArray(v.marked) ? v : { done: [], marked: [] }; } catch { return { done: [], marked: [] }; } };
/** A technology's colour for the page's accent tokens (the stylesheet reads --s, --s-soft and --s-edge). */
const tint = (color: string) => ({ ["--s" as string]: color, ["--s-soft" as string]: `color-mix(in srgb, ${color} 10%, #fff)`, ["--s-edge" as string]: `color-mix(in srgb, ${color} 28%, #fff)` });

function useT() { const { language } = useLanguage(); const hi = language === "hi"; return { hi, t: (en: string, hindi: string) => hi ? hindi : en }; }

export function TechNotes({ initial }: { initial?: { tech?: string } }) {
  const { hi, t } = useT();
  const start = TECHNOLOGIES.find(x => x.id === initial?.tech) ?? TECHNOLOGIES[0];
  const [category, setCategory] = useState<TechCategoryId>(start.category);
  const [tech, setTech] = useState<TechId>(start.id);
  const [branch, setBranch] = useState<string>("all");
  const [book, setBook] = useState<{ tech: TechId; served: Served } | { tech: TechId; error: true } | null>(null);
  const [topicId, setTopicId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [focus, setFocus] = useState(false);
  const [menu, setMenu] = useState(false);
  const [saved, setSaved] = useState<Saved>({ done: [], marked: [] });
  const [rail, setRail] = useState(false);
  const [sort, setSort] = useState<Sort>("syllabus");
  const [findSoon, setFindSoon] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const tips = usePageTips();
  const info = techInfo(tech);

  useEffect(() => { setSaved(readSaved()); try { setRail(localStorage.getItem(RAIL_STORE) === "1"); } catch { /* private mode */ } }, []); // eslint-disable-line react-hooks/set-state-in-effect -- this browser's progress and layout, read once after hydration.
  // The rail's search icon expands the sidebar and puts the cursor in the search box once it is on screen.
  useEffect(() => { if (findSoon && !rail) { searchRef.current?.focus(); setFindSoon(false); } }, [findSoon, rail]); // eslint-disable-line react-hooks/set-state-in-effect -- one-shot focus after expanding.
  const setRailSaved = (next: boolean) => { setRail(next); try { localStorage.setItem(RAIL_STORE, next ? "1" : "0"); } catch { /* private mode */ } };
  useEffect(() => {
    let live = true;
    requestJson<Served>(`/api/tech-notes?tech=${tech}`).then(served => { if (live) setBook({ tech, served }); }, () => { if (live) setBook({ tech, error: true }); });
    return () => { live = false; };
  }, [tech]);

  const loaded = book?.tech === tech && "served" in book ? book.served.book : null;
  const failed = book?.tech === tech && "error" in book;
  const lockedCount = loaded?.topics.filter(x => x.locked).length ?? 0;
  const freeId = lockedCount > 0 && book && "served" in book ? book.served.access.free : null;
  const key = (id: string) => `${tech}:${id}`;
  const isDone = (id: string) => saved.done.includes(key(id)), isMarked = (id: string) => saved.marked.includes(key(id));
  const persist = (next: Saved) => { setSaved(next); try { localStorage.setItem(STORE, JSON.stringify(next)); } catch { /* private mode */ } };
  const toggle = (list: "done" | "marked", id: string) => { const k = key(id), has = saved[list].includes(k); persist({ ...saved, [list]: has ? saved[list].filter(x => x !== k) : [...saved[list], k] }); return !has; };

  const topics = useMemo(() => loaded?.topics.filter(x => branch === "all" || x.branch === branch) ?? [], [loaded, branch]);
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matched = topics.filter(x => !terms.length || terms.every(term => `${x.title} ${x.unit} ${x.branch ?? ""} ${x.ideas.join(" ")}`.toLowerCase().includes(term)));
  // "Most asked": highest rated and most asked in interviews first, syllabus order within each level.
  const visible = sort === "popular" ? [...matched].sort((a, b) => b.stars - a.stars || ASKED_RANK[b.asked] - ASKED_RANK[a.asked] || topics.indexOf(a) - topics.indexOf(b)) : matched;
  const pages = Math.max(1, Math.ceil(visible.length / LIST_PAGE)), at = Math.min(page, pages - 1);
  const topic = topics.find(x => x.id === topicId) ?? topics[0] ?? null;
  const index = topic ? topics.indexOf(topic) : -1;
  const doneCount = topics.filter(x => isDone(x.id)).length;
  const percent = topics.length ? Math.round(doneCount / topics.length * 100) : 0;
  const suggestions = useMemo(() => topics.flatMap(x => [{ value: x.title, detail: x.unit, icon: BookOpenText }, ...x.ideas.slice(0, 3).map(idea => ({ value: idea, detail: x.title, icon: Sparkles }))]), [topics]);
  const inCategory = TECHNOLOGIES.filter(x => x.category === category);

  const pickTech = (id: TechId) => { setTech(id); setBranch("all"); setTopicId(null); setQuery(""); setPage(0); };
  const pickCategory = (id: TechCategoryId) => { setCategory(id); pickTech(TECHNOLOGIES.find(x => x.category === id)!.id); };
  const open = (id: string) => { setTopicId(id); setMenu(false); document.getElementById("tech-notes-workspace")?.scrollIntoView({ behavior: "smooth", block: "start" }); };

  return <div className={`${styles.page} ${own.page}`} style={tint(info.color)} data-focus={focus || undefined} {...tips.handlers}>
    {tips.node}
    <nav className={styles.crumbs} aria-label={t("Breadcrumb", "ब्रेडक्रंब")}><ol>
      <li><Link href="/learning">{t("Dashboard", "डैशबोर्ड")}</Link></li>
      <li><Link href="/learning/lessons">Tech Pro</Link></li>
      <li aria-current="page">{t("Tech Notes", "टेक नोट्स")}</li>
    </ol></nav>

    <header className={styles.head}>
      {/* Full-width hero (user request 2026-12-09: "full width, more creative and professional"). */}
      <div className={own.hero}>
        <div className={own.heroText}>
          <p className={own.heroKicker}><Sparkles size={14} aria-hidden="true" />{t("Tech Pro · study notes", "टेक प्रो · अध्ययन नोट्स")}</p>
          <h1>{t("Tech Notes", "टेक नोट्स")}</h1>
          <p className={own.heroLede}>{t("Every topic of 55 technologies, explained for real work and for interviews at top companies.", "55 तकनीकों का हर विषय, असली काम और शीर्ष कंपनियों के इंटरव्यू के लिए समझाया गया।")}</p>
          <ul className={own.heroChips} aria-label={t("In every topic", "हर विषय में")}>
            {HERO_CHIPS.map(([Icon, en, hindi], i) => <li key={en} style={{ ["--i" as string]: i }}><Icon size={14} aria-hidden="true" />{t(en, hindi)}</li>)}
          </ul>
        </div>
        <div className={own.heroSide} aria-hidden="true">
          <div className={own.heroStats}>
            <p><b>{TECHNOLOGIES.length}</b><small>{t("technologies", "तकनीकें")}</small></p>
            <p><b>{TECH_CATEGORIES.length}</b><small>{t("categories", "श्रेणियाँ")}</small></p>
            <p><b>50+</b><small>{t("questions each", "प्रश्न प्रत्येक")}</small></p>
          </div>
          <div className={own.heroCode}>
            <span className={own.heroLights}><i /><i /><i /></span>
            <code><span data-token="keyword">const</span> skill = <span data-token="builtin">learn</span>(<span data-token="string">&quot;topic&quot;</span>);{"\n"}<span data-token="keyword">await</span> skill.<span data-token="property">practise</span>();{"\n"}<span data-token="comment">{"// ready for the interview"}</span></code>
          </div>
        </div>
      </div>

      <div className={styles.desk}>
        <div className={styles.deskTop}>
          <p className={own.deskTitle}><Layers size={15} aria-hidden="true" />{t("Choose a category, then a technology", "श्रेणी चुनें, फिर तकनीक")}</p>
          <div className={styles.deskMeta} aria-live="polite">
            {loaded ? <>
              <span className={styles.deskRing} role="img" aria-label={`${doneCount} of ${topics.length} topics done`}>
                <svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" /><circle cx="18" cy="18" r="15" style={{ strokeDasharray: 2 * Math.PI * 15, strokeDashoffset: 2 * Math.PI * 15 * (1 - percent / 100) }} /></svg>
                <b aria-hidden="true">{percent}%</b>
              </span>
              <span className={styles.deskCount}><b>{loaded.topics.length}</b>{t(" topics", " विषय")}<small>{loaded.units.length}{t(" units", " इकाइयाँ")}</small><small>{doneCount}{t(" done", " पूरे")}</small></span>
            </> : <span className={styles.deskCount}><small>{t("Loading the syllabus…", "पाठ्यक्रम लोड हो रहा है…")}</small></span>}
          </div>
        </div>
        {/* The categories as a wrapping grid of tiles (user request 2026-12-08: no horizontal scrollbar). */}
        <div className={own.categories} role="group" aria-label={t("Category", "श्रेणी")}>
          {TECH_CATEGORIES.map(c => { const Icon = CATEGORY_ICON[c.id]; const count = TECHNOLOGIES.filter(x => x.category === c.id).length; return <button key={c.id} type="button" aria-pressed={c.id === category} onClick={() => pickCategory(c.id)}>
            <span className={own.catIcon} aria-hidden="true"><Icon size={17} /></span>
            <span className={own.catText}><b>{c.name}</b><small>{c.line}</small></span>
            <span className={own.count} aria-label={t(`${count} technologies`, `${count} तकनीकें`)}>{count}</span>
          </button>; })}
        </div>
        <div className={`${styles.subjects} ${own.techs}`} role="group" aria-label={t("Technology", "तकनीक")}>
          {inCategory.map(x => <button key={x.id} type="button" aria-pressed={x.id === tech} style={{ ["--c" as string]: x.color, ["--c-soft" as string]: `color-mix(in srgb, ${x.color} 11%, #fff)` }} onClick={() => pickTech(x.id)}>
            <span className={`${styles.subjectIcon} ${own.mark}`} aria-hidden="true">{x.mark}</span>
            <span className={styles.subjectText}><b>{x.name}</b><small>{x.line}</small></span>
          </button>)}
        </div>
      </div>

      {loaded && loaded.branches.length > 1 && <div className={styles.branches} role="group" aria-label={t("Library", "लाइब्रेरी")}>
        <button type="button" aria-pressed={branch === "all"} onClick={() => { setBranch("all"); setTopicId(null); setPage(0); }}>{t(`All ${info.name}`, `पूरा ${info.name}`)}<small>{loaded.topics.length}</small></button>
        {loaded.branches.map(x => <button key={x} type="button" aria-pressed={branch === x} onClick={() => { setBranch(x); setTopicId(null); setPage(0); }}>{x}<small>{loaded.topics.filter(y => y.branch === x).length}</small></button>)}
      </div>}
      {lockedCount > 0 && <div className={styles.unlockBar} role="note">
        <span className={styles.unlockIcon} aria-hidden="true"><LockKeyhole size={18} /></span>
        <p><b>{t(`“${loaded?.topics.find(x => x.id === freeId)?.title ?? ""}” is free to study.`, `“${loaded?.topics.find(x => x.id === freeId)?.title ?? ""}” मुफ़्त में पढ़ें।`)}</b>
          {t(` Subscribe to unlock the other ${lockedCount} ${info.name} topics, with their code, interview questions and quizzes.`, ` बाकी ${lockedCount} ${info.name} विषय, कोड, इंटरव्यू प्रश्न और क्विज़ के साथ, सदस्यता लेने पर खुलेंगे।`)}</p>
        <Link href="/learning/plans" className={styles.unlockCta}><LockOpen size={15} aria-hidden="true" />{t("Unlock all topics", "सभी विषय अनलॉक करें")}</Link>
      </div>}
    </header>

    {/* The technology's learning path: roadmap, outcomes, projects and cheat sheet (user request 2026-12-10). */}
    {loaded && <TechNotesPath key={`${tech}:${branch}`} techName={branch === "all" ? info.name : branch} units={loaded.units} topics={topics} path={loaded.profile.path} isDone={isDone} onOpen={open} />}

    <div className={styles.body} data-rail={rail || undefined}>
      <aside id="tech-notes-syllabus" data-tooltip-disabled="" className={styles.syllabus} aria-label={t("Syllabus", "पाठ्यक्रम")} data-open={menu || undefined} data-rail={rail || undefined}>
        {/* Collapsed: an icon rail with tooltips; the full list is hidden, not unmounted, so search and scroll survive. */}
        <Rail topics={visible} units={loaded?.units ?? []} flat={sort === "popular"} current={topic?.id ?? null} percent={percent} doneCount={doneCount} total={topics.length} isDone={isDone} isMarked={isMarked}
          onExpand={() => setRailSaved(false)} onSearch={() => { setRailSaved(false); setFindSoon(true); }} onOpen={open} />
        <button type="button" className={styles.menuToggle} aria-expanded={menu} onClick={() => setMenu(m => !m)}><BookOpenText size={16} aria-hidden="true" />{t("Topics", "विषय")}{topic && <span>{topic.title}</span>}<ChevronDown size={16} aria-hidden="true" /></button>
        <div className={styles.syllabusInner}>
          <div className={styles.progress}>
            <button type="button" className={styles.collapse} aria-controls="tech-notes-syllabus" aria-expanded="true" aria-label={t("Collapse sidebar", "साइडबार छोटा करें")} data-tip={t("Collapse sidebar", "साइडबार छोटा करें")} data-tip-side="bottom" onClick={() => setRailSaved(true)}><PanelLeftClose size={16} aria-hidden="true" /></button>
            <p><b>{doneCount} {t("of", "में से")} {topics.length}</b> {t("topics done", "विषय पूरे")}<span>{percent}%</span></p>
            <span className={styles.bar} role="progressbar" aria-label={t("Topics done", "पूरे विषय")} aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${percent}%` }} /></span>
          </div>
          <div className={styles.searchRow}>
            <SmartSearch ref={searchRef} value={query} onValueChange={value => { setQuery(value); setPage(0); }} icon historyKey="tech-notes-topics" suggestions={suggestions} className={styles.searchInput}
              placeholder={t("Search topics", "विषय खोजें")} aria-label={t("Search topics", "विषय खोजें")} />
          </div>
          <div className={styles.sortRow} role="group" aria-label={t("Order topics", "विषयों का क्रम")}>
            <button type="button" aria-pressed={sort === "syllabus"} onClick={() => { setSort("syllabus"); setPage(0); }}><ListOrdered size={13} aria-hidden="true" />{t("Syllabus", "पाठ्यक्रम")}</button>
            <button type="button" aria-pressed={sort === "popular"} onClick={() => { setSort("popular"); setPage(0); }}><ArrowDownWideNarrow size={13} aria-hidden="true" />{t("Most asked", "सबसे ज़्यादा पूछे गए")}</button>
          </div>
          {!loaded && !failed && <div className={styles.treeSkeleton} aria-label={t("Loading the syllabus", "पाठ्यक्रम लोड हो रहा है")}>{Array.from({ length: 7 }, (_, i) => <span key={i} />)}</div>}
          {failed && <p className={styles.empty}>{t("The syllabus did not load. Check your connection and pick the technology again.", "पाठ्यक्रम लोड नहीं हुआ। कनेक्शन जाँचें और तकनीक फिर से चुनें।")}</p>}
          {loaded && <Tree units={loaded.units} topics={visible.slice(at * LIST_PAGE, (at + 1) * LIST_PAGE)} all={topics} current={topic?.id ?? null} done={isDone} marked={isMarked} onOpen={open} searching={terms.length > 0} free={freeId} flat={sort === "popular"} />}
          {loaded && <PillPager className={styles.listPager} page={at} pages={pages} total={visible.length} perPage={LIST_PAGE} onPage={setPage} label={t("Topics", "विषय")} noun={t("page", "पृष्ठ")} compact of={t("of", "में से")} />}
        </div>
      </aside>

      <main id="tech-notes-workspace" className={styles.workspace} aria-live="polite" aria-busy={!loaded}>
        {!topic ? (loaded ? <p className={styles.empty}>{t("No topics here yet.", "यहाँ अभी कोई विषय नहीं है।")}</p> : <div className={styles.workspaceSkeleton} aria-hidden="true"><span /><span /><span /></div>)
          : topic.locked ? <Locked topic={topic} number={index + 1} total={topics.length} free={loaded?.topics.find(x => x.id === freeId) ?? null} onOpen={open} />
          : <Sheet key={`${tech}:${topic.id}`} techId={tech} techName={info.name} profile={loaded?.profile ?? null} words={loaded?.words ?? []} questions={loaded?.questions ?? []} all={topics} topic={topic} number={index + 1} focus={focus} onFocus={() => setFocus(f => !f)}
              done={isDone(topic.id)} marked={isMarked(topic.id)}
              onDone={() => { if (toggle("done", topic.id)) toast.success(t("Topic marked done", "विषय पूरा हुआ")); }}
              onMark={() => { const now = toggle("marked", topic.id); toast.success(now ? t("Bookmarked for revision", "दोहराने के लिए बुकमार्क किया") : t("Bookmark removed", "बुकमार्क हटाया")); }}
              prev={topics[index - 1] ?? null} next={topics[index + 1] ?? null} onOpen={open} />}
      </main>
    </div>
    {hi && <p className={styles.note}>टेक नोट्स की सामग्री अंग्रेज़ी में है, जैसी उद्योग और इंटरव्यू में इस्तेमाल होती है।</p>}
  </div>;
}

function Stars({ count, size = 12 }: { count: number; size?: number }) {
  return <span className={styles.stars} role="img" aria-label={`${count} of 5 stars`}>{[1, 2, 3, 4, 5].map(n => <Star key={n} size={size} aria-hidden="true" data-on={n <= count || undefined} />)}</span>;
}

/** The syllabus: units with their topics; a topic shows its ideas while it is open or matches a search. */
function Tree({ units, topics, all, current, done, marked, onOpen, searching, free, flat }: { units: string[]; topics: TechTopic[]; all: TechTopic[]; current: string | null; done: (id: string) => boolean; marked: (id: string) => boolean; onOpen: (id: string) => void; searching: boolean; free: string | null; flat: boolean }) {
  const { t } = useT();
  const [shut, setShut] = useState<Set<string>>(new Set());
  const order = new Map(all.map((x, i) => [x.id, i + 1]));
  if (!topics.length) return <p className={styles.empty}>{searching ? t("No topic matches that search.", "इस खोज से कोई विषय नहीं मिला।") : t("No topics here yet.", "यहाँ अभी कोई विषय नहीं है।")}</p>;
  const row = (x: TechTopic) => { const isOpen = x.id === current; return <li key={x.id}>
    <button type="button" aria-current={isOpen ? "true" : undefined} data-done={done(x.id) || undefined} data-locked={x.locked || undefined} data-stars={x.stars} onClick={() => onOpen(x.id)}
      aria-label={`${x.title}, ${x.stars} stars, ${t(ASKED[x.asked][0], ASKED[x.asked][1])}${x.locked ? `, ${t("locked", "लॉक")}` : ""}`}>
      <span className={styles.tick} aria-hidden="true">{x.locked ? <Lock size={10} /> : done(x.id) ? <Check size={12} /> : order.get(x.id)}</span>
      <span className={styles.chapterName}><span className={styles.chapterTitle}>{x.title}</span>
        <span className={styles.topicMeta} aria-hidden="true">
          <span className={styles.miniStars} data-stars={x.stars}>{[1, 2, 3, 4, 5].map(n => <Star key={n} size={10} data-on={n <= x.stars || undefined} />)}</span>
          {x.asked === "most" && <em className={own.hot}><Flame size={10} />{t("Most asked", "सबसे ज़्यादा")}</em>}
          {!x.locked && <small className={own.navCount}><MessagesSquare size={10} aria-hidden="true" />{x.interview.length + x.mcqs.length}</small>}
          {x.branch && <em>{x.branch}</em>}{x.id === free && <em className={styles.freeTag}>{t("Free", "मुफ़्त")}</em>}
        </span>
      </span>
      {marked(x.id) && <BookmarkCheck size={14} className={styles.markIcon} aria-label={t("Bookmarked", "बुकमार्क")} />}
    </button>
    {/* The open topic's key ideas as a compact numbered card under its row (redesigned on user request 2026-12-10). */}
    {(isOpen || searching) && x.ideas.length > 0 && <div className={own.peek} data-open={isOpen || undefined}>
      <p className={own.peekHead}><Lightbulb size={12} aria-hidden="true" />{t("Key ideas", "मुख्य विचार")}<b>{x.ideas.length}</b></p>
      <ol className={own.peekList}>{x.ideas.map((idea, i) => <li key={`${i}:${idea}`}><span aria-hidden="true">{i + 1}</span><p>{idea}</p></li>)}</ol>
    </div>}
  </li>; };
  if (flat) return <div className={`${styles.tree} ${own.nav}`}><section className={`${styles.unit} ${own.navUnit}`} data-flat=""><ol>{topics.map(row)}</ol></section></div>;
  return <div className={`${styles.tree} ${own.nav}`}>
    {units.filter(unit => topics.some(x => x.unit === unit)).map(unit => {
      const closed = shut.has(unit) && !searching;
      const total = all.filter(x => x.unit === unit).length, finished = all.filter(x => x.unit === unit && done(x.id)).length;
      const pct = total ? Math.round(finished / total * 100) : 0;
      return <section key={unit} className={`${styles.unit} ${own.navUnit}`} data-complete={total > 0 && finished === total || undefined}>
        <button type="button" className={`${styles.unitHead} ${own.navHead}`} aria-expanded={!closed} onClick={() => setShut(s => { const n = new Set(s); if (n.has(unit)) n.delete(unit); else n.add(unit); return n; })}>
          <span className={own.navNo} aria-hidden="true">{String(units.indexOf(unit) + 1).padStart(2, "0")}</span>
          <span className={own.navName}><b>{unit}</b><small>{finished}/{total} {t("done", "पूरे")}</small></span>
          <span className={own.navRing} style={{ "--p": pct } as React.CSSProperties} role="img" aria-label={t(`${pct}% done`, `${pct}% पूरा`)}>{finished === total && total > 0 && <Check size={11} aria-hidden="true" />}</span>
          <ChevronRight size={14} aria-hidden="true" />
        </button>
        {!closed && <ol>{topics.filter(x => x.unit === unit).map(row)}</ol>}
      </section>;
    })}
  </div>;
}

function Locked({ topic, number, total, free, onOpen }: { topic: TechTopic; number: number; total: number; free: TechTopic | null; onOpen: (id: string) => void }) {
  const { t } = useT();
  const brings: [typeof Sparkles, string, string][] = [[Gem, "Core features, point by point", "मुख्य विशेषताएँ, बिंदुवार"], [Lightbulb, "What to remember and key takeaways", "याद रखने योग्य बातें और मुख्य सीख"],
    [Code2, "Working code you can copy", "कॉपी करने योग्य कोड"], [NotebookPen, "Interview questions with model answers", "आदर्श उत्तरों के साथ इंटरव्यू प्रश्न"], [Target, "A subjective and objective question bank", "विषयात्मक और वस्तुनिष्ठ प्रश्न बैंक"],
    [Briefcase, "Real use cases with implementation steps", "कार्यान्वयन चरणों के साथ वास्तविक उपयोग"], [SpellCheck, "Workplace English vocabulary with audio", "ऑडियो के साथ कार्यस्थल की अंग्रेज़ी शब्दावली"]];
  return <article className={styles.locked} aria-labelledby="tech-locked-title">
    <div className={styles.lockedHead}>
      <span className={styles.chapterNo} aria-hidden="true">{String(number).padStart(2, "0")}</span>
      <div><p className={styles.lockedMeta}><span className={styles.subjectTag}>{topic.branch ?? topic.unit}</span><span>{topic.unit}</span></p><h2 id="tech-locked-title">{topic.title}</h2></div>
    </div>
    <div className={styles.lockedBody}>
      <span className={styles.lockedIcon} aria-hidden="true"><LockKeyhole size={26} /></span>
      <h3>{t("This topic unlocks with a subscription", "यह विषय सदस्यता लेने पर खुलेगा")}</h3>
      <p>{t(`A subscription opens all ${total} topics, each with:`, `सदस्यता से सभी ${total} विषय खुलते हैं, हर विषय में:`)}</p>
      <ul>{brings.map(([Icon, en, hindi]) => <li key={en}><Icon size={15} aria-hidden="true" />{t(en, hindi)}</li>)}</ul>
      <div className={styles.lockedActions}>
        <Link href="/learning/plans" className={styles.unlockCta}><LockOpen size={15} aria-hidden="true" />{t("Unlock all topics", "सभी विषय अनलॉक करें")}</Link>
        {free && <button type="button" className={styles.lockedFree} onClick={() => onOpen(free.id)}><BookOpenText size={15} aria-hidden="true" />{t(`Read the free topic: ${free.title}`, `मुफ़्त विषय पढ़ें: ${free.title}`)}</button>}
      </div>
    </div>
  </article>;
}

/** The hero's chips: what every topic holds. */
const HERO_CHIPS: [typeof Code2, string, string][] = [
  [BookOpenText, "Study notes", "अध्ययन नोट्स"], [Code2, "Code", "कोड"], [NotebookPen, "Interview questions", "इंटरव्यू प्रश्न"], [MessagesSquare, "Question bank", "प्रश्न बैंक"],
  [GraduationCap, "Interview prep", "इंटरव्यू तैयारी"], [Briefcase, "Real use cases", "वास्तविक उपयोग"], [Languages, "Vocabulary", "शब्दावली"],
];
type SheetProps = { techId: string; techName: string; profile: TechProfile | null; words: VocabWord[]; questions: TechTopic["interview"]; all: TechTopic[]; topic: TechTopic; number: number; focus: boolean; onFocus: () => void; done: boolean; marked: boolean; onDone: () => void; onMark: () => void; prev: TechTopic | null; next: TechTopic | null; onOpen: (id: string) => void };

/** One topic's study sheet: the nine parts, with jump links that follow the reading. */
function Sheet({ techId, techName, profile, words, questions, all, topic, number, focus, onFocus, done, marked, onDone, onMark, prev, next, onOpen }: SheetProps) {
  const { hi, t } = useT();
  const [active, setActive] = useState("overview");
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined" || !root.current) return;
    const observer = new IntersectionObserver(entries => { const top = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0]; if (top) setActive(top.target.id.replace("tn-", "")); }, { rootMargin: "-120px 0px -55% 0px" });
    root.current.querySelectorAll("section[id^='tn-']").forEach(node => observer.observe(node));
    return () => observer.disconnect();
  }, []);
  const tone = topic.stars >= 5 ? "high" : topic.stars === 4 ? "mid" : "core";
  const weight = topic.stars >= 5 ? t("Must know", "ज़रूर जानें") : topic.stars === 4 ? t("Often asked", "अक्सर पूछा जाता") : t("Good to know", "जानना अच्छा");
  const codebase = useMemo(() => topicCodebase(techName, topic), [techName, topic]);

  return <div ref={root} className={styles.sheet}>
    <header className={styles.opener}>
      <span className={styles.chapterNo} aria-hidden="true">{String(number).padStart(2, "0")}</span>
      <div className={styles.openerText}>
        <p className={styles.tags}>
          <span className={styles.subjectTag}><Layers size={13} aria-hidden="true" />{topic.branch ?? topic.unit}</span>
          <span><Clock3 size={13} aria-hidden="true" />{t(`${topic.minutes} min read`, `${topic.minutes} मिनट का पाठ`)}</span>
          <span className={styles.weight} data-tone={tone}><Target size={13} aria-hidden="true" />{weight}</span>
          <span className={own.askedChip} data-asked={topic.asked}><Flame size={13} aria-hidden="true" />{t(ASKED[topic.asked][0], ASKED[topic.asked][1])}</span>
        </p>
        <h2>{topic.title}</h2>
        <p className={styles.where}>{topic.unit}</p>
      </div>
      <div className={styles.openerActions}>
        <button type="button" aria-pressed={done} onClick={onDone} data-kind="done">{done ? <CheckCircle2 size={16} aria-hidden="true" /> : <Check size={16} aria-hidden="true" />}{done ? t("Completed", "पूरा हुआ") : t("Mark completed", "पूरा चिह्नित करें")}</button>
        <button type="button" aria-pressed={marked} onClick={onMark} data-kind="mark">{marked ? <BookmarkCheck size={16} aria-hidden="true" /> : <Bookmark size={16} aria-hidden="true" />}{marked ? t("Bookmarked", "बुकमार्क किया") : t("Bookmark for revision", "दोहराने के लिए बुकमार्क")}</button>
        <button type="button" aria-pressed={focus} onClick={onFocus} data-kind="focus">{focus ? <Minimize2 size={16} aria-hidden="true" /> : <Maximize2 size={16} aria-hidden="true" />}{focus ? t("Exit focus", "फ़ोकस से बाहर") : t("Focus mode", "फ़ोकस मोड")}</button>
      </div>
    </header>

    <JumpNav prefix="tn-" label={t("Sections of this topic", "इस विषय के भाग")} prevLabel={t("Previous sections", "पिछले भाग")} nextLabel={t("More sections", "और भाग")}
      items={SECTIONS.map(([id, en, hindi]) => ({ id, label: hi ? hindi : en }))} active={active}
      onJump={id => { document.getElementById(`tn-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }); setActive(id); }} />

    <section id="tn-overview" className={styles.part} aria-labelledby="tn-overview-title">
      <h3 id="tn-overview-title"><Sparkles size={17} aria-hidden="true" />{t("Overview", "सार")}</h3>
      <div className={styles.overview}>
        <div className={styles.ovLead}>
          <p className={styles.ovKicker}><Sparkles size={13} aria-hidden="true" />{t("In this topic", "इस विषय में")}</p>
          <p className={styles.lead}>{topic.ideas[0]}</p>
          <p className={styles.ovStats}><span><Stars count={topic.stars} />{t("Topic rating", "विषय रेटिंग")}</span><span><b>{topic.ideas.length}</b>{t("key ideas", "मुख्य विचार")}</span><span><b>{topic.interview.length}</b>{t("interview questions", "इंटरव्यू प्रश्न")}</span></p>
        </div>
        {profile?.overview && <div className={own.about}>
          <p className={own.aboutKicker}><Layers size={13} aria-hidden="true" />{t(`About ${techName}`, `${techName} के बारे में`)}</p>
          <Points text={profile.overview} />
          {profile.features.length > 0 && <ul className={own.featureChips} aria-label={t(`What ${techName} gives you`, `${techName} क्या देता है`)}>{profile.features.map(f => <li key={f}><Check size={13} aria-hidden="true" />{f}</li>)}</ul>}
        </div>}
      </div>
    </section>

    <section id="tn-notes" className={styles.part} aria-labelledby="tn-notes-title">
      <h3 id="tn-notes-title"><BookOpenText size={17} aria-hidden="true" />{t("Study notes", "अध्ययन नोट्स")}<small className={styles.partCount}>{topic.notes.length}</small></h3>
      <StudyNotes topic={topic} />
    </section>

    <section id="tn-features" className={styles.part} aria-labelledby="tn-features-title">
      <h3 id="tn-features-title"><Gem size={17} aria-hidden="true" />{t("Core features", "मुख्य विशेषताएँ")}<small className={styles.partCount}>{topic.ideas.length}</small></h3>
      <ol className={own.highlights}>{topic.ideas.map((idea, i) => <li key={`${i}:${idea}`} data-first={i === 0 || undefined}><span aria-hidden="true">{String(i + 1).padStart(2, "0")}</span><p>{idea}</p></li>)}</ol>
    </section>

    <section id="tn-remember" className={styles.part} aria-labelledby="tn-remember-title">
      <h3 id="tn-remember-title"><Lightbulb size={17} aria-hidden="true" />{t("Worth remembering", "याद रखने योग्य")}</h3>
      <div className={styles.callout}>
        <ol className={styles.recallGrid}>{topic.keys.map((row, i) => <li key={`${i}:${row.q}`} data-stars={row.stars}>
          <span className={styles.recallNo} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
          <div className={styles.recallBody}><p className={styles.recallMeta}><Stars count={row.stars} /><em>{row.stars >= 5 ? t("Must know", "ज़रूर जानें") : row.stars === 4 ? t("Often asked", "अक्सर पूछा जाता") : t("Good to know", "जानना अच्छा")}</em></p><h4>{row.q}</h4><Points text={row.a} /></div>
        </li>)}</ol>
      </div>
    </section>

    <section id="tn-takeaways" className={styles.part} aria-labelledby="tn-takeaways-title">
      <h3 id="tn-takeaways-title"><Award size={17} aria-hidden="true" />{t("Key takeaways", "मुख्य सीख")}</h3>
      <Takeaways topic={topic} techName={techName} profile={profile} />
    </section>

    <section id="tn-code" className={styles.part} aria-labelledby="tn-code-title">
      <h3 id="tn-code-title"><Code2 size={17} aria-hidden="true" />{t("Code", "कोड")}<small className={styles.partCount}>{codebase.files.length}</small></h3>
      {!topic.code.length && <p className={styles.note}>{t("This topic is about concepts, so its project holds the structured notes: the key points and interview questions cover the rest.", "यह विषय अवधारणाओं का है, इसलिए इसके प्रोजेक्ट में संरचित नोट्स हैं: बाकी मुख्य बिंदु और इंटरव्यू प्रश्नों में है।")}</p>}
      <CodeFiles key={topic.id} files={codebase.files} initialPath={codebase.entry} skin="apple" annotate={false} label={`${techName} · ${topic.title}`} className={own.ide} />
    </section>

    <section id="tn-interview" className={styles.part} aria-labelledby="tn-interview-title">
      <h3 id="tn-interview-title"><NotebookPen size={17} aria-hidden="true" />{t("Interview questions", "इंटरव्यू प्रश्न")}<small className={styles.partCount}>{topic.interview.length + questions.length + all.filter(x => !x.locked && x.id !== topic.id).reduce((n, x) => n + x.interview.length, 0)}</small></h3>
      <Interview key={topic.id} topic={topic} all={all} bank={questions} techName={techName} />
    </section>

    <section id="tn-bank" className={styles.part} aria-labelledby="tn-bank-title">
      <h3 id="tn-bank-title"><MessagesSquare size={17} aria-hidden="true" />{t("Question bank", "प्रश्न बैंक")}</h3>
      <Bank topic={topic} all={all} techName={techName} />
    </section>

    <section id="tn-prep" className={styles.part} aria-labelledby="tn-prep-title">
      <h3 id="tn-prep-title"><GraduationCap size={17} aria-hidden="true" />{t("Interview prep for top companies", "शीर्ष कंपनियों के इंटरव्यू की तैयारी")}</h3>
      <Prep key={techName} techId={techId} profile={profile} techName={techName} topics={all} onOpenTopic={title => { const hit = all.find(x => x.title === title); if (hit) onOpen(hit.id); }} />
    </section>

    <section id="tn-cases" className={styles.part} aria-labelledby="tn-cases-title">
      <h3 id="tn-cases-title"><Briefcase size={17} aria-hidden="true" />{t("Real use cases", "वास्तविक उपयोग")}{(profile?.cases.length ?? 0) > 0 && <small className={styles.partCount}>{profile?.cases.length}</small>}</h3>
      <Cases profile={profile} techName={techName} />
    </section>

    <section id="tn-vocab" className={styles.part} aria-labelledby="tn-vocab-title">
      <h3 id="tn-vocab-title"><SpellCheck size={17} aria-hidden="true" />{t("Vocabulary", "शब्दावली")}<small className={styles.partCount}>{topic.vocab.length}</small></h3>
      <Vocabulary words={topic.vocab.map(id => words.find(w => w.id === id)).filter((w): w is VocabWord => !!w)} />
    </section>

    <nav className={styles.pager} aria-label={t("Other topics", "अन्य विषय")}>
      {prev ? <button type="button" onClick={() => onOpen(prev.id)}><small>{t("Previous topic", "पिछला विषय")}</small>{prev.title}</button> : <span />}
      {next && <button type="button" data-next="" onClick={() => onOpen(next.id)}><small>{t("Next topic", "अगला विषय")}</small>{next.title}</button>}
    </nav>
  </div>;
}

/** A paragraph split at sentence ends; each sentence a point with a styled bullet (user request 2026-12-09). */
const sentences = (text: string) => text.split(/(?<=[.!?])\s+(?=[A-Z0-9"“(])/).map(x => x.trim()).filter(Boolean);
function Points({ text }: { text: string }) {
  const parts = sentences(text);
  return <ul className={own.bullets}>{parts.map((part, i) => <li key={`${i}:${part}`}>{part}</li>)}</ul>;
}

/** An icon for a study-notes heading, by what the heading is about. */
function noteIcon(heading: string) {
  const h = heading.toLowerCase();
  if (/what it is|idea|overview|intro|basics?|the eight|shape|syntax|three forms/.test(h)) return Lightbulb;
  if (/how it works|work|flow|lifecycle|algorithm|protocol|phases|pipeline|under the hood/.test(h)) return Workflow;
  if (/pitfall|trap|gotcha|care|avoid|danger|mistake/.test(h)) return ShieldCheck;
  if (/recap|remember|summary|rule/.test(h)) return ListChecks;
  if (/good practice|practice|choosing|design|style|use it|uses|where it shines|today/.test(h)) return Target;
  if (/code|example|creating|create|insert|reading|writing|request|response/.test(h)) return Code2;
  return BookOpenText;
}

/**
 * Structured study notes (redesigned on user request 2026-12-09): a summary bar with the outline, then each heading
 * as a numbered stage on a timeline: an icon, "Part n of N", the lead point called out and the rest as bullets,
 * ending with one question to check yourself.
 */
function StudyNotes({ topic }: { topic: TechTopic }) {
  const { t } = useT();
  const sections = useMemo(() => topic.notes.map(section => ({ h: section.h, points: section.points.flatMap(sentences) })), [topic.notes]);
  if (!sections.length) return <p className={styles.note}>{t("Notes for this topic are on their way.", "इस विषय के नोट्स जल्द आएँगे।")}</p>;
  const points = sections.reduce((sum, section) => sum + section.points.length, 0);
  const check = topic.interview[0];
  const go = (i: number) => document.getElementById(`tn-note-${topic.id}-${i}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  return <div className={own.studyWrap}>
    <div className={own.studyTop}>
      <div>
        <p className={own.studyKicker}><BookOpenText size={13} aria-hidden="true" />{t("Study sheet", "अध्ययन पत्र")}</p>
        <p className={own.studyTitle}>{topic.title}</p>
        <p className={own.studyMeta}><span><Layers size={12} aria-hidden="true" />{t(`${sections.length} parts`, `${sections.length} भाग`)}</span><span><ListChecks size={12} aria-hidden="true" />{t(`${points} key points`, `${points} मुख्य बिंदु`)}</span><span><Clock3 size={12} aria-hidden="true" />{t(`~${Math.max(1, Math.round(points * 0.4))} min`, `~${Math.max(1, Math.round(points * 0.4))} मिनट`)}</span></p>
      </div>
      <nav className={own.studyOutline} aria-label={t("Outline", "रूपरेखा")}>
        {sections.map((section, i) => <button key={`${i}:${section.h}`} type="button" onClick={() => go(i)}><i aria-hidden="true">{i + 1}</i>{section.h}</button>)}
      </nav>
    </div>
    <ol className={own.study}>{sections.map((section, i) => {
      const Icon = noteIcon(section.h);
      const [lead, ...rest] = section.points;
      return <li key={`${i}:${section.h}`} id={`tn-note-${topic.id}-${i}`}>
        <span className={own.studyNode} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
        <article className={own.studyCard}>
          <header>
            <span className={own.studyIcon} aria-hidden="true"><Icon size={17} /></span>
            <div><small>{t(`Part ${i + 1} of ${sections.length}`, `भाग ${i + 1} / ${sections.length}`)}</small><h4>{section.h}</h4></div>
            <em>{t(`${section.points.length} ${section.points.length === 1 ? "point" : "points"}`, `${section.points.length} बिंदु`)}</em>
          </header>
          {lead && <p className={own.studyLead}><Sparkles size={14} aria-hidden="true" /><span>{lead}</span></p>}
          {rest.length > 0 && <ul>{rest.map((point, j) => <li key={`${j}:${point}`}>{point}</li>)}</ul>}
        </article>
      </li>;
    })}</ol>
    {check && <details className={own.studyCheck}>
      <summary><CircleHelp size={15} aria-hidden="true" /><span><small>{t("Check yourself", "खुद को जाँचें")}</small>{check.q}</span><ChevronDown size={15} aria-hidden="true" /></summary>
      <Points text={check.a} />
    </details>}
  </div>;
}

type IQ = TechTopic["interview"][number] & { from?: string; mine?: boolean };
/**
 * Interview questions (redesigned on user request 2026-12-09): this topic's questions first, then the technology's
 * most-asked questions (lib/tech-notes/interview-bank.ts) and every open topic's, 50+ for each technology. A summary
 * strip, scope, level and search filters, reveal-all for revision, numbered cards with bulleted model answers, and
 * ten to a page.
 */
function Interview({ topic, all, bank, techName }: { topic: TechTopic; all: TechTopic[]; bank: TechTopic["interview"]; techName: string }) {
  const { hi, t } = useT();
  const [scope, setScope] = useState<Scope>("all");
  const [level, setLevel] = useState<Level | "all">("all");
  const [query, setQuery] = useState("");
  const [revealAll, setRevealAll] = useState(false);
  const pool = useMemo<IQ[]>(() => {
    const mine = topic.interview.map(q => ({ ...q, from: topic.title, mine: true }));
    if (scope === "topic") return mine;
    const essentials = bank.map(q => ({ ...q, from: t(`${techName} essentials`, `${techName} की ज़रूरी बातें`) }));
    const others = all.filter(x => !x.locked && x.id !== topic.id).sort((a, b) => b.stars - a.stars || ASKED_RANK[b.asked] - ASKED_RANK[a.asked]).flatMap(x => x.interview.map(q => ({ ...q, from: x.title })));
    return [...mine, ...essentials, ...others];
  }, [scope, topic, all, bank, techName, t]);
  const rows = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return pool.filter(q => (level === "all" || q.level === level) && (!words.length || words.every(w => `${q.q} ${q.a} ${q.from ?? ""}`.toLowerCase().includes(w))));
  }, [pool, level, query]);
  const paged = usePaged(rows);
  const reset = () => paged.setPage(0);
  const count = (x: Level) => pool.filter(q => q.level === x).length;
  const lockedCount = all.filter(x => x.locked).length;
  return <div className={own.iqWrap}>
    <div className={own.iqStats}>
      <div className={own.iqTotal}><b>{pool.length}</b><span>{scope === "topic" ? t("questions on this topic", "इस विषय के प्रश्न") : t(`questions for ${techName}`, `${techName} के प्रश्न`)}</span></div>
      <ul className={own.iqLevels} aria-label={t("By level", "स्तर के अनुसार")}>{(["basic", "mid", "senior"] as const).map(x => <li key={x} data-level={x}>
        <span>{hi ? LEVEL[x][1] : LEVEL[x][0]}</span><b>{count(x)}</b><i aria-hidden="true" style={{ width: `${pool.length ? (count(x) / pool.length) * 100 : 0}%` }} />
      </li>)}</ul>
    </div>
    <div className={own.iqControls}>
      <div className={styles.segment} role="group" aria-label={t("Interview questions from", "इंटरव्यू प्रश्न कहाँ से")}>
        <button type="button" aria-pressed={scope === "all"} onClick={() => { setScope("all"); reset(); }}>{t(`All of ${techName}`, `पूरा ${techName}`)}</button>
        <button type="button" aria-pressed={scope === "topic"} onClick={() => { setScope("topic"); reset(); }}>{t("This topic", "यह विषय")}<small className={own.tally}>{topic.interview.length}</small></button>
      </div>
      <div className={styles.segment} role="group" aria-label={t("Question level", "प्रश्न का स्तर")}>
        {(["all", "basic", "mid", "senior"] as const).map(x => <button key={x} type="button" aria-pressed={level === x} onClick={() => { setLevel(x); reset(); }}>{x === "all" ? t("All levels", "सभी स्तर") : hi ? LEVEL[x][1] : LEVEL[x][0]}</button>)}
      </div>
      <label className={own.iqSearch}><Search size={14} aria-hidden="true" /><input type="search" value={query} onChange={e => { setQuery(e.target.value); reset(); }} placeholder={t("Search questions and answers", "प्रश्न और उत्तर खोजें")} aria-label={t("Search interview questions", "इंटरव्यू प्रश्न खोजें")} /></label>
      <button type="button" className={own.iqRevealAll} aria-pressed={revealAll} onClick={() => setRevealAll(v => !v)}>{revealAll ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}{revealAll ? t("Hide all answers", "सभी उत्तर छिपाएँ") : t("Show all answers", "सभी उत्तर दिखाएँ")}</button>
    </div>
    {scope === "all" && lockedCount > 0 && <p className={styles.note}>{t(`Questions from the ${lockedCount} locked topics and the full ${techName} bank join with a subscription.`, `लॉक किए गए ${lockedCount} विषयों और पूरे ${techName} बैंक के प्रश्न सदस्यता लेने पर जुड़ेंगे।`)}</p>}
    {!rows.length && <p className={styles.note}>{t("No questions match. Try another level, scope or search.", "कोई प्रश्न मेल नहीं खाता। दूसरा स्तर, दायरा या खोज आज़माएँ।")}</p>}
    <ol className={own.iqList}>{paged.rows.map((q, i) => <IQCard key={q.id} q={q} n={paged.offset + i + 1} reveal={revealAll} />)}</ol>
    {paged.pages > 1 && <PillPager className={styles.listPager} page={paged.page} pages={paged.pages} total={paged.total} perPage={Q_PAGE} label={t("Questions", "प्रश्न")} noun={t("page", "पृष्ठ")} of={t("of", "में से")} compact
      onPage={next => { paged.setPage(next); document.getElementById("tn-interview")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} />}
  </div>;
}

/** One interview question: number, level, where it comes from, and the model answer as points. */
function IQCard({ q, n, reveal }: { q: IQ; n: number; reveal: boolean }) {
  const { hi, t } = useT();
  const [open, setOpen] = useState(false);
  const shown = open || reveal;
  return <li className={own.iq} data-level={q.level} data-open={shown || undefined}>
    <span className={own.iqNo} aria-hidden="true">{String(n).padStart(2, "0")}</span>
    <div className={own.iqBody}>
      <p className={own.iqMeta}>
        <span data-level={q.level}>{hi ? LEVEL[q.level][1] : LEVEL[q.level][0]}</span>
        {q.mine && <span data-kind="here">{t("This topic", "यह विषय")}</span>}
        {q.from && !q.mine && <span data-kind="from">{q.from}</span>}
      </p>
      <h4><span className={own.srOnly}>{t(`Question ${n}: `, `प्रश्न ${n}: `)}</span>{q.q}</h4>
      {!reveal && <button type="button" className={own.iqToggle} aria-expanded={shown} onClick={() => setOpen(o => !o)}>{shown ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}{shown ? t("Hide model answer", "आदर्श उत्तर छिपाएँ") : t("View model answer", "आदर्श उत्तर देखें")}</button>}
      {shown && <div className={own.iqAnswer}><p><CheckCircle2 size={14} aria-hidden="true" />{t("Model answer", "आदर्श उत्तर")}</p><Points text={q.a} /></div>}
    </div>
  </li>;
}

function InterviewQ({ q, n, from }: { q: TechTopic["interview"][number]; n: number; from?: string }) {
  const { hi, t } = useT();
  const [open, setOpen] = useState(false);
  const [en, hindi, marks] = LEVEL[q.level];
  return <article className={styles.boardQ} data-open={open || undefined}>
    <div className={styles.boardQHead}>
      <span className={styles.qNo}>Q{n}</span>
      <h4>{q.q}{from && <small className={own.from}>{from}</small>}</h4>
      <span className={styles.marks} data-marks={marks}>{hi ? hindi : en}</span>
    </div>
    <button type="button" className={styles.reveal} aria-expanded={open} onClick={() => setOpen(o => !o)}>{open ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}{open ? t("Hide model answer", "आदर्श उत्तर छिपाएँ") : t("View model answer", "आदर्श उत्तर देखें")}</button>
    {open && <div className={styles.model}><div className={styles.final}><CheckCircle2 size={15} aria-hidden="true" /><b>{t("Answer", "उत्तर")}</b></div><Points text={q.a} /></div>}
  </article>;
}

type Mcq = TechTopic["mcqs"][number] & { from?: string };
/** Objective questions with options: pick one to mark it, or show every answer to revise. Ten to a page. */
function Quiz({ mcqs, anchor }: { mcqs: Mcq[]; anchor: string }) {
  const { t } = useT();
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [reveal, setReveal] = useState(false);
  const paged = usePaged(mcqs);
  const total = mcqs.length, taken = Object.keys(answers).length;
  const right = mcqs.filter(m => answers[m.id] === m.correct).length;
  if (!total) return <p className={styles.note}>{t("No objective questions here yet: switch to the whole technology.", "यहाँ अभी वस्तुनिष्ठ प्रश्न नहीं हैं: पूरी तकनीक चुनें।")}</p>;
  return <div className={styles.quiz}>
    <div className={styles.score} role="status">
      <span className={styles.scoreRing} style={{ ["--p" as string]: `${taken ? right / total * 100 : 0}%` }}><b>{right}</b><small>{t(`of ${total}`, `${total} में से`)}</small></span>
      <p><b>{taken === total ? (right === total ? t("Full marks.", "पूरे अंक।") : t("Read the reasons, then try again.", "कारण पढ़ें, फिर दोबारा कोशिश करें।")) : t(`${taken} of ${total} answered`, `${total} में से ${taken} हल किए`)}</b><span>{t("Pick an option to see if it is right, and why.", "विकल्प चुनें: सही है या नहीं, और क्यों।")}</span></p>
      <button type="button" aria-pressed={reveal} onClick={() => setReveal(r => !r)}>{reveal ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}{reveal ? t("Hide answers", "उत्तर छिपाएँ") : t("Show all answers", "सभी उत्तर दिखाएँ")}</button>
      <button type="button" onClick={() => setAnswers({})} disabled={!taken}><RotateCcw size={14} aria-hidden="true" />{t("Retake", "दोबारा दें")}</button>
    </div>
    <ol className={styles.mcqs} start={paged.offset + 1}>{paged.rows.map((m, at) => { const i = paged.offset + at;
      const mine = answers[m.id]; const shown = mine !== undefined || reveal;
      return <li key={m.id} data-result={mine === undefined ? undefined : mine === m.correct ? "right" : "wrong"}>
        <p className={styles.mcqQ}><span>{i + 1}</span>{m.q}{m.from && <small className={own.from}>{m.from}</small>}</p>
        <div className={styles.options} role="group" aria-label={t(`Question ${i + 1} options`, `प्रश्न ${i + 1} के विकल्प`)}>
          {m.options.map((option, n) => { const state = !shown ? undefined : n === m.correct ? "correct" : n === mine ? "wrong" : "rest";
            return <button key={n} type="button" data-state={state} disabled={mine !== undefined} aria-pressed={mine === n} onClick={() => setAnswers(a => ({ ...a, [m.id]: n }))}>
              <kbd aria-hidden="true">{LETTERS[n]}</kbd><span>{option}</span>
              {state === "correct" && <CheckCircle2 size={16} aria-label={t("Correct answer", "सही उत्तर")} />}{state === "wrong" && <XCircle size={16} aria-label={t("Your answer", "आपका उत्तर")} />}
            </button>; })}
        </div>
        {shown && <div className={styles.why}>
          <p className={styles.whyHead}><b>{mine === m.correct ? t("Correct.", "सही।") : t(`The answer is ${LETTERS[m.correct]}.`, `सही उत्तर ${LETTERS[m.correct]} है।`)}</b></p>
          <ul className={styles.pointList}><li data-kind="answer"><b>{t("Answer", "उत्तर")}:</b> {LETTERS[m.correct]}. {m.options[m.correct]}</li><li>{m.why}</li></ul>
        </div>}
      </li>;
    })}</ol>
    {paged.pages > 1 && <PillPager className={styles.listPager} page={paged.page} pages={paged.pages} total={paged.total} perPage={Q_PAGE} label={t("Quiz", "क्विज़")} noun={t("page", "पृष्ठ")} of={t("of", "में से")} compact
      onPage={next => { paged.setPage(next); document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" }); }} />}
  </div>;
}

/** The topic's own good practice and pitfalls, then the technology's essentials. */
function Takeaways({ topic, techName, profile }: { topic: TechTopic; techName: string; profile: TechProfile | null }) {
  const { t } = useT();
  const essentials = profile?.takeaways ?? [];
  return <div className={own.takeaways}>
    {topic.tips.length > 0 && <div className={own.takeGroup}>
      <h4><CircleHelp size={14} aria-hidden="true" />{t("From this topic: pitfalls and good practice", "इस विषय से: गलतियाँ और अच्छे तरीके")}</h4>
      <ul>{topic.tips.map((tip, i) => <li key={`${i}:${tip}`}><Check size={14} aria-hidden="true" />{tip}</li>)}</ul>
    </div>}
    {essentials.length > 0 && <div className={own.takeGroup} data-kind="tech">
      <h4><Award size={14} aria-hidden="true" />{t(`${techName} essentials`, `${techName} की ज़रूरी बातें`)}</h4>
      <ul>{essentials.map((x, i) => <li key={`${i}:${x}`}><Check size={14} aria-hidden="true" />{x}</li>)}</ul>
    </div>}
    {!topic.tips.length && !essentials.length && <p className={styles.note}>{t("The worth-remembering points above are this topic's takeaways.", "ऊपर याद रखने योग्य बिंदु ही इस विषय की मुख्य सीख हैं।")}</p>}
  </div>;
}

type Kind = "subjective" | "objective";
type Scope = "topic" | "all";
/**
 * The question bank: subjective questions with model answers, or objective questions with options and answers, from
 * this topic or from every open topic of the technology (most asked first). Ten a page.
 */
function Bank({ topic, all, techName }: { topic: TechTopic; all: TechTopic[]; techName: string }) {
  const { t } = useT();
  const [kind, setKind] = useState<Kind>("subjective");
  const [scope, setScope] = useState<Scope>("all");
  const pool = useMemo(() => scope === "topic" ? [topic] : all.filter(x => !x.locked).sort((a, b) => b.stars - a.stars || ASKED_RANK[b.asked] - ASKED_RANK[a.asked]), [scope, topic, all]);
  const subjective = useMemo(() => pool.flatMap(x => x.interview.map(q => ({ ...q, from: scope === "all" ? x.title : undefined }))), [pool, scope]);
  const objective = useMemo<Mcq[]>(() => pool.flatMap(x => x.mcqs.map(m => ({ ...m, from: scope === "all" ? x.title : undefined }))), [pool, scope]);
  const lockedCount = all.filter(x => x.locked).length;
  return <div className={own.bank}>
    <div className={own.bankBar}>
      <div className={styles.segment} role="group" aria-label={t("Question type", "प्रश्न का प्रकार")}>
        <button type="button" aria-pressed={kind === "subjective"} onClick={() => setKind("subjective")}><NotebookPen size={14} aria-hidden="true" />{t("Subjective", "विषयात्मक")}<small className={own.tally}>{subjective.length}</small></button>
        <button type="button" aria-pressed={kind === "objective"} onClick={() => setKind("objective")}><ListChecks size={14} aria-hidden="true" />{t("Objective", "वस्तुनिष्ठ")}<small className={own.tally}>{objective.length}</small></button>
      </div>
      <div className={styles.segment} role="group" aria-label={t("Questions from", "प्रश्न कहाँ से")}>
        <button type="button" aria-pressed={scope === "topic"} onClick={() => setScope("topic")}>{t("This topic", "यह विषय")}</button>
        <button type="button" aria-pressed={scope === "all"} onClick={() => setScope("all")}>{t(`All of ${techName}`, `पूरा ${techName}`)}</button>
      </div>
    </div>
    {scope === "all" && lockedCount > 0 && <p className={styles.note}>{t(`Questions from the ${lockedCount} locked topics join the bank with a subscription.`, `लॉक किए गए ${lockedCount} विषयों के प्रश्न सदस्यता लेने पर जुड़ेंगे।`)}</p>}
    {kind === "subjective" ? <Subjective key={`${scope}:${topic.id}`} rows={subjective} /> : <Quiz key={`${scope}:${topic.id}`} mcqs={objective} anchor="tn-bank" />}
  </div>;
}

function Subjective({ rows }: { rows: (TechTopic["interview"][number] & { from?: string })[] }) {
  const { t } = useT();
  const paged = usePaged(rows);
  if (!rows.length) return <p className={styles.note}>{t("No subjective questions here yet.", "यहाँ अभी विषयात्मक प्रश्न नहीं हैं।")}</p>;
  return <div className={styles.questions}>
    {paged.rows.map((q, i) => <InterviewQ key={q.id} q={q} n={paged.offset + i + 1} from={q.from} />)}
    {paged.pages > 1 && <PillPager className={styles.listPager} page={paged.page} pages={paged.pages} total={paged.total} perPage={Q_PAGE} label={t("Questions", "प्रश्न")} noun={t("page", "पृष्ठ")} of={t("of", "में से")} compact
      onPage={next => { paged.setPage(next); document.getElementById("tn-bank")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} />}
  </div>;
}

/**
 * Step by step interview preparation (user request 2026-12-09): the most-asked topics to master first (each opens its
 * notes), the steps in order, and what well-known employers' interview loops tend to focus on.
 */
function Prep({ techId, profile, techName, topics, onOpenTopic }: { techId: string; profile: TechProfile | null; techName: string; topics: TechTopic[]; onOpenTopic: (title: string) => void }) {
  const { t } = useT();
  const prep = profile?.prep;
  if (!prep) return <p className={styles.note}>{t("The prep guide for this technology is on its way.", "इस तकनीक की तैयारी गाइड जल्द आएगी।")}</p>;
  return <div className={own.prep}>
    <div className={own.prepFocus}>
      <p className={own.prepHead}><Target size={14} aria-hidden="true" />{t(`Master these ${techName} topics first`, `पहले ये ${techName} विषय पक्के करें`)}</p>
      <ol>{prep.focus.map((title, i) => <li key={title}><button type="button" onClick={() => onOpenTopic(title)}><span aria-hidden="true">{i + 1}</span>{title}</button></li>)}</ol>
    </div>
    <Walkthroughs techId={techId} techName={techName} topics={topics} />
    <div className={own.prepCompanies}>
      <p className={own.prepHead}><Route size={14} aria-hidden="true" />{t("What top companies' interviews focus on", "शीर्ष कंपनियों के इंटरव्यू किस पर ध्यान देते हैं")}</p>
      <ul>{prep.companies.map(c => <li key={c.name}><b>{c.name}</b><span>{c.focus}</span></li>)}</ul>
      <p className={styles.note}>{t("General patterns from publicly known interview formats; every company's loop varies by team, level and year.", "सार्वजनिक रूप से ज्ञात इंटरव्यू प्रारूपों के सामान्य पैटर्न; हर कंपनी की प्रक्रिया टीम, स्तर और वर्ष के अनुसार बदलती है।")}</p>
    </div>
  </div>;
}

/**
 * Interview code walkthroughs (user request 2026-12-09, replacing the prep step cards): a typical interview task for
 * the technology in a light Apple-style editor, every line beside its explanation. Loaded on demand. Pointing at or
 * focusing a line highlights it; the switch hides the notes to practise explaining the code yourself.
 */
function Walkthroughs({ techId, techName, topics }: { techId: string; techName: string; topics: TechTopic[] }) {
  const { t } = useT();
  type Loaded = { walks: Walkthrough[]; build: typeof import("@/lib/tech-notes/walk-projects").walkProjects | null };
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  useEffect(() => {
    let live = true;
    Promise.all([import("@/lib/tech-notes/walkthroughs"), import("@/lib/tech-notes/walk-projects")]).then(
      ([w, p]) => { if (live) setLoaded({ walks: w.walkthroughsFor(techId), build: p.walkProjects }); },
      () => { if (live) setLoaded({ walks: [], build: null }); });
    return () => { live = false; };
  }, [techId]);
  const projects = useMemo(() => loaded?.build ? loaded.walks.map(walk => loaded.build!(techId, techName, walk, topics)) : [], [loaded, techId, techName, topics]);
  if (loaded === null) return <p className={styles.note} aria-busy="true">{t("Loading code walkthroughs…", "कोड वॉकथ्रू लोड हो रहे हैं…")}</p>;
  if (!loaded.walks.length) return null;
  return <div className={own.walks}>
    <p className={own.prepHead}><Code2 size={14} aria-hidden="true" />{t(`${techName} interview code: Simple, Hard and Complex projects`, `${techName} इंटरव्यू कोड: सरल, कठिन और जटिल प्रोजेक्ट`)}</p>
    {loaded.walks.map((walk, i) => <WalkCard key={walk.title} walk={walk} projects={projects[i] ?? []} />)}
  </div>;
}

const LEVEL_TEXT: Record<WalkLevel, { en: string; hi: string; hintEn: string; hintHi: string }> = {
  simple: { en: "Simple", hi: "सरल", hintEn: "The core idea, runnable", hintHi: "मूल विचार, चलाने योग्य" },
  hard: { en: "Hard", hi: "कठिन", hintEn: "Features working together", hintHi: "कई फ़ीचर एक साथ" },
  complex: { en: "Complex", hi: "जटिल", hintEn: "Production-shaped codebase", hintHi: "प्रोडक्शन जैसा कोडबेस" },
};

/**
 * One interview task as three complete projects (user request 2026-12-10): Simple, Hard and Complex tabs, each opening
 * its codebase in the light Apple-style IDE with a file sidebar and file tabs. The line-by-line explanation of the
 * interview file stays one click away.
 */
function WalkCard({ walk, projects }: { walk: Walkthrough; projects: WalkProject[] }) {
  const { t } = useT();
  const id = useId();
  const [level, setLevel] = useState<WalkLevel>("simple");
  const [picked, setPicked] = useState<Record<WalkLevel, number>>({ simple: 0, hard: 0, complex: 0 });
  const [explain, setExplain] = useState(false);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const current = projects.find(p => p.level === level) ?? projects[0];
  const examples = current?.examples ?? [];
  const index = Math.min(picked[current?.level ?? "simple"], Math.max(0, examples.length - 1));
  const example = examples[index];
  const onTabKey = (event: React.KeyboardEvent, at: number) => {
    const next = event.key === "ArrowRight" ? (at + 1) % projects.length : event.key === "ArrowLeft" ? (at + projects.length - 1) % projects.length : event.key === "Home" ? 0 : event.key === "End" ? projects.length - 1 : null;
    if (next === null) return;
    event.preventDefault(); setLevel(projects[next].level); tabRefs.current[projects[next].level]?.focus();
  };
  const sources = example ? example.files.filter(f => !/(?:^|\/)(?:readme\.md|notes\.md|\.env\.example|requirements\.txt|package\.json|pyproject\.toml|pom\.xml|cargo\.toml|dockerfile)$/i.test(f.path)).length : 0;
  return <article className={own.walk}>
    <header className={own.walkHead}>
      <span className={own.walkBadge} aria-hidden="true"><FileCode2 size={18} /></span>
      <div><h4>{walk.title}</h4><p>{walk.intro}</p></div>
    </header>
    {current && example && <>
      <div className={own.levels} role="tablist" aria-label={t(`${walk.title}: example level`, `${walk.title}: उदाहरण का स्तर`)}>
        {projects.map((p, at) => { const text = LEVEL_TEXT[p.level]; return <button key={p.level} type="button" role="tab" id={`${id}-${p.level}`} aria-controls={`${id}-panel`}
          aria-selected={p.level === level} tabIndex={p.level === level ? 0 : -1} data-level={p.level} className={own.level}
          ref={el => { tabRefs.current[p.level] = el; }} onClick={() => setLevel(p.level)} onKeyDown={event => onTabKey(event, at)}>
          <span className={own.levelDot} aria-hidden="true" /><b>{t(text.en, text.hi)}<span className={own.levelCount}>{p.examples.length}</span></b><small>{t(text.hintEn, text.hintHi)}</small>
        </button>; })}
      </div>
      <div className={own.levelPanel} id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${level}`} data-level={level}>
        {examples.length > 1 && <div className={own.examples} role="group" aria-label={t(`${LEVEL_TEXT[level].en} examples`, `${LEVEL_TEXT[level].hi} उदाहरण`)}>
          {examples.map((ex, at) => <button key={ex.title} type="button" className={own.example} aria-pressed={at === index}
            onClick={() => setPicked(prev => ({ ...prev, [level]: at }))}>
            <span className={own.exampleNo} aria-hidden="true">{at + 1}</span><span className={own.exampleTitle}>{ex.title}</span>
          </button>)}
        </div>}
        <div className={own.levelInfo}>
          <p><b>{t(`Example ${index + 1} of ${examples.length}`, `उदाहरण ${index + 1} / ${examples.length}`)} · {example.title}</b>{example.summary}</p>
          <span className={own.levelMeta}>{t(`${example.files.length} files · ${sources} source`, `${example.files.length} फ़ाइलें · ${sources} सोर्स`)}</span>
        </div>
        <CodeFiles key={`${walk.title}:${level}:${index}`} files={example.files} initialPath={example.entry} skin="apple" annotate={false} label={`${example.title} · ${t(LEVEL_TEXT[level].en, LEVEL_TEXT[level].hi)}`} className={own.ide} />
      </div>
    </>}
    <button type="button" className={own.walkExplainToggle} aria-expanded={explain} onClick={() => setExplain(v => !v)}>
      <ChevronRight size={14} aria-hidden="true" data-open={explain || undefined} />{t(`Explain ${walk.file} line by line`, `${walk.file} को पंक्ति दर पंक्ति समझें`)}
    </button>
    {explain && <WalkLines walk={walk} />}
    <div className={own.walkTakeaway}><span className={own.walkTakeIcon} aria-hidden="true"><Lightbulb size={15} /></span><div><b>{t("Quick help · say this in the interview", "त्वरित सहायता · इंटरव्यू में यह कहें")}</b><p>{walk.takeaway}</p></div></div>
  </article>;
}

function WalkLines({ walk }: { walk: Walkthrough }) {
  const { t } = useT();
  const noted = useMemo(() => walk.lines.flatMap(([, note], i) => note ? [i] : []), [walk]);
  const [line, setLine] = useState(noted[0] ?? 0);
  const [inspector, setInspector] = useState(true);
  const [copied, setCopied] = useState(false);
  const code = useMemo(() => walk.lines.map(([text]) => text).join("\n"), [walk]);
  const tokens = useMemo(() => highlightLines(code, walk.lang), [code, walk.lang]);
  const step = noted.indexOf(line);
  const go = (to: number) => { const i = Math.max(0, Math.min(noted.length - 1, to)); if (noted[i] !== undefined) setLine(noted[i]); };
  const onKey = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowRight") { event.preventDefault(); go(step + 1); }
    if (event.key === "ArrowUp" || event.key === "ArrowLeft") { event.preventDefault(); go(step - 1); }
  };
  const copy = async () => { try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked */ } };
  const lang = walk.file.split(".").pop()?.toUpperCase() ?? "";
  const note = walk.lines[line]?.[1] ?? "";
  return <div className={own.walkIde} data-inspector={inspector || undefined}>
      <div className={own.walkBar}>
        <span className={own.walkLights} aria-hidden="true"><i /><i /><i /></span>
        <span className={own.walkTab}><FileCode2 size={13} aria-hidden="true" />{walk.file}</span>
        <span className={own.walkMeta}>{t(`${noted.length} of ${walk.lines.length} lines explained`, `${walk.lines.length} में से ${noted.length} पंक्तियाँ समझाई गईं`)}</span>
        <button type="button" role="switch" aria-checked={inspector} className={own.walkToggle} onClick={() => setInspector(v => !v)}><PanelRightIcon open={inspector} />{inspector ? t("Hide inspector", "इंस्पेक्टर छिपाएँ") : t("Show inspector", "इंस्पेक्टर दिखाएँ")}</button>
        <button type="button" className={own.walkToggle} onClick={() => void copy()} aria-label={t(`Copy ${walk.file}`, `${walk.file} कॉपी करें`)}>{copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}</button>
      </div>
      <div className={own.walkBody}>
        <ol className={own.walkLines} tabIndex={0} onKeyDown={onKey} aria-label={t(`${walk.file}: choose a line, or use the arrow keys`, `${walk.file}: पंक्ति चुनें, या तीर कुंजियाँ दबाएँ`)}>
          {walk.lines.map(([, lineNote], i) => <li key={i} data-active={line === i || undefined} data-noted={lineNote ? "" : undefined} onClick={() => lineNote && setLine(i)}>
            <span className={own.walkNo} aria-hidden="true">{i + 1}</span>
            <code className={own.walkCode}>{tokens[i]?.map((token, k) => <span key={k} data-token={token.tone || undefined}>{token.text}</span>)}{"\u200b"}</code>
          </li>)}
        </ol>
        {inspector && <aside className={own.walkInspector} aria-label={t("Line explanation", "पंक्ति की व्याख्या")}>
          <p className={own.walkInspHead}><span>{t("Line", "पंक्ति")} {line + 1}</span><small>{t(`${step + 1} of ${noted.length}`, `${noted.length} में से ${step + 1}`)}</small></p>
          <span className={own.walkProgress} aria-hidden="true"><i style={{ width: `${((step + 1) / Math.max(1, noted.length)) * 100}%` }} /></span>
          <pre className={own.walkPeek} aria-hidden="true"><code>{tokens[line]?.map((token, k) => <span key={k} data-token={token.tone || undefined}>{token.text}</span>)}</code></pre>
          <p key={line} className={own.walkExplain} aria-live="polite">{note}</p>
          <div className={own.walkNav}>
            <button type="button" className={own.walkToggle} onClick={() => go(step - 1)} disabled={step <= 0}><ChevronLeft size={14} aria-hidden="true" />{t("Previous", "पिछली")}</button>
            <button type="button" className={own.walkToggle} data-primary="" onClick={() => go(step + 1)} disabled={step >= noted.length - 1}>{t("Next line", "अगली पंक्ति")}<ChevronRight size={14} aria-hidden="true" /></button>
          </div>
          <ol className={own.walkIndex}>{noted.map(i => <li key={i}><button type="button" aria-pressed={line === i} onClick={() => setLine(i)}><b>{i + 1}</b><span>{walk.lines[i][1]}</span></button></li>)}</ol>
        </aside>}
      </div>
      <div className={own.walkStatus} aria-hidden="true"><span>{lang}</span><span>UTF-8</span><span>{t(`Ln ${line + 1}`, `पंक्ति ${line + 1}`)}</span></div>
    </div>;
}

const PanelRightIcon = ({ open }: { open: boolean }) => open ? <PanelLeftOpen size={13} aria-hidden="true" style={{ rotate: "180deg" }} /> : <PanelLeftClose size={13} aria-hidden="true" style={{ rotate: "180deg" }} />;

/**
 * How real organisations use the technology, each with end-to-end implementation steps: named public cases, then
 * industry patterns for big tech, banks, railways, the share market, universities, startups, film and more
 * (user request 2026-12-09), filtered by industry, four to a page.
 */
const CASE_PAGE = 4;
function Cases({ profile, techName }: { profile: TechProfile | null; techName: string }) {
  const { t } = useT();
  const [industry, setIndustry] = useState("all");
  const all = useMemo(() => profile?.cases ?? [], [profile]);
  const industries = useMemo(() => [...new Set(all.map(c => c.industry ?? t("Companies", "कंपनियाँ")))], [all, t]);
  const rows = useMemo(() => industry === "all" ? all : all.filter(c => (c.industry ?? t("Companies", "कंपनियाँ")) === industry), [all, industry, t]);
  const paged = usePaged(rows, CASE_PAGE);
  if (!all.length) return <p className={styles.note}>{t("Use cases for this technology are on their way.", "इस तकनीक के उपयोग जल्द आएँगे।")}</p>;
  const pick = (next: string) => { setIndustry(next); paged.setPage(0); };
  return <div className={own.casesWrap}>
    <div className={own.caseFilter} role="group" aria-label={t("Industry", "उद्योग")}>
      <button type="button" aria-pressed={industry === "all"} onClick={() => pick("all")}>{t("All", "सभी")}<small>{all.length}</small></button>
      {industries.map(name => <button key={name} type="button" aria-pressed={industry === name} onClick={() => pick(name)}>{name}<small>{all.filter(c => (c.industry ?? t("Companies", "कंपनियाँ")) === name).length}</small></button>)}
    </div>
    <div className={own.cases}>
    {paged.rows.map((c, i) => <article key={`${c.org}:${c.title}`} className={own.case} data-kind={c.kind}>
      <header>
        <span className={own.caseOrg}><span className={own.caseNo} aria-hidden="true">{paged.offset + i + 1}</span><Briefcase size={15} aria-hidden="true" />{c.org}</span>
        <em>{c.kind === "public" ? t("Publicly described", "सार्वजनिक रूप से बताया गया") : t("Industry pattern", "उद्योग का सामान्य तरीका")}</em>
      </header>
      <h4>{c.title}</h4>
      <Points text={c.summary} />
      <ul className={own.stack} aria-label={t("Stack", "तकनीकें")}>{c.stack.map(x => <li key={x}>{x}</li>)}</ul>
      <p className={own.stepsHead}><Footprints size={14} aria-hidden="true" />{t("End-to-end implementation", "शुरू से अंत तक कार्यान्वयन")}</p>
      <ol className={own.steps}>{c.steps.map((step, i) => <li key={`${i}:${step}`}><span aria-hidden="true">{i + 1}</span>{step}</li>)}</ol>
    </article>)}
    </div>
    {paged.pages > 1 && <PillPager className={styles.listPager} page={paged.page} pages={paged.pages} total={paged.total} perPage={CASE_PAGE} label={t("Use cases", "उपयोग")} noun={t("page", "पृष्ठ")} of={t("of", "में से")} compact
      onPage={next => { paged.setPage(next); document.getElementById("tn-cases")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} />}
    <p className={styles.note}>{t(`Named cases come from public engineering blogs, talks and case studies about ${techName}; industry patterns show how banks, railways, brokers, universities, studios and startups typically build such a system with it, without naming a company. The steps are a typical implementation, not any organisation's internal code.`,
      `नाम वाले उदाहरण ${techName} के बारे में सार्वजनिक इंजीनियरिंग ब्लॉग, वार्ताओं और केस स्टडी से हैं; उद्योग के तरीके बताते हैं कि बैंक, रेलवे, ब्रोकर, विश्वविद्यालय, स्टूडियो और स्टार्टअप आम तौर पर ऐसा सिस्टम कैसे बनाते हैं, किसी कंपनी का नाम लिए बिना। चरण सामान्य तरीका हैं, किसी संस्था का आंतरिक कोड नहीं।`)}</p>
  </div>;
}

/**
 * Workplace and interview English for this topic: each word with pronunciation audio, meaning, examples, synonyms,
 * antonyms, an idiom and a phrase. The switch shows the Hindi side (meaning, example, idiom meanings); it starts in
 * the dashboard's language.
 */
function Vocabulary({ words }: { words: VocabWord[] }) {
  const { hi: dashboardHi, t } = useT();
  const [hindi, setHindi] = useState(dashboardHi);
  if (!words.length) return <p className={styles.note}>{t("No vocabulary for this topic yet.", "इस विषय की शब्दावली अभी नहीं है।")}</p>;
  return <div className={own.vocab}>
    <div className={own.vocabBar}>
      <p>{hindi ? "कार्यस्थल और इंटरव्यू में सबसे ज़्यादा इस्तेमाल होने वाले अंग्रेज़ी शब्द। सुनने के लिए स्पीकर दबाएँ।" : "English words used most at work and in interviews. Press the speaker to hear them."}</p>
      <button type="button" role="switch" aria-checked={hindi} className={own.langSwitch} onClick={() => setHindi(h => !h)} aria-label={t("Show Hindi", "हिन्दी दिखाएँ")}>
        <Languages size={14} aria-hidden="true" /><span data-on={!hindi || undefined}>English</span><span data-on={hindi || undefined}>हिन्दी</span>
      </button>
    </div>
    <ol className={own.words}>{words.map((w, i) => <li key={w.id} className={own.word} lang="en">
      <header>
        <span className={own.wordNo} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>
        <div><h4><span className={own.srOnly}>{i + 1}. </span>{w.word}</h4><p className={own.say}><span>/{w.say}/</span><em>{w.pos}</em>{hindi && <b lang="hi">{w.hi.word}</b>}</p></div>
        <button type="button" className={own.speak} onClick={() => speak(w.word, 0.8)} aria-label={`Pronounce ${w.word}`} data-tip={hindi ? "उच्चारण सुनें" : "Hear pronunciation"} data-tip-side="bottom"><Volume2 size={16} aria-hidden="true" /></button>
      </header>
      <p className={own.meaning} lang={hindi ? "hi" : "en"}>
        {hindi ? w.hi.meaning : w.meaning}
        {hindi && <button type="button" className={own.speakInline} onClick={() => speakHindi(w.hi.meaning)} aria-label="अर्थ सुनें"><Volume2 size={13} aria-hidden="true" /></button>}
      </p>
      <div className={own.examples}>
        {(hindi ? [w.hi.example] : w.examples).map(ex => <p key={ex} lang={hindi ? "hi" : "en"}><Quote size={13} aria-hidden="true" /><span>{ex}</span>
          <button type="button" className={own.speakInline} onClick={() => hindi ? speakHindi(ex) : speak(ex)} aria-label={hindi ? "उदाहरण सुनें" : "Hear the example"}><Volume2 size={13} aria-hidden="true" /></button></p>)}
      </div>
      <dl className={own.nyms}>
        <div><dt><ArrowRightLeft size={12} aria-hidden="true" />{hindi ? "समानार्थी" : "Synonyms"}</dt><dd>{w.synonyms.map(x => <span key={x}>{x}</span>)}</dd></div>
        <div data-kind="ant"><dt><ArrowRightLeft size={12} aria-hidden="true" />{hindi ? "विलोम" : "Antonyms"}</dt><dd>{w.antonyms.map(x => <span key={x}>{x}</span>)}</dd></div>
      </dl>
      <div className={own.idioms}>
        <p className={own.idiomsHead}>{hindi ? "मुहावरे और वाक्यांश" : "Idioms and phrases"}</p>
        <ul>{w.idioms.map((x, i) => <li key={x.phrase}>
          <button type="button" className={own.speakInline} onClick={() => speak(x.phrase)} aria-label={`${hindi ? "सुनें" : "Hear"}: ${x.phrase}`}><Volume2 size={13} aria-hidden="true" /></button>
          <b>{x.phrase}</b><span lang={hindi ? "hi" : "en"}>{hindi ? w.hi.idioms[i] : x.meaning}</span>
        </li>)}</ul>
      </div>
    </li>)}</ol>
  </div>;
}

type RailProps = { topics: TechTopic[]; units: string[]; flat: boolean; current: string | null; percent: number; doneCount: number; total: number;
  isDone: (id: string) => boolean; isMarked: (id: string) => boolean; onExpand: () => void; onSearch: () => void; onOpen: (id: string) => void };

/**
 * The collapsed sidebar (as Subject Notes): icons only, each named by a tooltip (data-tip, portalled above everything).
 * Expand, progress, search, then every topic as a numbered stop grouped by unit, showing done, open and bookmarked.
 */
function Rail({ topics, units, flat, current, percent, doneCount, total, isDone, isMarked, onExpand, onSearch, onOpen }: RailProps) {
  const { t } = useT();
  const ring = 2 * Math.PI * 15;
  const number = new Map(topics.map((x, i) => [x.id, i + 1]));
  const stop = (x: TechTopic) => { const done = isDone(x.id); const label = `${number.get(x.id)}. ${x.title} · ${"★".repeat(x.stars)}${x.locked ? t(" · locked", " · लॉक") : done ? t(" · done", " · पूरा") : ""}`; return <li key={x.id}>
    <button type="button" className={styles.railChapter} aria-current={x.id === current ? "true" : undefined} data-done={done || undefined} data-locked={x.locked || undefined} data-tip={label} aria-label={label} onClick={() => onOpen(x.id)}>
      {x.locked ? <Lock size={12} aria-hidden="true" /> : done ? <Check size={14} aria-hidden="true" /> : number.get(x.id)}
      {isMarked(x.id) && <i className={styles.railMark} aria-hidden="true" />}
    </button>
  </li>; };
  const summary = t(`${doneCount} of ${total} topics done`, `${total} में से ${doneCount} विषय पूरे`);
  return <div className={styles.rail}>
    <button type="button" className={styles.railTool} aria-controls="tech-notes-syllabus" aria-expanded="false" data-tip={t("Expand sidebar", "साइडबार बड़ा करें")} aria-label={t("Expand sidebar", "साइडबार बड़ा करें")} onClick={onExpand}><PanelLeftOpen size={18} aria-hidden="true" /></button>
    <span className={styles.railRing} role="img" tabIndex={0} data-tip={summary} aria-label={summary}>
      <svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15" /><circle cx="18" cy="18" r="15" style={{ strokeDasharray: ring, strokeDashoffset: ring * (1 - percent / 100) }} /></svg>
      <b aria-hidden="true">{percent}</b>
    </span>
    <button type="button" className={styles.railTool} data-tip={t("Search topics", "विषय खोजें")} aria-label={t("Search topics", "विषय खोजें")} onClick={onSearch}><Search size={18} aria-hidden="true" /></button>
    <ol className={styles.railList} aria-label={t("Topics", "विषय")}>
      {flat ? <li><ol>{topics.map(stop)}</ol></li> : units.filter(unit => topics.some(x => x.unit === unit)).map(unit => <li key={unit}>
        <span className={styles.railUnit} data-tip={unit} aria-hidden="true" />
        <ol>{topics.filter(x => x.unit === unit).map(stop)}</ol>
      </li>)}
    </ol>
  </div>;
}
