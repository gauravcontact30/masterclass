"use client";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { Building2, CalendarDays, CheckCircle2, CircleHelp, Clock, Crown, ExternalLink, FileText, Flame, Gift, Info, Languages, ListChecks, ListTree, Lock, MonitorPlay, PencilLine, PlayCircle, Shapes, Zap } from "lucide-react";
import { FilterChips, LabContext, Loading, Locked, Mark, NoMatch, Papers, Problem, QuestionPages, QuickQa, Quiz, SearchBox, Showing, Syllabus, TabBar, Toolbar, useApplied, useLab, useNear, Videos, wordsOf, type Suggestion, type Tab, type TabGroup, type Tr } from "./landing-board-lab";
import { Pager } from "./pager";
import { CATEGORY_ICONS, entryIcon, SECTION_ICONS } from "./exam-lab-icons";
import { courseSyllabus, entrySteps, hasHindiMedium, LAB_CATEGORIES, labSectionsFor, type ExamLabInfo, type ExamLabSummary, type LabEntry, type LabSection } from "@/lib/exam-lab";
import { matchesTerms } from "@/lib/board-lab";
import { hindiSteps, hindiSyllabus } from "@/lib/exam-lab-hindi";
import styles from "./landing-board-lab.module.css";
import own from "./landing-exam-lab.module.css";

/*
 * Exam Labs on the landing page (user request 2026-11-28; lib/exam-lab.ts): thirteen sections built like the Board
 * Exam Lab, from Technologies to BCA & MCA. Each section has a hero, an exam picker (when it holds more than one exam)
 * and the same tab groups: Learn (video lessons and the course syllabus, where an MCB Streams course exists), Practise
 * (sample and year-wise papers, subjective and objective questions, quizzes), Revise (most asked questions, Quick Q&A)
 * and Plan (pattern, marking and official site). The first sample paper of every exam is free; the rest unlock with a
 * membership. Padlocks here are only a hint: the server decides (/api/streams/exam-lab, /api/streams/play).
 * Nothing is fetched until a section is near the screen.
 */
const GROUPS = (hasSyllabus: boolean): TabGroup[] => [
  { en: "Learn", hi: "सीखें", caption: ["Watch and read", "देखें और पढ़ें"], icon: MonitorPlay, tabs: [
    { id: "videos", en: "HD & Ultra HD videos", hi: "HD व अल्ट्रा HD वीडियो", short: ["Videos", "वीडियो"], icon: MonitorPlay },
    ...hasSyllabus ? [{ id: "syllabus" as const, en: "Syllabus & topic notes", hi: "पाठ्यक्रम व टॉपिक नोट्स", short: ["Syllabus", "पाठ्यक्रम"] as [string, string], icon: ListTree }] : []] },
  { en: "Practise", hi: "अभ्यास", caption: ["Test yourself", "स्वयं को परखें"], icon: PencilLine, tabs: [
    { id: "papers", en: "Sample & year-wise papers", hi: "सैंपल व वर्षवार पेपर", short: ["Sample papers", "सैंपल पेपर"], icon: FileText },
    { id: "subjective", en: "Subjective Q&A", hi: "विषयनिष्ठ प्रश्नोत्तर", short: ["Subjective", "विषयनिष्ठ"], icon: PencilLine },
    { id: "objective", en: "Objective Q&A", hi: "वस्तुनिष्ठ प्रश्नोत्तर", short: ["Objective", "वस्तुनिष्ठ"], icon: ListChecks },
    { id: "quiz", en: "Quiz with answers", hi: "उत्तर सहित क्विज़", short: ["Quiz", "क्विज़"], icon: CircleHelp }] },
  { en: "Revise", hi: "दोहराएँ", caption: ["Final-week revision", "अंतिम सप्ताह की दोहराई"], icon: Flame, tabs: [
    { id: "asked", en: "Most asked Q&A", hi: "सबसे ज़्यादा पूछे गए", short: ["Most asked", "सर्वाधिक पूछे"], icon: Flame },
    { id: "quick", en: "Quick Q&A", hi: "त्वरित प्रश्नोत्तर", short: ["Quick Q&A", "त्वरित प्रश्न"], icon: Zap }] },
  { en: "Plan", hi: "योजना", caption: ["Know your exam", "अपनी परीक्षा जानें"], icon: CalendarDays, tabs: [
    { id: "exam", en: "Exam pattern & official site", hi: "परीक्षा पैटर्न व आधिकारिक साइट", short: ["Pattern", "पैटर्न"], icon: CalendarDays }] },
];
/** Tabs anyone may open; every other tab is for members (the server checks). */
const OPEN_TABS = new Set<Tab>(["videos", "syllabus", "papers", "exam"]);
/** The Exam Labs this visitor may see, one section after another: those named in `ids`, in that order, or all. */
export function LandingExamLabs({ tr, india, ids }: { tr: Tr; india: boolean; ids?: readonly string[] }) {
  const sections = labSectionsFor(india);
  const shown = ids ? ids.flatMap(id => sections.filter(section => section.id === id)) : sections;
  if (!shown.length) return null;
  return <div className={own.labs}>{shown.map(section => <LandingExamLab key={section.id} section={section} tr={tr} />)}</div>;
}

/**
 * The language a lab reads in. A lab with its own medium switch (TET) opens in English (user request 2026-12-03),
 * or in Hindi when the site is in Hindi, and switches wholly to Hindi when the visitor picks Hindi; the visitor's
 * own choice is remembered in this browser until they change the site language. Every other lab follows the site.
 */
const MEDIUM_KEY = "mc-lab-medium-";
function useMedium(section: LabSection, siteHindi: boolean) {
  const [chosen, setChosen] = useState<"hi" | "en" | null>(null);
  const [site, setSite] = useState(siteHindi);
  useEffect(() => {
    if (!section.hindiFirst) return;
    // Read after hydration, so the server and first render agree (English); a saved choice then applies.
    try { const saved = localStorage.getItem(MEDIUM_KEY + section.id); if (saved === "hi" || saved === "en") setChosen(saved); } catch {} // eslint-disable-line react-hooks/set-state-in-effect -- a saved choice is only readable after hydration.
  }, [section]);
  // Changing the site language (A / अ) moves the lab with it, replacing the lab's own choice.
  if (site !== siteHindi) {
    setSite(siteHindi);
    setChosen(null);
    try { localStorage.removeItem(MEDIUM_KEY + section.id); } catch {}
  }
  const medium: "hi" | "en" = section.hindiFirst ? chosen ?? (siteHindi ? "hi" : "en") : siteHindi ? "hi" : "en";
  const choose = (next: "hi" | "en") => { setChosen(next); try { localStorage.setItem(MEDIUM_KEY + section.id, next); } catch {} };
  return [medium, choose] as const;
}

export function LandingExamLab({ section, tr: siteTr }: { section: LabSection; tr: Tr }) {
  const anchor = `lab-${section.id}`;
  const [medium, setMedium] = useMedium(section, siteTr("en", "hi") === "hi");
  // A Hindi-first lab speaks its own medium throughout: headings, tabs, filters and messages.
  const tr: Tr = section.hindiFirst ? (en, hi) => medium === "hi" ? hi : en : siteTr;
  const [key, setKey] = useState(section.entries[0].key);
  const entry = section.entries.find(e => e.key === key) ?? section.entries[0];
  const entryName = medium === "hi" && entry.hindi ? entry.hindi[0] : entry.name;
  // In Hindi the course's lessons, chapters and study points read in Hindi too (lib/exam-lab-hindi.ts).
  const steps = useMemo(() => medium === "hi" ? hindiSteps(entrySteps(entry)) : entrySteps(entry), [entry, medium]);
  // CA papers and B.Com / M.Com subjects bring their own chapter-wise syllabus from the server (in the summary);
  // other exams show the syllabus of their MCB Streams course, when they have one.
  const courseEntry = entry.source.kind === "course";
  const videoSyllabus = useMemo(() => medium === "hi" ? hindiSyllabus(courseSyllabus(entry.video)) : courseSyllabus(entry.video), [entry, medium]);
  const hasSyllabus = courseEntry || videoSyllabus.length > 0;
  const [chosen, setChosen] = useState<Tab | null>(null);
  // Opens on the chapter-wise syllabus for CA, B.Com and M.Com, on the videos where the exam has a course, and
  // otherwise on the free sample paper.
  const tab: Tab = chosen === "syllabus" && !hasSyllabus ? "papers" : chosen ?? (courseEntry ? "syllabus" : steps.length ? "videos" : "papers");
  const [jump, setJump] = useState<string | null>(null);
  const [ref, near] = useNear<HTMLDivElement>();
  // Questions, papers and the pattern come in Hindi for government exams read in Hindi medium (lib/server/exam-lab.ts).
  const base = `/api/streams/exam-lab?exam=${encodeURIComponent(entry.key)}${medium === "hi" && hasHindiMedium(entry) ? "&lang=hi" : ""}`;
  const fetched = useLab<ExamLabSummary>(near ? base : null);
  // A reply without the summary's shape (a proxy page, an old deployment) reads as a failed load, never as a crash.
  const valid = !fetched.data || (Array.isArray(fetched.data.papers) && typeof fetched.data.counts === "object" && fetched.data.counts !== null && Boolean(fetched.data.info));
  const summary = valid ? fetched : { data: null, error: "service_error", loading: false };
  const syllabus = courseEntry ? summary.data?.syllabus ?? [] : videoSyllabus;
  const topics = syllabus.reduce((n, c) => n + c.topics.length, 0);
  const groups = useMemo(() => GROUPS(hasSyllabus), [hasSyllabus]);
  const choose = (next: string) => { setKey(next); setJump(null); };
  const count = (id: Tab) => id === "videos" ? steps.length : id === "syllabus" ? topics : id === "exam" ? undefined : id === "papers" ? summary.data?.papers.length : summary.data?.counts[id];
  const questions = summary.data ? summary.data.counts.subjective + summary.data.counts.objective : null;
  const stats: [number | null, string, string][] = [[questions, "questions with answers", "उत्तर सहित प्रश्न"],
    steps.length || !courseEntry ? [steps.length, "video lessons", "वीडियो पाठ"] : [summary.data ? topics : null, "syllabus topics", "पाठ्यक्रम टॉपिक"],
    [summary.data?.papers.length ?? null, "practice papers", "अभ्यास पेपर"], [summary.data?.counts.quick ?? null, "quick Q&A", "त्वरित प्रश्नोत्तर"]];
  const Icon = SECTION_ICONS[section.id];

  return <LabContext.Provider value={{ anchor, scope: "exam" }}>
    <div ref={ref} id={anchor} className={styles.lab} lang={section.hindiFirst ? medium : undefined} style={{ "--accent": section.accent, "--accent-soft": section.soft } as CSSProperties} aria-labelledby={`${anchor}-title`}>
      <header className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.kicker}><Icon size={15} aria-hidden="true" />{tr(...section.kicker)}</p>
          <h3 id={`${anchor}-title`}>{tr(...section.title)}<em>{tr(...section.em)}</em></h3>
          <p className={styles.lede}>{tr(...section.lede)}</p>
          <ul className={styles.perks}>
            {section.hindiFirst && <li><Languages size={14} aria-hidden="true" />{tr("Hindi and English medium", "हिन्दी व अंग्रेज़ी माध्यम")}</li>}
            <li><Gift size={14} aria-hidden="true" />{tr("First sample paper free", "पहला सैंपल पेपर मुफ़्त")}</li>
            {steps.length > 0 && <li><Gift size={14} aria-hidden="true" />{tr("First video free", "पहला वीडियो मुफ़्त")}</li>}
            <li><Info size={14} aria-hidden="true" />{tr("Pattern & official site free", "पैटर्न व आधिकारिक साइट मुफ़्त")}</li>
            <li><Crown size={14} aria-hidden="true" />{tr("Everything else with a membership", "बाकी सब सदस्यता के साथ")}</li>
          </ul>
        </div>
        <div className={styles.heroStats}>
          <p className={styles.heroFor}>{entryName}</p>
          <dl aria-label={entryName}>{stats.map(([value, en, hindi]) => <div key={en}><dt>{tr(en, hindi)}</dt><dd>{value == null ? "…" : value.toLocaleString("en-IN")}</dd></div>)}</dl>
        </div>
      </header>

      {section.hindiFirst && <div className={own.medium}>
        <div className={styles.segment} role="group" aria-label="माध्यम / Medium">
          <Languages size={15} aria-hidden="true" className={styles.segmentIcon} />
          {(["en", "hi"] as const).map(l => <button key={l} type="button" lang={l} aria-pressed={l === medium} onClick={() => setMedium(l)}>{l === "hi" ? "हिन्दी माध्यम" : "English medium"}</button>)}
        </div>
        <p>{medium === "hi" ? "प्रश्न, विकल्प, उत्तर, व्याख्या, सैंपल पेपर, क्विज़ और त्वरित प्रश्नोत्तर हिन्दी में। अंग्रेज़ी में पढ़ने के लिए English medium चुनें।"
          : "Questions, options, answers, explanations, papers, quizzes and quick Q&A in English. Choose हिन्दी माध्यम to read them in Hindi."}</p>
      </div>}

      {section.entries.length > 1 && <EntryPicker section={section} value={entry.key} onChange={choose} tr={tr} />}

      {/* The tabs and panel render once the lab is near the screen (useNear): until then only the header and pickers,
          which carry the text search engines read, so a page of labs hydrates a fraction of its elements on load. */}
      {near ? <>
      <TabBar groups={groups} tab={tab} onTab={setChosen} label={entryName} tr={tr} count={count}
        locked={id => Boolean(summary.data && !summary.data.member && !OPEN_TABS.has(id))} />

      <section id={`${anchor}-panel`} role="tabpanel" aria-labelledby={`${anchor}-tab-${tab}`} className={styles.panel}>
        {tab === "videos" ? <Videos key={`${entry.key}-${jump ?? ""}`} steps={steps} initial={jump} topics={topics} tr={tr} onSyllabus={() => setChosen("syllabus")} onPapers={() => setChosen("papers")} />
          : tab === "syllabus" && courseEntry && !summary.data ? summary.error ? <Problem code={summary.error} tr={tr} /> : <Loading tr={tr} />
          : tab === "syllabus" ? <Syllabus key={entry.key} chapters={syllabus} tr={tr} onWatch={id => { setJump(id); setChosen("videos"); document.getElementById(anchor)?.scrollIntoView({ behavior: "smooth", block: "start" }); }} />
          : summary.error ? <Problem code={summary.error} tr={tr} />
          : !summary.data ? <Loading tr={tr} />
          : tab === "exam" ? <ExamInfo info={summary.data.info} tr={tr} />
          : tab === "papers" ? <Papers key={base} base={base} summary={summary.data} tr={tr} />
          : !summary.data.member ? <Locked summary={summary.data} kind={tab} tr={tr} />
          : tab === "quiz" ? <Quiz key={base} base={base} chapters={summary.data.chapters} tr={tr} />
          : tab === "quick" ? <QuickQa key={base} base={base} topics={summary.data.quickTopics} tr={tr} />
          : tab === "notes" ? null
          : <QuestionPages key={`${base}-${tab}`} base={base} kind={tab} chapters={summary.data.chapters} tr={tr} />}
      </section>
      </> : <div className={styles.deferred} aria-hidden="true" />}
    </div>
  </LabContext.Provider>;
}

/**
 * The exams of a section as cards (user request 2026-11-28). A section with more than ENTRY_TOOLS exams gets the
 * lab's toolbar: a search with suggestions (exams and categories; ↑ ↓ Enter Esc), a clear button, an icon-only filter
 * button (category, video lessons) with a clear-all icon, then ENTRY_PAGE cards per page with a pager. The chosen exam
 * opens on its own page. Each card says what is free: the first sample paper, and the first video where there are videos.
 */
const ENTRY_PAGE = 8, ENTRY_TOOLS = 6;
function EntryPicker({ section, value, onChange, tr }: { section: LabSection; value: string; onChange: (key: string) => void; tr: Tr }) {
  const tools = section.entries.length > ENTRY_TOOLS;
  const noun: [string, string] = section.id === "tech" ? ["technologies", "टेक्नोलॉजी"] : ["exams", "परीक्षाएँ"];
  const search = useApplied(150);
  const [category, setCategory] = useState("all");
  const [video, setVideo] = useState<"all" | "video" | "soon">("all");
  const [page, setPage] = useState(() => Math.max(0, Math.floor(section.entries.findIndex(e => e.key === value) / ENTRY_PAGE)));
  const terms = wordsOf(search.applied);
  const categories = [...new Set(section.entries.map(e => e.category))];
  const withVideo = section.entries.filter(e => e.video).length;
  const filtered = (rows: LabEntry[]) => rows.filter(e => (category === "all" || e.category === category) && (video === "all" || (video === "video") === Boolean(e.video)));
  const matching = filtered(section.entries).filter(e => !terms.length || matchesTerms(`${e.name} ${e.covers} ${tr(...LAB_CATEGORIES[e.category] ?? ["", ""])}`, terms));
  const pages = Math.max(1, Math.ceil(matching.length / ENTRY_PAGE)); const safePage = Math.min(page, pages - 1);
  const shown = tools ? matching.slice(safePage * ENTRY_PAGE, (safePage + 1) * ENTRY_PAGE) : section.entries;
  const active = (category !== "all" ? 1 : 0) + (video !== "all" ? 1 : 0);
  const reset = () => { search.set(""); setCategory("all"); setVideo("all"); setPage(0); };
  // Choosing a suggested exam clears the search and opens the page that holds it.
  const open = (key: string) => {
    onChange(key); search.set("");
    let rows = filtered(section.entries);
    if (!rows.some(e => e.key === key)) { setCategory("all"); setVideo("all"); rows = section.entries; }
    setPage(Math.floor(rows.findIndex(e => e.key === key) / ENTRY_PAGE));
  };
  const draft = wordsOf(search.draft);
  const suggestions: Suggestion[] = draft.length ? [
    ...categories.filter(c => matchesTerms(tr(...LAB_CATEGORIES[c] ?? [c, c]), draft)).slice(0, 2).map(c => ({ id: `cat-${c}`, kind: "chapter" as const, label: tr(...LAB_CATEGORIES[c] ?? [c, c]),
      hint: tr("Filter by this category", "इस श्रेणी से छाँटें"), pick: () => { setCategory(c); search.set(""); setPage(0); } })),
    ...section.entries.filter(e => matchesTerms(`${e.name} ${e.covers}`, draft)).slice(0, 6).map(e => ({ id: `e-${e.key}`, kind: "exam" as const, label: e.name, hint: e.covers, pick: () => open(e.key) })),
  ] : [];
  const categoryOptions = [{ id: "all", label: tr("All", "सभी") }, ...categories.map(c => ({ id: c, label: tr(...LAB_CATEGORIES[c] ?? [c, c]), icon: CATEGORY_ICONS[c] }))];
  return <div className={own.picker}>
    {tools && <Toolbar tr={tr} active={active} onClearAll={reset}
      search={<SearchBox value={search.draft} onChange={next => { search.setDraft(next); setPage(0); }} onSubmit={() => { search.apply(); setPage(0); }} suggestions={suggestions}
        placeholder={tr(`Search ${section.entries.length} ${noun[0]}`, `${section.entries.length} ${noun[1]} खोजें`)} tr={tr} />}
      filters={<>
        {categories.length > 1 && <FilterChips label={tr("Category", "श्रेणी")} icon={Shapes} value={category} onChange={next => { setCategory(next); setPage(0); }} options={categoryOptions} />}
        {withVideo > 0 && withVideo < section.entries.length && <FilterChips label={tr("Video lessons", "वीडियो पाठ")} icon={MonitorPlay} value={video} onChange={next => { setVideo(next); setPage(0); }} options={[
          { id: "all", label: tr("All", "सभी") }, { id: "video", label: tr(`With videos (${withVideo})`, `वीडियो सहित (${withVideo})`), icon: PlayCircle },
          { id: "soon", label: tr(`Videos coming (${section.entries.length - withVideo})`, `वीडियो जल्द (${section.entries.length - withVideo})`), icon: Clock }]} />}
      </>} />}
    {tools && (matching.length ? <div className={own.pickerBar}>
      <Showing from={safePage * ENTRY_PAGE + 1} to={safePage * ENTRY_PAGE + shown.length} total={matching.length} query={search.applied} noun={noun} tr={tr} />
      <span className={own.freeNote}><Gift size={13} aria-hidden="true" />{tr("First sample paper free", "पहला सैंपल पेपर मुफ़्त")}<Lock size={12} aria-hidden="true" />{tr("rest for members", "बाकी सदस्यों के लिए")}</span>
    </div> : <NoMatch onClear={reset} tr={tr} />)}
    {shown.length > 0 && <div className={own.entries} role="group" aria-label={tr(`Choose from ${noun[0]}`, `${noun[1]} में से चुनें`)}>
      {shown.map(e => { const Icon = entryIcon(e); const marked = wordsOf(search.applied);
        return <button key={e.key} type="button" aria-pressed={e.key === value} onClick={() => onChange(e.key)} title={e.covers}>
          <span className={own.entryIcon} aria-hidden="true"><Icon size={21} strokeWidth={1.6} /></span>
          <span className={own.entryText}>
            <b><Mark text={e.name} terms={marked} /></b><small>{e.covers}</small>
            <span className={own.entryTags}>
              <span><Gift size={11} aria-hidden="true" />{tr("Paper 1 free", "पेपर 1 मुफ़्त")}</span>
              {e.video ? <span><MonitorPlay size={11} aria-hidden="true" />{tr("Videos", "वीडियो")}</span> : <span data-muted><FileText size={11} aria-hidden="true" />{tr("Papers & Q&A", "पेपर व प्रश्नोत्तर")}</span>}
            </span>
          </span>
          {e.key === value && <CheckCircle2 size={16} className={own.entryCheck} aria-hidden="true" />}
        </button>; })}
    </div>}
    {tools && pages > 1 && <Pager page={safePage} pages={pages} onPage={setPage} label={tr(`${noun[0]} pages`, `${noun[1]} पृष्ठ`)} />}
  </div>;
}

/** Pattern, marking, who conducts the exam and its official site. Public information, open to everyone. */
function ExamInfo({ info, tr }: { info: ExamLabInfo; tr: Tr }) {
  return <div className={styles.examGrid}>
    <article className={styles.examCard} data-tone="date">
      <p className={styles.examLabel}><FileText size={15} aria-hidden="true" />{tr("Paper pattern", "प्रश्न पत्र का पैटर्न")}</p>
      <b className={styles.examBig}>{info.name}</b>
      <p>{info.pattern}</p>
      <small className={styles.examSource}>{info.covers}</small>
    </article>
    <article className={styles.examCard}>
      <p className={styles.examLabel}><ListChecks size={15} aria-hidden="true" />{info.marking ? tr("Marking", "अंकन") : tr("Interview stage", "इंटरव्यू चरण")}</p>
      {info.marking && <b className={styles.examBig}>{info.marking}</b>}
      <p>{tr("Written and interview practice: ", "लिखित व इंटरव्यू अभ्यास: ")}{info.written}</p>
      <small className={styles.examSource}>{info.note}</small>
    </article>
    {info.body && <article className={styles.examCard}>
      <p className={styles.examLabel}><Building2 size={15} aria-hidden="true" />{tr("Conducted by", "आयोजक")}</p>
      <b className={styles.examBig}>{info.body}</b>
      {info.frequency && <p><CalendarDays size={14} aria-hidden="true" /> {info.frequency}</p>}
      {info.site && <ul className={styles.examLinks}><li><a href={info.site} target="_blank" rel="noopener noreferrer"><b>{info.siteLabel}</b><small>{tr("Official notices, dates and results", "आधिकारिक सूचनाएँ, तिथियाँ व परिणाम")}</small><ExternalLink size={13} aria-hidden="true" /></a></li></ul>}
    </article>}
  </div>;
}
