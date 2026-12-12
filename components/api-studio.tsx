"use client";
import { createElement, useCallback, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { MessageCircleQuestionMark, Star, ChevronDown } from "lucide-react";
import { Activity, Anchor, Cpu, Database, LogIn, Wrench, Zap, ListOrdered, AtSign, BadgeCheck, BookOpen, Box, Braces, Check, ChevronRight, CodeXml, Component, Copy, CornerDownLeft, FileCode2, FlaskConical, Folder, Gauge, Globe, Layers, ListFilter, Lightbulb, Lock, Package, Play, Quote, Rocket, Search, ShieldCheck, SlidersHorizontal, Sparkles, SquareFunction, SquareTerminal, Target, TriangleAlert, Unlock, Workflow, X, type LucideIcon } from "lucide-react";
import Link from "@/components/site-link";
import { LevelLock as SharedLevelLock } from "./level-lock";
import { Pager } from "./pager";
import { STUDIO_APIS, loadStudio, type StudioResponse } from "@/lib/api-studio";
import { highlight } from "@/lib/api-studio/highlight";
import type { ExampleLevel, StudioApi, StudioExample, StudioFile, StudioLang, StudioTech } from "@/lib/api-studio/types";
import { entryFile, fileOutput } from "@/lib/api-studio/file-output";
import { studioLang, type ExplorerEntry, type ExplorerPayload } from "@/lib/api-studio/explorer";
import { ApiModuleGroups, ApiNameInfo, byModule } from "./api-module-groups";
import { SmartSearch } from "./smart-search";
import { codeCased } from "@/lib/api-code-case";
import { KIND_CODE_ICON, KindCodeIcon } from "./api-kind-icon";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./ui/dropdown-menu";
import { answerParts, apiQuestions, interviewBankFor, interviewQuestions, mergeQuestions, type ApiQuestion } from "@/lib/api-studio/questions";
import { hasInterviewBank, loadInterviewBank } from "@/lib/interview-bank";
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
function KindIcon({ kind, size }: { kind: string; size: number }) {
  return createElement(kindIcon(kind), { size, "aria-hidden": true });
}

const LANG_NAME: Record<StudioLang, string> = { ts: "TypeScript", tsx: "TypeScript React", py: "Python", bash: "Shell", json: "JSON", http: "HTTP" };

function CopyButton({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(false), 1600); return () => clearTimeout(t); }, [done]);
  return <button type="button" className={styles.copy} aria-label={label} title={label}
    onClick={() => { void navigator.clipboard?.writeText(text).then(() => setDone(true), () => {}); }}>
    {done ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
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

/** The output panel of the open file: the run's output for the file the command starts, else what the file contributes. */
function OutputPanel({ file, files, run, output, onOpen }: { file: StudioFile; files: StudioFile[]; run?: string; output?: string; onOpen: (path: string) => void }) {
  const result = fileOutput(file, files, run, output);
  const name = file.path.split("/").at(-1);
  const entry = result.kind === "run" ? null : files.find(f => f.path === result.entry);
  return <div className={styles.output} data-kind={result.kind} aria-live="polite">
    <p className={styles.outputHead}>
      <SquareTerminal size={13} aria-hidden="true" />Output<ChevronRight size={11} aria-hidden="true" /><span>{name}</span>
      <small data-kind={result.kind}>{result.kind === "run" ? <><Play size={10} aria-hidden="true" />Run output</> : result.kind === "config" ? "Configuration" : "Module"}</small>
    </p>
    {result.kind === "run" ? <div className={styles.outputBody}>
      {result.run && <p className={styles.prompt}><b>$</b> {result.run}</p>}
      {result.output ? <pre>{result.output}</pre> : <p className={styles.outputNote}>This file prints nothing to the terminal.</p>}
    </div> : <div className={styles.outputBody}>
      <p className={styles.outputNote}>No terminal output of its own{entry ? <>: its result shows when you run <button type="button" onClick={() => onOpen(entry.path)}>{entry.path.split("/").at(-1)}</button>.</> : "."}</p>
      <dl className={styles.outputFacts}>
        {result.kind === "module" ? <>
          {result.exports.length > 0 && <div><dt>Exports</dt><dd>{result.exports.map(item => <code key={item}>{item}</code>)}</dd></div>}
          {result.usedBy.length > 0 && <div><dt>Imported by</dt><dd>{result.usedBy.map(path => <button key={path} type="button" onClick={() => onOpen(path)}><code>{path}</code></button>)}</dd></div>}
          {result.loadedBy && <div><dt>Loaded by</dt><dd><span>{result.loadedBy}</span></dd></div>}
        </> : result.items.length > 0 && <div><dt>{result.label}</dt><dd>{result.items.map(item => <code key={item}>{item}</code>)}</dd></div>}
      </dl>
    </div>}
  </div>;
}

/**
 * The editor window (user request 2026-12-03): a light, Apple-style IDE with a title bar, an explorer for multi-file
 * projects, a tab per file, line numbers and a status bar, and under the code a separate output panel for the open
 * file (lib/api-studio/file-output.ts).
 */
function Ide({ project, files, run, output }: { project: string; files: StudioFile[]; run?: string; output?: string }) {
  const [path, setPath] = useState(files[0].path);
  const file = files.find(f => f.path === path) ?? files[0];
  const many = files.length > 1;
  const lineCount = file.code.split("\n").length;
  const entry = entryFile(files, run);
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
          {row.path ? <button type="button" aria-pressed={row.path === file.path} onClick={() => setPath(row.path!)}><FileCode2 size={13} aria-hidden="true" />{row.name}{row.path === entry && <Play size={10} className={styles.entryMark} aria-label="runs" />}</button>
            : <span><Folder size={13} aria-hidden="true" />{row.name}</span>}
        </li>)}</ul>
      </nav>}
      <div className={styles.editor}>
        <div className={styles.tabs} role="group" aria-label="Open files">
          {files.map(f => <button key={f.path} type="button" aria-pressed={f.path === file.path} onClick={() => setPath(f.path)} title={f.path === entry ? `${f.path} (runs)` : f.path}>
            <span className={styles.dot} data-lang={f.lang} aria-hidden="true" />{f.path.split("/").at(-1)}{many && f.path === entry && <Play size={10} className={styles.entryMark} aria-hidden="true" />}</button>)}
        </div>
        <Code key={file.path} code={file.code} lang={file.lang} label={`${file.path} source`} />
        <div className={styles.status}><span>{LANG_NAME[file.lang]}</span><span>Ln {lineCount}</span><span>UTF-8</span><span>{file.lang === "py" ? "Spaces: 4" : "Spaces: 2"}</span>{many && <span>{files.length} files</span>}</div>
        <OutputPanel key={`output-${file.path}`} file={file} files={files} run={run} output={output} onOpen={setPath} />
      </div>
    </div>
  </div>;
}

type Param = { name: string; type: string; description: string; required?: boolean; default?: string };
/**
 * Parameters as full-width rows (user request 2026-12-02): name, type and default on one line, the description
 * beneath, so nothing is cut off however narrow the column.
 */
function ParamList({ params, label }: { params: Param[]; label: string }) {
  return <ul className={styles.paramList} aria-label={label}>{params.map(p => <li key={p.name}>
    <div className={styles.paramTop}>
      <code className={styles.paramName}>{p.name}</code>
      {p.type && <code className={styles.type}>{p.type}</code>}
      {p.default && <span className={styles.paramDefault}>default <code>{p.default}</code></span>}
    </div>
    <p>{p.description}</p>
  </li>)}</ul>;
}

/** Required and optional parameters as two separate lists (user request 2026-12-03), each with its types. */
function ParamGroups({ params }: { params: Param[] }) {
  const required = params.filter(p => p.required);
  const optional = params.filter(p => !p.required);
  return <div className={styles.paramGroups}>
    <section className={styles.paramGroup} data-group="required" aria-label="Mandatory parameters">
      <h5><span className={styles.req}>Mandatory</span>Required parameters<small>{required.length}</small></h5>
      {required.length ? <ParamList params={required} label="Mandatory parameters" /> : <p className={styles.paramNone}>None: every parameter has a default or can be left out.</p>}
    </section>
    <section className={styles.paramGroup} data-group="optional" aria-label="Optional parameters">
      <h5><span className={styles.opt}>Optional</span>Optional parameters<small>{optional.length}</small></h5>
      {optional.length ? <ParamList params={optional} label="Optional parameters" /> : <p className={styles.paramNone}>None: every parameter must be passed.</p>}
    </section>
  </div>;
}

/** A numbered section of an API page, so the page reads in order: features, syntax, import, types, examples, details. */
function Step({ n, icon: Icon, title, action, children, wide }: { n: number; icon: LucideIcon; title: string; action?: ReactNode; children: ReactNode; wide?: boolean }) {
  return <section className={styles.block} aria-label={title} data-wide={wide ? "" : undefined}>
    <div className={styles.blockHead}><h4><span className={styles.stepN} aria-hidden="true">{String(n).padStart(2, "0")}</span><Icon size={15} aria-hidden="true" />{title}</h4>{action}</div>
    {children}
  </section>;
}

/**
 * The "Code examples" step: Simple, Hard and Complex in the same editor, one level at a time (user request 2026-12-03:
 * the same for every API as for the Next.js 16 deep dives). A level not written yet is shown, disabled, so the page
 * says what is coming rather than hiding it.
 */
function ExampleSteps({ n, name, project, examples, locked = [], reason = null }: { n: number; name: string; project: string; examples: Partial<Record<ExampleLevel, StudioExample>>; locked?: ExampleLevel[]; reason?: StudioReason }) {
  // A locked level (Hard and Complex for a non-member) is offered, with a lock, rather than disabled as "being written".
  const isLocked = (id: ExampleLevel) => locked.includes(id);
  const has = (id: ExampleLevel) => Boolean(examples[id]) || isLocked(id);
  const [level, setLevel] = useState<ExampleLevel>(() => LEVELS.find(({ id }) => examples[id] && !isLocked(id))?.id ?? "simple");
  const example = examples[level];
  const missing = LEVELS.filter(({ id }) => !has(id));
  if (!example && !isLocked(level)) return null;
  return <Step n={n} icon={Rocket} title="Code examples" wide action={<div className={styles.levels} role="group" aria-label="Example level">
    {LEVELS.map(({ id, label, icon: Icon, hint }) => <button key={id} type="button" aria-pressed={level === id} data-level={id} data-locked={isLocked(id) ? "" : undefined} disabled={!has(id)} title={isLocked(id) ? `${label}: for members` : has(id) ? hint : `${label}: being written`} onClick={() => setLevel(id)}>
      {isLocked(id) ? <Lock size={13} aria-hidden="true" /> : <Icon size={14} aria-hidden="true" />}{label}</button>)}
  </div>}>
    {isLocked(level) ? <LevelLock name={name} level={LEVELS.find(({ id }) => id === level)!.label} title={example?.title} reason={reason} /> : example && <>
      <p className={styles.exampleTitle}><b>{example.title}</b>{example.summary && <span>{example.summary}</span>}</p>
      <Ide key={`${name}-${level}`} project={`${project}-${level}`} files={example.files} run={example.run} output={example.output} />
    </>}
    {missing.length ? <p className={styles.levelNote}>The {missing.map(({ label }) => label).join(" and ")} example{missing.length > 1 ? "s" : ""} for <code>{name}</code> {missing.length > 1 ? "are" : "is"} being written.</p> : null}
  </Step>;
}

type StudioReason = "signin_required" | "subscription_required" | null;

/** What a locked card promises, as small chips: only what the page really holds once unlocked. */
type Perk = { icon: LucideIcon; label: string };

/**
 * A compact unlock card (user request 2026-12-10: "more creative, compact and professional"): a tinted icon tile with a
 * lock badge, a "members only" kicker, the title and one line on what it is, chips for what is inside, and the way in on
 * the right. One row on wide screens, stacked on narrow ones. Used for a locked example level and a locked API.
 */
function UnlockCard({ tone, icon: Icon, kicker, title, text, perks, cta, reason, label }: {
  tone: string; icon: LucideIcon; kicker: string; title: ReactNode; text: ReactNode; perks: Perk[]; cta: string; reason: StudioReason; label: string;
}) {
  return <div className={styles.unlock} data-tone={tone} role="note" aria-label={label}>
    <span className={styles.unlockTile} aria-hidden="true"><Icon size={20} /><i><Lock size={11} /></i></span>
    <div className={styles.unlockBody}>
      <p className={styles.unlockKicker}><span>{kicker}</span><em><Lock size={10} aria-hidden="true" />Members only</em></p>
      <p className={styles.unlockTitle}>{title}</p>
      <p className={styles.unlockText}>{text}</p>
      <ul className={styles.unlockPerks} aria-label="Included">{perks.map(({ icon: PerkIcon, label: perk }) => <li key={perk}><PerkIcon size={12} aria-hidden="true" />{perk}</li>)}</ul>
    </div>
    <div className={styles.unlockActions}>
      <Link className={styles.lockedCta} href="/subscribe"><Unlock size={14} aria-hidden="true" />{cta}</Link>
      {reason !== "subscription_required" && <Link className={styles.unlockSignIn} href="/sign-in?next=%2F%23api-docs">Already a member? Sign in</Link>}
    </div>
  </div>;
}

/** A members-only example level: the shared lock (components/level-lock.tsx). No code: the page never received it. */
function LevelLock({ name, level, title, reason }: { name: string; level: string; title?: string; reason: StudioReason }) {
  const look = LEVELS.find(item => item.label === level);
  return <SharedLevelLock level={look?.id === "hard" ? "hard" : "complex"} subject={name} title={title} reason={reason}
    perks={[{ icon: FileCode2, label: "Every project file" }, { icon: Play, label: "Its run output" }]} />;
}

/**
 * The same Simple / Hard / Complex editor outside the studio, for the learning API Docs page of an API
 * (user request 2026-12-04: "the same format as Next.js 16+" there too). Each level is one StudioExample.
 */
export function ApiCodeExamples({ name, project, examples, locked }: { name: string; project: string; examples: Partial<Record<ExampleLevel, StudioExample>>; locked?: ExampleLevel[] }) {
  if (!LEVELS.some(({ id }) => examples[id])) return null;
  return <div className={styles.examplesFrame}><ExampleSteps n={1} name={name} project={project} examples={examples} locked={locked} reason={locked?.length ? "subscription_required" : null} /></div>;
}

/** What a feature is about, from its wording: a short label and an icon (first match wins, so the specific beats the general). */
const FEATURE_TOPICS: [RegExp, string, LucideIcon][] = [
  [/^(takes|accepts|receives)\b/i, "Inputs", LogIn],
  [/checkpoint|memory|persist|session|cache[sd]? state/i, "State & memory", Database],
  [/stream/i, "Streaming", Activity],
  [/middleware|system prompt|structured output|response_format|hook|customi[sz]|configur/i, "Customise", SlidersHorizontal],
  [/\bloop\b|reasons|orchestrat|workflow|graph|pipeline/i, "How it works", Workflow],
  [/\btools?\b/i, "Tools", Wrench],
  [/\bmodels?\b|provider|\bllm/i, "Models", Cpu],
  [/error|retr(y|ies)|fail|timeout|fallback/i, "Reliability", ShieldCheck],
  [/\btyp(e|ed|es|ing)\b|schema|validat/i, "Type safety", BadgeCheck],
  [/async|parallel|concurren/i, "Concurrency", Zap],
  [/cache|fast|perform|lazy|efficien/i, "Performance", Gauge],
  [/secur|auth|permission|secret/i, "Security", Lock],
];
const featureTopic = (text: string): [string, LucideIcon] => {
  const hit = FEATURE_TOPICS.find(([pattern]) => pattern.test(text));
  return hit ? [hit[1], hit[2]] : ["Capability", Sparkles];
};
/** "Builds an agent loop: the model reasons..." → a headline and its detail; a sentence with no natural break stays whole. */
function featureParts(text: string): [string, string] {
  const colon = /^(.{12,80}?):\s+(.+)$/.exec(text);
  if (colon) return [colon[1], colon[2].charAt(0).toUpperCase() + colon[2].slice(1)];
  const so = /^(.{12,80}?),\s+so\s+(.+)$/.exec(text);
  if (so) return [so[1], `So ${so[2]}`];
  const dash = /^(.{12,80}?)\s+[—–]\s+(.+)$/.exec(text);
  if (dash) return [dash[1], dash[2]];
  return ["", text];
}
/** Identifiers inside prose set as code: "quoted", @decorators, snake_case and call() names. */
const codeTerms = (text: string): ReactNode => text.includes("`") ? inlineCode(text)
  : text.split(/("[^"\s]{2,40}"|@\w+|\b[a-z]+_[a-z_]+\b|\b\w+\(\))/).map((part, i) => i % 2 ? <code key={i}>{part.replace(/^"|"$/g, "")}</code> : part);

/** Core features (user request 2026-12-10: "more meaningful, creative and professional"): each a numbered card with
 *  its topic and icon, a bold headline when the sentence has one, and the identifiers in it set as code. */
function Features({ items }: { items: string[] }) {
  return <ol className={styles.features}>{items.map((item, i) => {
    const [topic, Icon] = featureTopic(item);
    const [headline, detail] = featureParts(item);
    return <li key={item} data-tone={TONES[i % TONES.length]}>
      <span className={styles.featureIcon} aria-hidden="true"><Icon size={15} /></span>
      <div>
        <p className={styles.featureTopic}><b aria-hidden="true">{String(i + 1).padStart(2, "0")}</b>{topic}</p>
        {headline && <p className={styles.featureHead}>{codeTerms(headline)}</p>}
        <p>{codeTerms(detail)}</p>
      </div>
    </li>;
  })}</ol>;
}

const TONES = ["blue", "green", "violet", "amber", "pink", "teal"] as const;
type KeyCard = { title: string; icon: LucideIcon; items: ReactNode[] };
/** Key details as light, colour-coded cards of points (user request 2026-12-03). */
/** `like this` in authored text, shown as code rather than as raw backticks. */
const inlineCode = (text: string): ReactNode => text.includes("`")
  ? text.split(/(`[^`]+`)/).map((part, i) => part.length > 2 && part.startsWith("`") && part.endsWith("`") ? <code key={i}>{part.slice(1, -1)}</code> : part)
  : text;

/** Numbered study cards (user request 2026-12-10): each card and each point carries its number, so a reader can work through them in order. */
/** Key cards per page (user request 2026-12-12): one row of three, with a pager under it. */
const KEY_CARDS_PER_PAGE = 3;

function KeyCards({ cards }: { cards: KeyCard[] }) {
  const [page, setPage] = useState(0);
  const shown = cards.filter(card => card.items.length);
  if (!shown.length) return null;
  const pages = Math.ceil(shown.length / KEY_CARDS_PER_PAGE), current = Math.min(page, pages - 1), start = current * KEY_CARDS_PER_PAGE;
  return <div className={styles.keyDeck}>
    <div className={styles.keyCards}>{shown.slice(start, start + KEY_CARDS_PER_PAGE).map(({ title, icon: Icon, items }, j) => { const i = start + j; return <section key={title} className={styles.keyCard} data-tone={TONES[i % TONES.length]} aria-label={title}>
      <h5><b className={styles.keyNo} aria-hidden="true">{String(i + 1).padStart(2, "0")}</b><span aria-hidden="true"><Icon size={15} /></span>{title}<small>{items.length}</small></h5>
      <ol>{items.map((item, k) => <li key={k}>{typeof item === "string" ? inlineCode(item) : item}</li>)}</ol>
    </section>; })}</div>
    {pages > 1 && <div className={styles.keyPager}><Pager page={current} pages={pages} onPage={setPage} label="Key API details pages" total={shown.length} size={KEY_CARDS_PER_PAGE} noun="cards" /></div>}
  </div>;
}

const STATUS_LABEL: Record<string, string> = { s: "Stable", p: "Developer preview", x: "Experimental", d: "Deprecated" };
const clip = (text: string, max: number) => text.length > max ? `${text.slice(0, max - 1)}…` : text;
/** The first lines of an API's own example that use it: the call as it appears in real code. */
function usageLines(name: string, code = ""): string[] {
  const short = name.split(/[.:#/ ]/).filter(Boolean).pop() ?? name;
  const lines = code.split("\n").map(line => line.trimEnd()).filter(line => line.trim() && !/^\s*(\/\/|#|\*|\/\*)/.test(line));
  const at = lines.findIndex(line => line.toLowerCase().includes(short.toLowerCase()) && !/^\s*(import|from|require)\b/.test(line));
  return at < 0 ? [] : lines.slice(at, at + 2).map(line => clip(line.trim(), 90));
}

/** The module an import line reads from: "from x import y" → x, "import { a } from 'x'" → x. */
const importSource = (line: string) => /from\s+["']([^"']+)["']/.exec(line)?.[1] ?? /^\s*from\s+([\w.]+)\s+import/.exec(line)?.[1] ?? /^\s*import\s+([\w.]+)/.exec(line)?.[1];

function ApiDetail({ api, tech, reason }: { api: StudioApi; tech: string; reason: StudioReason }) {
  const required = api.params.filter(p => p.required).length;
  const fileTotal = Object.values(api.examples).reduce((n, e) => n + e.files.length, 0);
  const source = api.importLine ? importSource(api.importLine) : undefined;
  // The facts say what they count (user request 2026-12-10): the required parameters by name, what the return value is,
  // and which example levels exist.
  const requiredNames = api.params.filter(p => p.required).map(p => p.name);
  const paramNote = !api.params.length ? "Called with no arguments"
    : requiredNames.length ? `${requiredNames.slice(0, 2).join(", ")}${requiredNames.length > 2 ? ` +${requiredNames.length - 2}` : ""} required · ${api.params.length - required} optional`
    : `All ${api.params.length} optional`;
  const returnNote = clip(api.returns.description.split(/(?<=[.;:])\s|,\s(?:so|which|and)\s/)[0].replace(/[.;:]$/, ""), 48);
  const levels = LEVELS.filter(({ id }) => api.examples[id] || api.lockedLevels?.includes(id));
  let n = 0;
  return <div className={styles.detail}>
    <header className={styles.apiHead}>
      <div>
        <p className={styles.apiName}><span className={styles.apiIcon} aria-hidden="true"><KindIcon kind={api.kind} size={20} /></span><code>{api.name}</code><span className={styles.kind}>{api.kind}</span></p>
        <p className={styles.apiSummary}>{api.summary}</p>
      </div>
      <dl className={styles.apiFacts}>
        <div data-tone="blue"><dt><SlidersHorizontal size={13} aria-hidden="true" />Parameters</dt><dd>{api.params.length}<small>{paramNote}</small></dd></div>
        <div data-tone="green"><dt><CornerDownLeft size={13} aria-hidden="true" />Returns</dt><dd className={styles.returnsShort} title={api.returns.type}>{api.returns.type.split(/[<[(| ]/)[0] || "None"}{returnNote && <small>{returnNote}</small>}</dd></div>
        <div data-tone="violet"><dt><FlaskConical size={13} aria-hidden="true" />Examples</dt><dd>{levels.length}<small>{levels.map(level => level.label).join(" · ")}{fileTotal ? ` · ${fileTotal} ${fileTotal === 1 ? "file" : "files"}` : ""}</small></dd></div>
      </dl>
    </header>

    <PopularQuestions name={api.name} techId={tech} docs={apiQuestions({ name: api.name, summary: api.summary, returns: api.returns.description ? `${api.returns.type}: ${api.returns.description}` : api.returns.type,
      params: api.params, keyPoints: api.notes, example: { title: api.examples.simple?.title, explanation: api.examples.simple?.summary, code: api.examples.simple?.files[0]?.code }, syntax: api.syntax,
      path: api.importLine ? { from: importSource(api.importLine) ?? "", full: `${importSource(api.importLine) ?? ""}.${api.name}` } : undefined })} />

    {api.features?.length ? <Step n={++n} icon={Sparkles} title="Core features"><Features items={api.features} /></Step> : null}

    <Step n={++n} icon={Braces} title="Complete syntax" wide action={<CopyButton text={api.syntax} label={`Copy ${api.name} syntax`} />}>
      <div className={styles.syntaxCard}><Code code={api.syntax} lang={api.syntaxLang} label={`${api.name} signature`} /></div>
    </Step>

    {api.importLine && <Step n={++n} icon={Package} title="Import" wide>
      <div className={styles.importRow}><span className={styles.importIcon} aria-hidden="true"><Package size={14} /></span><code>{api.importLine}</code><CopyButton text={api.importLine} label="Copy import" /></div>
    </Step>}

    <Step n={++n} icon={Layers} title="Return type and parameters" wide>
      <section className={styles.returns} aria-label="Return type">
        <h4><BadgeCheck size={15} aria-hidden="true" />Returns</h4>
        <code className={styles.type}>{api.returns.type}</code>
        <p>{api.returns.description}</p>
      </section>
      <ParamGroups params={api.params} />
    </Step>

    <ExampleSteps n={++n} name={api.name} project={tech} examples={api.examples} locked={api.lockedLevels} reason={reason} />

    <Step n={++n} icon={Lightbulb} title="Key API details" wide>
      <KeyCards key={api.name} cards={[
        { title: "At a glance", icon: Target, items: [
          <>Kind: <b>{api.kind}</b></>,
          ...(source ? [<>Import from <code>{source}</code></>] : []),
          <>Returns <code>{api.returns.type.length > 48 ? `${api.returns.type.slice(0, 46)}…` : api.returns.type}</code></>,
          <>{required} mandatory and {api.params.length - required} optional parameters</>,
        ] },
        { title: "Good to know", icon: Lightbulb, items: api.notes ?? [] },
        { title: "Raises and errors", icon: TriangleAlert, items: api.throws ?? [] },
        { title: "Examples in this page", icon: FlaskConical, items: LEVELS.map(({ id, label }) => <><b>{label}:</b> {api.examples[id].title}</>) },
        { title: "Required at a glance", icon: SlidersHorizontal, items: api.params.filter(p => p.required).map(p => <><code>{p.name}</code>: {p.type}</>) },
      ]} />
    </Step>
  </div>;
}

/** What a locked API shows: its name and summary, a blurred page, and the way to unlock it. */
function LockedPanel({ name, summary, reason }: { name: string; summary?: string; reason: "signin_required" | "subscription_required" | null }) {
  return <UnlockCard tone="api" icon={Braces} kicker="API reference" label={`${name} (members only)`} reason={reason} cta="Subscribe to unlock every API"
    title={<code>{name}</code>}
    text={summary || "Its full reference page: everything you need to use it correctly the first time."}
    perks={[{ icon: Braces, label: "Complete syntax" }, { icon: Layers, label: "Parameters & return type" }, { icon: Rocket, label: "Simple · Hard · Complex code" }, { icon: Lightbulb, label: "Notes & gotchas" }]} />;
}

/* ---------------------------------------------------------------- Explorer: every API of the technology */
type KindLook = { k: string; label: string; c: string };

const escapeRegExp = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/**
 * Whether a catalog parameter is optional. The official cards do not flag required ones, but they mark optional ones:
 * "optional", "| undefined", "| None" or "Optional[...]" in the type, "Optional" / "defaults to" / "if omitted" in the
 * description, a "?" or "*" on the name, or a default ("name=", "name?:") in the syntax. Anything unmarked is treated
 * as required, which is how the official docs read.
 */
export function isOptional(p: { name: string; type: string; description: string }, syntax = ""): boolean {
  const raw = p.name.trim();
  // A "?" or rest marker on the name, a command-line flag, or a property of an options object.
  if (/\?$/.test(raw) || /^(\*{1,2}|\.\.\.|-)/.test(raw) || /^(options|opts|config|init)\./i.test(raw)) return true;
  if (/\boptional\b|\|\s*(undefined|None)\b|\bNone\s*\||Optional\[|\bdefault\b/i.test(p.type)) return true;
  if (/^\(?optional\b|\bdefaults? (to|is)\b|\bomitted\b|\bif not (given|set|provided|passed)\b|\(optional\)|\bby default\b/i.test(p.description)) return true;
  if (!/^[\w$.]+$/.test(raw)) return false;
  return new RegExp(`(^|[\\s,({])${escapeRegExp(raw)}\\s*(\\?\\s*:|(:[^,=)]*)?=(?!=|>))`).test(syntax);
}

/**
 * The "Key API details" cards for one catalog API, in study order: when to reach for it, how to call it, the call as it
 * appears in real code, what to watch out for, and the facts at a glance. A card with nothing to say is left out.
 */
function keyCardsFor(entry: ExplorerEntry, name: string, kind: KindLook | undefined): KeyCard[] {
  const params = entry.parameters ?? [];
  const required = params.filter(p => !isOptional(p, entry.syntax));
  const call = entry.syntax?.split("\n").map(line => line.trim()).find(Boolean);
  const usage = usageLines(entry.name, entry.example?.code);
  const levels = 1 + (entry.examples ? 2 : 0);
  return [
    { title: "When to use it", icon: Target, items: (entry.useCases ?? []).map(u => <><b>{u.title}</b>{u.scenario && <>: {inlineCode(u.scenario)}</>}</>) },
    { title: "How to use it", icon: ListOrdered, items: [
      ...(entry.path?.from ? [<>Import it from <code>{entry.path.from}</code></>] : []),
      ...(call ? [<>Call it as <code>{clip(call, 80)}</code></>] : []),
      ...(required.length ? [<>Always pass {required.slice(0, 4).map((p, k) => <span key={p.name}>{k ? ", " : ""}<code>{p.name}</code></span>)}{required.length > 4 ? ` and ${required.length - 4} more` : ""}</>] : []),
      ...(params.length > required.length ? [<>{params.length - required.length} optional {params.length - required.length === 1 ? "setting" : "settings"} tune its behaviour</>] : []),
      ...(entry.returns ? [<>It gives back {inlineCode(clip(entry.returns, 140))}</>] : []),
    ] },
    { title: "What you can adjust", icon: SlidersHorizontal, items: (entry.adjust ?? []).map(point => inlineCode(point)) },
    { title: "In real code", icon: CodeXml, items: usage.length ? [
      ...usage.map(line => <code key={line} className={styles.keyCode}>{line}</code>),
      ...(entry.example?.title ? [<>From the example: {entry.example.title}</>] : []),
    ] : [] },
    { title: "Watch out", icon: TriangleAlert, items: entry.gotchas ?? [] },
    { title: "At a glance", icon: BookOpen, items: [
      <><code>{name}</code>{kind && <> is a <b>{kind.label.toLowerCase()}</b></>}</>,
      ...(entry.status ? [<>Status: <b>{STATUS_LABEL[entry.status] ?? entry.status}</b></>] : []),
      ...(entry.since ? [<>Available since {entry.since}</>] : []),
      ...(entry.module ? [<>Listed under {entry.module}</>] : []),
      ...(params.length ? [<>{params.length} {params.length === 1 ? "parameter" : "parameters"}, {required.length} required</>] : []),
      ...(entry.example ? [<>{levels} worked {levels === 1 ? "example" : "examples"} on this page</>] : []),
    ] },
  ];
}

/** One API from the official card (or the hand-written reference), in the deep dive's order: features, syntax, types, example, details. */
/** An answer with its `code` spans set in code type. */
const answerText = (text: string) => text.split(/(`[^`]+`)/).map((part, i) => part.length > 2 && part.startsWith("`") && part.endsWith("`") ? <code key={i}>{part.slice(1, -1)}</code> : part);

/** Five stars, `n` filled: how often interviewers ask the question. */
function Stars({ n }: { n: number }) {
  return <span className={styles.faqStars} role="img" aria-label={`Interview rating: ${n} of 5`} title={`Interview rating: ${n} of 5`}>
    {[1, 2, 3, 4, 5].map(k => <Star key={k} size={13} aria-hidden="true" data-on={k <= n || undefined} />)}
  </span>;
}
const STAR_WORD = ["", "Rarely asked", "Sometimes asked", "Often asked", "Very often asked", "Asked almost every time"];

/**
 * The most asked questions about the open API as an accordion (user requests 2026-12-11): one question open at a time,
 * each in its own light tint, with its interview rating, a one-line answer and the points behind it. Questions from the
 * technology's interview bank that are about this API come first (loaded only when there is a bank), then questions
 * answered from the API's own page (lib/api-studio/questions.ts). Companies show only with a public report's link.
 */
function PopularQuestions({ name, techId, docs }: { name: string; techId: string; docs: ApiQuestion[] }) {
  const bankId = interviewBankFor(techId, hasInterviewBank);
  const [bank, setBank] = useState<{ id: string; items: ApiQuestion[] } | null>(null);
  useEffect(() => {
    if (!bankId) return;
    let live = true;
    loadInterviewBank(bankId).then(set => { if (live) setBank({ id: `${bankId}:${name}`, items: interviewQuestions(set, name) }); }, () => {});
    return () => { live = false; };
  }, [bankId, name]);
  // One open at a time, held here (not the browser's details name=…, which closed every item when the interview
  // questions arrived and moved the open one); the first is open until the reader chooses.
  const [chosen, setChosen] = useState<{ key: string; id: string | null } | null>(null);
  const items = mergeQuestions(bank?.id === `${bankId}:${name}` ? bank.items : [], docs);
  if (!items.length) return null;
  const openId = chosen?.key === name ? chosen.id : items[0].id;
  const fromBank = items.filter(item => item.source === "interview").length;
  return <section className={styles.faq} aria-label={`Most asked questions about ${name}`}>
    <header className={styles.faqHead}>
      <span className={styles.faqIcon} aria-hidden="true"><MessageCircleQuestionMark size={17} /></span>
      <div>
        <p className={styles.faqKicker}>Most asked</p>
        <h4>Interview questions on <code>{name}</code></h4>
      </div>
      <small>{items.length} {items.length === 1 ? "question" : "questions"}{fromBank ? ` · ${fromBank} from interviews` : ""}</small>
    </header>
    <div className={styles.faqList}>
      {items.map((item, index) => { const { lead, points } = answerParts(item.answer); return <details key={item.id} open={openId === item.id} data-tone={index % 6} className={styles.faqItem}>
        <summary onClick={event => { event.preventDefault(); setChosen({ key: name, id: openId === item.id ? null : item.id }); }}>
          <span className={styles.faqNo} aria-hidden="true">Q{index + 1}</span>
          <span className={styles.faqQ}>{answerText(item.question)}</span>
          <span className={styles.faqMeta}><Stars n={item.stars} /><ChevronDown className={styles.faqChevron} size={15} aria-hidden="true" /></span>
        </summary>
        <div className={styles.faqBody}>
          <p className={styles.faqRating}>
            <span data-source={item.source}>{item.source === "interview" ? "Interview question" : "From the docs"}</span>
            <b>{STAR_WORD[item.stars]}</b>
          </p>
          <p className={styles.faqLead}><span>In short</span>{answerText(lead)}</p>
          {points.length > 0 && <ul className={styles.faqPoints}>{points.map(point => <li key={point}>{answerText(point)}</li>)}</ul>}
          {item.companies?.length ? <p className={styles.faqCompanies}><span>Reported at</span>{item.companies.map(c => <a key={c.url} href={c.url} target="_blank" rel="noopener noreferrer">{c.company}</a>)}</p> : null}
        </div>
      </details>; })}
    </div>
    <p className={styles.faqNote}><Star size={11} aria-hidden="true" />Stars show how often interviewers ask it: from MCB&apos;s interview bank for interview questions, MCB&apos;s estimate for docs questions. A company appears only with a public report.</p>
  </section>;
}

function ExplorerDetail({ entry, tech, kindOf, onRelated, has, reason }: { entry: ExplorerEntry; tech: string; kindOf: (k: string) => KindLook | undefined; onRelated: (name: string) => void; has: (name: string) => boolean; reason: ExplorerPayload["reason"] }) {
  const kind = kindOf(entry.kind);
  const lang = studioLang(entry.example?.language);
  if (entry.locked) return <article className={styles.exDetail} aria-label={`${entry.name} (locked)`}><LockedPanel name={entry.name} reason={reason} /></article>;
  const displayName = codeCased(entry.name, entry.syntax, entry.example?.code);
  let n = 0;
  return <article className={styles.exDetail} aria-label={`${entry.name} reference`}>
    <header className={styles.exHead}>
      <p className={styles.apiName}><code>{displayName}</code>{kind && <span className={styles.kind} style={{ "--kc": kind.c } as CSSProperties}>{kind.label}</span>}{entry.since && <span className={styles.since}>since {entry.since}</span>}</p>
      {entry.origin !== "name" && entry.source && <p className={styles.provenance} data-origin={entry.origin}>
        <ShieldCheck size={13} aria-hidden="true" />Written and checked by MCB – Master Class Buddy{entry.checkedAt && <> · checked {entry.checkedAt.slice(0, 10)}</>}</p>}
    </header>
    {entry.origin === "name" ? <p className={styles.exEmpty}>The full {entry.name} page is being written. Its kind and status are in the catalog today; members can prepare the complete page in API Docs.</p> : <>
      {entry.summary && <p className={styles.apiSummary}>{entry.summary}</p>}
      {entry.explanation && <p className={styles.exText}>{entry.explanation}</p>}
      <PopularQuestions name={displayName} techId={tech} docs={apiQuestions({ name: displayName, summary: entry.summary, returns: entry.returns,
        params: entry.parameters?.map(p => ({ name: p.name, type: p.type, description: p.description, required: !isOptional(p, entry.syntax) })),
        useCases: entry.useCases, gotchas: entry.gotchas, keyPoints: entry.keyPoints, example: entry.example, adjust: entry.adjust, related: entry.related, syntax: entry.syntax, path: entry.path })} />
      {entry.keyPoints?.length ? <Step n={++n} icon={Sparkles} title="Core features"><Features items={entry.keyPoints} /></Step> : null}
      {entry.syntax && <Step n={++n} icon={Braces} title="Complete syntax" wide action={<CopyButton text={entry.syntax} label={`Copy ${entry.name} syntax`} />}>
        <div className={styles.syntaxCard}><Code code={entry.syntax} lang={lang} label={`${entry.name} syntax`} /></div>
      </Step>}
      {(entry.parameters?.length || entry.returns) ? <Step n={++n} icon={Layers} title={entry.parameters?.length ? "Return type and parameters" : "Return type"} wide>
        {entry.returns && <section className={styles.returns} aria-label="Return type"><h4><BadgeCheck size={15} aria-hidden="true" />Returns</h4><p>{entry.returns}</p></section>}
        {entry.parameters?.length ? <ParamGroups params={entry.parameters.map(p => ({ ...p, required: !isOptional(p, entry.syntax) }))} /> : null}
      </Step> : null}
      {entry.example && <ExampleSteps n={++n} name={entry.name} project={tech} examples={{
        simple: { title: entry.example.title, summary: entry.example.explanation, files: [{ path: entry.example.file ?? `example.${lang === "py" ? "py" : lang === "bash" ? "sh" : lang}`, lang, code: entry.example.code }] },
        hard: entry.examples?.hard, complex: entry.examples?.complex,
      }} locked={entry.lockedLevels} reason={reason} />}
      <Step n={++n} icon={Lightbulb} title="Key API details" wide>
        <KeyCards key={entry.name} cards={keyCardsFor(entry, displayName, kind)} />
        {entry.related?.length ? <p className={styles.related}><span>Related</span>{entry.related.map(r => has(r) ? <button key={r} type="button" onClick={() => onRelated(r)}><code>{r}</code></button> : <code key={r}>{r}</code>)}</p> : null}
      </Step>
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
/** `active`: whether to load the APIs yet. The home page renders the studio (its heading and frame) in the first HTML for
 *  crawlers, and starts loading only once a visitor reaches it. */
export function ApiStudio({ id, name, kinds = [], count, active = true }: { id: string; name: string; kinds?: KindLook[]; count?: number; active?: boolean }) {
  const names = STUDIO_APIS[id];
  const [state, setState] = useState<{ id: string; data: StudioResponse | null } | null>(null);
  const [data, setData] = useState<{ id: string; payload: ExplorerPayload | null } | null>(null);
  const [choice, setChoice] = useState<Choice | null>(null);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [onlyFree, setOnlyFree] = useState(false);
  useEffect(() => {
    if (!names || !active) return;
    let live = true;
    loadStudio(id).then(result => { if (live) setState({ id, data: result }); }, () => { if (live) setState({ id, data: null }); });
    return () => { live = false; };
  }, [id, names, active]);
  useEffect(() => {
    if (!active) return;
    let live = true;
    // Started inside a promise, so a missing or failing fetch shows the retry message instead of throwing.
    Promise.resolve().then(() => fetch(`/api/landing/api-reference/${encodeURIComponent(id)}`)).then(r => r.ok ? r.json() as Promise<ExplorerPayload> : Promise.reject(new Error(String(r.status))))
      .then(payload => { if (live) setData({ id, payload }); }, () => { if (live) setData({ id, payload: null }); });
    return () => { live = false; };
  }, [id, active]);

  const loaded = state?.id === id ? state.data : undefined;
  const tech: StudioTech | null | undefined = !names ? null : loaded === undefined ? undefined : loaded?.tech ?? null;
  const payload = data?.id === id ? data.payload : undefined;
  const entries = useMemo(() => payload?.entries ?? [], [payload]);
  const kindOf = useCallback((k: string) => kinds.find(x => x.k === k), [kinds]);
  const kindCounts = useMemo(() => { const m = new Map<string, number>(); for (const e of entries) m.set(e.kind, (m.get(e.kind) ?? 0) + 1); return [...m].sort((a, b) => b[1] - a[1]); }, [entries]);
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const listed = entries.filter(e => (kind === "all" || e.kind === kind) && (!onlyFree || !e.locked) && terms.every(t => `${e.name} ${e.summary ?? ""}`.toLowerCase().includes(t)));
  const locked = entries.filter(e => e.locked).length;
  const kindLabel = kind === "all" ? "All APIs" : kindOf(kind)?.label ?? kind;
  const reason = payload?.reason ?? loaded?.reason ?? null;
  const member = payload?.member ?? loaded?.member ?? false;

  // The default page: the first deep dive, else the first API a visitor can read.
  const current: Choice | null = choice ?? (names?.length ? { deep: true, name: names[0] } : (() => { const first = listed.find(e => !e.locked) ?? listed[0]; return first ? { deep: false, name: first.name } : null; })());
  const deepApi = current?.deep ? tech?.apis.find(a => a.name === current.name) : undefined;
  const entry = current && !current.deep ? entries.find(e => e.name === current.name) : undefined;
  // The list under its package/module accordions (user request 2026-12-04); a search or filter opens every heading.
  const groups = byModule(listed, e => e.module ?? "More APIs", payload?.modules);
  const filtering = terms.length > 0 || kind !== "all" || onlyFree;
  // Suggestions for the search box: every API with the module it sits under (smart-search.tsx).
  // Each with its kind's icon and colour (user request 2026-12-06), in "Try searching", recent searches and matches alike.
  const suggestions = useMemo(() => entries.map(e => ({ value: e.name, detail: [e.module, kindOf(e.kind)?.label].filter(Boolean).join(" · "), icon: KIND_CODE_ICON[e.kind] ?? CodeXml, color: kindOf(e.kind)?.c ?? "#8e8e93" })), [entries, kindOf]);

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
        {payload && (member ? <span><ShieldCheck size={13} aria-hidden="true" /><b>{entries.filter(e => e.origin === "official").length}</b> checked pages</span>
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
            {/* The search and, beside it, a filter button whose shadcn dropdown holds every API kind (user request 2026-12-06). */}
            <div className={styles.exFind}>
              <label className={styles.exSearch}><Search size={14} aria-hidden="true" /><SmartSearch value={query} onValueChange={setQuery} placeholder={`Search ${entries.length} APIs`} aria-label={`Search ${name} APIs`} historyKey={`api-studio:${id}`}
                suggestions={suggestions} onPick={pick => { const found = entries.find(e => e.name === pick.value); if (found) setChoice({ deep: false, name: found.name }); }} /></label>
              <DropdownMenu>
                <DropdownMenuTrigger className={styles.exFilter} data-active={kind !== "all" || onlyFree ? "" : undefined} style={{ "--kc": kind === "all" ? "#0071e3" : kindOf(kind)?.c ?? "#8e8e93" } as CSSProperties}
                  aria-label={`Filter ${name} APIs by kind: ${kindLabel}${onlyFree ? ", free only" : ""}`} title="Filter by kind">
                  {kind === "all" ? <ListFilter size={15} aria-hidden="true" /> : <KindCodeIcon code={kind} size={15} />}
                  {(kind !== "all" || onlyFree) && <i aria-hidden="true" />}
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className={`w-60 ${styles.exMenu}`}>
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>API kinds</DropdownMenuLabel>
                    <DropdownMenuRadioGroup value={kind} onValueChange={value => setKind(String(value))}>
                      <DropdownMenuRadioItem closeOnClick value="all" style={{ "--kc": "#0071e3" } as CSSProperties}><KindCodeIcon code="all" size={15} className={styles.exMenuIcon} /><span>All APIs</span><small>{entries.length}</small></DropdownMenuRadioItem>
                      {kindCounts.map(([k, n]) => <DropdownMenuRadioItem closeOnClick key={k} value={k} style={{ "--kc": kindOf(k)?.c ?? "#8e8e93" } as CSSProperties}>
                        <KindCodeIcon code={k} size={15} className={styles.exMenuIcon} /><span>{kindOf(k)?.label ?? k}</span><small>{n}</small>
                      </DropdownMenuRadioItem>)}
                    </DropdownMenuRadioGroup>
                  </DropdownMenuGroup>
                  {!member && <><DropdownMenuSeparator /><DropdownMenuCheckboxItem checked={onlyFree} onCheckedChange={checked => setOnlyFree(Boolean(checked))}><Unlock size={15} className={styles.exMenuIcon} aria-hidden="true" /><span>Only the free APIs</span></DropdownMenuCheckboxItem></>}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
            {(kind !== "all" || onlyFree || terms.length > 0) && <p className={styles.exActive} aria-live="polite">
              <span><b>{listed.length}</b> of {entries.length}</span>
              {kind !== "all" && <button type="button" style={{ "--kc": kindOf(kind)?.c ?? "#8e8e93" } as CSSProperties} onClick={() => setKind("all")} aria-label={`Remove the ${kindLabel} filter`}><KindCodeIcon code={kind} size={12} />{kindLabel}<X size={12} aria-hidden="true" /></button>}
              {onlyFree && <button type="button" onClick={() => setOnlyFree(false)} aria-label="Remove the free-only filter"><Unlock size={12} aria-hidden="true" />Free<X size={12} aria-hidden="true" /></button>}
              <button type="button" data-clear="" onClick={() => { setQuery(""); setKind("all"); setOnlyFree(false); }}>Clear all</button>
            </p>}
            <div className={styles.exGroups}><ApiModuleGroups key={id} ordered label={`${name} APIs by module`} technology={name} technologyId={id} lang={payload.lang} category={payload.category} expandAll={filtering}
              initial={[(entry?.module ?? groups[0]?.name) || ""]} groups={groups.map(group => ({ name: group.name, path: payload.headingPaths?.[group.name], count: group.items.length, rows: group.items.map(e => <li key={e.name} className={styles.exRow}><button type="button" aria-pressed={Boolean(current && !current.deep && current.name === e.name)} data-origin={e.origin} onClick={() => setChoice({ deep: false, name: e.name })}>
              <i aria-hidden="true" style={{ background: kindOf(e.kind)?.c ?? "#8e8e93" }} /><code>{codeCased(e.name, e.syntax, e.example?.code)}</code>{e.locked ? <Lock size={12} aria-label="Subscribers only" /> : e.origin === "official" ? <ShieldCheck size={12} aria-label="Checked" /> : null}</button><span className={styles.exInfo}><ApiNameInfo name={e.name} kind={e.kind} lang={payload.lang} technology={name} module={group.name} path={e.path} /></span></li>) }))} /></div>
            {!listed.length && <p className={styles.exEmpty}>No API matches. Try another word.</p>}
          </>}
      </aside>

      <div className={styles.exMain}>
        {current?.deep ? (tech === undefined ? <div className={styles.loading} role="status"><span /><span /><span />Opening the {name} studio…</div>
          : !deepApi ? <p className={styles.loading} role="status">This studio could not load. Choose the technology again to retry.</p>
          : deepApi.locked ? <LockedPanel name={deepApi.name} summary={deepApi.summary} reason={reason} />
          : <ApiDetail key={`${id}-${deepApi.name}`} api={deepApi} tech={id} reason={reason} />)
          : entry ? <ExplorerDetail key={entry.name} entry={entry} tech={id} kindOf={kindOf} onRelated={n => setChoice({ deep: false, name: n })} has={n => entries.some(e => e.name === n)} reason={reason} />
          : payload === undefined ? <div className={styles.loading} role="status"><span /><span /><span />Opening the {name} studio…</div> : null}
      </div>
    </div>
  </section>;
}
