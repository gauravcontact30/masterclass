"use client";

import { Children, useId, useState, type ReactNode } from "react";
import { cardParams, compactSignature, highlightCode, paramFallback, type DocParam } from "@/lib/api-signature";
import { Check, ChevronDown, Copy, SlidersHorizontal } from "lucide-react";
import { PillPager } from "./pill-pager";
import styles from "./api-signature-block.module.css";

/** Which language a signature reads as, for the editor tab's file name and the fallback notes. */
const isJs = (signature: string) => /=>|[{}]|\?:|\b(const|let|new|function|async)\b|<[A-Z]/.test(signature) && !/\bNone\b|\bself\b|->/.test(signature);

/**
 * A free API's usage as a light, Apple-style code editor (user requests 2026-12-09: no horizontal scrollbar, the code
 * shown in full, "light color Apple theme like code editor or IDE format with proper syntax explanation pointwise for
 * each different parameters", every card and panel the same size). The window bar, the usage line coloured as an IDE
 * colours it (two lines at most; the copy button copies the whole signature), then every parameter point by point:
 * its name, type, whether it is required or its default, and what it is for, from the official docs (`docParams`) or, when
 * they say nothing, from the signature itself. Parameters are an accordion (user request 2026-12-09: no bullets, a red
 * star for required, gaps between rows): the name, ★ when required, the type and default; opening a row explains it.
 * The panel has one fixed height; a long parameter list scrolls inside it.
 */
/** `file`: the editor tab's name, when the code is not a Python or TypeScript signature (a YAML template, a shell command). */
export function SignatureBlock({ signature, docParams, action, file }: Readonly<{ signature: string; docParams?: DocParam[]; action?: ReactNode; file?: string }>) {
  const js = isJs(signature);
  // `self` and `cls` are never passed by the caller, so the usage line leaves them out: `Decoder(self)` → `Decoder()`.
  const callable = signature.replace(/\(\s*(?:self|cls)\s*(?:,\s*|(?=\)))/, "(");
  // A multi-line signature is a snippet (`@dataclass` over a class, a Dockerfile): shown whole, as written, with the
  // documented parameters if there are any, never parsed for a call.
  const snippet = signature.trim().includes("\n");
  const params = snippet ? (docParams ? cardParams("", docParams) : []) : cardParams(signature, docParams);
  const count = params.filter(param => param.kind === "param" || param.kind === "rest").length;
  const group = useId();
  const firstParam = params.findIndex(param => param.kind === "param" || param.kind === "rest");
  // No arguments (user request 2026-12-09): the window bar and the syntax only, no empty body.
  const bare = params.length === 0;
  // With parameters the list below explains each, so the line keeps only the required ones; without, the whole
  // syntax is the content (user request 2026-12-09: "contents should be display completely"), never shortened.
  const usage = snippet ? signature.trim() : bare ? callable.replace(/\s+/g, " ").trim() : compactSignature(callable, 72);
  return <figure className={styles.ide} data-bare={bare || undefined} data-snippet={(snippet && !bare) || undefined}>
    <figcaption className={styles.bar}>
      <span className={styles.lights} aria-hidden="true"><i /><i /><i /></span>
      <span className={styles.file}>{file ?? (js ? "usage.ts" : "usage.py")}</span>
      {!bare && <small>{count} {count === 1 ? "parameter" : "parameters"}</small>}
      {action}
    </figcaption>
    <pre className={styles.code} title={signature}><code>{highlightCode(usage).map((token, index) => token.tone ? <span key={index} data-tone={token.tone}>{token.text}</span> : token.text)}</code></pre>
    {params.length > 0
      ? <div className={styles.paramsWrap}>
        <p className={styles.legend}><span>Parameters</span><span><abbr className={styles.req} title="Required">★</abbr> required</span></p>
        <ol className={styles.params} tabIndex={0} aria-label={`Parameters, ${count}`}>{params.map((param, index) => {
          if (param.kind === "keyword-only" || param.kind === "positional-only")
            return <li key={`${param.name}-${index}`} className={styles.divider} data-kind={param.kind}><span>{param.kind === "keyword-only" ? "Keyword-only below: pass as name=value" : "Positional-only above: pass by position"}</span></li>;
          const note = param.note ?? paramFallback(param, js ? "js" : "python");
          return <li key={`${param.name}-${index}`} data-kind={param.kind}>
            {/* One open at a time (an exclusive accordion); the first starts open. */}
            <details name={group} open={index === firstParam || undefined}>
              <summary>
                <code className={styles.paramName}>{param.name}</code>
                {param.required && <abbr className={styles.req} title="Required">★<span className={styles.srOnly}> required</span></abbr>}
                {param.type && <code className={styles.paramType}>{param.type}</code>}
                {param.value !== undefined && <span className={styles.badge}>= {param.value}</span>}
                <ChevronDown className={styles.chevron} size={14} aria-hidden="true" />
              </summary>
              <div className={styles.paramBody}>
                {param.type && <code className={styles.paramTypeFull}>{param.type}</code>}
                {param.value !== undefined && <p className={styles.paramDefault}>Default <code>{param.value}</code></p>}
                <p>{note}</p>
                {!param.required && param.value === undefined && param.kind === "param" && <small>Optional</small>}
              </div>
            </details>
          </li>;
        })}</ol>
      </div>
      : null}
  </figure>;
}

/**
 * Cards six to a page (user requests 2026-12-09: "proper pagination if there are more cards in 'Start Here' tab", first
 * ten, then six per page). The cards are rendered by the caller (on the server, for the dashboard) and only sliced here.
 */
/** A worked example for an API with no signature of its own (lib/api-starter-examples.ts). */
export type StarterExample = { file: string; code: string; adjust: string[] };

function CopyExample({ text, label }: Readonly<{ text: string; label: string }>) {
  const [done, setDone] = useState(false);
  return <button type="button" aria-label={done ? "Copied" : label} title={done ? "Copied" : label}
    onClick={() => { void navigator.clipboard?.writeText(text).then(() => { setDone(true); setTimeout(() => setDone(false), 1600); }, () => {}); }}>
    {done ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
  </button>;
}

/** "Set `x` here" → text with its `code` spans set in code type. */
const withCode = (text: string) => text.split(/(`[^`]+`)/).map((part, index) => part.length > 2 && part.startsWith("`") && part.endsWith("`") ? <code key={index}>{part.slice(1, -1)}</code> : part);

/**
 * A free API card's worked example and what to adjust (user request 2026-12-10: no card may stop at "Its page is being
 * written"): the code in the same light editor as a signature, then the settings a reader would typically change. It
 * scrolls inside its card, so every card in a row keeps one height. Used on the landing page and every API Docs page.
 */
export function StarterBlock({ name, example, className }: Readonly<{ name: string; example: StarterExample; className?: string }>) {
  return <div className={[styles.starter, className].filter(Boolean).join(" ")} tabIndex={0} role="region" aria-label={`${name}: example and what to adjust`}>
    <SignatureBlock signature={example.code} file={example.file} action={<CopyExample text={example.code} label={`Copy the ${name} example`} />} />
    <p className={styles.adjustHead}><SlidersHorizontal size={13} aria-hidden="true" />What you can adjust<span>{example.adjust.length}</span></p>
    <ul className={styles.adjust}>{example.adjust.map(point => <li key={point}>{withCode(point)}</li>)}</ul>
  </div>;
}

export function PagedCards({ children, className, pagerClassName, perPage = 6, label, noun = "cards" }: Readonly<{ children: ReactNode; className?: string; pagerClassName?: string; perPage?: number; label: string; noun?: string }>) {
  const items = Children.toArray(children);
  const pages = Math.max(1, Math.ceil(items.length / perPage));
  const [page, setPage] = useState(0);
  const current = Math.min(page, pages - 1);
  const id = useId();
  return <>
    <ol id={id} className={className} start={current * perPage + 1}>{items.slice(current * perPage, (current + 1) * perPage)}</ol>
    <PillPager className={pagerClassName ?? styles.pager} page={current} pages={pages} total={items.length} perPage={perPage} onPage={setPage} label={label} noun={noun} controls={id} compact />
  </>;
}
