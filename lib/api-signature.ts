/*
 * Signatures as the API Docs cards show them (user request 2026-12-09: "contents are having long text in the card"):
 * a one-line usage with only the arguments a caller must pass, and the full signature one parameter per line.
 * Pure string work, so the landing page and the dashboard read the same result.
 */

/** Splits on commas outside brackets and quotes: `a, b=(1, 2), c: dict[str, int]` → three parts. */
export function splitTopLevel(text: string): string[] {
  const parts: string[] = [];
  let depth = 0, quote = "", start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quote) { if (ch === quote && text[i - 1] !== "\\") quote = ""; continue; }
    if (ch === "\"" || ch === "'" || ch === "`") quote = ch;
    else if ("([{<".includes(ch)) depth++;
    else if (")]}>".includes(ch) && !(ch === ">" && text[i - 1] === "=")) depth = Math.max(0, depth - 1);
    else if (ch === "," && depth === 0) { parts.push(text.slice(start, i).trim()); start = i + 1; }
  }
  const last = text.slice(start).trim();
  if (last) parts.push(last);
  return parts.filter(Boolean);
}

/** The first call in a signature: `head(params)tail`, or undefined when there is no balanced call. */
function firstCall(signature: string): { head: string; params: string; tail: string } | undefined {
  const open = signature.indexOf("(");
  if (open <= 0) return undefined;
  let depth = 0, quote = "";
  for (let i = open; i < signature.length; i++) {
    const ch = signature[i];
    if (quote) { if (ch === quote && signature[i - 1] !== "\\") quote = ""; continue; }
    if (ch === "\"" || ch === "'" || ch === "`") quote = ch;
    else if (ch === "(") depth++;
    else if (ch === ")" && --depth === 0) return { head: signature.slice(0, open), params: signature.slice(open + 1, i), tail: signature.slice(i + 1) };
  }
  return undefined;
}

const MARKERS = new Set(["*", "/", "self", "cls", "**kwargs", "*args", "...", "…"]);
/** Whether a parameter has a default (`x=None`, `x: int = 3`, `x?: T`), so a caller may leave it out. */
const optional = (param: string) => /\?\s*:/.test(param) || /(^|[^=!<>])=(?!=|>)/.test(param.replace(/\([^)]*\)|\[[^\]]*\]|\{[^}]*\}/g, ""));
/** A declared parameter's name: `nodes: dict[str, X]` → `nodes`; a call's argument stays as written. */
const nameOf = (param: string) => /^[A-Za-z_$][\w$]*\??\s*:(?!:)/.test(param) ? param.slice(0, param.indexOf(":")).replace(/\?$/, "").trim() : param;

/** One-line usage: the required arguments, at most `keep` of them, then "…" when anything was left out. */
export function compactSignature(signature: string, max = 64, keep = 3): string {
  const line = signature.replace(/\s+/g, " ").trim();
  if (line.length <= max) return line;
  const call = firstCall(line);
  if (!call) return `${line.slice(0, max - 1).trimEnd()}…`;
  const params = splitTopLevel(call.params);
  const required = params.filter(param => !MARKERS.has(param) && !optional(param)).map(nameOf);
  const shown = required.slice(0, keep).map(arg => {
    // An options object (`{ queryKey, queryFn, enabled?, … }`): its required keys, then "…".
    if (/^\{.*\}$/.test(arg) && arg.length > 28) {
      const keys = splitTopLevel(arg.slice(1, -1)).filter(key => !optional(key)).map(nameOf);
      return `{ ${[...keys.slice(0, 2), "…"].join(", ")} }`;
    }
    return arg.length > 28 ? `${arg.slice(0, 27)}…` : arg;
  });
  const more = params.filter(param => !MARKERS.has(param)).length > shown.length;
  const head = call.head.length > 40 ? `…${call.head.slice(-39)}` : call.head;
  return `${head}(${[...shown, ...(more ? ["…"] : [])].join(", ")})${call.tail.trim().startsWith("->") || call.tail.trim().startsWith(":") ? "" : call.tail.trim() ? " …" : ""}`;
}

/** The full signature, one parameter per line, for the card's expandable panel. */
export function formatSignature(signature: string): { text: string; params: number } {
  const line = signature.replace(/\s+/g, " ").trim();
  const call = firstCall(line);
  if (!call) return { text: line, params: 0 };
  const params = splitTopLevel(call.params);
  if (params.length < 2) return { text: line, params: params.filter(param => !MARKERS.has(param)).length };
  return { text: `${call.head}(\n${params.map(param => `  ${param},`).join("\n")}\n)${call.tail}`, params: params.filter(param => !MARKERS.has(param)).length };
}

/** One parameter of a signature, for the point-wise list under the usage line (user request 2026-12-09). */
export type SignatureParam = { name: string; type?: string; value?: string; required: boolean; kind: "param" | "rest" | "keyword-only" | "positional-only" };

/** The index of the first top-level `=` that assigns a default (not `==`, `=>`, `<=`, `>=`, `!=`), or -1. */
function defaultAt(param: string): number {
  let depth = 0, quote = "";
  for (let i = 0; i < param.length; i++) {
    const ch = param[i];
    if (quote) { if (ch === quote && param[i - 1] !== "\\") quote = ""; continue; }
    if (ch === "\"" || ch === "'" || ch === "`") quote = ch;
    else if ("([{<".includes(ch)) depth++;
    else if (")]}".includes(ch) || (ch === ">" && param[i - 1] !== "=")) depth = Math.max(0, depth - 1);
    else if (ch === "=" && depth === 0 && !"=<>!".includes(param[i - 1] ?? "") && !"=>".includes(param[i + 1] ?? "")) return i;
  }
  return -1;
}

/** The parameters of a signature's first call, in order; `self` and `cls` are left out, `*` and `/` kept as markers. */
export function signatureParams(signature: string): SignatureParam[] {
  const call = firstCall(signature.replace(/\s+/g, " ").trim());
  if (!call) return [];
  return splitTopLevel(call.params).filter(param => param !== "self" && param !== "cls").map((param): SignatureParam => {
    if (param === "*") return { name: "*", required: false, kind: "keyword-only" };
    if (param === "/") return { name: "/", required: false, kind: "positional-only" };
    const at = defaultAt(param);
    const head = (at < 0 ? param : param.slice(0, at)).trim(), value = at < 0 ? undefined : param.slice(at + 1).trim();
    const typed = /^(\.{3}|\*{1,2})?[A-Za-z_$][\w$]*\??\s*:(?!:)/.exec(head);
    const name = typed ? head.slice(0, head.indexOf(":")).trim() : head;
    const type = typed ? head.slice(head.indexOf(":") + 1).trim() : undefined;
    const rest = /^(\.{3}|\*{1,2})/.test(name);
    return { name: name.replace(/\?$/, ""), type, value, required: !rest && value === undefined && !name.endsWith("?"), kind: rest ? "rest" : "param" };
  });
}

/** A parameter as the official docs list it. */
export type DocParam = { name: string; type?: string; note: string };

/**
 * The parameter list a card shows: the signature's own parameters, each with its documented note where the docs name
 * it; but when the signature is a usage example (`StateGraph(State)`) whose arguments the docs do not name, the
 * documented parameters themselves (none of its arguments is a documented name).
 */
export function cardParams(signature: string, documented: DocParam[] = []): (SignatureParam & { note?: string })[] {
  const own = signatureParams(signature);
  const byKey = new Map(documented.map(item => [paramKey(item.name.split(/[\s,(]/)[0]), item]));
  const named = own.filter(param => param.kind === "param" || param.kind === "rest");
  const matched = named.filter(param => byKey.has(paramKey(param.name))).length;
  if (documented.length > 0 && matched === 0) {
    return documented.map(item => ({ name: item.name.replace(/\?$/, ""), type: item.type, required: !/^optional\b/i.test(item.note) && !item.name.endsWith("?"), kind: /^(\.{3}|\*{1,2})/.test(item.name) ? "rest" : "param", note: item.note }));
  }
  return own.map(param => ({ ...param, note: byKey.get(paramKey(param.name))?.note }));
}

/** The key a parameter's description is stored under: its bare name (`**kwargs` → `kwargs`, `nodes?` → `nodes`). */
export const paramKey = (name: string) => name.replace(/^(\.{3}|\*{1,2})/, "").replace(/\?$/, "").trim().toLowerCase();

/** A plain-English line for a parameter whose documentation says nothing about it. */
export function paramFallback(param: SignatureParam, language: "python" | "js" = "python"): string {
  if (param.kind === "keyword-only") return "Every parameter after this one is keyword-only: pass it as name=value.";
  if (param.kind === "positional-only") return "Every parameter before this one is positional-only: pass it by position, not by name.";
  if (param.name.startsWith("**")) return "Any extra keyword arguments, passed through as a dict.";
  if (param.name.startsWith("*")) return "Any number of extra positional arguments.";
  if (param.name.startsWith("...")) return "Any number of extra arguments, collected into an array.";
  if (param.value !== undefined) return `Optional: leave it out to use the default, ${param.value}.`;
  if (!param.required) return "Optional: leave it out when you do not need it.";
  return language === "js" || !param.type ? "Required: pass it on every call." : `Required: pass a ${param.type}.`;
}

/** Syntax colouring for the usage line, as a light IDE does it: the call, keywords, types, strings, numbers. */
export type CodeToken = { text: string; tone?: "fn" | "kw" | "type" | "str" | "num" | "deco" | "punct" | "param" };
const TOKEN = /("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|`[^`]*`)|(\b\d+(?:\.\d+)?\b)|(@[A-Za-z_][\w.]*)|\b(def|class|const|let|var|async|await|new|return|None|True|False|null|undefined|true|false|import|from|function|lambda|yield|typeof|keyof|in|of)\b|([A-Za-z_$][\w$]*)(?=\s*\()|\b([A-Z][\w$]*)\b|([A-Za-z_$][\w$]*)(?=\s*[?]?[:=](?![:=]))|([()[\]{},.:=|<>*?&]+)/g;
export function highlightCode(code: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  let last = 0;
  for (const match of code.matchAll(TOKEN)) {
    if (match.index > last) tokens.push({ text: code.slice(last, match.index) });
    const tone = match[1] ? "str" : match[2] ? "num" : match[3] ? "deco" : match[4] ? "kw" : match[5] ? "fn" : match[6] ? "type" : match[7] ? "param" : "punct";
    tokens.push({ text: match[0], tone });
    last = match.index + match[0].length;
  }
  if (last < code.length) tokens.push({ text: code.slice(last) });
  return tokens;
}
