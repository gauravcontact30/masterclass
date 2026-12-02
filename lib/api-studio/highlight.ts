import type { StudioLang } from "./types";

/*
 * A small syntax highlighter for the API Studio editor (no library: the landing page stays light). It scans the code
 * once with one pattern per language and classifies each piece: keyword, string, comment, number, function, type,
 * decorator, JSX tag, attribute or property. Colours follow Xcode's light theme (components/api-studio.module.css).
 */
export type TokenKind = "kw" | "str" | "com" | "num" | "fn" | "type" | "deco" | "tag" | "attr" | "plain";
export type Token = { kind: TokenKind; text: string };

const TS_KW = new Set("abstract as async await break case catch class const continue debugger default delete do else enum export extends false finally for from function get if implements import in instanceof interface keyof let new null of private protected public readonly return satisfies set static super switch this throw true try type typeof undefined var void while yield".split(" "));
const PY_KW = new Set("and as assert async await break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield match case".split(" "));
const PY_BUILTIN = new Set("print len range dict list str int float bool set tuple type isinstance super enumerate zip sum min max sorted open".split(" "));
const JSON_KW = new Set(["true", "false", "null"]);

const PATTERN: Record<StudioLang, RegExp> = {
  ts: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(<\/?[A-Za-z][\w.]*)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g,
  tsx: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|\{\/\*[\s\S]*?\*\/\})|(`(?:\\[\s\S]|[^`\\])*`|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(<\/?[A-Za-z][\w.]*)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g,
  py: /(#[^\n]*)|((?:[rbfuRBFU]{1,2})?(?:"""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|(@[A-Za-z_][\w.]*)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_][\w]*)/g,
  bash: /(#[^\n]*)|("(?:\\.|[^"\\])*"|'[^']*')|(--?[A-Za-z][\w-]*)|(\b\d+\b)|([A-Za-z_][\w./:-]*)/g,
  json: /(\/\/[^\n]*)|("(?:\\.|[^"\\])*")(\s*:)?|(-?\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)/g,
  http: /(#[^\n]*)|("(?:\\.|[^"\\])*")|(^(?:GET|POST|PUT|PATCH|DELETE)\b)|(\b\d+\b)|(^[A-Za-z-]+(?=:))/gm,
};

function word(lang: StudioLang, text: string, next: string): TokenKind {
  if (lang === "py") {
    if (PY_KW.has(text)) return "kw";
    if (PY_BUILTIN.has(text) && next === "(") return "fn";
  } else if (lang === "ts" || lang === "tsx") {
    if (TS_KW.has(text)) return "kw";
  } else if (lang === "json") return JSON_KW.has(text) ? "kw" : "plain";
  if (next === "(") return /^[A-Z]/.test(text) ? "type" : "fn";
  if (/^[A-Z][A-Za-z0-9]*$/.test(text) && text.length > 1 && !/^[A-Z0-9_]+$/.test(text)) return "type";
  return "plain";
}

/** The code as lines of tokens. */
export function highlight(code: string, lang: StudioLang): Token[][] {
  const tokens: Token[] = [];
  const re = new RegExp(PATTERN[lang].source, PATTERN[lang].flags);
  let at = 0; let m: RegExpExecArray | null;
  const push = (kind: TokenKind, text: string) => { if (text) tokens.push({ kind, text }); };
  while ((m = re.exec(code))) {
    if (m[0] === "") { re.lastIndex++; continue; }
    push("plain", code.slice(at, m.index));
    const rest = code.slice(m.index + m[0].length).match(/^\s*(.)/)?.[1] ?? "";
    if (lang === "json") {
      if (m[1]) push("com", m[1]);
      else if (m[2]) { push(m[3] ? "attr" : "str", m[2]); push("plain", m[3] ?? ""); }
      else if (m[4]) push("num", m[4]);
      else push(word(lang, m[5], rest), m[5]);
    } else if (lang === "bash") {
      const lineStart = /(^|\n)\s*$/.test(code.slice(0, m.index));
      if (m[1]) push("com", m[1]); else if (m[2]) push("str", m[2]); else if (m[3]) push("attr", m[3]); else if (m[4]) push("num", m[4]);
      else push(lineStart ? "fn" : "plain", m[5]);
    } else if (lang === "http") {
      if (m[1]) push("com", m[1]); else if (m[2]) push("str", m[2]); else if (m[3]) push("kw", m[3]); else if (m[4]) push("num", m[4]); else push("attr", m[5]);
    } else {
      const [, comment, string, third, number, name] = m;
      if (comment) push("com", comment);
      else if (string) push("str", string);
      else if (third) push(lang === "py" ? "deco" : "tag", third);
      else if (number) push("num", number);
      // A JSX attribute: a name right before "=" inside a tag.
      else if (lang === "tsx" && code[m.index + name.length] === "=" && /<[A-Za-z][^>]*$/.test(code.slice(Math.max(0, m.index - 200), m.index))) push("attr", name);
      // An object key or keyword argument ("name:" in TS, "name=" in a Python call) reads as a property.
      else if (lang !== "py" && code[m.index + name.length] === ":" && code[m.index + name.length + 1] !== ":" && !TS_KW.has(name) && /[{,(]\s*$/.test(code.slice(Math.max(0, m.index - 80), m.index))) push("attr", name);
      else push(word(lang, name, rest), name);
    }
    at = m.index + m[0].length;
  }
  push("plain", code.slice(at));
  // Split into lines, cutting tokens that span several (block comments, multi-line strings).
  const lines: Token[][] = [[]];
  for (const token of tokens) token.text.split("\n").forEach((part, i) => { if (i) lines.push([]); if (part) lines.at(-1)!.push({ kind: token.kind, text: part }); });
  return lines;
}
