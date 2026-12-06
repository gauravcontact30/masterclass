"use client";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ArrowLeft, ArrowRight, BookOpen, Check, ChevronRight, Copy, FileCode2, Folder, FolderOpen, Gauge, Library, ListChecks, PanelLeft } from "lucide-react";
import { DSA_GROUPS, DSA_LANGUAGES, DSA_TOPICS, type DsaLanguage, type DsaTopic } from "@/lib/dsa-topics";
import { highlightDsa } from "@/lib/dsa-highlight";
import styles from "./landing-dsa-topics.module.css";

const PROGRAMS = DSA_TOPICS.reduce((sum, topic) => sum + DSA_LANGUAGES.reduce((n, lang) => n + topic.code[lang.id].length, 0), 0);

const EXT: Record<DsaLanguage, string> = { cpp: "cpp", java: "java", python: "py" };
const RUNTIME: Record<DsaLanguage, string> = { cpp: "C++17 · GCC", java: "Java 17+", python: "Python 3" };

/** A program's file name: Java's public class names it, and C++ and Python use the same name in snake_case. */
export function dsaFileName(topic: DsaTopic, lang: DsaLanguage, i: number) {
  const base = topic.code.java[i]?.code.match(/public class (\w+)/)?.[1] ?? `${topic.id.replace(/-/g, "_")}_${i + 1}`;
  return lang === "java" ? `${base}.java` : `${base.replace(/([a-z\d])([A-Z])/g, "$1_$2").toLowerCase()}.${EXT[lang]}`;
}

function CopyButton({ text, label }: Readonly<{ text: string; label: string }>) {
  const [done, setDone] = useState(false);
  useEffect(() => { if (!done) return; const timer = setTimeout(() => setDone(false), 1600); return () => clearTimeout(timer); }, [done]);
  return <button type="button" className={styles.copy} data-done={done || undefined} aria-label={done ? "Copied" : label} title={done ? "Copied" : label}
    onClick={() => { void navigator.clipboard?.writeText(text).then(() => setDone(true), () => {}); }}>
    {done ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}<span>{done ? "Copied" : "Copy"}</span>
  </button>;
}

/** A program, highlighted and numbered line by line. The numbers are drawn by CSS, so a copy or selection leaves them out. */
function Program({ code, lang, label }: Readonly<{ code: string; lang: DsaLanguage; label: string }>) {
  const lines = useMemo(() => highlightDsa(code, lang), [code, lang]);
  return <pre tabIndex={0} aria-label={label}><code>{lines.map((tokens, i) => <span key={i} className={styles.line}>
    {tokens.map((token, j) => token.kind === "plain" ? token.text : <span key={j} className={styles[token.kind]}>{token.text}</span>)}
  </span>)}</code></pre>;
}

/**
 * The DSA field guide's "C++ · Java · Python" tab (user request 2026-12-06): the 16 core DSA topics in five groups, each
 * with its key points, what its operations cost, the standard-library APIs to use and complete programs in C++, Java
 * and Python. The language chosen stays chosen from topic to topic. The code sits in a light, Mac-style editor window
 * (user request 2026-12-06): a project explorer with a folder per language, one tab per file, a breadcrumb and a status
 * bar. Loaded only when the tab is opened.
 */
export function LandingDsaTopics() {
  const base = useId();
  const [topicId, setTopicId] = useState(DSA_TOPICS[0].id);
  const [lang, setLang] = useState<DsaLanguage>("cpp");
  const langRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const headRef = useRef<HTMLHeadingElement>(null);
  const index = Math.max(0, DSA_TOPICS.findIndex(topic => topic.id === topicId));
  const topic = DSA_TOPICS[index];
  const prev = DSA_TOPICS[index - 1], next = DSA_TOPICS[index + 1];
  const language = DSA_LANGUAGES.find(item => item.id === lang) ?? DSA_LANGUAGES[0];
  const [file, setFile] = useState(0);
  const [explorer, setExplorer] = useState(true);
  const fileRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const fileIndex = Math.min(file, topic.code[lang].length - 1);
  const snippet = topic.code[lang][fileIndex];
  const fileName = dsaFileName(topic, lang, fileIndex);
  const lineCount = snippet.code.split("\n").length;

  const open = (id: string, focus = false) => { setTopicId(id); setFile(0); if (focus) requestAnimationFrame(() => headRef.current?.focus()); };
  const moveLang = (event: KeyboardEvent) => {
    const at = DSA_LANGUAGES.findIndex(item => item.id === lang);
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    const to = event.key === "Home" ? DSA_LANGUAGES[0] : event.key === "End" ? DSA_LANGUAGES.at(-1) : step ? DSA_LANGUAGES[(at + step + DSA_LANGUAGES.length) % DSA_LANGUAGES.length] : undefined;
    if (!to) return;
    event.preventDefault(); setLang(to.id); langRefs.current[to.id]?.focus();
  };
  const moveFile = (event: KeyboardEvent) => {
    const count = topic.code[lang].length;
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    const to = event.key === "Home" ? 0 : event.key === "End" ? count - 1 : step ? (fileIndex + step + count) % count : -1;
    if (to < 0) return;
    event.preventDefault(); setFile(to); fileRefs.current[to]?.focus();
  };

  return <div className={styles.dsa}>
    <p className={styles.lede}><BookOpen size={15} aria-hidden="true" />
      <span>{DSA_TOPICS.length} core topics in {DSA_GROUPS.length} groups, from Big O to dynamic programming: {PROGRAMS} complete programs, each in C++, Java and Python.</span>
    </p>

    <div className={styles.layout}>
      <nav className={styles.rail} aria-label="DSA topics">
        <label className={styles.picker}>
          <span>Topic</span>
          <select value={topic.id} onChange={event => open(event.target.value)}>
            {DSA_GROUPS.map((group, g) => <optgroup key={group} label={`${g + 1}. ${group}`}>
              {DSA_TOPICS.filter(item => item.group === group).map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
            </optgroup>)}
          </select>
        </label>
        <ol className={styles.groups}>
          {DSA_GROUPS.map((group, g) => <li key={group}>
            <p className={styles.group}><span aria-hidden="true">{g + 1}</span>{group}</p>
            <ul>{DSA_TOPICS.filter(item => item.group === group).map(item => <li key={item.id}>
              <button type="button" aria-current={item.id === topic.id ? "true" : undefined} onClick={() => open(item.id, true)}>{item.title}</button>
            </li>)}</ul>
          </li>)}
        </ol>
      </nav>

      <article className={styles.topic} aria-labelledby={`${base}-title`}>
        <header className={styles.head}>
          <p className={styles.kicker}>{DSA_GROUPS.indexOf(topic.group as (typeof DSA_GROUPS)[number]) + 1}. {topic.group} · Topic {index + 1} of {DSA_TOPICS.length}</p>
          <h3 id={`${base}-title`} ref={headRef} tabIndex={-1}>{topic.title}</h3>
          <p>{topic.summary}</p>
        </header>

        <div className={styles.facts}>
          <section aria-label="Key points">
            <p className={styles.label}><ListChecks size={14} aria-hidden="true" />Key points</p>
            <ul className={styles.points}>{topic.points.map(point => <li key={point}>{point}</li>)}</ul>
          </section>
          <section aria-label="What it costs">
            <p className={styles.label}><Gauge size={14} aria-hidden="true" />What it costs</p>
            <table className={styles.costs}>
              <thead><tr><th scope="col">Operation</th><th scope="col">Time / space</th></tr></thead>
              <tbody>{topic.costs.map(([operation, cost]) => <tr key={operation}><th scope="row">{operation}</th><td>{cost}</td></tr>)}</tbody>
            </table>
          </section>
        </div>

        <div className={styles.code}>
          <div className={styles.langs} role="tablist" aria-label="Programming language" onKeyDown={moveLang}>
            {DSA_LANGUAGES.map(item => <button key={item.id} ref={node => { langRefs.current[item.id] = node; }} type="button" role="tab" id={`${base}-${item.id}`} data-lang={item.id}
              aria-selected={item.id === lang} aria-controls={item.id === lang ? `${base}-code` : undefined} tabIndex={item.id === lang ? 0 : -1} onClick={() => setLang(item.id)}>
              {item.label}
            </button>)}
          </div>
          <div id={`${base}-code`} role="tabpanel" aria-labelledby={`${base}-${lang}`} className={styles.panel}>
            <p className={styles.apis}><Library size={14} aria-hidden="true" /><span>{language.lib}:</span>
              {topic.apis[lang].map(api => <code key={api}>{api}</code>)}
            </p>
            <section className={styles.ide} data-explorer={explorer ? "open" : "closed"} aria-label={`${language.label} code editor`}>
              <div className={styles.titlebar}>
                <span className={styles.lights}><span aria-hidden="true"><i /><i /><i /></span>
                  <button type="button" className={styles.sidebar} aria-expanded={explorer} aria-controls={`${base}-explorer`} title={explorer ? "Hide the file explorer" : "Show the file explorer"}
                    onClick={() => setExplorer(value => !value)}><PanelLeft size={15} aria-hidden="true" /><span className={styles.sr}>File explorer</span></button>
                </span>
                <p className={styles.wintitle}><FileCode2 size={13} aria-hidden="true" /><span>{fileName}</span><span className={styles.dim}>— {topic.id}</span></p>
                <CopyButton text={snippet.code} label={`Copy the ${language.label} program: ${snippet.title}`} />
              </div>
              <div className={styles.workspace}>
                <nav id={`${base}-explorer`} className={styles.explorer} aria-label="Project files">
                  <p className={styles.explorerHead}>Explorer</p>
                  <p className={styles.folder}><FolderOpen size={14} aria-hidden="true" />{topic.id}</p>
                  <ul>{DSA_LANGUAGES.map(item => <li key={item.id}>
                    <p className={styles.folder} data-sub>{item.id === lang ? <FolderOpen size={14} aria-hidden="true" /> : <Folder size={14} aria-hidden="true" />}{item.id}</p>
                    <ul>{topic.code[item.id].map((s, i) => {
                      const name = dsaFileName(topic, item.id, i), on = item.id === lang && i === fileIndex;
                      return <li key={name}><button type="button" data-lang={item.id} aria-current={on ? "true" : undefined} title={s.title}
                        onClick={() => { setLang(item.id); setFile(i); }}><FileCode2 size={13} aria-hidden="true" />{name}</button></li>;
                    })}</ul>
                  </li>)}</ul>
                </nav>
                <div className={styles.editor}>
                  <div className={styles.filetabs} role="tablist" aria-label="Files" onKeyDown={moveFile}>
                    {topic.code[lang].map((s, i) => {
                      const name = dsaFileName(topic, lang, i);
                      return <button key={name} ref={node => { fileRefs.current[i] = node; }} type="button" role="tab" id={`${base}-file-${i}`} data-lang={lang}
                        aria-selected={i === fileIndex} aria-controls={i === fileIndex ? `${base}-file` : undefined} tabIndex={i === fileIndex ? 0 : -1} title={s.title} onClick={() => setFile(i)}>
                        <FileCode2 size={13} aria-hidden="true" />{name}
                      </button>;
                    })}
                  </div>
                  <p className={styles.crumbs}><span>{topic.id}</span><ChevronRight size={12} aria-hidden="true" /><span>{lang}</span><ChevronRight size={12} aria-hidden="true" /><span data-file>{fileName}</span></p>
                  <div id={`${base}-file`} role="tabpanel" aria-labelledby={`${base}-file-${fileIndex}`} className={styles.codeArea}>
                    <Program code={snippet.code} lang={lang} label={`${language.label} program: ${snippet.title}`} />
                  </div>
                </div>
              </div>
              <p className={styles.status}><span className={styles.statusTitle}>{snippet.title}</span>
                <span className={styles.statusMeta}><span>{lineCount} lines</span><span>UTF-8</span><span>LF</span><span data-lang={lang}>{RUNTIME[lang]}</span></span></p>
            </section>
          </div>
        </div>

        <footer className={styles.steps}>
          {prev ? <button type="button" onClick={() => open(prev.id, true)}><ArrowLeft size={15} aria-hidden="true" /><span><small>Previous</small>{prev.title}</span></button> : <span />}
          {next && <button type="button" data-next onClick={() => open(next.id, true)}><span><small>Next</small>{next.title}</span><ArrowRight size={15} aria-hidden="true" /></button>}
        </footer>
      </article>
    </div>
  </div>;
}
