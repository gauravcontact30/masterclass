"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "@/components/site-link";
import { Lock, ArrowUpRight, BookOpenText, CheckCircle2, ChevronDown, CircleHelp, ClipboardList, Eye, EyeOff, History, LayoutGrid, Lightbulb, PenLine, ScrollText, SearchX, Star, Timer, type LucideIcon } from "lucide-react";
import { BOARDS, patternOf } from "@/lib/board-exams/boards";
import { loadPack } from "@/lib/board-exams/bank-client";
import { mostImportant, rankAll, type Ranked } from "@/lib/board-exams/importance";
import { inSubject, type Branch, type NoteChapter, type NotesSubject } from "@/lib/board-exams/notes-meta";
import { buildPapers, type Paper, type PaperQuestion } from "@/lib/board-exams/sample-papers";
import { forBoard, type BoardId, type ClassId, type Item, type SubjectId } from "@/lib/board-exams/types";
import { PillPager } from "./pill-pager";
import { SearchFilterChips, SmartSearch, type FilterChip } from "./smart-search";
import { useLanguage } from "./language-provider";
import styles from "./subject-notes.module.css";

/*
 * Papers and practice, on the notes page itself (user request 2026-12-07: "provide all learning contents on the same
 * page"): the same sample papers, mock tests, year-wise practice papers, solved and unsolved questions and most
 * important questions the Board Exams dashboard builds for this board, class and subject (lib/board-exams/sample-papers.ts,
 * importance.ts), opened in place. A search box with suggestions and a clear button, icon filter chips, a "this
 * chapter" scope and ten rows a page. The dashboard link stays for timed tests.
 */
type Kind = "sample" | "year" | "solved" | "unsolved" | "important";
type Row = { id: string; kind: Kind; title: string; ch?: string; marks?: number; stars?: number; paper?: Paper; question?: PaperQuestion };
const PER_PAGE = 10;
const KINDS: { id: Kind; icon: LucideIcon; en: string; hi: string }[] = [
  { id: "sample", icon: ScrollText, en: "Sample papers", hi: "नमूना प्रश्न पत्र" },
  { id: "year", icon: History, en: "Previous years", hi: "पिछले वर्ष" },
  { id: "solved", icon: CheckCircle2, en: "Solved", hi: "हल किए गए" },
  { id: "unsolved", icon: PenLine, en: "Unsolved", hi: "अनहल" },
  { id: "important", icon: Star, en: "Most important", hi: "सबसे महत्वपूर्ण" },
];
const ICON: Record<Kind, LucideIcon> = Object.fromEntries(KINDS.map(k => [k.id, k.icon])) as Record<Kind, LucideIcon>;
/** The dashboard packs a subject's papers come from; Banking and Financial Markets Management have none (their papers come from the notes). */
const PACKS: Record<NotesSubject, SubjectId[]> = { math: ["math"], physics: ["physics"], chemistry: ["organic", "inorganic"], english: ["english"], commerce: ["commerce"],
  accounts: ["commerce"], business: ["commerce"], banking: [], fmm: [] };
/** Branches written only in the notes (Class 11, lib/board-exams/notes-commerce-11): their papers and questions are built from the chapters. */
const NOTES_ONLY: { branch: Branch; en: string; hi: string }[] = [{ branch: "Banking", en: "Banking", hi: "बैंकिंग" }, { branch: "Financial Markets Management", en: "Financial Markets Management", hi: "वित्तीय बाज़ार प्रबंधन" }];
const ORDER: Record<Kind, number> = { sample: 0, year: 1, solved: 2, unsolved: 3, important: 4 };
/** Papers this many to a branch, each with a different share of its questions. */
const BOOK_PAPERS = 3;

const fromItem = (item: Item): PaperQuestion => ({ id: item.id, ch: item.ch, q: item.q, marks: item.marks, stars: item.stars, section: "", steps: item.steps ?? [], answer: item.a, hint: item.hint });
const fromRanked = (row: Ranked): PaperQuestion => row.type === "subjective" ? { ...fromItem(row.item), stars: row.stars }
  : { id: row.id, ch: row.ch, q: row.mcq.q, marks: 1, stars: row.stars, section: "", steps: [], answer: row.mcq.options[row.mcq.correct], hint: row.mcq.why, options: row.mcq.options, correct: row.mcq.correct };

export function PapersLibrary({ board, cls, subject, chapter, book, limited = false, dashboardHref, localize }: {
  board: BoardId; cls: ClassId; subject: NotesSubject; chapter: NoteChapter; book: NoteChapter[];
  /** No membership: only this (free) chapter's questions; whole papers unlock with a subscription. */
  limited?: boolean; dashboardHref: string; localize: <T>(value: T) => T }) {
  const { language } = useLanguage(); const hi = language === "hi";
  const t = (en: string, hindi: string) => hi ? hindi : en;
  const [rows, setRows] = useState<{ key: string; list: Row[] } | null>(null);
  const [query, setQuery] = useState("");
  const [kinds, setKinds] = useState<Kind[]>([]);
  const [onlyChapter, setOnlyChapter] = useState(false);
  const [page, setPage] = useState(0);
  const [open, setOpen] = useState<string | null>(null);
  const key = `${board}-${cls}-${subject}`;

  useEffect(() => {
    let live = true;
    const boardInfo = BOARDS.find(b => b.id === board)!;
    const prefix = board === "icse" ? boardInfo.exams[cls].short : `${boardInfo.code} ${boardInfo.exams[cls].short}`;
    // Without a membership nothing is loaded from the question banks: the free chapter's own questions are listed below.
    Promise.all((limited ? [] : PACKS[subject]).map(async id => {
      const pack = await loadPack(cls, id);
      // Accountancy and Business Studies take their own chapters of the Commerce pack.
      const items = forBoard(pack.items, board).filter(item => inSubject(subject, item.ch)), mcqs = forBoard(pack.mcqs, board).filter(item => inSubject(subject, item.ch));
      const pattern = patternOf(boardInfo, cls, id);
      const ranked = mostImportant(items, mcqs, cls, id);
      const set = buildPapers(rankAll(items, mcqs, cls, id), board, cls, id, marks => Math.max(15, Math.ceil((marks * pattern.minutes) / pattern.marks / 5) * 5), prefix, pattern.marks, ranked);
      // Chemistry has two packs: say which one a paper comes from.
      const tag = (title: string) => PACKS[subject].length > 1 ? `${title} (${id === "organic" ? "Organic" : "Inorganic & Physical"})` : title;
      return [
        ...[...set.sample, ...set.mock].map(paper => ({ id: paper.id, kind: "sample" as const, title: tag(paper.title), marks: paper.marks, paper })),
        ...set.years.map(paper => ({ id: paper.id, kind: "year" as const, title: tag(paper.title), marks: paper.marks, paper })),
        ...items.filter(item => item.kind === "solved" || item.kind === "unsolved").map(item => ({ id: item.id, kind: item.kind as Kind, title: item.q, ch: item.ch, marks: item.marks, stars: item.stars, question: fromItem(item) })),
        ...ranked.filter(row => row.stars >= 4).map(row => ({ id: `imp-${row.id}`, kind: "important" as const, title: row.type === "subjective" ? row.item.q : row.mcq.q, ch: row.ch, marks: row.type === "subjective" ? row.item.marks : 1, stars: row.stars, question: fromRanked(row) })),
      ] satisfies Row[];
    })).then(lists => { if (live) setRows({ key, list: lists.flat() }); }, () => { if (live) setRows({ key, list: [] }); });
    return () => { live = false; };
  }, [board, cls, subject, key, limited]);

  const boardShort = BOARDS.find(b => b.id === board)!.name;
  const fromBook = useMemo(() => limited ? chapterRows(book.filter(c => !c.locked)) : bookRows(book, cls, boardShort, hi), [book, cls, boardShort, hi, limited]);
  const all = useMemo(() => rows?.key === key ? localize([...rows.list, ...fromBook].sort((a, b) => ORDER[a.kind] - ORDER[b.kind])) : null, [rows, key, localize, fromBook]);
  const sameChapter = (row: Row) => !!row.ch && (row.ch.toLowerCase() === chapter.title.toLowerCase() || chapter.id.toLowerCase().endsWith(`:${row.ch.toLowerCase()}`));
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const scoped = (all ?? []).filter(row => limited ? !row.paper && sameChapter(row) : !onlyChapter || sameChapter(row));
  const visible = scoped.filter(row => (!kinds.length || kinds.includes(row.kind)) && terms.every(term => `${row.title} ${row.ch ?? ""} ${row.question?.answer ?? ""}`.toLowerCase().includes(term)));
  const pages = Math.max(1, Math.ceil(visible.length / PER_PAGE));
  const at = Math.min(page, pages - 1);
  const shown = visible.slice(at * PER_PAGE, (at + 1) * PER_PAGE);
  const reset = () => { setPage(0); setOpen(null); };
  const suggestions = useMemo(() => {
    const chapters = [...new Set(scoped.map(row => row.ch).filter((ch): ch is string => !!ch))].map(ch => ({ value: ch, detail: t("Chapter", "अध्याय"), icon: BookOpenText }));
    return [...chapters, ...scoped.filter(row => !row.paper).slice(0, 400).map(row => ({ value: row.title.length > 90 ? row.title.slice(0, 90) : row.title, detail: hi ? KINDS.find(k => k.id === row.kind)!.hi : KINDS.find(k => k.id === row.kind)!.en, icon: ICON[row.kind] })),
      ...scoped.filter(row => row.paper).map(row => ({ value: row.title, detail: t("Paper", "प्रश्न पत्र"), icon: ICON[row.kind] }))];
  }, [scoped, hi]); // eslint-disable-line react-hooks/exhaustive-deps -- t only reads hi.
  const chips: FilterChip[] = [
    { id: "all", label: t("All", "सभी"), icon: LayoutGrid, count: scoped.length, active: !kinds.length, onToggle: () => { setKinds([]); reset(); } },
    ...KINDS.filter(k => kinds.includes(k.id) || scoped.some(row => row.kind === k.id)).map(k => ({ id: k.id, label: hi ? k.hi : k.en, icon: k.icon, count: scoped.filter(row => row.kind === k.id).length, active: kinds.includes(k.id),
      onToggle: () => { setKinds(list => list.includes(k.id) ? list.filter(x => x !== k.id) : [...list, k.id]); reset(); } })),
    ...(limited ? [] : [{ id: "chapter", label: t("This chapter only", "केवल यह अध्याय"), icon: BookOpenText, active: onlyChapter, onToggle: () => { setOnlyChapter(v => !v); reset(); } }]),
  ];
  const kindName = (kind: Kind) => { const k = KINDS.find(x => x.id === kind)!; return hi ? k.hi : k.en; };
  const marksOf = (n: number) => hi ? `${n} अंक` : `${n} ${n === 1 ? "mark" : "marks"}`;

  return <div className={styles.library}>
    <div className={styles.libraryBar}>
      <SmartSearch value={query} onValueChange={value => { setQuery(value); reset(); }} suggestions={suggestions} icon historyKey="subject-notes-papers" className={styles.searchInput}
        placeholder={t("Search papers, questions and chapters", "प्रश्न पत्र, प्रश्न और अध्याय खोजें")} aria-label={t("Search papers, questions and chapters", "प्रश्न पत्र, प्रश्न और अध्याय खोजें")}
        wrapperClassName={styles.librarySearch} filters={<SearchFilterChips chips={chips} label={t("Show", "दिखाएँ")} className={styles.libraryChips} />} />
    </div>
    {!all ? <div className={styles.librarySkeleton} aria-label={t("Loading papers", "प्रश्न पत्र लोड हो रहे हैं")}>{Array.from({ length: 4 }, (_, i) => <span key={i} />)}</div>
      : !visible.length ? <div className={styles.libraryEmpty}><SearchX size={22} aria-hidden="true" /><p><b>{t("Nothing matches these filters.", "इन फ़िल्टरों से कुछ नहीं मिला।")}</b>{t(" Clear the search or turn a filter off.", " खोज साफ़ करें या कोई फ़िल्टर हटाएँ।")}</p>
        <button type="button" onClick={() => { setQuery(""); setKinds([]); setOnlyChapter(false); reset(); }}>{t("Clear search and filters", "खोज और फ़िल्टर साफ़ करें")}</button></div>
      : <ol id="notes-library-rows" className={styles.libraryRows} start={at * PER_PAGE + 1}>
        {shown.map(row => { const Icon = ICON[row.kind]; const isOpen = open === row.id; return <li key={row.id} data-kind={row.kind} data-open={isOpen || undefined}>
          <button type="button" className={styles.libraryRow} aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : row.id)}>
            <span className={styles.libraryIcon} aria-hidden="true"><Icon size={16} /></span>
            <span className={styles.libraryText}>
              <b>{row.title}</b>
              <small>
                <em>{kindName(row.kind)}</em>
                {row.ch && <span>{row.ch}</span>}
                {row.marks !== undefined && <span>{marksOf(row.marks)}</span>}
                {row.paper && <span><Timer size={12} aria-hidden="true" />{t(`${row.paper.minutes} min · ${row.paper.questions.length} questions`, `${row.paper.minutes} मिनट · ${row.paper.questions.length} प्रश्न`)}</span>}
                {row.stars && <span className={styles.libraryStars} aria-label={t(`${row.stars} of 5 stars`, `5 में से ${row.stars} सितारे`)}>{"★".repeat(row.stars)}</span>}
              </small>
            </span>
            <span className={styles.libraryOpen}>{row.paper ? (isOpen ? t("Close paper", "पत्र बंद करें") : t("Open paper", "पत्र खोलें")) : (isOpen ? t("Hide answer", "उत्तर छिपाएँ") : t("Show answer", "उत्तर देखें"))}<ChevronDown size={15} aria-hidden="true" /></span>
          </button>
          {isOpen && (row.paper ? <PaperView paper={row.paper} marksOf={marksOf} t={t} /> : row.question && <Answer q={row.question} t={t} />)}
        </li>; })}
      </ol>}
    {all && visible.length > 0 && <PillPager className={styles.libraryPager} page={at} pages={pages} total={visible.length} perPage={PER_PAGE} onPage={next => { setPage(next); setOpen(null); document.getElementById("notes-papers")?.scrollIntoView({ block: "start", behavior: "smooth" }); }}
      label={t("Papers and questions", "प्रश्न पत्र और प्रश्न")} noun={t("page", "पृष्ठ")} compact of={t("of", "में से")} controls="notes-library-rows" always />}
    {limited && <p className={styles.libraryNote}><Lock size={14} aria-hidden="true" />{t("Sample papers, previous years and the other chapters' questions unlock with a subscription.", "नमूना प्रश्न पत्र, पिछले वर्ष और बाकी अध्यायों के प्रश्न सदस्यता लेने पर खुलेंगे।")}</p>}
    {!limited && PACKS[subject].length > 0 && <p className={styles.libraryNote}><ClipboardList size={14} aria-hidden="true" />{t("Want to sit a paper against the clock? Timed tests open in the Board Exams dashboard.", "घड़ी के साथ प्रश्न पत्र हल करना है? समयबद्ध टेस्ट बोर्ड परीक्षा डैशबोर्ड में खुलते हैं।")}
      <Link href={`${dashboardHref}?board=${board}&class=${cls}&subject=${PACKS[subject][0]}&view=tests`}>{t("Open timed tests", "समयबद्ध टेस्ट खोलें")}<ArrowUpRight size={13} aria-hidden="true" /></Link></p>}
  </div>;
}

/**
 * Papers and questions for the branches written only in the notes (Banking, Financial Markets Management): every board
 * question as a solved question, the five-star ones again as most important, each chapter's own MCQs as practice, and
 * three practice papers a branch (objective, short and long answers), each with a different share of the questions.
 */
const writtenOf = (own: NoteChapter[]): PaperQuestion[] => own.flatMap(c => c.questions.map(q => ({ id: q.id, ch: c.title, q: q.q, marks: q.marks, stars: q.stars as PaperQuestion["stars"], section: "", steps: q.steps, answer: q.answer })));
const objectiveOf = (own: NoteChapter[]): PaperQuestion[] => own.flatMap(c => c.mcqs.filter(m => !m.from).map(m => ({ id: m.id, ch: c.title, q: m.q, marks: 1, section: "", steps: [], answer: m.options[m.correct], hint: m.why, options: m.options, correct: m.correct })));
/** A chapter's own questions as rows: board questions (solved), MCQs (practice) and the five-star ones (most important). */
const questionRows = (written: PaperQuestion[], objective: PaperQuestion[]): Row[] => [
  ...written.map(q => ({ id: `book-${q.id}`, kind: "solved" as const, title: q.q, ch: q.ch, marks: q.marks, stars: q.stars, question: q })),
  ...objective.map(q => ({ id: `book-${q.id}`, kind: "unsolved" as const, title: q.q, ch: q.ch, marks: 1, question: q })),
  ...written.filter(q => q.stars === 5).map(q => ({ id: `book-imp-${q.id}`, kind: "important" as const, title: q.q, ch: q.ch, marks: q.marks, stars: q.stars, question: q }))];
/** The free chapter's questions, for an account without a membership. */
const chapterRows = (chapters: NoteChapter[]): Row[] => questionRows(writtenOf(chapters), objectiveOf(chapters));
function bookRows(chapters: NoteChapter[], cls: ClassId, boardShort: string, hi: boolean): Row[] {
  const rows: Row[] = [];
  for (const { branch, en, hi: hindi } of NOTES_ONLY) {
    const own = chapters.filter(c => c.branch === branch);
    if (!own.length) continue;
    const written = writtenOf(own), objective = objectiveOf(own);
    for (let k = 0; k < BOOK_PAPERS; k++) {
      const share = <Q,>(list: Q[]) => list.filter((_, i) => i % BOOK_PAPERS === k);
      const questions = [...share(objective).slice(0, 16).map(q => ({ ...q, section: "A" })), ...share(written.filter(q => q.marks <= 3)).slice(0, 8).map(q => ({ ...q, section: "B" })),
        ...share(written.filter(q => q.marks > 3)).slice(0, 8).map(q => ({ ...q, section: "C" }))];
      const marks = questions.reduce((sum, q) => sum + q.marks, 0);
      const title = hi ? `${boardShort} कक्षा ${cls} ${hindi}: अभ्यास प्रश्न पत्र ${k + 1}` : `${boardShort} Class ${cls} ${en}: Practice Paper ${k + 1}`;
      const paper: Paper = { id: `book-${branch}-${k}`, kind: "sample", title, marks, minutes: Math.max(30, Math.round(marks * 180 / 80 / 5) * 5), questions,
        sectionNames: hi ? { A: "वस्तुनिष्ठ · प्रत्येक 1 अंक", B: "लघु उत्तरीय", C: "दीर्घ उत्तरीय" } : { A: "Objective · 1 mark each", B: "Short answers", C: "Long answers" } };
      rows.push({ id: paper.id, kind: "sample", title, marks, paper });
    }
    rows.push(...questionRows(written, objective));
  }
  return rows;
}

type T = (en: string, hindi: string) => string;
/** A question's model answer: options with the right one marked (objective), the steps, the answer and the hint. */
function Answer({ q, t }: { q: PaperQuestion; t: T }) {
  return <div className={styles.libraryAnswer}>
    {q.options && <ol className={styles.libraryOptions}>{q.options.map((option, i) => <li key={i} data-right={i === q.correct || undefined}>{option}{i === q.correct && <CheckCircle2 size={14} aria-label={t("Correct answer", "सही उत्तर")} />}</li>)}</ol>}
    {q.steps.length > 0 && <ol className={styles.steps}>{q.steps.map((line, i) => line.startsWith("// ") ? <li key={i} data-note="">{line.slice(3)}</li> : <li key={i}>{line}</li>)}</ol>}
    <p className={styles.final}><CheckCircle2 size={15} aria-hidden="true" /><b>{t("Answer", "उत्तर")}</b>{q.answer}</p>
    {q.hint && <p className={styles.scheme}>{q.options ? <CircleHelp size={14} aria-hidden="true" /> : <Lightbulb size={14} aria-hidden="true" />}<span><b>{q.options ? t("Why:", "क्यों:") : t("Tip:", "सुझाव:")}</b> {q.hint}</span></p>}
  </div>;
}

/** A whole paper, section by section; each question's answer opens on its own. */
function PaperView({ paper, marksOf, t }: { paper: Paper; marksOf: (n: number) => string; t: T }) {
  const [shown, setShown] = useState<Set<string>>(new Set());
  const sections = [...new Set(paper.questions.map(q => q.section))];
  let n = 0;
  return <div className={styles.paperView}>
    <p className={styles.paperMeta}><b>{marksOf(paper.marks)}</b><span>{t(`${paper.minutes} minutes`, `${paper.minutes} मिनट`)}</span><span>{t(`${paper.questions.length} questions`, `${paper.questions.length} प्रश्न`)}</span>{paper.note && <span>{paper.note}</span>}</p>
    {sections.map(section => <section key={section} className={styles.paperSection}>
      <h4>{t(`Section ${section}`, `खंड ${section}`)}{paper.sectionNames?.[section] && <small>{paper.sectionNames[section]}</small>}</h4>
      <ol>{paper.questions.filter(q => q.section === section).map(q => { n++; const open = shown.has(q.id); return <li key={q.id} value={n}>
        <p className={styles.paperQ}><b className={styles.paperNo} aria-hidden="true">Q{n}</b><span>{q.q}</span><em>{marksOf(q.marks)}</em></p>
        {q.options && !open && <ol className={styles.libraryOptions}>{q.options.map((option, i) => <li key={i}>{option}</li>)}</ol>}
        <button type="button" className={styles.reveal} aria-expanded={open} onClick={() => setShown(s => { const next = new Set(s); if (next.has(q.id)) next.delete(q.id); else next.add(q.id); return next; })}>
          {open ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}{open ? t("Hide answer", "उत्तर छिपाएँ") : t("Show answer", "उत्तर देखें")}</button>
        {open && <Answer q={q} t={t} />}
      </li>; })}</ol>
    </section>)}
  </div>;
}
