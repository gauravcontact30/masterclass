/**
 * Where each API is imported from, for the info icons beside module headings and API names (user request
 * 2026-12-04: "display its package/module name with full nested path and its actual name"). Pure: the server passes in
 * what it knows about one API and gets back the module it comes from and its fully qualified name, e.g.
 * `ToolStrategy` → from `langchain.agents.structured_output`, full `langchain.agents.structured_output.ToolStrategy`.
 *
 * Most reliable first:
 *   1. the import line that brings the API into scope in its own code examples (Python, JS/TS, Rust, Go), which is
 *      what an editor would write;
 *   2. a hand-written reference's package name (`next/navigation`) or the module the official reference defines it in;
 *   3. the API's module heading, when that heading is itself a module path (`pandas.DataFrame` for `df.nlargest`).
 * Anything else has no path: the tooltip then names its heading only, never a guess.
 */

export type ApiPath = { from: string; full: string };

type Binding = { source: string; imported: string | null };

/** A heading or package name that reads as a module path rather than a description. */
export const isModulePath = (text: string) => /^(@[\w.-]+\/)?[a-z_][\w.-]*([./:][\w.@-]+)*(::[\w]+)*$/.test(text) || /^(@[\w.-]+\/)?[\w-]+(::\w+)+$/.test(text);
/** A project's own file (`./app.js`, `app.main`'s relative cousin): not a package anyone installs. */
const isLocal = (source: string) => source.startsWith(".") || source.startsWith("/");

const ident = (text: string) => text.trim().replace(/^type\s+/, "");

/** The names the code imports, each mapped to where it comes from; `imported: null` for a whole-module binding. */
export function importBindings(code: string): Map<string, Binding> {
  const out = new Map<string, Binding>();
  const set = (local: string, binding: Binding) => { if (local && !out.has(local) && !isLocal(binding.source)) out.set(local, binding); };
  // Python: from a.b import (X, Y as Z) / import a.b as c / import a.b
  for (const match of code.matchAll(/^[ \t]*from\s+([\w.]+)\s+import\s+(\([^)]*\)|[^\n#]+)/gm)) {
    if (match[1].startsWith(".")) continue;
    for (const part of match[2].replace(/[()\\]/g, " ").split(",")) {
      const [name, alias] = part.trim().split(/\s+as\s+/);
      if (name && name !== "*" && /^\w+$/.test(name)) set((alias ?? name).trim(), { source: match[1], imported: name });
    }
  }
  for (const match of code.matchAll(/^[ \t]*import\s+([\w.]+(?:\s+as\s+\w+)?(?:\s*,\s*[\w.]+(?:\s+as\s+\w+)?)*)\s*$/gm)) {
    for (const part of match[1].split(",")) {
      const [name, alias] = part.trim().split(/\s+as\s+/);
      set(alias ? alias.trim() : name.split(".")[0], { source: alias ? name : name.split(".")[0], imported: null });
      if (!alias && name.includes(".")) set(name, { source: name, imported: null });
    }
  }
  // JS/TS: import X, { a, b as c } from "m" / import * as X from "m" / import type { T } from "m"
  for (const match of code.matchAll(/import\s+(?:type\s+)?([^;'"]*?)\s+from\s+["']([^"']+)["']/g)) {
    const source = match[2];
    const clause = match[1];
    const named = clause.match(/\{([^}]*)\}/);
    if (named) for (const part of named[1].split(",")) {
      const [name, alias] = ident(part).split(/\s+as\s+/);
      if (name && /^[\w$]+$/.test(name)) set((alias ?? name).trim(), { source, imported: name === "default" ? null : name });
    }
    const star = clause.match(/\*\s+as\s+([\w$]+)/); if (star) set(star[1], { source, imported: null });
    const plain = clause.replace(/\{[^}]*\}/, "").replace(/\*\s+as\s+[\w$]+/, "").replace(/,/g, " ").trim();
    if (/^[\w$]+$/.test(plain)) set(plain, { source, imported: null });
  }
  // CommonJS: const { a, b: c } = require("m") / const x = require("m")
  for (const match of code.matchAll(/(?:const|let|var)\s+(\{[^}]*\}|[\w$]+)\s*=\s*require\(\s*["']([^"']+)["']\s*\)(\.[\w$]+)?/g)) {
    const source = match[2];
    if (match[1].startsWith("{")) for (const part of match[1].slice(1, -1).split(",")) {
      const [name, alias] = part.split(":").map(text => text.trim());
      if (name && /^[\w$]+$/.test(name)) set(alias || name, { source, imported: name });
    } else set(match[1], match[3] ? { source, imported: match[3].slice(1) } : { source, imported: null });
  }
  // Rust: use a::b::{C, D as E}; / use a::b::C;
  for (const match of code.matchAll(/^\s*use\s+([\w:]+?)::\{([^}]*)\};/gm)) {
    for (const part of match[2].split(",")) {
      const [name, alias] = part.trim().split(/\s+as\s+/);
      if (name && /^\w+$/.test(name) && name !== "self") set((alias ?? name).trim(), { source: match[1], imported: name });
    }
  }
  for (const match of code.matchAll(/^\s*use\s+([\w:]+)::(\w+)(?:\s+as\s+(\w+))?;/gm)) set(match[3] ?? match[2], { source: match[1], imported: match[2] });
  // Go: import "net/http" / import ( "fmt"; alias "pkg/x" )
  for (const match of code.matchAll(/^\s*import\s+(?:\(([^)]*)\)|((?:\w+\s+)?"[^"]+"))/gm)) {
    for (const line of (match[1] ?? match[2]).split(/\n|;/)) {
      const spec = line.trim().match(/^(?:(\w+)\s+)?"([^"]+)"$/);
      if (spec) set(spec[1] ?? spec[2].split("/").pop()!, { source: spec[2], imported: null });
    }
  }
  return out;
}

const join = (from: string, rest: string) => rest ? `${from}${from.includes("::") ? "::" : "."}${rest}` : from;
/** An API name without call parentheses, decorators' `@` or a leading `new`. */
const bare = (name: string) => name.replace(/\([\s\S]*$/, "").replace(/^(new\s+|@)/, "").trim();
/** The last segment of a module path: `node:fs` → `fs`, `keras.Model` → `Model`. */
const tail = (path: string) => path.split(/[.:/]/).pop() ?? path;

/**
 * Where one API comes from. `reference` is a hand-written package name, `code` every example the API has, `module`
 * its heading in the module accordions.
 */
export function apiPath(name: string, { reference, code = [], module }: { reference?: string; code?: string[]; module?: string }): ApiPath | undefined {
  const clean = bare(name);
  const identifier = /^[\w$]+(\.[\w$]+)*$/.test(clean);
  if (identifier) {
    const parts = clean.split(".");
    for (const sample of code) {
      const bindings = importBindings(sample);
      // The longest dotted prefix bound by an import: `np.linalg.norm` matches `np`, `tf.keras.layers.Dense` may match `tf.keras`.
      for (let size = parts.length; size >= 1; size--) {
        const binding = bindings.get(parts.slice(0, size).join("."));
        if (!binding) continue;
        const rest = parts.slice(size).join(".");
        if (binding.imported) return { from: binding.source, full: join(binding.source, [binding.imported, rest].filter(Boolean).join(".")) };
        return { from: binding.source, full: join(binding.source, rest) };
      }
    }
  }
  if (reference && isModulePath(reference)) {
    // `next/navigation` + usePathname; a reference that already ends with the name (`node:fs.readFile`) stays as it is.
    // `Client.list_runs` in `langsmith.client.Client`: the class is already the module's last part.
    const parts = clean.split(".");
    const own = parts.length > 1 && tail(reference) === parts[0] ? parts.slice(1).join(".") : clean;
    const full = !identifier || reference === clean || reference.endsWith(`.${clean}`) ? reference : join(reference, own);
    return { from: reference, full };
  }
  if (module && isModulePath(module)) {
    if (!identifier || clean === tail(module)) return { from: module, full: module };
    const parts = clean.split(".");
    // A class heading (`keras.Model`) holding another class (`Sequential`): the class sits beside it, in the parent module.
    if (parts.length === 1 && /^[A-Z]/.test(clean) && /^[A-Z]/.test(tail(module)) && module.includes(".")) {
      const parent = module.slice(0, module.lastIndexOf("."));
      return { from: parent, full: join(parent, clean) };
    }
    // `df.nlargest` under pandas.DataFrame: the instance name gives way to the module; `np.linalg.norm` keeps its own path.
    const rest = parts.length > 1 && /^[a-z_]\w*$/.test(parts[0]) && !module.split(/[./]/).includes(parts[0]) ? parts.slice(1).join(".") : clean;
    const full = rest.startsWith(`${module}.`) || rest === module ? rest : join(module, rest);
    return { from: module, full };
  }
  return undefined;
}

/**
 * A heading's own module path: the heading itself when it is one (`@clerk/nextjs`, `fastapi (FastAPI app)`), else the
 * module most of its APIs come from. A kind heading ("Classes") is only given a path when all of its APIs share it.
 */
export function headingPath(heading: string, paths: (ApiPath | undefined)[], kindHeading = false): string | undefined {
  const own = heading.replace(/ \(.*\)$/, "");
  if (!kindHeading && isModulePath(own)) return own;
  const count = new Map<string, number>();
  for (const path of paths) if (path) count.set(path.from, (count.get(path.from) ?? 0) + 1);
  const [best] = [...count].sort((a, b) => b[1] - a[1]);
  if (!best) return undefined;
  if (kindHeading && (count.size > 1 || best[1] < paths.length)) return undefined;
  // A descriptive heading ("Getting started") gets a path only when most of its APIs really do come from it.
  if (best[1] * 2 <= paths.length) return undefined;
  return best[0];
}

/** The language a technology's examples are written in, as far as import lines go. */
export type ImportLang = "py" | "js" | "rust" | "go" | "other";

/** A code language label (`python`, `tsx`, `rust`) as an ImportLang. */
export function importLang(language = ""): ImportLang {
  const lang = language.toLowerCase();
  if (/^(py|python)/.test(lang)) return "py";
  if (/^(js|jsx|ts|tsx|javascript|typescript|mjs|cjs|vue|svelte|astro)$/.test(lang)) return "js";
  if (lang === "rust" || lang === "rs") return "rust";
  if (lang === "go" || lang === "golang") return "go";
  return "other";
}

const head = (name: string) => bare(name).split(".")[0];

/**
 * The line a developer types to use an API, as an editor would auto-import it (user request 2026-12-04: "its real
 * package/module name as we use in IDE ... while importing"): `from langsmith import traceable`,
 * `import numpy as np`, `import { useQuery } from "@tanstack/react-query";`, `use std::vec::Vec;`. Settings, commands
 * and endpoints are not imported, so they get how they are used instead. Undefined when there is nothing true to say.
 */
export function importStatement(name: string, kind: string, path: ApiPath | undefined, lang: ImportLang): string | undefined {
  // Concepts, UI components (Langflow's canvas) and modules overviews are not imported.
  if (kind === "Co" && lang !== "js" || kind === "M" || kind === "CON") return undefined;
  if (kind === "ENV") return lang === "js" ? `process.env.${name}` : lang === "py" ? `os.environ["${name}"]` : `export ${name}=…`;
  if (kind === "CLI") return `$ ${name}`;
  if (kind === "SVC") return name;
  if (!path) return undefined;
  const { from, full } = path;
  if (from === "builtins") return "# built in: no import needed";
  const sep = from.includes("::") ? "::" : ".";
  const rest = full.startsWith(`${from}${sep}`) ? full.slice(from.length + sep.length) : "";
  const first = rest.split(/\.|::/)[0];
  const local = head(name);
  if (lang === "rust" || from.includes("::")) return `use ${from}${first ? `::${first}` : ""};`;
  if (lang === "go") return `import "${from}"`;
  if (lang === "js" || /^@|\/|^node:/.test(from)) {
    if (!first) return `import ${/^[A-Za-z_$][\w$]*$/.test(local) ? local : "pkg"} from "${from}";`;
    // `React.useState`, `express.Router`: the name starts from the package's default or namespace import.
    if (local !== first && bare(name).includes(".") && /^[A-Za-z_$][\w$]*$/.test(local)) return `import ${local} from "${from}";`;
    return `import { ${first} } from "${from}";`;
  }
  // Python (and anything dotted): a class module (`pandas.DataFrame`) is imported from its parent.
  const tail = from.split(".").pop() ?? from;
  // So is a module the name starts from (`ndarray.choose` in numpy.ndarray, `core_schema.int_schema`): `from numpy import ndarray`.
  if ((/^[A-Z]/.test(tail) || local === tail && bare(name).includes(".")) && from.includes(".")) return `from ${from.slice(0, from.lastIndexOf("."))} import ${tail}`;
  if (!first) return `import ${from}`;
  // The name already spells its module out (`os.path.join`, `numpy.linalg.norm`): import the top package.
  if (bare(name) === full) return `import ${from.split(".")[0]}`;
  // An alias in the name (`np.linalg.norm`, `F.relu`): the module under that alias.
  if (local !== first && bare(name).includes(".")) return `import ${from} as ${local}`;
  return `from ${from} import ${first}`;
}
