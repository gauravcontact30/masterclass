"use client";
import { useMemo, useState } from "react";
import { ArrowRight, Check, CheckCircle2, ChevronDown, Clock, Copy, Flag, GraduationCap, Hammer, Layers, ListChecks, Map as MapIcon, Rocket, Sparkles, Star, Target, TerminalSquare } from "lucide-react";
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
 * The roadmap is built from the syllabus; the rest is authored per technology (lib/tech-notes/paths). Collapsible,
 * remembered in this browser.
 */
type Tab = "roadmap" | "outcomes" | "projects" | "cheats";
const OPEN_STORE = "mc:tech-notes:path-open";
/** Modules shown before "Show all". */
const MODULES_SHOWN = 8;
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
  const [all, setAll] = useState(false);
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
  const shown = all ? modules : modules.slice(0, MODULES_SHOWN);

  const tabs: [Tab, string, typeof MapIcon][] = [["roadmap", t("Roadmap", "रोडमैप"), MapIcon], ["outcomes", t("Outcomes", "परिणाम"), Target], ["projects", t("Projects", "प्रोजेक्ट"), Hammer], ["cheats", t("Cheat sheet", "चीट शीट"), TerminalSquare]];
  const available = tabs.filter(([id]) => id === "roadmap" || path);

  return <section className={styles.path} aria-labelledby="tn-path-title" data-open={open || undefined}>
    <header className={styles.head}>
      <span className={styles.badge} aria-hidden="true"><GraduationCap size={20} /></span>
      <div className={styles.title}>
        <p className={styles.kicker}><Sparkles size={13} aria-hidden="true" />{t("Structured learning path", "व्यवस्थित सीखने का रास्ता")}</p>
        <h2 id="tn-path-title">{t(`Learn ${techName}, step by step`, `${techName} सीखें, कदम दर कदम`)}</h2>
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
          {STAGES.map(([en, hindi], i) => modules.some(m => m.stage === i) && <li key={en} data-stage={i}><i aria-hidden="true" />{t(en, hindi)}<small>{modules.filter(m => m.stage === i).length}</small></li>)}
        </ol>
        <ol className={styles.modules}>
          {shown.map(m => { const pct = Math.round(m.done / m.list.length * 100); const state = m.done === m.list.length ? "done" : m.done ? "doing" : "todo"; return <li key={m.unit} data-stage={m.stage} data-state={state} style={{ ["--i" as string]: m.n - 1 }}>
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
        {modules.length > MODULES_SHOWN && <button type="button" className={styles.showAll} aria-expanded={all} onClick={() => setAll(v => !v)}>
          {all ? t("Show fewer modules", "कम मॉड्यूल दिखाएँ") : t(`Show all ${modules.length} modules`, `सभी ${modules.length} मॉड्यूल दिखाएँ`)}<ChevronDown size={14} aria-hidden="true" />
        </button>}
      </div>}

      {tab === "outcomes" && path && <div id="tn-path-panel-outcomes" role="tabpanel" aria-labelledby="tn-path-tab-outcomes" className={`${styles.panel} ${styles.outcomes}`}>
        <div className={styles.before}>
          <h3><Flag size={15} aria-hidden="true" />{t("Know this first", "पहले यह जानें")}</h3>
          <ul>{path.prereq.map(x => <li key={x}>{x}</li>)}</ul>
        </div>
        <div className={styles.after}>
          <h3><Target size={15} aria-hidden="true" />{t(`By the end, you can`, "अंत तक, आप कर पाएँगे")}</h3>
          <ol>{path.outcomes.map((x, i) => <li key={x} style={{ ["--i" as string]: i }}>{x}</li>)}</ol>
        </div>
      </div>}

      {tab === "projects" && path && <div id="tn-path-panel-projects" role="tabpanel" aria-labelledby="tn-path-tab-projects" className={styles.panel}>
        <ol className={styles.projects}>
          {path.projects.map(([title, brief], i) => { const Icon = PROJECT_ICON[i] ?? Hammer; return <li key={title} data-level={i} style={{ ["--i" as string]: i }}>
            <span className={styles.projectIcon} aria-hidden="true"><Icon size={18} /></span>
            <span className={styles.projectLevel}>{t(...(PROJECT_LEVEL[i] ?? PROJECT_LEVEL[2]))}<span aria-hidden="true">{"●".repeat(i + 1)}{"○".repeat(Math.max(0, 2 - i))}</span></span>
            <h3>{title}</h3>
            <p>{brief}</p>
          </li>; })}
        </ol>
        <p className={styles.hint}>{t("Build them in order: each one uses what the modules before it teach.", "इन्हें क्रम से बनाएँ: हर प्रोजेक्ट पिछले मॉड्यूल की सीख पर बनता है।")}</p>
      </div>}

      {tab === "cheats" && path && <div id="tn-path-panel-cheats" role="tabpanel" aria-labelledby="tn-path-tab-cheats" className={styles.panel}>
        <ol className={styles.cheats}>{path.cheats.map(([code, does]) => <Cheat key={code} code={code} does={does} lang={path.lang} />)}</ol>
      </div>}
    </div>}
  </section>;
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
