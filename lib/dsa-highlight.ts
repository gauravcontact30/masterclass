import type { DsaLanguage } from "./dsa-topics";

/**
 * A small syntax highlighter for the DSA programs (C++, Java, Python): comments, strings, numbers, keywords, types and
 * function calls. The API Docs studio's highlighter (lib/api-studio/highlight.ts) covers web languages only.
 */
export type DsaTokenKind = "kw" | "str" | "com" | "num" | "fn" | "type" | "pre" | "plain";
export type DsaToken = { kind: DsaTokenKind; text: string };

const words = (list: string) => new Set(list.split(" "));
const KEYWORDS: Record<DsaLanguage, Set<string>> = {
  cpp: words("auto bool break case char class const constexpr continue default delete do double else enum explicit false for if inline int long namespace new nullptr operator private protected public return short signed size_t sizeof static struct switch template this true typedef typename unsigned using void while"),
  java: words("abstract boolean break byte case catch char class continue default do double else enum extends false final finally float for if implements import int interface long new null package private protected public return short static super switch this throw throws true try var void while"),
  python: words("and as assert break class continue def del elif else except False finally for from global if import in is lambda None nonlocal not or pass raise return True try while with yield"),
};
const BUILTINS: Record<DsaLanguage, Set<string>> = {
  cpp: words("std vector string pair array deque queue stack priority_queue unordered_map unordered_set map set list forward_list bitset greater stringstream"),
  java: words("String Integer Long Double Character Boolean Math System Arrays Collections List ArrayList LinkedList Map HashMap TreeMap Set HashSet Deque ArrayDeque Queue PriorityQueue Comparator StringBuilder Object"),
  python: words("int str list dict set tuple len range enumerate zip sorted reversed sum min max any all print float object super isinstance"),
};

const COMMENT: Record<DsaLanguage, string> = { cpp: String.raw`\/\/[^\n]*|\/\*[\s\S]*?\*\/`, java: String.raw`\/\/[^\n]*|\/\*[\s\S]*?\*\/`, python: String.raw`#[^\n]*` };
const PATTERN = (lang: DsaLanguage) => new RegExp([
  `(${COMMENT[lang]})`,                                                                     // 1 comment
  lang === "cpp" ? String.raw`(^[ \t]*#[a-z]+[^\n]*)` : lang === "python" ? String.raw`(@[A-Za-z_][\w.]*)` : String.raw`(@[A-Za-z_]\w*)`, // 2 preprocessor / decorator / annotation
  String.raw`("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')`,                                    // 3 string or char
  String.raw`(\b(?:0[xXbB][\da-fA-F_']+|\d[\d_']*(?:\.\d+)?(?:[eE][+-]?\d+)?)[LlUuFf]*\b)`, // 4 number
  String.raw`([A-Za-z_]\w*)`,                                                               // 5 word
].join("|"), "gm");

/** The program as lines of tokens. */
export function highlightDsa(code: string, lang: DsaLanguage): DsaToken[][] {
  const lines: DsaToken[][] = [[]];
  const push = (kind: DsaTokenKind, text: string) => {
    text.split("\n").forEach((part, i) => {
      if (i > 0) lines.push([]);
      if (part) lines[lines.length - 1].push({ kind, text: part });
    });
  };
  const re = PATTERN(lang);
  let at = 0;
  for (let m = re.exec(code); m; m = re.exec(code)) {
    if (m.index > at) push("plain", code.slice(at, m.index));
    const [text, comment, pre, str, num, word] = m;
    if (comment) push("com", text);
    else if (pre) push("pre", text);
    else if (str) push("str", text);
    else if (num) push("num", text);
    else if (word) {
      const after = code.slice(m.index + word.length).match(/^\s*(\(|<)/)?.[1];
      if (KEYWORDS[lang].has(word)) push("kw", word);
      else if (/^[A-Z][a-z]\w*$/.test(word)) push("type", word);
      else if (BUILTINS[lang].has(word)) push(lang === "python" ? "fn" : "type", word);
      else if (after === "(") push("fn", word);
      else push("plain", word);
    }
    at = m.index + text.length;
  }
  if (at < code.length) push("plain", code.slice(at));
  return lines;
}
