import type { StudioFile } from "./types";

/*
 * The output panel of each file in an API Studio example (user request 2026-12-03: "result/output of each code file in
 * a separate output panel"). The file the run command starts shows the example's real run output. Every other file
 * shows what it contributes, read from its own code: what it exports, which files import it, or what a config file
 * sets. Nothing is invented: a module that prints nothing says so.
 */
export type FileOutput =
  | { kind: "run"; run?: string; output?: string }
  | { kind: "module"; exports: string[]; usedBy: string[]; loadedBy?: string; entry: string }
  | { kind: "config"; label: string; items: string[]; entry: string };

const stem = (path: string) => path.replace(/\.[^./]+$/, "");
const base = (path: string) => path.split("/").at(-1) ?? path;
const isConfig = (path: string) => /(^|\/)\.env|\.(ya?ml|json|toml|txt|ini|cfg)$|(^|\/)[\w-]+\.config\.(ts|js|mjs|cjs)$/.test(path);
const isTest = (path: string) => /(\.spec\.|\.test\.)|(^|\/)test_[\w-]+\.py$/.test(path);

/**
 * The file the run command starts: named in it (as a path, a module or uvicorn's module:app), a test file for a test
 * run, else the last code file that no other file imports (the page or route a dev server serves, not a helper).
 */
export function entryFile(files: StudioFile[], run?: string): string {
  const tokens = (run ?? "").split(/\s+/).flatMap(token => [token, token.split(":")[0], token.replace(/^\.\//, "")]).filter(Boolean);
  const named = files.find(file => tokens.some(token => token === file.path || token === stem(file.path) || token.replace(/\./g, "/") === stem(file.path)));
  if (named) return named.path;
  if (/\b(test|pytest|vitest|jest)\b/.test(run ?? "")) { const test = files.find(file => isTest(file.path)); if (test) return test.path; }
  const code = [...files].reverse().filter(file => !isConfig(file.path));
  return (code.find(file => !importedBy(file, files).length) ?? code[0] ?? files.at(-1))?.path ?? "";
}

/** Top-level names a file defines for others to use. */
export function fileExports(file: StudioFile): string[] {
  const names: string[] = [];
  const add = (name: string) => { if (name && !names.includes(name)) names.push(name); };
  if (file.lang === "py") {
    for (const line of file.code.split("\n")) {
      const fn = /^(?:async\s+)?def\s+([A-Za-z_]\w*)/.exec(line); if (fn) { add(`${fn[1]}()`); continue; }
      const cls = /^class\s+([A-Za-z_]\w*)/.exec(line); if (cls) { add(`class ${cls[1]}`); continue; }
      const value = /^([A-Za-z_]\w*)\s*(?::[^=]+)?=(?!=)/.exec(line); if (value && !value[1].startsWith("__")) add(value[1]);
    }
    return names;
  }
  for (const line of file.code.split("\n")) {
    const declared = /^export\s+(default\s+)?(?:async\s+)?(function\*?|const|let|class|type|interface|enum)\s+([A-Za-z_$][\w$]*)/.exec(line);
    if (declared) { add(declared[2].startsWith("function") ? `${declared[3]}()` : declared[2] === "type" || declared[2] === "interface" ? `type ${declared[3]}` : declared[3]); continue; }
    if (/^export\s+default\b/.test(line)) { add("default export"); continue; }
    const list = /^export\s*\{([^}]*)\}/.exec(line);
    if (list) list[1].split(",").map(part => part.trim().split(/\s+as\s+/).at(-1) ?? "").forEach(add);
  }
  return names;
}

/** The modules a file imports, as written ("@/lib/catalog", "./parts", "support.tools"). */
function importsOf(file: StudioFile): string[] {
  const specs: string[] = [];
  if (file.lang === "py") {
    for (const match of file.code.matchAll(/^\s*from\s+([\w.]+)\s+import\b/gm)) specs.push(match[1]);
    for (const match of file.code.matchAll(/^\s*import\s+([\w.]+)/gm)) specs.push(match[1]);
    return specs.map(spec => spec.replace(/^\.+/, "").replace(/\./g, "/"));
  }
  for (const match of file.code.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) specs.push(match[1].replace(/^@\//, "").replace(/^(\.\.?\/)+/, ""));
  return specs;
}

/** The other files that import this one. */
export function importedBy(file: StudioFile, files: StudioFile[]): string[] {
  const target = stem(file.path);
  return files.filter(other => other !== file && importsOf(other).some(spec => spec && (target === spec || target.endsWith(`/${spec}`)))).map(other => other.path);
}

/** Who loads a file that no other file imports: the framework, by its file name, or the run command. */
function loader(path: string, run?: string): string | undefined {
  const route = /^(?:src\/)?app\/(.*?)\/?(page|layout|route)\.(tsx?|jsx?)$/.exec(path);
  if (route) return `Next.js serves it as ${route[2] === "route" ? "the route handler for" : route[2] === "layout" ? "the layout of" : "the page"} /${route[1].replace(/^\(.*?\)\/?/, "")}`;
  if (/^(?:src\/)?(proxy|middleware)\.(ts|js)$/.test(path)) return "Next.js runs it before every matched request";
  return run ? `Loaded when you run ${run}` : undefined;
}

/** What a config file sets: variables, packages, a workflow's jobs or top-level keys. */
function configItems(file: StudioFile): { label: string; items: string[] } {
  const lines = file.code.split("\n").map(line => line.trim()).filter(line => line && !line.startsWith("#"));
  const name = base(file.path);
  if (name.startsWith(".env")) return { label: "Environment variables it sets", items: lines.map(line => line.split("=")[0]).filter(key => /^[A-Z_][A-Z0-9_]*$/.test(key)) };
  if (name === "requirements.txt") return { label: "Packages it installs", items: lines };
  if (/\.ya?ml$/.test(name)) {
    const jobs = [...file.code.matchAll(/^ {2}([\w-]+):\s*$/gm)].map(match => match[1]);
    const title = /^name:\s*(.+)$/m.exec(file.code)?.[1];
    return { label: title ? `Workflow "${title.replace(/["']/g, "")}", its jobs` : "Its jobs", items: jobs };
  }
  if (name.endsWith(".json")) { try { return { label: "Top-level keys", items: Object.keys(JSON.parse(file.code) as object) }; } catch { return { label: "Settings", items: [] }; } }
  const keys = [...file.code.matchAll(/^\s{2}([A-Za-z_]\w*)\s*:/gm)].map(match => match[1]);
  return { label: "Settings it exports", items: [...new Set(keys)] };
}

/** The output panel of one file of an example. */
export function fileOutput(file: StudioFile, files: StudioFile[], run?: string, output?: string): FileOutput {
  const entry = entryFile(files, run);
  if (file.path === entry) return { kind: "run", run, output };
  if (isConfig(file.path)) return { kind: "config", entry, ...configItems(file) };
  const usedBy = importedBy(file, files);
  return { kind: "module", exports: fileExports(file), usedBy, loadedBy: usedBy.length ? undefined : loader(file.path, run), entry };
}

