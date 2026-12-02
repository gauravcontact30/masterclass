"use client";
import { createElement, useEffect, useMemo, useState, type CSSProperties } from "react";
import { Anchor, AtSign, BadgeCheck, BookOpen, Box, Braces, Check, ChevronRight, CodeXml, Component, Copy, CornerDownLeft, FileCode2, FlaskConical, Folder, Gauge, Globe, Layers, Lightbulb, Lock, Package, Quote, Rocket, Search, ShieldCheck, SlidersHorizontal, Sparkles, SquareFunction, SquareTerminal, Target, TriangleAlert, Unlock, Workflow, type LucideIcon } from "lucide-react";
import Link from "@/components/site-link";
import { Boxes, CheckCheck, Filter, Hash, Layers as LayersIcon, Lightbulb as LightbulbIcon, ListOrdered, Network, Pin, Plug, Puzzle, Server, Shapes, Sigma, SlidersHorizontal as Sliders, SquareTerminal as Terminal, TriangleAlert as Alert, Type, Variable, Wrench } from "lucide-react";
import { STUDIO_APIS, loadStudio, type StudioResponse } from "@/lib/api-studio";
import { highlight } from "@/lib/api-studio/highlight";
import type { ExampleLevel, StudioApi, StudioFile, StudioLang, StudioTech } from "@/lib/api-studio/types";
import { studioLang, type ExplorerEntry, type ExplorerPayload } from "@/lib/api-studio/explorer";
import styles from "./api-studio.module.css";

/*
 * API Studio (user request 2026-12-02), inside the landing API Docs sheet: for each headline API of a technology, the
 * complete syntax, its parameters with types and defaults, the return type, and Simple, Hard and Complex examples in a
 * light, Xcode-style editor with an explorer, file tabs, line numbers and a terminal. Content loads on demand
 * (lib/api-studio), so the landing page carries none of it until the studio is on screen.
 */
const LEVELS: { id: ExampleLevel; label: string; icon: typeof Sparkles; hint: string }[] = [
  { id: "simple", label: "Simple", icon: Sparkles, hint: "The smallest working use" },
  { id: "hard", label: "Hard", icon: Gauge, hint: "Options, errors and edge cases" },
  { id: "complex", label: "Complex", icon: Rocket, hint: "A real multi-file project" },
];
/** An icon for each kind of API, so the studio reads at a glance. */
const KIND_ICON: [RegExp, LucideIcon][] = [
  [/hook/i, Anchor], [/decorator/i, AtSign], [/directive/i, Quote], [/endpoint/i, Globe], [/middleware/i, Layers], [/method/i, Workflow],
  [/class/i, Box], [/component/i, Component], [/file|convention/i, FileCode2], [/function/i, SquareFunction],
];
export const kindIcon = (kind: string): LucideIcon => KIND_ICON.find(([re]) => re.test(kind))?.[1] ?? CodeXml;
/** An icon for each identifier kind of the catalog (API_TYPES codes), for the kind filter pills. */
const KIND_CODE_ICON: Record<string, LucideIcon> = {
  C: Box, Co: Component, F: SquareFunction, H: Anchor, I: Shapes, T: Type, K: Pin, E: ListOrdered, "@": AtSign, M: Package, D: Quote, P: Filter,
  CLI: Terminal, SVC: Server, MTH: Workflow, CON: LightbulbIcon, OPT: Sliders, ENV: Variable, MAT: CheckCheck, ERR: Alert, PRV: Plug, TL: Wrench,
  RES: Boxes, MAC: Hash, TRT: Puzzle, ND: Network, EXP: Sigma,
};
function KindCodeIcon({ code, size }: { code: string; size: number }) {
  return createElement(code === "all" ? LayersIcon : KIND_CODE_ICON[code] ?? CodeXml, { size, "aria-hidden": true });
}
function KindIcon({ kind, size }: { kind: string; size: number }) {
  return createElement(kindIcon(kind), { size, "aria-hidden": true });
}

const LANG_NAME: Record<StudioLang, string> = { ts: "TypeScript", tsx: "TypeScript React", py: "Python", bash: "Shell", json: "JSON", http: "HTTP" };

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(false), 1600); return () => clearTimeout(t); }, [done]);
  return <button type="button" className={styles.copy} aria-label={label} title={label}
    onClick={() => { void navigator.clipboard?.writeText(text).then(() => setDone(true), () => {}); }}>
    {done ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}<span>{done ? "Copied" : "Copy"}</span>
  </button>;
}

/** Highlighted code with line numbers. */
function Code({ code, lang, label }: { code: string; lang: StudioLang; label: string }) {
  const lines = useMemo(() => highlight(code, lang), [code, lang]);
  return <pre className={styles.code} aria-label={label} tabIndex={0}><code>
    {lines.map((line, i) => <span key={i} className={styles.line}><span className={styles.gutter} aria-hidden="true">{i + 1}</span>
      <span className={styles.text}>{line.length ? line.map((t, k) => t.kind === "plain" ? t.text : <span key={k} className={styles[t.kind]}>{t.text}</span>) : "​"}</span></span>)}
  </code></pre>;
}

/** Folders then files, as an explorer tree. */
function tree(files: StudioFile[]) {
  const rows: { depth: number; name: string; path?: string }[] = [];
  const seen = new Set<string>();
  for (const file of [...files].sort((a, b) => a.path.localeCompare(b.path))) {
    const parts = file.path.split("/");
    parts.slice(0, -1).forEach((part, i) => { const key = parts.slice(0, i + 1).join("/"); if (!seen.has(key)) { seen.add(key); rows.push({ depth: i, name: part }); } });
    rows.push({ depth: parts.length - 1, name: parts.at(-1)!, path: file.path });
  }
  return rows;
}

/** The editor window: title bar, explorer (projects), file tabs, code, status bar and a terminal. */
function Ide({ project, files, run, output }: { project: string; files: StudioFile[]; run?: string; output?: string }) {
  const [path, setPath] = useState(files[0].path);
  const file = files.find(f => f.path === path) ?? files[0];
  const many = files.length > 1;
  const lineCount = file.code.split("\n").length;
  return <div className={styles.ide}>
    <div className={styles.titleBar}>
      <span className={styles.lights} aria-hidden="true"><i /><i /><i /></span>
      <span className={styles.title}><FileCode2 size={13} aria-hidden="true" />{project}<ChevronRight size={12} aria-hidden="true" />{file.path}</span>
      <CopyButton text={file.code} label={`Copy ${file.path}`} />
    </div>
    <div className={styles.ideBody} data-explorer={many || undefined}>
      {many && <nav className={styles.explorer} aria-label="Project files">
        <p>Explorer</p>
        <ul>{tree(files).map(row => <li key={`${row.depth}-${row.name}-${row.path ?? "dir"}`} style={{ "--depth": row.depth } as CSSProperties}>
          {row.path ? <button type="button" aria-pressed={row.path === file.path} onClick={() => setPath(row.path!)}><FileCode2 size={13} aria-hidden="true" />{row.name}</button>
            : <span><Folder size={13} aria-hidden="true" />{row.name}</span>}
        </li>)}</ul>
      </nav>}
      <div className={styles.editor}>
        <div className={styles.tabs} role="group" aria-label="Open files">
          {files.map(f => <button key={f.path} type="button" aria-pressed={f.path === file.path} onClick={() => setPath(f.path)} title={f.path}>
            <span className={styles.dot} data-lang={f.lang} aria-hidden="true" />{f.path.split("/").at(-1)}</button>)}
        </div>
        <Code key={file.path} code={file.code} lang={file.lang} label={`${file.path} source`} />
        <div className={styles.status}><span>{LANG_NAME[file.lang]}</span><span>Ln {lineCount}</span><span>UTF-8</span><span>{file.lang === "py" ? "Spaces: 4" : "Spaces: 2"}</span>{many && <span>{files.length} files</span>}</div>
      </div>
    </div>
    {(run || output) && <div className={styles.terminal}>
      <p className={styles.terminalHead}><SquareTerminal size={13} aria-hidden="true" />Terminal<small>sample output</small></p>
      {run && <p className={styles.prompt}><b>$</b> {run}</p>}
      {output && <pre>{output}</pre>}
    </div>}
  </div>;
}

/**
 * Parameters as full-width rows (user request 2026-12-02): name, required, type and default on one line, the
 * description beneath, so nothing is cut off however narrow the column.
 */
function ParamList({ params }: { params: { name: string; type: string; description: string; required?: boolean; default?: string }[] }) {
  return <ul className={styles.paramList} aria-label="Parameters">{params.map(p => <li key={p.name}>
    <div className={styles.paramTop}>
      <code className={styles.paramName}>{p.name}</code>
      {p.required && <span className={styles.req}>required</span>}
      {p.type && <code className={styles.type}>{p.type}</code>}
      {p.default && <span className={styles.paramDefault}>default <code>{p.default}</code></span>}
    </div>
    <p>{p.description}</p>
  </li>)}</ul>;
}

function ApiDetail({ api, tech }: { api: StudioApi; tech: string }) {
  const [level, setLevel] = useState<ExampleLevel>("simple");
  const example = api.examples[level];
  const required = api.params.filter(p => p.required).length;
  return <div className={styles.detail}>
    <header className={styles.apiHead}>
      <div>
        <p className={styles.apiName}><span className={styles.apiIcon} aria-hidden="true"><KindIcon kind={api.kind} size={20} /></span><code>{api.name}</code><span className={styles.kind}>{api.kind}</span></p>
        <p className={styles.apiSummary}>{api.summary}</p>
      </div>
      <dl className={styles.apiFacts}>
        <div data-tone="blue"><dt><SlidersHorizontal size={13} aria-hidden="true" />Parameters</dt><dd>{api.params.length}<small>{required} required</small></dd></div>
        <div data-tone="green"><dt><CornerDownLeft size={13} aria-hidden="true" />Returns</dt><dd className={styles.returnsShort}>{api.returns.type.split(/[<[(| ]/)[0]}</dd></div>
        <div data-tone="violet"><dt><FlaskConical size={13} aria-hidden="true" />Examples</dt><dd>3<small>{Object.values(api.examples).reduce((n, e) => n + e.files.length, 0)} files</small></dd></div>
      </dl>
    </header>

    {api.importLine && <div className={styles.importRow}><span className={styles.importIcon} aria-hidden="true"><Package size={14} /></span><code>{api.importLine}</code><CopyButton text={api.importLine} label="Copy import" /></div>}

    <section className={styles.block} aria-label={`${api.name} syntax`}>
      <div className={styles.blockHead}><h4><Braces size={15} aria-hidden="true" />Complete syntax</h4><CopyButton text={api.syntax} label={`Copy ${api.name} syntax`} /></div>
      <div className={styles.syntaxCard}><Code code={api.syntax} lang={api.syntaxLang} label={`${api.name} signature`} /></div>
    </section>

    <div className={styles.specGrid} data-wide="">
      <section className={styles.block} aria-label="Parameters">
        <div className={styles.blockHead}><h4><Layers size={15} aria-hidden="true" />Parameters</h4></div>
        <ParamList params={api.params} />
      </section>
      <aside className={styles.side}>
        <section className={styles.returns} aria-label="Return type">
          <h4><BadgeCheck size={15} aria-hidden="true" />Returns</h4>
          <code className={styles.type}>{api.returns.type}</code>
          <p>{api.returns.description}</p>
        </section>
        {api.throws?.length ? <section className={styles.throws} aria-label="Errors"><h4><TriangleAlert size={15} aria-hidden="true" />Raises / errors</h4><ul>{api.throws.map(t => <li key={t}>{t}</li>)}</ul></section> : null}
        {api.notes?.length ? <section className={styles.notes} aria-label="Notes"><h4><Lightbulb size={15} aria-hidden="true" />Good to know</h4><ul>{api.notes.map(t => <li key={t}>{t}</li>)}</ul></section> : null}
      </aside>
    </div>

    <section className={styles.block} aria-label="Examples" data-wide="">
      <div className={styles.blockHead}>
        <h4><Rocket size={15} aria-hidden="true" />Real-world examples</h4>
        <div className={styles.levels} role="group" aria-label="Example level">
          {LEVELS.map(({ id, label, icon: Icon, hint }) => <button key={id} type="button" aria-pressed={level === id} data-level={id} title={hint} onClick={() => setLevel(id)}>
            <Icon size={14} aria-hidden="true" />{label}</button>)}
        </div>
      </div>
      <p className={styles.exampleTitle}><b>{example.title}</b><span>{example.summary}</span></p>
      <Ide key={`${api.name}-${level}`} project={`${tech}-${level}`} files={example.files} run={example.run} output={example.output} />
    </section>
  </div>;
}

/** What a locked API shows: its name and summary, a blurred page, and the way to unlock it. */
function LockedPanel({ name, summary, reason }: { name: string; summary?: string; reason: "signin_required" | "subscription_required" | null }) {
  return <div className={styles.locked}>
    <div className={styles.lockedGhost} aria-hidden="true"><i /><i /><i /><i /><i /></div>
    <div className={styles.lockedCard}>
      <span className={styles.lockedIcon} aria-hidden="true"><Lock size={18} /></span>
      <p className={styles.apiName}><code>{name}</code></p>
      {summary && <p className={styles.apiSummary}>{summary}</p>}
      <p className={styles.lockedText}>Complete syntax, parameters with types, return type, official notes and runnable Simple, Hard and Complex examples for this API are for subscribers.</p>
      <div className={styles.lockedActions}>
        <Link className={styles.lockedCta} href="/subscribe">Subscribe to unlock every API</Link>
        {reason === "signin_required" && <Link className={styles.lockedGhostBtn} href="/sign-in?next=%2F%23api-docs">Already a member? Sign in</Link>}
      </div>
    </div>
  </div>;
}

/* ---------------------------------------------------------------- Explorer: every API of the technology */
type KindLook = { k: string; label: string; c: string };
const PAGE = 40;

/** One API from the official card (or the hand-written reference): what it does, syntax, parameters, returns, example. */
function ExplorerDetail({ entry, tech, kindOf, onRelated, has, reason }: { entry: ExplorerEntry; tech: string; kindOf: (k: string) => KindLook | undefined; onRelated: (name: string) => void; has: (name: string) => boolean; reason: ExplorerPayload["reason"] }) {
  const kind = kindOf(entry.kind);
  const lang = studioLang(entry.example?.language);
  if (entry.locked) return <article className={styles.exDetail} aria-label={`${entry.name} (locked)`}><LockedPanel name={entry.name} reason={reason} /></article>;
  return <article className={styles.exDetail} aria-label={`${entry.name} reference`}>
    <header className={styles.exHead}>
      <p className={styles.apiName}><code>{entry.name}</code>{kind && <span className={styles.kind} style={{ "--kc": kind.c } as CSSProperties}>{kind.label}</span>}{entry.since && <span className={styles.since}>since {entry.since}</span>}</p>
      {entry.origin !== "name" && entry.source && <p className={styles.provenance} data-origin={entry.origin}>
        <ShieldCheck size={13} aria-hidden="true" />{entry.origin === "official" ? "Written from the official docs" : "Reference"}: {entry.source.title}{entry.source.host && <> · {entry.source.host}</>}{entry.checkedAt && <> · checked {entry.checkedAt.slice(0, 10)}</>}</p>}
    </header>
    {entry.origin === "name" ? <p className={styles.exEmpty}>The full {entry.name} page is being written from the official documentation. Its kind and status are in the catalog today; members can prepare the complete page in API Docs.</p> : <>
      {entry.summary && <p className={styles.apiSummary}>{entry.summary}</p>}
      {entry.explanation && <p className={styles.exText}>{entry.explanation}</p>}
      {entry.syntax && <section className={styles.block} aria-label="Syntax">
        <div className={styles.blockHead}><h4><Braces size={15} aria-hidden="true" />Syntax</h4><CopyButton text={entry.syntax} label={`Copy ${entry.name} syntax`} /></div>
        <div className={styles.syntaxCard}><Code code={entry.syntax} lang={lang} label={`${entry.name} syntax`} /></div>
      </section>}
      {(entry.parameters?.length || entry.returns) ? <div className={styles.specGrid} data-wide="">
        {entry.parameters?.length ? <section className={styles.block} aria-label="Parameters">
          <div className={styles.blockHead}><h4><Layers size={15} aria-hidden="true" />Parameters</h4></div>
          <ParamList params={entry.parameters} />
        </section> : <span />}
        {entry.returns && <aside className={styles.side}><section className={styles.returns} aria-label="Return type"><h4><BadgeCheck size={15} aria-hidden="true" />Returns</h4><p>{entry.returns}</p></section></aside>}
      </div> : null}
      {entry.example && <section className={styles.block} aria-label="Example" data-wide="">
        <div className={styles.blockHead}><h4><Rocket size={15} aria-hidden="true" />Example · {entry.example.title}</h4></div>
        <Ide key={entry.name} project={tech} files={[{ path: `example.${lang === "py" ? "py" : lang === "bash" ? "sh" : lang}`, lang, code: entry.example.code }]} />
        {entry.example.explanation && <p className={styles.exText}>{entry.example.explanation}</p>}
      </section>}
      <div className={styles.exCards} data-wide="">
        {entry.keyPoints?.length ? <section className={styles.notes}><h4><Lightbulb size={15} aria-hidden="true" />Key points</h4><ul>{entry.keyPoints.map(t => <li key={t}>{t}</li>)}</ul></section> : null}
        {entry.gotchas?.length ? <section className={styles.throws}><h4><TriangleAlert size={15} aria-hidden="true" />Watch out</h4><ul>{entry.gotchas.map(t => <li key={t}>{t}</li>)}</ul></section> : null}
        {entry.useCases?.length ? <section className={styles.notes}><h4><Target size={15} aria-hidden="true" />Use cases</h4><ul>{entry.useCases.map(u => <li key={u.title}><b>{u.title}</b>{u.scenario && <>: {u.scenario}</>}</li>)}</ul></section> : null}
      </div>
      {entry.related?.length ? <p className={styles.related} data-wide=""><span>Related</span>{entry.related.map(r => has(r) ? <button key={r} type="button" onClick={() => onRelated(r)}><code>{r}</code></button> : <code key={r}>{r}</code>)}</p> : null}
    </>}
  </article>;
}

/** What the studio shows on the right: a deep dive or one API of the catalog. */
type Choice = { deep: true; name: string } | { deep: false; name: string };

/**
 * The studio for one technology (user request 2026-12-02): one sidebar listing every API, locked and unlocked, with the
 * curated deep dives pinned at its top, and the chosen API's full page beside it. The catalog comes from
 * /api/landing/api-reference/[pkg] and the deep dives from /api/landing/api-studio/[id]; both send locked APIs as names
 * only to non-members. `kinds` are the catalog's identifier types (labels and colours).
 */
export function ApiStudio({ id, name, kinds = [], count }: { id: string; name: string; kinds?: KindLook[]; count?: number }) {
  const names = STUDIO_APIS[id];
  const [state, setState] = useState<{ id: string; data: StudioResponse | null } | null>(null);
  const [data, setData] = useState<{ id: string; payload: ExplorerPayload | null } | null>(null);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [onlyFree, setOnlyFree] = useState(false);
  const [shown, setShown] = useState(PAGE);
  useEffect(() => {
    if (!names) return;
    let live = true;
    loadStudio(id).then(result => { if (live) setState({ id, data: result }); }, () => { if (live) setState({ id, data: null }); });
    return () => { live = false; };
  }, [id, names]);
  useEffect(() => {
    let live = true;
    // Started inside a promise, so a missing or failing fetch shows the retry message instead of throwing.
    Promise.resolve().then(() => fetch(`/api/landing/api-reference/${encodeURIComponent(id)}`)).then(r => r.ok ? r.json() as Promise<ExplorerPayload> : Promise.reject(new Error(String(r.status))))
      .then(payload => { if (live) setData({ id, payload }); }, () => { if (live) setData({ id, payload: null }); });
    return () => { live = false; };
  }, [id]);

  const loaded = state?.id === id ? state.data : undefined;
  const tech: StudioTech | null | undefined = !names ? null : loaded === undefined ? undefined : loaded?.tech ?? null;
  const payload = data?.id === id ? data.payload : undefined;
  const entries = useMemo(() => payload?.entries ?? [], [payload]);
  const kindOf = (k: string) => kinds.find(x => x.k === k);
  const kindCounts = useMemo(() => { const m = new Map<string, number>(); for (const e of entries) m.set(e.kind, (m.get(e.kind) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); }, [entries]);
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const listed = entries.filter(e => (kind === "all" || e.kind === kind) && (!onlyFree || !e.locked) && terms.every(t => `${e.name} ${e.summary ?? ""}`.toLowerCase().includes(t)));
  const locked = entries.filter(e => e.locked).length;
  const reason = payload?.reason ?? loaded?.reason ?? null;
  const member = payload?.member ?? loaded?.member ?? false;

  // The default page: the first deep dive, else the first API a visitor can read.
  const current: Choice | null = choice ?? (names?.length ? { deep: true, name: names[0] } : (() => { const first = listed.find(e => !e.locked) ?? listed[0]; return first ? { deep: false, name: first.name } : null; })());
  const deepApi = current?.deep ? tech?.apis.find(a => a.name === current.name) : undefined;
  const entry = current && !current.deep ? entries.find(e => e.name === current.name) : undefined;

  return <section className={styles.studio} aria-label={`${name} API Studio`}>
    <header className={styles.studioHead}>
      <div className={styles.studioTitle}>
        <span className={styles.studioIcon} aria-hidden="true"><CodeXml size={22} /></span>
        <div>
          <p className={styles.kicker}><Sparkles size={13} aria-hidden="true" />API Studio · a free preview, every API for subscribers</p>
          <h3>Every {name} API: syntax, types and real code</h3>
        </div>
      </div>
      <div className={styles.exStats}>
        <span><BookOpen size={13} aria-hidden="true" /><b>{entries.length || count || 0}</b> APIs</span>
        {payload && (member ? <span><ShieldCheck size={13} aria-hidden="true" /><b>{entries.filter(e => e.origin === "official").length}</b> from the official docs</span>
          : <><span><Unlock size={12} aria-hidden="true" /><b>{entries.length - locked}</b> free to read</span><span><Lock size={12} aria-hidden="true" /><b>{locked}</b> for subscribers</span></>)}
        {payload && !member && <Link className={styles.exUnlock} href="/subscribe"><Sparkles size={13} aria-hidden="true" />Unlock all {entries.length}</Link>}
      </div>
    </header>

    <div className={styles.exGrid}>
      <aside className={styles.exList} aria-label={`${name} API list`}>
        {names && <div className={styles.deepList}>
          <p className={styles.listHead}><Rocket size={13} aria-hidden="true" />Deep dives<small>{names.length}</small></p>
          <div role="group" aria-label={`${name} APIs`}>
            {names.map(n => { const known = tech?.apis.find(a => a.name === n);
              return <button key={n} type="button" aria-pressed={Boolean(current?.deep && current.name === n)} onClick={() => setChoice({ deep: true, name: n })}>
                <KindIcon kind={known?.kind ?? ""} size={14} /><code>{n}</code>{known?.locked ? <Lock size={12} aria-label="Subscribers only" /> : <span className={styles.freeTag}>Free</span>}</button>; })}
          </div>
        </div>}
        <p className={styles.listHead}><BookOpen size={13} aria-hidden="true" />All APIs<small>{entries.length || count || 0}</small></p>
        {payload === undefined ? <div className={styles.loading} role="status"><span /><span /><span />Loading every {name} API…</div>
          : !payload ? <p className={styles.exEmpty} role="status">The {name} reference could not load. Choose the technology again to retry.</p>
          : <>
            <label className={styles.exSearch}><Search size={14} aria-hidden="true" /><input value={query} onChange={e => { setQuery(e.target.value); setShown(PAGE); }} placeholder={`Search ${entries.length} ${name} APIs`} aria-label={`Search ${name} APIs`} /></label>
            <div className={styles.exKinds} role="group" aria-label="Kinds">
              <button type="button" aria-pressed={kind === "all"} data-all="" onClick={() => { setKind("all"); setShown(PAGE); }}><KindCodeIcon code="all" size={12} /><span>All APIs</span><small>{entries.length}</small></button>
              {kindCounts.map(([k, n]) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => { setKind(k); setShown(PAGE); }} style={{ "--kc": kindOf(k)?.c ?? "#8e8e93" } as CSSProperties} title={`${kindOf(k)?.label ?? k}: ${n}`}><KindCodeIcon code={k} size={12} /><span>{kindOf(k)?.label ?? k}</span><small>{n}</small></button>)}
            </div>
            {!member && <label className={styles.exToggle}><input type="checkbox" checked={onlyFree} onChange={e => setOnlyFree(e.target.checked)} />Only the free APIs</label>}
            <ol>{listed.slice(0, shown).map(e => <li key={e.name}><button type="button" aria-pressed={Boolean(current && !current.deep && current.name === e.name)} data-origin={e.origin} onClick={() => setChoice({ deep: false, name: e.name })}>
              <i aria-hidden="true" style={{ background: kindOf(e.kind)?.c ?? "#8e8e93" }} /><code>{e.name}</code>{e.locked ? <Lock size={12} aria-label="Subscribers only" /> : e.origin === "official" ? <ShieldCheck size={12} aria-label="Official" /> : null}</button></li>)}</ol>
            {!listed.length && <p className={styles.exEmpty}>No API matches. Try another word.</p>}
            {listed.length > shown && <button type="button" className={styles.exMore} onClick={() => setShown(n => n + PAGE)}>Show {Math.min(PAGE, listed.length - shown)} more of {listed.length - shown}</button>}
          </>}
      </aside>

      <div className={styles.exMain}>
        {current?.deep ? (tech === undefined ? <div className={styles.loading} role="status"><span /><span /><span />Opening the {name} studio…</div>
          : !deepApi ? <p className={styles.loading} role="status">This studio could not load. Choose the technology again to retry.</p>
          : deepApi.locked ? <LockedPanel name={deepApi.name} summary={deepApi.summary} reason={reason} />
          : <ApiDetail key={`${id}-${deepApi.name}`} api={deepApi} tech={id} />)
          : entry ? <ExplorerDetail key={entry.name} entry={entry} tech={id} kindOf={kindOf} onRelated={n => setChoice({ deep: false, name: n })} has={n => entries.some(e => e.name === n)} reason={reason} />
          : payload === undefined ? <div className={styles.loading} role="status"><span /><span /><span />Opening the {name} studio…</div> : null}
      </div>
    </div>
  </section>;
}
