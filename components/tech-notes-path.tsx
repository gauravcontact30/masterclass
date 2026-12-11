"use client";
import { useMemo, useState } from "react";
import { ArrowRight, Check, CheckCircle2, ChevronDown, ChevronLeft, ChevronRight, Clock, Copy, Flag, GraduationCap, Hammer, Layers, ListChecks, Map as MapIcon, Rocket, Sparkles, Star, Target, TerminalSquare } from "lucide-react";
import type { LearningPath, TechTopic } from "@/lib/tech-notes/meta";
import { highlightLines } from "@/lib/code-highlight";
import { useLanguage } from "./language-provider";
import styles from "./tech-notes-path.module.css";

/*
 * The learning path of a technology in Tech Notes (user request 2026-12-10: "the best learning contents for each
 * technology with structured learning materials, in a more creative and professional way"). One panel above the
 * syllabus with four tabs:
 * - Roadmap: the syllabus units as numbered modules in three stages (Foundations, Core, Advanced), each with its
 *   topics, study time, essentials and this browser's progress, and a button that opens the next topic to study.
 * - Outcomes: what to know before starting and what the learner can do at the end.
 * - Projects: three graded projects that prove the skill.
 * - Cheat sheet: the calls used every day, highlighted, each with a copy button.
 * The roadmap is built from the syllabus, followed by practice milestones beyond the notes; the rest is authored per
 * technology (lib/tech-notes/paths, with more of each tab in paths/extra-*.ts, user request 2026-12-11). Every tab pages
 * through its items. Collapsible, remembered in this browser.
 */
type Tab = "roadmap" | "outcomes" | "projects" | "cheats";
const OPEN_STORE = "mc:tech-notes:path-open";
/** Items per page in each tab. */
/** Every tab shows one row of four cards per page. */
const PAGE_SIZE: Record<Tab, number> = { roadmap: 4, outcomes: 4, projects: 4, cheats: 4 };
const STAGES: [string, string][] = [["Foundations", "बुनियाद"], ["Core skills", "मुख्य कौशल"], ["Advanced", "उन्नत"]];
const PROJECT_LEVEL: [string, string][] = [["Starter", "शुरुआती"], ["Builder", "बिल्डर"], ["Pro", "प्रो"]];
const PROJECT_ICON = [Flag, Hammer, Rocket];

type Props = {
  techName: string; units: string[]; topics: TechTopic[]; path: LearningPath | undefined;
  isDone: (id: string) => boolean; onOpen: (id: string) => void;
};

export function TechNotesPath({ techName, units, topics, path, isDone, onOpen }: Props) {
  const { language } = useLanguage(); const hi = language === "hi";
  const t = (en: string, hindi: string) => hi ? hindi : en;
  const [open, setOpen] = useState(() => { try { return typeof window === "undefined" || localStorage.getItem(OPEN_STORE) !== "0"; } catch { return true; } });
  const [tab, setTab] = useState<Tab>("roadmap");
  const [pages, setPages] = useState<Record<Tab, number>>({ roadmap: 0, outcomes: 0, projects: 0, cheats: 0 });
  const toggle = () => setOpen(v => { try { localStorage.setItem(OPEN_STORE, v ? "0" : "1"); } catch { /* private mode */ } return !v; });

  const modules = useMemo(() => units.map((unit, i) => {
    const list = topics.filter(x => x.unit === unit);
    const done = list.filter(x => isDone(x.id)).length;
    return { unit, n: i + 1, stage: Math.min(2, Math.floor(i * 3 / Math.max(1, units.length))), list, done,
      minutes: list.reduce((sum, x) => sum + x.minutes, 0), essentials: list.filter(x => x.stars === 5).length,
      next: list.find(x => !isDone(x.id)) ?? list[0] };
  }).filter(m => m.list.length), [units, topics, isDone]);
  const total = topics.length, doneAll = topics.filter(x => isDone(x.id)).length;
  const hours = Math.max(1, Math.round(topics.reduce((sum, x) => sum + x.minutes, 0) / 60));
  const next = topics.find(x => !isDone(x.id)) ?? null;
  const percent = total ? Math.round(doneAll / total * 100) : 0;
  // Practice milestones follow the syllabus modules on the roadmap: one Foundations, one Core, the rest Advanced.
  const milestones = (path?.milestones ?? []).map(([title, detail], i) => ({ title, detail, n: modules.length + i + 1, stage: Math.min(2, i) }));
  const stageCount = (stage: number) => modules.filter(m => m.stage === stage).length + milestones.filter(m => m.stage === stage).length;
  const roadmap = [...modules.map(m => ({ kind: "module" as const, ...m })), ...milestones.map(m => ({ kind: "milestone" as const, ...m }))];
  /** The current page of a tab's list, clamped, with where it starts. */
  const pageOf = <T,>(id: Tab, list: T[]) => { const count = Math.max(1, Math.ceil(list.length / PAGE_SIZE[id])); const page = Math.min(pages[id], count - 1); const from = page * PAGE_SIZE[id]; return { items: list.slice(from, from + PAGE_SIZE[id]), from, page, count, total: list.length }; };
  const turn = (id: Tab, page: number) => setPages(current => ({ ...current, [id]: page }));
  const roadmapPage = pageOf("roadmap", roadmap);
  const outcomePage = pageOf("outcomes", path?.outcomes ?? []);
  const projectPage = pageOf("projects", path?.projects ?? []);
  const cheatPage = pageOf("cheats", path?.cheats ?? []);
  const graded = (path?.projects.length ?? 0) > 3;

  const tabs: [Tab, string, typeof MapIcon][] = [["roadmap", t("Roadmap", "रोडमैप"), MapIcon], ["outcomes", t("Outcomes", "परिणाम"), Target], ["projects", t("Projects", "प्रोजेक्ट"), Hammer], ["cheats", t("Cheat sheet", "चीट शीट"), TerminalSquare]];
  const available = tabs.filter(([id]) => id === "roadmap" || path);

  return <section className={styles.path} aria-labelledby="tn-path-title" data-open={open || undefined}>
    <header className={styles.head}>
      <span className={styles.badge} aria-hidden="true"><GraduationCap size={20} /></span>
      <div className={styles.title}>
        <p className={styles.kicker}><Sparkles size={13} aria-hidden="true" />{t("Structured learning path", "व्यवस्थित सीखने का रास्ता")}</p>
        <h2 id="tn-path-title"><span className={styles.titleMain}>{t(`Learn ${techName},`, `${techName} सीखें,`)}</span> <span className={styles.titleSub}>{t("step by step", "कदम दर कदम")}</span></h2>
      </div>
      <ul className={styles.stats} aria-label={t("At a glance", "एक नज़र में")}>
        <li><Layers size={14} aria-hidden="true" /><b>{modules.length}</b><small>{t("modules", "मॉड्यूल")}</small></li>
        <li><ListChecks size={14} aria-hidden="true" /><b>{total}</b><small>{t("topics", "विषय")}</small></li>
        <li><Clock size={14} aria-hidden="true" /><b>~{hours}h</b><small>{t("study", "अध्ययन")}</small></li>
        <li data-progress=""><span className={styles.ring} style={{ ["--p" as string]: percent }} aria-hidden="true" /><b>{percent}%</b><small>{t("done", "पूरा")}</small></li>
      </ul>
      <button type="button" className={styles.collapse} aria-expanded={open} aria-controls="tn-path-body" onClick={toggle}>
        {open ? t("Hide", "छिपाएँ") : t("Show path", "रास्ता दिखाएँ")}<ChevronDown size={15} aria-hidden="true" />
      </button>
    </header>

    {open && <div id="tn-path-body" className={styles.body}>
      {next && <div className={styles.nextUp}>
        <span className={styles.nextIcon} aria-hidden="true"><Target size={16} /></span>
        <p><small>{doneAll ? t("Continue where you left off", "जहाँ छोड़ा था वहीं से") : t("Start here", "यहाँ से शुरू करें")}</small><b>{next.title}</b><span>{next.unit} · {next.minutes} {t("min", "मिनट")}</span></p>
        <button type="button" className={styles.primary} onClick={() => onOpen(next.id)}>{doneAll ? t("Continue", "जारी रखें") : t("Start learning", "सीखना शुरू करें")}<ArrowRight size={15} aria-hidden="true" /></button>
      </div>}

      <div className={styles.tabs} role="tablist" aria-label={t("Learning path", "सीखने का रास्ता")}>
        {available.map(([id, label, Icon]) => <button key={id} type="button" role="tab" id={`tn-path-tab-${id}`} aria-selected={tab === id} aria-controls={`tn-path-panel-${id}`} onClick={() => setTab(id)}><Icon size={14} aria-hidden="true" />{label}</button>)}
      </div>

      {tab === "roadmap" && <div id="tn-path-panel-roadmap" role="tabpanel" aria-labelledby="tn-path-tab-roadmap" className={styles.panel}>
        <ol className={styles.stageKey} aria-label={t("Stages", "चरण")}>
          {STAGES.map(([en, hindi], i) => stageCount(i) > 0 && <li key={en} data-stage={i}><i aria-hidden="true" />{t(en, hindi)}<small>{stageCount(i)}</small></li>)}
        </ol>
        <ol className={styles.modules}>
          {roadmapPage.items.map(item => { if (item.kind === "milestone") return <li key={`ms-${item.title}`} data-stage={item.stage} data-milestone="" style={{ ["--i" as string]: item.n - 1 }}>
            <div className={styles.moduleTop}>
              <span className={styles.moduleNo} aria-hidden="true">{String(item.n).padStart(2, "0")}</span>
              <span className={styles.stageTag}>{t(...STAGES[item.stage])}</span>
            </div>
            <h3>{item.title}</h3>
            <p className={styles.milestoneDetail}>{item.detail}</p>
            <p className={styles.milestoneFoot}><Flag size={12} aria-hidden="true" />{t("Practice milestone · beyond the notes", "अभ्यास पड़ाव · नोट्स से आगे")}</p>
          </li>;
            const m = item; const pct = Math.round(m.done / m.list.length * 100); const state = m.done === m.list.length ? "done" : m.done ? "doing" : "todo"; return <li key={m.unit} data-stage={m.stage} data-state={state} style={{ ["--i" as string]: m.n - 1 }}>
            <div className={styles.moduleTop}>
              <span className={styles.moduleNo} aria-hidden="true">{state === "done" ? <Check size={15} /> : String(m.n).padStart(2, "0")}</span>
              <span className={styles.stageTag}>{t(...STAGES[m.stage])}</span>
            </div>
            <h3>{m.unit}</h3>
            <p className={styles.moduleMeta}>
              <span>{m.list.length} {t(m.list.length === 1 ? "topic" : "topics", "विषय")}</span>
              <span>{m.minutes} {t("min", "मिनट")}</span>
              {m.essentials > 0 && <span className={styles.essential}><Star size={11} aria-hidden="true" />{m.essentials} {t("essential", "ज़रूरी")}</span>}
            </p>
            <ul className={styles.moduleTopics}>{m.list.slice(0, 3).map(x => <li key={x.id} data-done={isDone(x.id) || undefined}>{isDone(x.id) ? <CheckCircle2 size={12} aria-hidden="true" /> : <i aria-hidden="true" />}{x.title}</li>)}
              {m.list.length > 3 && <li className={styles.more}>{t(`+${m.list.length - 3} more`, `+${m.list.length - 3} और`)}</li>}</ul>
            <div className={styles.moduleFoot}>
              <span className={styles.bar} role="progressbar" aria-label={t(`${m.unit}: topics done`, `${m.unit}: पूरे विषय`)} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}><i style={{ width: `${pct}%` }} /></span>
              <button type="button" onClick={() => onOpen(m.next.id)}>{state === "done" ? t("Review", "दोहराएँ") : state === "doing" ? t("Continue", "जारी रखें") : t("Start", "शुरू करें")}<ArrowRight size={13} aria-hidden="true" /><span className={styles.srOnly}>{` ${m.unit}`}</span></button>
            </div>
          </li>; })}
        </ol>
        <Pager label={t("Roadmap pages", "रोडमैप पेज")} {...roadmapPage} size={PAGE_SIZE.roadmap} onPage={page => turn("roadmap", page)} />
      </div>}

      {tab === "outcomes" && path && <div id="tn-path-panel-outcomes" role="tabpanel" aria-labelledby="tn-path-tab-outcomes" className={`${styles.panel} ${styles.outcomes}`}>
        <div className={styles.before}>
          <h3><Flag size={14} aria-hidden="true" />{t("Know this first", "पहले यह जानें")}</h3>
          <ul>{path.prereq.map(x => <li key={x}>{x}</li>)}</ul>
        </div>
        <h3 className={styles.afterHead}><Target size={14} aria-hidden="true" />{t(`By the end, you can`, "अंत तक, आप कर पाएँगे")}</h3>
        <ol className={styles.after} style={{ counterReset: `out ${outcomePage.from}` }}>{outcomePage.items.map((x, i) => <li key={x} style={{ ["--i" as string]: i }}><Target size={16} aria-hidden="true" />{x}</li>)}</ol>
        <Pager label={t("Outcome pages", "परिणाम पेज")} {...outcomePage} size={PAGE_SIZE.outcomes} onPage={page => turn("outcomes", page)} />
      </div>}

      {tab === "projects" && path && <div id="tn-path-panel-projects" role="tabpanel" aria-labelledby="tn-path-tab-projects" className={styles.panel}>
        <ol className={styles.projects}>
          {projectPage.items.map(([title, brief], k) => { const at = projectPage.from + k; const i = graded ? Math.min(2, Math.floor(at / 2)) : Math.min(2, at); const Icon = PROJECT_ICON[i] ?? Hammer; return <li key={title} data-level={i} style={{ ["--i" as string]: i }}>
            <span className={styles.projectIcon} aria-hidden="true"><Icon size={18} /></span>
            <span className={styles.projectLevel}>{String(at + 1).padStart(2, "0")} · {t(...(PROJECT_LEVEL[i] ?? PROJECT_LEVEL[2]))}<span aria-hidden="true">{"●".repeat(i + 1)}{"○".repeat(Math.max(0, 2 - i))}</span></span>
            <h3>{title}</h3>
            <p>{brief}</p>
          </li>; })}
        </ol>
        <Pager label={t("Project pages", "प्रोजेक्ट पेज")} {...projectPage} size={PAGE_SIZE.projects} onPage={page => turn("projects", page)} />
        <p className={styles.hint}>{t("Build them in order: each one uses what the modules before it teach.", "इन्हें क्रम से बनाएँ: हर प्रोजेक्ट पिछले मॉड्यूल की सीख पर बनता है।")}</p>
      </div>}

      {tab === "cheats" && path && <div id="tn-path-panel-cheats" role="tabpanel" aria-labelledby="tn-path-tab-cheats" className={styles.panel}>
        <ol className={styles.cheats} style={{ ["--from" as string]: cheatPage.from }}>{cheatPage.items.map(([code, does]) => <Cheat key={code} code={code} does={does} lang={path.lang} />)}</ol>
        <Pager label={t("Cheat sheet pages", "चीट शीट पेज")} {...cheatPage} size={PAGE_SIZE.cheats} onPage={page => turn("cheats", page)} />
      </div>}
    </div>}
  </section>;
}

/** Previous, numbered and next page buttons with "1–6 of 14"; nothing when everything fits on one page. */
function Pager({ label, page, count, total, from, size, onPage }: { label: string; page: number; count: number; total: number; from: number; size: number; onPage: (page: number) => void }) {
  const { language } = useLanguage(); const hi = language === "hi";
  if (count <= 1) return null;
  const to = Math.min(total, from + size);
  return <nav className={styles.pager} aria-label={label}>
    <span className={styles.pagerCount}>{hi ? `${total} में से ${from + 1}–${to}` : `${from + 1}–${to} of ${total}`}</span>
    <button type="button" onClick={() => onPage(page - 1)} disabled={page === 0} aria-label={hi ? "पिछला पेज" : "Previous page"}><ChevronLeft size={14} aria-hidden="true" /></button>
    {Array.from({ length: count }, (_, i) => <button key={i} type="button" onClick={() => onPage(i)} aria-current={i === page ? "page" : undefined} aria-label={hi ? `पेज ${i + 1}` : `Page ${i + 1}`}>{i + 1}</button>)}
    <button type="button" onClick={() => onPage(page + 1)} disabled={page === count - 1} aria-label={hi ? "अगला पेज" : "Next page"}><ChevronRight size={14} aria-hidden="true" /></button>
  </nav>;
}

function Cheat({ code, does, lang }: { code: string; does: string; lang: LearningPath["lang"] }) {
  const { language } = useLanguage(); const hi = language === "hi";
  const [copied, setCopied] = useState(false);
  const lines = useMemo(() => highlightLines(code, lang), [code, lang]);
  const copy = async () => { try { await navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 1600); } catch { /* clipboard blocked */ } };
  return <li className={styles.cheat}>
    <pre><code>{lines.map((line, i) => <span key={i} className={styles.cheatLine}>{line.map((token, k) => <span key={k} data-token={token.tone || undefined}>{token.text}</span>)}{"\n"}</span>)}</code></pre>
    <p>{does}</p>
    <button type="button" onClick={() => void copy()} aria-label={hi ? `कॉपी करें: ${does}` : `Copy: ${does}`}>{copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}</button>
  </li>;
}
