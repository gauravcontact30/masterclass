"use client";
import { useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronRight, Copy, FileCode2, Folder, FolderOpen, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { highlightLines } from "@/lib/code-highlight";
import { fileLanguage } from "@/lib/code-line-notes";
import { languageLabel } from "@/lib/code-run";
import type { ProblemFile } from "@/lib/tech-problems/types";
import styles from "./problem-ide.module.css";

type Node = { name: string; path: string; children: Node[]; index?: number };

/** A folder tree from the files' paths; the shared project folder is the tree's root, so it is not repeated. */
function buildTree(files: ProblemFile[], root: string): Node[] {
  const top: Node = { name: root, path: "", children: [] };
  files.forEach((item, index) => {
    const parts = item.path.replace(/^\/+/, "").split("/");
    if (parts[0] === root && parts.length > 1) parts.shift();
    let node = top;
    parts.forEach((part, depth) => {
      const path = parts.slice(0, depth + 1).join("/");
      const leaf = depth === parts.length - 1;
      let next = node.children.find(child => child.name === part && (child.index === undefined) === !leaf);
      if (!next) { next = { name: part, path, children: [], index: leaf ? index : undefined }; node.children.push(next); }
      node = next;
    });
  });
  const sort = (nodes: Node[]): Node[] => nodes.sort((a, b) => Number(a.index !== undefined) - Number(b.index !== undefined) || a.name.localeCompare(b.name)).map(node => ({ ...node, children: sort(node.children) }));
  return sort(top.children);
}

const baseName = (path: string) => path.split("/").at(-1) ?? path;
const EXT_TONE: Record<string, string> = { py: "python", ts: "ts", tsx: "ts", js: "js", json: "json", yml: "yaml", yaml: "yaml", sql: "sql", txt: "text", md: "text" };
const PLAIN: Record<string, string> = { txt: "Plain Text", md: "Markdown", sql: "SQL", lua: "Lua", json: "JSON", yml: "YAML", yaml: "YAML", toml: "TOML" };
/** The status bar's language: the file's own type for plain and data files, which the highlighter guesses badly. */
const languageName = (path: string, guessed: string) => /dockerfile/i.test(baseName(path)) ? "Dockerfile" : PLAIN[path.split(".").at(-1)?.toLowerCase() ?? ""] ?? guessed;
const toneOf = (path: string) => /dockerfile/i.test(baseName(path)) ? "docker" : EXT_TONE[path.split(".").at(-1)?.toLowerCase() ?? ""] ?? "text";

/**
 * The light, Xcode-style editor of a Tech problem's codebase (user request 2026-12-12): a window with traffic lights,
 * a collapsible Explorer of the whole project, one tab per file, line numbers and a status bar.
 */
export function ProblemIde({ files, root, label }: { files: ProblemFile[]; root: string; label: string }) {
  const id = useId();
  const [active, setActive] = useState(0);
  // null: the default for the screen (open on desktop, closed on phones, decided in CSS so server and browser agree).
  const [explorerChoice, setExplorerChoice] = useState<boolean | null>(null);
  const explorer = explorerChoice ?? true;
  const toggleExplorer = () => setExplorerChoice(current => !(current ?? !window.matchMedia("(max-width: 760px)").matches));
  const [closed, setClosed] = useState<Set<string>>(() => new Set());
  const [copied, setCopied] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const tree = useMemo(() => buildTree(files, root), [files, root]);
  const current = files[Math.min(active, files.length - 1)];
  const language = useMemo(() => fileLanguage(current?.code ?? "", current?.path ?? ""), [current]);
  const lines = useMemo(() => highlightLines(current?.code ?? "", language), [current, language]);
  if (!current) return null;
  const relative = (path: string) => path.replace(/^\/+/, "").replace(new RegExp(`^${root}/`), "");

  const open = (index: number) => { setActive(index); setCopied(false); };
  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const next = event.key === "ArrowRight" ? (index + 1) % files.length : event.key === "ArrowLeft" ? (index - 1 + files.length) % files.length
      : event.key === "Home" ? 0 : event.key === "End" ? files.length - 1 : null;
    if (next === null) return;
    event.preventDefault(); open(next); tabs.current[next]?.focus();
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(current.code); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { setCopied(false); }
  };
  const toggleFolder = (path: string) => setClosed(previous => { const next = new Set(previous); if (next.has(path)) next.delete(path); else next.add(path); return next; });

  const renderNodes = (nodes: Node[], depth: number) => <ul role={depth ? "group" : "tree"} aria-label={depth ? undefined : `${root} files`}>
    {nodes.map(node => node.index === undefined
      ? <li key={node.path} role="treeitem" aria-selected={false} aria-expanded={!closed.has(node.path)}>
          <button type="button" className={styles.folder} style={{ paddingLeft: 10 + depth * 14 }} onClick={() => toggleFolder(node.path)}>
            <ChevronRight size={12} className={styles.twisty} data-open={!closed.has(node.path) || undefined} aria-hidden="true" />
            {closed.has(node.path) ? <Folder size={14} aria-hidden="true" /> : <FolderOpen size={14} aria-hidden="true" />}{node.name}
          </button>
          {!closed.has(node.path) && renderNodes(node.children, depth + 1)}
        </li>
      : <li key={node.path} role="treeitem" aria-selected={node.index === active}>
          <button type="button" className={styles.file} style={{ paddingLeft: 24 + depth * 14 }} aria-current={node.index === active || undefined} onClick={() => open(node.index!)}>
            <span className={styles.dot} data-tone={toneOf(node.name)} aria-hidden="true" />{node.name}
          </button>
        </li>)}
  </ul>;

  return <figure className={styles.window} aria-label={label} data-explorer={explorerChoice === null ? "auto" : explorer ? "open" : "closed"}>
    <figcaption className={styles.titlebar}>
      <span className={styles.lights} aria-hidden="true"><i /><i /><i /></span>
      <button type="button" className={styles.sidebarToggle} onClick={toggleExplorer} aria-expanded={explorer} aria-controls={`${id}-explorer`}
        title={explorer ? "Hide the Explorer" : "Show the Explorer"}>
        {explorer ? <PanelLeftClose size={15} aria-hidden="true" /> : <PanelLeftOpen size={15} aria-hidden="true" />}
        <span className={styles.srOnly}>{explorer ? "Hide the Explorer" : "Show the Explorer"}</span>
      </button>
      <span className={styles.title}><FileCode2 size={13} aria-hidden="true" />{root}<span aria-hidden="true"> — </span><b>{baseName(current.path)}</b></span>
      <span className={styles.count}>{files.length} files</span>
    </figcaption>
    <div className={styles.body}>
      <nav id={`${id}-explorer`} className={styles.explorer} aria-label="Explorer" inert={!explorer} aria-hidden={!explorer || undefined}>
        <p className={styles.explorerHead}>Explorer</p>
        <p className={styles.projectName}><FolderOpen size={14} aria-hidden="true" />{root}</p>
        {renderNodes(tree, 0)}
      </nav>
      <div className={styles.editor}>
        <div className={styles.tabs} role="tablist" aria-label={`${root} open files`}>
          {files.map((item, index) => <button key={item.path} ref={element => { tabs.current[index] = element; }} type="button" role="tab" id={`${id}-tab-${index}`}
            aria-selected={index === active} aria-controls={`${id}-code`} tabIndex={index === active ? 0 : -1} className={styles.tab}
            onClick={() => open(index)} onKeyDown={event => onTabKey(event, index)} title={relative(item.path)}>
            <span className={styles.dot} data-tone={toneOf(item.path)} aria-hidden="true" />{baseName(item.path)}
          </button>)}
        </div>
        <div className={styles.crumbs}>
          <span>{[root, ...relative(current.path).split("/")].map((part, index, all) => <span key={`${part}-${index}`}>{part}{index < all.length - 1 && <ChevronRight size={11} aria-hidden="true" />}</span>)}</span>
          <button type="button" className={styles.copy} onClick={() => void copy()} aria-label={`Copy ${baseName(current.path)}`}>
            {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}{copied ? "Copied" : "Copy"}
          </button>
        </div>
        <pre id={`${id}-code`} role="tabpanel" aria-labelledby={`${id}-tab-${active}`} className={styles.code} tabIndex={0}><code>
          {lines.map((line, index) => <span key={index} className={styles.line}>
            <span className={styles.gutter} aria-hidden="true">{index + 1}</span>
            <span>{line.map((token, position) => <span key={position} data-token={token.tone || undefined}>{token.text}</span>)}{"\n"}</span>
          </span>)}
        </code></pre>
        <div className={styles.status} aria-hidden="true">
          <span>{languageName(current.path, languageLabel(language))}</span><span>{lines.length} lines</span><span>UTF-8</span><span>LF</span><span className={styles.statusEnd}>Spaces: {/\.py$/.test(current.path) ? 4 : 2}</span>
        </div>
      </div>
    </div>
  </figure>;
}
