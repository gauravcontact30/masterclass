/**
 * Lists the rest of the public API of twelve technologies from their official sources (user request 2026-12-05: "add
 * the following technologies API details … DSA, Zustand, Next.js 16+, React 19+, TanStack, FastAPI, Pandas, Playwright,
 * LangServe, Python, TypeScript, Nest js"), the way scripts/import-python-reference.mjs lists NumPy and Pydantic:
 *
 *   Python, pandas, FastAPI   the objects.inv inventories their documentation publishes (Sphinx, mkdocstrings);
 *   Next.js 16                the API reference shipped inside the installed `next` package (node_modules/next/dist/docs);
 *   React 19                  react.dev's reference sidebar (reactjs/react.dev src/sidebarReference.json);
 *   TypeScript                the compiler's own option declarations (the installed `typescript` package);
 *   TanStack                  the generated references in the Query, Router, Table, Form and Virtual repositories;
 *   Playwright                the API source files the docs are built from (microsoft/playwright docs/src), JS only;
 *   NestJS                    the public exports (index.d.ts) of the published @nestjs packages;
 *   LangServe, Zustand        their small public surfaces, listed by hand from the source and docs (below);
 *   DSA                       the built-ins used for data structures and algorithms: Python's list, dict, set,
 *                             collections, heapq, bisect and itertools (docs.python.org inventory) and JavaScript's
 *                             Array, Map, Set, String, Math and typed arrays (MDN).
 *
 * Writes lib/api-docs-more-reference.json (per technology, each new API's name, kind and status) and
 * content/official/more-reference.json (per technology and name: module, official page, and for DSA and some NestJS
 * packages the heading it is listed under). Names the catalog already has are skipped as rows. The official cards
 * (npm run official:api) and Hard/Complex examples (npm run official:examples) follow.
 *
 *   npx tsx scripts/import-more-reference.ts            # fetch, write both files, print counts
 *   npx tsx scripts/import-more-reference.ts --dry-run  # counts only
 *   npx tsx scripts/import-more-reference.ts --only python,pandas
 */
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { execFileSync } from "node:child_process";
import { inflateSync } from "node:zlib";
import ts from "typescript";
import catalog from "../lib/api-docs-catalog.json";
import { LANGSERVE_PACKAGE } from "../lib/api-docs-agentic";

const ROOT = process.cwd();
const dryRun = process.argv.includes("--dry-run");
const onlyAt = process.argv.indexOf("--only");
const only = onlyAt > 0 ? process.argv[onlyAt + 1].split(",") : undefined;
const UA = { "User-Agent": "Mozilla/5.0 (compatible; api-docs-indexer)" };

type Row = { name: string; kind: string; status: string; module: string; url: string; heading?: string };
const known = (id: string) => new Set<string>(id === "langserve" ? LANGSERVE_PACKAGE.entries.map(e => e.name)
  : (catalog.packages.find(pkg => pkg.id === id)?.entries ?? []).map(entry => entry.name));

/** Collects one technology's rows: the first row for a name wins, names the catalog has are dropped at the end. */
class Rows {
  private rows = new Map<string, Row>();
  add(name: string, row: Omit<Row, "name" | "status"> & { status?: string }) {
    if (!name || this.rows.has(name)) return;
    this.rows.set(name, { name, status: "s", ...row });
  }
  has(name: string) { return this.rows.has(name); }
  list(id: string, extraKnown: (name: string) => boolean = () => false) {
    const have = known(id);
    return [...this.rows.values()].filter(row => !have.has(row.name) && !extraKnown(row.name));
  }
}

async function text(url: string) {
  const response = await fetch(url, { headers: UA });
  if (!response.ok) throw new Error(`fetch failed: ${url} (${response.status})`);
  return response.text();
}
/** Several files at once, a few at a time. */
async function texts(urls: string[], width = 8) {
  const out: string[] = [];
  for (let i = 0; i < urls.length; i += width) out.push(...await Promise.all(urls.slice(i, i + width).map(text)));
  return out;
}
/** One objects.inv as rows of { name, role, url }. */
async function inventory(base: string) {
  const response = await fetch(`${base}objects.inv`, { headers: UA });
  if (!response.ok) throw new Error(`fetch failed: ${base}objects.inv (${response.status})`);
  const bytes = Buffer.from(await response.arrayBuffer());
  let at = 0; for (let line = 0; line < 4; line++) at = bytes.indexOf(10, at) + 1;
  return inflateSync(bytes.subarray(at)).toString("utf8").split("\n").flatMap(line => {
    const match = line.match(/^(.+?)\s+(py:\w+)\s+-?\d+\s+(\S+)\s+/);
    if (!match) return [];
    const [, name, role, uri] = match;
    return [{ name, role, url: base + uri.replace(/\$$/, name) }];
  });
}
/** A GitHub repository's file paths at HEAD (one API call per repository; set GITHUB_TOKEN past the hourly anonymous limit). */
async function tree(repo: string) {
  const headers = { ...UA, ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}) };
  const response = await fetch(`https://api.github.com/repos/${repo}/git/trees/HEAD?recursive=1`, { headers });
  if (!response.ok) throw new Error(`GitHub tree failed: ${repo} (${response.status}${response.status === 403 ? ", rate limited: set GITHUB_TOKEN" : ""})`);
  const json = await response.json() as { tree: { path: string }[] };
  return json.tree.map(item => item.path);
}
const raw = (repo: string, path: string) => `https://raw.githubusercontent.com/${repo}/HEAD/${path}`;
const isPrivate = (name: string) => name.split(".").some(part => part.startsWith("_"));

/* ================= Python ================= */
const PY = "https://docs.python.org/3/";
type Inv = Awaited<ReturnType<typeof inventory>>;
function pythonModules(items: Inv) {
  const modules = new Set(items.filter(item => item.role === "py:module").map(item => item.name));
  return (name: string) => { const parts = name.split("."); for (let i = parts.length - 1; i > 0; i--) { const m = parts.slice(0, i).join("."); if (modules.has(m)) return m; } return "builtins"; };
}
/** Standard-library modules listed: their functions, classes and exceptions. */
const PY_MODULES = ("builtins os.path pathlib shutil glob io json csv re datetime time zoneinfo collections itertools functools typing dataclasses enum abc " +
  "contextlib asyncio concurrent.futures threading subprocess logging argparse unittest unittest.mock random decimal secrets " +
  "uuid string textwrap copy pickle sqlite3 urllib.parse tempfile heapq bisect tomllib graphlib queue").split(" ");
/** The classes whose methods are listed too: the ones readers call methods on directly. */
const PY_METHOD_OWNERS = new Set(["pathlib.Path", "pathlib.PurePath", "datetime.datetime", "datetime.date", "datetime.timedelta", "re.Pattern", "re.Match", "collections.deque", "collections.Counter",
  "collections.OrderedDict", "contextlib.ExitStack", "contextlib.AsyncExitStack", "concurrent.futures.Executor", "concurrent.futures.Future", "logging.Logger", "argparse.ArgumentParser",
  "unittest.TestCase", "unittest.mock.Mock", "queue.Queue", "csv.DictWriter", "graphlib.TopologicalSorter", "string.Template", "asyncio.Task", "asyncio.Queue", "asyncio.TaskGroup", "asyncio.Event",
  "asyncio.Lock", "asyncio.Runner", "threading.Thread", "subprocess.Popen", "enum.Enum"]);
const PY_BUILTIN_OWNERS = new Set(["str", "list", "dict", "set"]);
/** Where a class has many methods, the ones its docs and tutorials lead with. */
const PY_METHODS_ONLY: Record<string, RegExp> = {
  "unittest.TestCase": /^(assertEqual|assertNotEqual|assertTrue|assertFalse|assertIs|assertIsNone|assertIsNotNone|assertIn|assertNotIn|assertIsInstance|assertRaises|assertRaisesRegex|assertAlmostEqual|assertCountEqual|assertLogs|assertWarns|setUp|tearDown|setUpClass|tearDownClass|addCleanup|subTest|skipTest|enterContext)$/,
  "argparse.ArgumentParser": /^(add_argument|parse_args|parse_known_args|add_subparsers|add_argument_group|add_mutually_exclusive_group|set_defaults|print_help|error|exit)$/,
  "logging.Logger": /^(debug|info|warning|error|exception|critical|log|setLevel|addHandler|removeHandler|getChild|isEnabledFor)$/,
  "asyncio.Task": /^(cancel|cancelled|done|result|exception|add_done_callback|get_name|set_name|uncancel)$/,
  "asyncio.Queue": /^(put|get|put_nowait|get_nowait|join|task_done|qsize|empty|full|shutdown)$/,
  "queue.Queue": /^(put|get|join|task_done|qsize|empty|shutdown)$/,
  "concurrent.futures.Executor": /^(submit|map|shutdown)$/, "concurrent.futures.Future": /^(result|done|cancel|exception|add_done_callback)$/,
  "threading.Thread": /^(start|join|run|is_alive)$/, "subprocess.Popen": /^(communicate|wait|poll|kill|terminate)$/,
  "datetime.datetime": /^(now|today|fromisoformat|isoformat|strftime|strptime|timestamp|fromtimestamp|replace|astimezone|date|time|combine|utcnow|weekday|isocalendar)$/,
  "datetime.date": /^(today|fromisoformat|isoformat|strftime|replace|weekday)$/, "datetime.timedelta": /^(total_seconds)$/,
  "pathlib.Path": /^(cwd|home|exists|is_file|is_dir|mkdir|iterdir|glob|rglob|walk|read_text|write_text|read_bytes|write_bytes|open|resolve|unlink|rename|replace|rmdir|stat|touch|expanduser|absolute|copy|move|samefile)$/,
  "pathlib.PurePath": /^(name|stem|suffix|suffixes|parent|parents|parts|with_name|with_suffix|with_stem|joinpath|relative_to|is_relative_to|match|full_match|as_posix|is_absolute)$/,
};
/** Built-in exceptions beyond these are rare in application code. */
const PY_EXCEPTIONS = /^(Exception|BaseException|ValueError|TypeError|KeyError|IndexError|AttributeError|NameError|RuntimeError|NotImplementedError|StopIteration|StopAsyncIteration|ZeroDivisionError|OSError|FileNotFoundError|FileExistsError|PermissionError|IsADirectoryError|TimeoutError|ConnectionError|ImportError|ModuleNotFoundError|AssertionError|LookupError|ArithmeticError|OverflowError|RecursionError|UnicodeDecodeError|UnicodeEncodeError|KeyboardInterrupt|SystemExit|GeneratorExit|MemoryError|ExceptionGroup|BaseExceptionGroup|DeprecationWarning|UserWarning|Warning)$/;
/** asyncio's event loop, transports and protocols are for library authors: their methods are left out. */
const PY_SKIP = /^asyncio\.(loop|BaseTransport|ReadTransport|WriteTransport|DatagramTransport|SubprocessTransport|BaseProtocol|Protocol|BufferedProtocol|DatagramProtocol|SubprocessProtocol|AbstractEventLoop|AbstractEventLoopPolicy|DefaultEventLoopPolicy|WindowsSelectorEventLoopPolicy|WindowsProactorEventLoopPolicy|Server|Handle|TimerHandle)\.|^object\.|^decimal\.(Decimal|Context)\.|^logging\.(LoggerAdapter|LogRecord|Filterer)\./;
/** Hand-picked members of the large low-level modules. */
const PY_PICKED: Record<string, string[]> = {
  math: ["sqrt", "isqrt", "floor", "ceil", "trunc", "fabs", "pow", "exp", "log", "log2", "log10", "gcd", "lcm", "comb", "perm", "factorial", "prod", "fsum", "isclose", "isfinite", "isnan", "isinf", "hypot", "dist", "sin", "cos", "radians", "degrees", "pi", "e", "inf", "nan", "tau"],
  time: ["time", "sleep", "perf_counter", "perf_counter_ns", "monotonic", "time_ns", "strftime", "strptime", "localtime", "gmtime", "process_time"],
  base64: ["b64encode", "b64decode", "urlsafe_b64encode", "urlsafe_b64decode"],
  hashlib: ["sha256", "sha1", "md5", "blake2b", "new", "file_digest", "pbkdf2_hmac", "scrypt", "sha3_256"],
  statistics: ["mean", "median", "mode", "stdev", "variance", "quantiles", "fmean", "multimode", "correlation", "linear_regression", "NormalDist"],
  hmac: ["new", "compare_digest", "digest"],
  os: ["getcwd", "chdir", "listdir", "scandir", "walk", "makedirs", "mkdir", "remove", "unlink", "rename", "replace", "rmdir", "removedirs", "stat", "getenv", "putenv", "unsetenv", "environ",
    "cpu_count", "process_cpu_count", "getpid", "getppid", "urandom", "system", "kill", "fspath", "get_terminal_size", "symlink", "chmod", "access", "sep", "linesep", "devnull", "DirEntry", "PathLike", "times", "fork", "execv", "pipe", "dup2", "get_exec_path"],
  sys: ["argv", "path", "exit", "modules", "stdin", "stdout", "stderr", "platform", "version_info", "version", "executable", "getsizeof", "getrecursionlimit", "setrecursionlimit", "maxsize",
    "byteorder", "exc_info", "exception", "getrefcount", "intern", "implementation", "flags", "float_info", "prefix", "base_prefix", "orig_argv", "stdlib_module_names", "set_int_max_str_digits", "audit", "breakpointhook", "excepthook"],
};
const PY_DECORATORS = new Set(["functools.cache", "functools.lru_cache", "functools.cached_property", "functools.wraps", "functools.singledispatch", "functools.total_ordering", "dataclasses.dataclass",
  "contextlib.contextmanager", "contextlib.asynccontextmanager", "typing.overload", "typing.final", "typing.override", "typing.runtime_checkable", "typing.dataclass_transform", "abc.abstractmethod",
  "atexit.register", "enum.unique", "enum.verify", "unittest.skip", "unittest.skipIf", "unittest.skipUnless", "unittest.expectedFailure", "unittest.mock.patch", "functools.singledispatchmethod", "warnings.deprecated"]);

function pythonRows(items: Inv) {
  const out = new Rows(); const moduleOf = pythonModules(items);
  const have = known("python");
  for (const item of items) {
    if (isPrivate(item.name) || /__\w+__/.test(item.name) || PY_SKIP.test(item.name)) continue;
    const mod = moduleOf(item.name);
    const picked = PY_PICKED[mod];
    if (picked) { if (!picked.includes(item.name.slice(mod.length + 1))) continue; }
    else if (!PY_MODULES.includes(mod)) continue;
    const role = item.role;
    const member = item.name.slice(mod === "builtins" ? 0 : mod.length + 1);
    const owner = member.includes(".") ? member.slice(0, member.lastIndexOf(".")) : "";
    if (["py:method", "py:attribute", "py:property"].includes(role) || (owner && role === "py:function")) {
      if (!owner) { if (!picked) continue; }
      else if (mod === "builtins" ? !PY_BUILTIN_OWNERS.has(owner) : !PY_METHOD_OWNERS.has(`${mod}.${owner}`)) continue;
      else if (PY_METHODS_ONLY[`${mod}.${owner}`] && !PY_METHODS_ONLY[`${mod}.${owner}`].test(item.name.split(".").pop()!)) continue;
      // Attributes only for paths (Path.name, .suffix …); other classes' attributes are mostly constructor arguments.
      if (role !== "py:method" && role !== "py:function" && !picked && !/^pathlib\.(PurePath|Path)$/.test(`${mod}.${owner}`)) continue;
    } else if (!["py:function", "py:class", "py:exception", "py:data"].includes(role)) continue;
    if (role === "py:data" && !picked && mod !== "typing") continue;
    // typing's deprecated aliases of collections.abc and builtins (typing.Deque, typing.Mapping …), and asyncio's internals.
    if (/^typing\.(Deque|DefaultDict|OrderedDict|Counter|ChainMap|AbstractSet|ByteString|Collection|Container|ItemsView|KeysView|Mapping|MappingView|MutableMapping|MutableSequence|MutableSet|Sequence|ValuesView|Awaitable|Coroutine|AsyncIterable|AsyncIterator|AsyncGenerator|Reversible|Sized|Hashable|Pattern|Match|ContextManager|AsyncContextManager|Supports\w+|FrozenSet|Set|Type|Text|AnyStr|NoReturn)$/.test(item.name)) continue;
    if (mod === "asyncio" && role === "py:function" && !/^asyncio\.(run|gather|create_task|sleep|wait|wait_for|as_completed|timeout|timeout_at|shield|to_thread|run_coroutine_threadsafe|current_task|all_tasks|get_running_loop|iscoroutine|open_connection|start_server|create_subprocess_exec|create_subprocess_shell|Queue|eager_task_factory)$/.test(item.name)) continue;
    if (/^(decimal|io|sqlite3|string|uuid|hashlib|pickle)$/.test(mod) && role === "py:class" && !/^(decimal\.Decimal|io\.(StringIO|BytesIO)|sqlite3\.(Connection|Cursor|Row)|string\.Template|uuid\.UUID)$/.test(item.name)) continue;
    if (mod === "asyncio" && role === "py:class" && !/^asyncio\.(Task|Future|Queue|PriorityQueue|LifoQueue|TaskGroup|Event|Lock|Semaphore|BoundedSemaphore|Condition|Barrier|Runner|StreamReader|StreamWriter|Timeout)$/.test(item.name)) continue;
    const name = item.name;
    if (mod === "builtins" && role === "py:exception" && !PY_EXCEPTIONS.test(name)) continue;
    // The catalog's own short names (deque, Counter, TypedDict, Any, dataclass) already cover these.
    const short = name.split(".").pop()!;
    if (!owner && mod !== "builtins" && have.has(short)) continue;
    const kind = PY_DECORATORS.has(name) ? "@" : role === "py:exception" ? "ERR" : role === "py:class" ? (mod === "typing" ? "T" : "C")
      : role === "py:data" ? (mod === "typing" ? "T" : "K") : role === "py:method" || (owner && role === "py:function") ? "MTH" : role === "py:function" ? "F" : "P";
    out.add(name, { kind, module: mod, url: item.url, status: /\b(deprecated)\b/i.test(name) ? "d" : "s" });
  }
  return out.list("python");
}

/* ================= DSA ================= */
const MDN = "https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/";
/** What each Python built-in is listed under, by its name's start. */
const DSA_PY: [RegExp, string][] = [
  [/^list\./, "Python · list"], [/^tuple\./, "Python · list"], [/^dict\./, "Python · dict"], [/^(set|frozenset)\./, "Python · set"], [/^str\./, "Python · str"],
  [/^collections\./, "Python · collections"], [/^heapq\./, "Python · heapq"], [/^bisect\./, "Python · bisect"], [/^itertools\./, "Python · itertools"],
  [/^(functools|math)\./, "Python · functools & math"], [/^(graphlib|queue)\./, "Python · graphs & queues"], [/^array\./, "Python · array"],
];
const DSA_PY_NAMES = /^list\.\w+$|^dict\.(get|items|keys|values|pop|popitem|setdefault|update|fromkeys)$|^set\.(add|discard|remove|pop|union|intersection|difference|symmetric_difference|issubset|issuperset|isdisjoint)$|^str\.(join|split|find|count|replace|startswith|isalnum|isalpha|isdigit|lower)$|^collections\.(deque|Counter|OrderedDict|defaultdict|namedtuple|ChainMap)(\.\w+)?$|^heapq\.\w+$|^bisect\.\w+$|^itertools\.(accumulate|batched|chain|combinations|combinations_with_replacement|count|cycle|groupby|islice|pairwise|permutations|product|zip_longest|starmap|takewhile|dropwhile|repeat|tee)$|^functools\.(cache|lru_cache|reduce|cmp_to_key|partial)$|^math\.(comb|perm|gcd|lcm|isqrt|factorial|inf|log2|prod|dist|floor|ceil)$|^graphlib\.TopologicalSorter(\.\w+)?$|^graphlib\.CycleError$|^queue\.(PriorityQueue|Queue|LifoQueue|SimpleQueue)$|^array\.array$/;
const DSA_PY_BUILTINS = ["sorted", "reversed", "enumerate", "zip", "range", "min", "max", "sum", "len", "divmod", "pow", "abs", "map", "filter", "any", "all", "iter", "next", "hash", "id", "ord", "chr", "bin", "int", "slice"];
/** JavaScript built-ins, by MDN page under Global_Objects. */
const DSA_JS: [string, string, string[]][] = [
  ["JavaScript · Array", "Array", ["push", "pop", "shift", "unshift", "slice", "splice", "concat", "indexOf", "lastIndexOf", "includes", "find", "findIndex", "findLast", "findLastIndex", "filter", "map", "reduce", "reduceRight",
    "forEach", "some", "every", "sort", "toSorted", "reverse", "toReversed", "toSpliced", "with", "fill", "flat", "flatMap", "join", "keys", "entries", "values", "at", "copyWithin"]],
  ["JavaScript · Array", "Array (static)", ["from", "of", "isArray", "fromAsync"]],
  ["JavaScript · Map & Set", "Map", ["get", "set", "has", "delete", "clear", "size", "keys", "values", "entries", "forEach"]],
  ["JavaScript · Map & Set", "Map (static)", ["groupBy"]],
  ["JavaScript · Map & Set", "Set", ["add", "has", "delete", "clear", "size", "union", "intersection", "difference", "symmetricDifference", "isSubsetOf", "isSupersetOf", "isDisjointFrom", "values", "forEach"]],
  ["JavaScript · String", "String", ["charAt", "charCodeAt", "codePointAt", "indexOf", "includes", "slice", "substring", "split", "localeCompare", "padStart", "repeat", "replaceAll"]],
  ["JavaScript · Math & Number", "Math", ["max", "min", "floor", "ceil", "trunc", "round", "abs", "sqrt", "log2", "pow", "sign", "random", "hypot", "clz32"]],
  ["JavaScript · Math & Number", "Number", ["MAX_SAFE_INTEGER", "isInteger"]],
  ["JavaScript · Object", "Object", ["keys", "entries", "fromEntries", "groupBy"]],
];
const DSA_JS_CLASSES: [string, string][] = [["Array", "JavaScript · Array"], ["Map", "JavaScript · Map & Set"], ["Set", "JavaScript · Map & Set"],
  ["Int32Array", "JavaScript · Typed arrays"], ["Uint8Array", "JavaScript · Typed arrays"], ["Float64Array", "JavaScript · Typed arrays"], ["BigInt", "JavaScript · Math & Number"], ["Int8Array", "JavaScript · Typed arrays"]];

function dsaRows(items: Inv) {
  const out = new Rows();
  const byName = new Map(items.filter(item => item.role.startsWith("py:")).map(item => [item.name, item]));
  for (const name of DSA_PY_BUILTINS) { const item = byName.get(name); if (item) out.add(name, { kind: item.role === "py:class" ? "C" : "F", module: "builtins", url: item.url, heading: "Python · built-ins" }); }
  for (const item of byName.values()) {
    if (!DSA_PY_NAMES.test(item.name) || /__\w+__/.test(item.name)) continue;
    const heading = DSA_PY.find(([pattern]) => pattern.test(item.name))?.[1] ?? "Python · built-ins";
    const name = item.name.replace(/^collections\./, "");
    const kind = item.role === "py:class" ? "C" : item.role === "py:exception" ? "ERR" : item.role === "py:method" ? "MTH" : item.role === "py:data" ? "K" : item.role === "py:attribute" ? "P"
      : /^functools\.(cache|lru_cache)$/.test(item.name) ? "@" : "F";
    out.add(name, { kind, module: item.name.slice(0, item.name.lastIndexOf(".")) || "builtins", url: item.url, heading });
  }
  for (const [cls, heading] of DSA_JS_CLASSES) out.add(cls, { kind: "C", module: "JavaScript built-in", url: `${MDN}${cls}`, heading });
  for (const [heading, owner, members] of DSA_JS) {
    const cls = owner.replace(" (static)", ""); const isStatic = owner.endsWith("(static)") || ["Math", "Number", "Object"].includes(cls);
    for (const member of members) {
      const name = isStatic ? `${cls}.${member}` : `${cls}.prototype.${member}`;
      const kind = /^[A-Z_]+$/.test(member) ? "K" : member === "size" ? "P" : "MTH";
      out.add(name, { kind, module: "JavaScript built-in", url: `${MDN}${cls}/${member}`, heading });
    }
  }
  return out.list("dsa");
}

/* ================= pandas ================= */
const PANDAS = "https://pandas.pydata.org/docs/";
const PD_OWNERS: Record<string, string> = {
  "pandas.DataFrame": "df", "pandas.Series": "Series", "pandas.Series.str": "Series.str", "pandas.Series.dt": "Series.dt", "pandas.Series.cat": "Series.cat", "pandas.Index": "Index", "pandas.Timestamp": "pd.Timestamp", "pandas.Timedelta": "pd.Timedelta",
  "pandas.Categorical": "pd.Categorical", "pandas.api.typing.DataFrameGroupBy": "DataFrameGroupBy", "pandas.api.typing.Resampler": "Resampler", "pandas.api.typing.Rolling": "Rolling",
  "pandas.api.typing.Expanding": "Expanding", "pandas.api.typing.ExponentialMovingWindow": "EWM",
};
function pandasRows(items: Inv) {
  const out = new Rows();
  for (const item of items) {
    if (!item.role.startsWith("py:") || item.role === "py:module" || isPrivate(item.name) || /__\w+__/.test(item.name)) continue;
    const owner = item.name.slice(0, item.name.lastIndexOf("."));
    const short = item.name.slice(owner.length + 1);
    const memberKind = ["py:method", "py:function"].includes(item.role) ? "MTH" : "P";
    if (PD_OWNERS[owner] && item.role !== "py:class") { out.add(`${PD_OWNERS[owner]}.${short}`, { kind: memberKind, module: owner, url: item.url }); continue; }
    if (owner === "pandas") out.add(`pd.${short}`, { kind: item.role === "py:class" ? "C" : item.role === "py:exception" ? "ERR" : item.role === "py:data" ? "K" : "F", module: "pandas", url: item.url });
    else if (owner === "pandas.api.types") out.add(`pd.api.types.${short}`, { kind: "F", module: owner, url: item.url });
    else if (owner === "pandas.errors" && /^(ParserError|EmptyDataError|MergeError|PerformanceWarning|InvalidIndexError|DtypeWarning|SettingWithCopyWarning|ChainedAssignmentError|IntCastingNaNError|OutOfBoundsDatetime)$/.test(short)) out.add(`pd.errors.${short}`, { kind: "ERR", module: owner, url: item.url });
  }
  // A Series method that a DataFrame method of the same name already covers adds little: the DataFrame one is listed.
  return out.list("pandas", name => name.startsWith("Series.") && !/^Series\.(str|dt|cat)\./.test(name) && out.has(`df.${name.slice(7)}`));
}

/* ================= FastAPI ================= */
const FASTAPI = "https://fastapi.tiangolo.com/";
const FA_OWNERS: Record<string, string> = { FastAPI: "app", APIRouter: "router", Request: "Request", HTTPConnection: "Request", WebSocket: "WebSocket", UploadFile: "UploadFile", BackgroundTasks: "BackgroundTasks",
  TestClient: "TestClient", Jinja2Templates: "Jinja2Templates", Response: "Response", CORSMiddleware: "CORSMiddleware" };
const FA_VERBS = new Set(["get", "post", "put", "delete", "patch", "options", "head", "trace", "websocket", "api_route"]);
function fastapiRows(items: Inv) {
  const out = new Rows(); const best = new Map<string, Inv[number]>();
  // One entry per object: the shortest import path (fastapi.Request over fastapi.requests.Request and starlette's).
  for (const item of items) {
    if (!item.role.startsWith("py:") || item.role === "py:module" || isPrivate(item.name) || !/^(fastapi|starlette)\./.test(item.name) || /^(fastapi|starlette)\.(openapi|status)\b/.test(item.name)) continue;
    const parts = item.name.split("."); const classAt = parts.findIndex((part, i) => i > 0 && /^[A-Z]/.test(part));
    const key = classAt > 0 ? parts.slice(classAt).join(".") : parts.slice(-1)[0];
    const current = best.get(key);
    const score = (name: string) => (name.startsWith("fastapi.") ? 0 : 100) + name.split(".").length;
    if (!current || score(item.name) < score(current.name)) best.set(key, item);
  }
  for (const [key, item] of best) {
    const parts = key.split(".");
    const mod = item.name.slice(0, item.name.length - key.length - 1);
    if (parts.length === 1) {
      const kind = item.role === "py:class" ? (/(Exception|Disconnect|Error)$/.test(key) ? "ERR" : "C") : item.role === "py:function" ? "F" : item.role === "py:data" ? "K" : "";
      if (kind) out.add(key, { kind, module: mod, url: item.url });
      continue;
    }
    const owner = FA_OWNERS[parts[0]]; if (!owner || parts.length !== 2) continue;
    const member = parts[1];
    if ((owner === "app" || owner === "router") && FA_VERBS.has(member)) { out.add(`@${owner}.${member}`, { kind: "@", module: mod, url: item.url }); continue; }
    const kind = owner === "CORSMiddleware" ? "OPT" : item.role === "py:function" ? "MTH" : "P";
    if (kind === "P" && !/^(Request|WebSocket|UploadFile|app)$/.test(owner)) continue;
    if (owner === "Response" && !/^(set_cookie|delete_cookie)$/.test(member)) continue;
    if (owner === "TestClient" && !/^(get|post|put|patch|delete|request|websocket_connect|stream)$/.test(member)) continue;
    out.add(`${owner}.${member}`, { kind, module: mod, url: item.url });
  }
  return out.list("fastapi");
}

/* ================= Playwright (JS/TS) ================= */
const PW = "microsoft/playwright";
/** The variable each class is used through in the docs' JavaScript samples. */
const pwVar = (cls: string) => ({ APIRequestContext: "apiRequestContext", APIResponse: "apiResponse", APIRequest: "apiRequest", CDPSession: "cdpSession", JSHandle: "jsHandle", Test: "test", TestConfig: "testConfig",
  TestOptions: "testOptions", TestInfo: "testInfo", TestProject: "testProject", FullConfig: "fullConfig", FullProject: "fullProject", WorkerInfo: "workerInfo", Fixtures: "fixtures", TestStepInfo: "testStepInfo" } as Record<string, string>)[cls]
  ?? cls.charAt(0).toLowerCase() + cls.slice(1);
/** Handles (discouraged), the reporter-plugin API and classes few tests touch. */
const PW_SKIP_CLASSES = /^(ElementHandle|JSHandle|PlaywrightException|PlaywrightAssertionException|Disposable|Logger|Debugger|CDPSessionEvent|CDPSession|RequestOptions|FormData|WebMCP|Screencast|Reporter|Suite|TestCase|TestResult|TestStep|TestError|TestRun|Location|FullConfig|FullProject|TestInfoError|WorkerInfo|WebSocketRoute|WebSocketFrame|BrowserServer|Coverage|Credentials|Selectors|WebError|Touchscreen|Worker|Video)$/;
async function playwrightRows() {
  const out = new Rows();
  const files = (await tree(PW)).filter(path => /^docs\/src\/(api|test-api|test-reporter-api)\/class-[\w-]+\.md$/.test(path));
  const bodies = await texts(files.map(path => raw(PW, path)));
  files.forEach((path, i) => {
    const lines = bodies[i].split("\n");
    const classLangs = /^\*\s*langs:\s*(.*)$/m.exec(bodies[i].split("\n## ")[0])?.[1];
    if (classLangs && !/\bjs\b/.test(classLangs)) return;
    const page = path.split("/").pop()!.replace(/\.md$/, "");
    lines.forEach((line, at) => {
      const heading = /^## (async )?(method|property|event|optional async method|optional method): (\w+)\.(\w+)/.exec(line);
      if (!heading) return;
      const [, , what, cls, member] = heading;
      if (what === "event" || PW_SKIP_CLASSES.test(cls)) return;
      const block = lines.slice(at + 1, at + 8).join("\n").split(/\n## /)[0];
      const langs = /^\*\s*langs:\s*(.*)$/m.exec(block)?.[1];
      if (langs !== undefined && !/\bjs\b/.test(langs)) return;
      const deprecated = /^\*\s*deprecated:/m.test(block) || /^\*\s*discouraged:/m.test(block);
      if (deprecated) return;
      const assertion = /Assertions$/.test(cls);
      const name = assertion ? member : `${pwVar(cls)}.${member}`;
      if (assertion && (member === "not" || member.startsWith("expect"))) return;
      const kind = assertion ? "MAT" : /^(TestConfig|TestOptions|TestProject)$/.test(cls) ? "OPT" : what === "property" ? "P" : "MTH";
      const url = `https://playwright.dev/docs/${path.includes("test-reporter-api") ? "api/" : path.includes("test-api") ? "api/" : "api/"}${page}#${`${cls}-${member}`.toLowerCase()}`;
      out.add(name, { kind, module: path.includes("test-") ? "@playwright/test" : "playwright", url });
    });
  });
  return out.list("playwright");
}

/* ================= TanStack ================= */
type TanRepo = { repo: string; site: string; module: string; folders: RegExp; skip?: RegExp };
const TANSTACK: TanRepo[] = [
  { repo: "TanStack/query", site: "query", module: "@tanstack/react-query", folders: /^docs\/framework\/react\/reference\/(functions|classes|variables|interfaces)\/[\w-]+\.md$/ },
  { repo: "TanStack/form", site: "form", module: "@tanstack/react-form", folders: /^docs\/(framework\/react\/)?reference\/(functions|classes|variables|interfaces)\/[\w-]+\.md$/ },
  { repo: "TanStack/table", site: "table", module: "@tanstack/react-table", folders: /^docs\/(framework\/react\/reference\/index|reference\/index|reference\/static-functions)\/(functions|variables)\/[\w-]+\.md$/,
    skip: /^(construct|assign|build|callMemo|copyInstance|getFunctionNameInfo|hasOwn|isFunction|makeObjectMap|makeStateUpdater|memo|metaHelper|setStateSlice|skipFirstRun|stateSlicesEqual|tableMemo|cloneState|flattenBy|expandRows|getInitialTableState|FlexRender-1)/ },
];
const tanKind = (folder: string, name: string) => folder === "classes" ? "C" : folder === "interfaces" ? "I" : folder === "variables" ? "K"
  : /^use[A-Z]/.test(name) ? "H" : /^[A-Z]/.test(name) ? "Co" : "F";
async function tanstackRows() {
  const out = new Rows();
  for (const source of TANSTACK) {
    for (const path of (await tree(source.repo)).filter(p => source.folders.test(p))) {
      const file = path.split("/").pop()!.replace(/\.md$/, ""); const folder = path.split("/").slice(-2)[0];
      const instance = /^(cell|column|row|header|table)_(\w+)$/.exec(file);
      if (source.skip?.test(file)) continue;
      if (folder === "interfaces" && !/^(Use\w*(Options|Result)|QueryClientConfig|DefaultOptions|FormOptions|FieldOptions|FormState|FieldState|FieldApiOptions|FormApiOptions|FormValidators|FieldValidators)$/.test(file)) continue;
      if (folder === "variables" && /Marker$|^default[A-Z]|^unset/.test(file)) continue;
      // Table's variables: its feature objects (rowSortingFeature) and the built-in function maps, not each filterFn_*.
      if (source.site === "table" && folder === "variables" && !/(Feature|Features|^filterFns|^sortFns|^aggregationFns)$/.test(file)) continue;
      if (source.site === "table" && folder === "functions" && !instance && !/^(use|create|flexRender|tableFeatures|tableOptions|Subscribe|functionalUpdate)/.test(file)) continue;
      if (instance && (/Pin|Pinned|Resiz|Span|Focus|CellSelection|SelectionEdges|SelectionExtend|SelectionStart|TabIndex|Faceted|Aggregat|Covered|Prototype|Memo|Auto[A-Z]|Center|Start|End|Bottom|Top|Offsets|Indexes|ById|Flat|Grouped|Grouping|Order|Footer|Leaf|Depth|Unique/.test(instance[2])
        || !/(Sort|Filter|Page|Select|Visib|Expand|Value|Context|Size|RowModel|HeaderGroups|Column|Cells|Placeholder|Index|ParentRow|State|reset|Row$|Rows$|first|last|next|previous)/i.test(instance[2]))) continue;
      // Table 9's instance APIs are static functions named owner_method (row_getIsSelected): readers call row.getIsSelected().
      const name = instance ? `${instance[1]}.${instance[2]}` : file;
      const url = `https://tanstack.com/${source.site}/latest/${path.replace(/\.md$/, "")}`;
      out.add(name, { kind: instance ? "MTH" : tanKind(folder, name), module: source.module, url });
    }
  }
  // QueryClient's methods, from its generated page's headings.
  const qc = await text(raw("TanStack/query", "docs/framework/react/reference/classes/QueryClient.md")).catch(() => "");
  for (const match of qc.matchAll(/^### (\w+)\(\)/gm)) out.add(`queryClient.${match[1]}`, { kind: "MTH", module: "@tanstack/react-query", url: "https://tanstack.com/query/latest/docs/framework/react/reference/classes/QueryClient" });
  // Router: one page per API, named for what it is (useBlockerHook → useBlocker, linkComponent → Link, RouterClass → Router).
  for (const path of (await tree("TanStack/router")).filter(p => /^docs\/router\/api\/router\/\w+\.md$/.test(p))) {
    const file = path.split("/").pop()!.replace(/\.md$/, "");
    const suffix = /(Hook|Function|Component|Class|Type|Interface)$/.exec(file)?.[1];
    let name = suffix ? file.slice(0, -suffix.length) : file;
    if (suffix === "Component") name = name.charAt(0).toUpperCase() + name.slice(1);
    if (suffix === "Interface") name = name.charAt(0).toUpperCase() + name.slice(1);
    const kind = suffix === "Hook" || /^use[A-Z]/.test(name) ? "H" : suffix === "Component" ? "Co" : suffix === "Class" ? "C" : suffix === "Type" ? "T" : suffix === "Interface" ? "I" : "F";
    out.add(name, { kind, module: "@tanstack/react-router", url: `https://tanstack.com/router/latest/docs/framework/react/api/router/${file}` });
  }
  // Virtual: the options and instance members of its one API page.
  const virtual = await text(raw("TanStack/virtual", "docs/api/virtualizer.md"));
  let section = "";
  for (const line of virtual.split("\n")) {
    if (/^## /.test(line)) section = line;
    const match = /^### `(\w+)`/.exec(line); if (!match) continue;
    const instance = /Instance/.test(section);
    out.add(instance ? `virtualizer.${match[1]}` : `VirtualizerOptions.${match[1]}`, { kind: instance ? "MTH" : "OPT", module: "@tanstack/react-virtual", url: `https://tanstack.com/virtual/latest/docs/api/virtualizer#${match[1].toLowerCase()}` });
  }
  return out.list("tanstack");
}

/* ================= React ================= */
async function reactRows() {
  const out = new Rows();
  const sidebar = JSON.parse(await text(raw("reactjs/react.dev", "src/sidebarReference.json"))) as { routes?: unknown[] };
  const pages: { title: string; path: string }[] = [];
  const walk = (node: { title?: string; path?: string; routes?: unknown[] }) => { if (node.title && node.path) pages.push({ title: node.title, path: node.path }); (node.routes ?? []).forEach(n => walk(n as never)); };
  walk(sidebar as never);
  const seen = new Set<string>();
  for (const { title, path } of pages) {
    const parts = path.split("/").filter(Boolean); const last = parts[parts.length - 1];
    if (seen.has(path) || parts.length < 3 || /^(hooks|components|apis|common|overview|legacy|configuration|directives|compiling-libraries)$/.test(last) || parts[1] === "rules" || parts[1] === "dev-tools") continue;
    seen.add(path);
    const area = parts[1];
    if (/ APIs$/.test(title)) continue;
    let name = title.replace(/^<(\w+)> \(<>\)$/, "<$1>").replace(/^<(\w+)>$/, (m, tag) => /^[A-Z]/.test(tag) ? tag : m).replace(/^['"]|['"]$/g, "").trim();
    let kind = /^use[A-Z]/.test(name) ? "H" : /^<\w+>$/.test(name) || /^[A-Z]\w+$/.test(name) && area === "react" ? "Co" : "F";
    let mod = area === "react-dom" ? (parts[2] && ["client", "server", "static", "hooks", "components"].includes(parts[2]) ? (parts[2] === "hooks" || parts[2] === "components" ? "react-dom" : `react-dom/${parts[2]}`) : "react-dom") : area;
    if (area === "react-compiler") { kind = parts.includes("directives") ? "D" : "OPT"; mod = "babel-plugin-react-compiler"; if (kind === "D") name = `"${name.replace(/^"|"$/g, "")}"`.replace(/^""|""$/g, '"'); }
    if (area === "eslint-plugin-react-hooks") { kind = "CON"; mod = "eslint-plugin-react-hooks"; name = `react-hooks/${last}`; }
    if (area === "rsc") { if (/^use-/.test(last)) { kind = "D"; name = last === "use-client" ? "use client" : last === "use-server" ? "use server" : name; } else { kind = "CON"; name = title; } mod = "React Server Components"; }
    if (/^experimental_|^unstable_/.test(name)) out.add(name, { kind, module: mod, url: `https://react.dev${path}`, status: "x" });
    else out.add(name, { kind, module: mod, url: `https://react.dev${path}` });
  }
  return out.list("react");
}

/* ================= Next.js 16 ================= */
const NEXT_DOCS = join(ROOT, "node_modules", "next", "dist", "docs", "01-app", "03-api-reference");
const strip = (path: string) => path.replace(/\d\d-/g, "").replace(/\.mdx?$/, "").replace(/\/index$/, "");
const camel = (slug: string) => slug.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());
function nextRows() {
  const out = new Rows();
  const files: string[] = [];
  const walk = (dir: string) => { for (const name of readdirSync(dir, { withFileTypes: true })) if (name.isDirectory()) walk(join(dir, name.name)); else if (/\.mdx?$/.test(name.name)) files.push(join(dir, name.name)); };
  walk(NEXT_DOCS);
  const url = (rel: string, anchor = "") => `https://nextjs.org/docs/app/api-reference/${rel}${anchor ? `#${anchor}` : ""}`;
  const ANCHOR = (heading: string) => heading.toLowerCase().replace(/[`()]/g, "").replace(/[^\w]+/g, "-").replace(/^-|-$/g, "");
  const FILE_NAMES: Record<string, [string, string]> = {
    "functions/draft-mode": ["draftMode", "F"], "functions/next-request": ["NextRequest", "C"], "functions/next-response": ["NextResponse", "C"], "functions/image-response": ["ImageResponse", "C"],
    "functions/next-root-params": ["next/root-params", "M"], "functions/use-offline": ["useOffline", "H"], "functions/io": ["io", "F"], "functions/navigation": ["navigation", "F"], "functions/prefetch": ["prefetch", "F"],
    "functions/fetch": ["fetch", "F"], "functions/userAgent": ["userAgent", "F"], "edge": ["Edge Runtime", "CON"], "turbopack": ["Turbopack", "CON"], "config/eslint": ["ESLint plugin", "CON"],
    "config/typescript": ["TypeScript config", "CON"], "cli/next": ["next CLI", "CLI"], "cli/create-next-app": ["create-next-app", "CLI"],
    "functions/use-server-inserted-html": ["useServerInsertedHTML", "H"], "file-conventions/src-folder": ["src folder", "D"], "file-conventions/public-folder": ["public folder", "D"],
  };
  for (const file of files) {
    const rel = strip(file.slice(NEXT_DOCS.length + 1).replace(/\\/g, "/"));
    const [area, ...rest] = rel.split("/");
    const slug = rest[rest.length - 1] ?? area;
    if (!rest.length && !FILE_NAMES[rel]) continue;
    // The catalog lists these routing concepts as "Dynamic routes", "Route groups" and so on.
    if (/^file-conventions\/(dynamic-routes|intercepting-routes|parallel-routes|route-groups)$/.test(rel)) continue;
    if (area === "adapters") { if (rel === "adapters/api-reference") out.add("Adapter API", { kind: "CON", module: "next", url: url(rel) }); continue; }
    let name: string, kind: string, mod = "next";
    if (FILE_NAMES[rel]) [name, kind] = FILE_NAMES[rel];
    else if (area === "config" && rest[0] === "next-config-js") { if (rest.length < 2) continue; name = slug; kind = "OPT"; mod = "next.config.js"; }
    else if (area === "directives") { name = slug.replace(/^use-cache-(\w+)$/, "use cache: $1").replace(/^use-(\w+)$/, "use $1"); kind = "D"; }
    else if (area === "file-conventions") {
      if (rest[0] === "route-segment-config") { if (rest.length < 2) continue; name = slug; kind = "CON"; mod = "Route segment config"; }
      else if (rest[0] === "metadata") { if (rest.length < 2) continue; name = slug; kind = "D"; mod = "Metadata files"; }
      else { name = slug; kind = "D"; mod = "File conventions"; }
    } else if (area === "functions") { name = camel(slug); kind = /^use[A-Z]/.test(name) ? "H" : "F"; }
    else if (area === "components") { name = camel(slug).replace(/^\w/, c => c.toUpperCase()); kind = "Co"; }
    else continue;
    out.add(name, { kind, module: mod, url: url(rel) });
    // Props, options, fields and methods documented as headings on the page.
    const body = readFileSync(file, "utf8").replace(/```[\s\S]*?```/g, "");
    let section = "";
    for (const line of body.split("\n")) {
      if (/^#{2,3} [^`]/.test(line)) section = line.replace(/^#+ /, "");
      const match = /^#{3,4} `([\w.]+)(\(.*?\))?`/.exec(line) ?? (/^#{3,4} `([\w.]+)`, /.exec(line));
      if (!match) continue;
      const member = match[1]; const anchor = ANCHOR(line.replace(/^#+ /, ""));
      if (rel === "components/image") {
        if (/Configuration options/i.test(section)) out.add(`images.${member}`, { kind: "OPT", module: "next.config.js", url: url(rel, anchor), status: /Deprecated/i.test(section) ? "d" : "s" });
        else if (/Functions/i.test(section)) out.add(member, { kind: "F", module: "next/image", url: url(rel, anchor) });
        else if (/Deprecated/i.test(section)) out.add(`Image.${member}`, { kind: "P", module: "next/image", url: url(rel, anchor), status: "d" });
        else out.add(`Image.${member}`, { kind: "P", module: "next/image", url: url(rel, anchor) });
      } else if (rel === "components/link") out.add(`Link.${member}`, { kind: "P", module: "next/link", url: url(rel, anchor) });
      else if (rel === "components/script") out.add(`Script.${member}`, { kind: "P", module: "next/script", url: url(rel, anchor) });
      else if (rel === "components/font" && !/Applying Styles/i.test(section)) out.add(`font.${member}`, { kind: "OPT", module: "next/font", url: url(rel, anchor) });
      else if (rel === "functions/generate-metadata" && /Metadata Fields|Other fields/i.test(section)) out.add(`metadata.${member}`, { kind: "P", module: "next", url: url(rel, anchor) });
      else if (rel === "functions/generate-viewport" && /Viewport Fields/i.test(section)) out.add(`viewport.${member}`, { kind: "P", module: "next", url: url(rel, anchor) });
      else if (rel === "functions/next-request" || rel === "functions/next-response") {
        const cls = rel.endsWith("request") ? "NextRequest" : "NextResponse";
        out.add(/^(set|get|getAll|delete|has|clear)$/.test(member) ? `${cls}.cookies.${member}` : `${cls}.${member}`, { kind: "MTH", module: "next/server", url: url(rel, anchor) });
      }
    }
  }
  // Methods documented in tables rather than headings.
  const methods: [string, string, string[]][] = [
    ["functions/cookies", "cookies().", ["get", "getAll", "has", "set", "delete", "toString"]],
    ["functions/headers", "headers().", ["get", "has", "entries", "forEach", "keys", "values"]],
    ["functions/use-router", "router.", ["push", "replace", "refresh", "prefetch", "back", "forward"]],
    ["functions/use-search-params", "searchParams.", ["get", "getAll", "has", "keys", "values", "entries", "forEach", "toString"]],
  ];
  for (const [rel, prefix, list] of methods) for (const member of list) out.add(`${prefix}${member}`, { kind: "MTH", module: rel.includes("use-") ? "next/navigation" : "next/headers", url: url(rel) });
  return out.list("nextjs");
}

/* ================= TypeScript ================= */
const TS_DEPRECATED = new Set(["baseUrl", "outFile", "downlevelIteration", "charset", "keyofStringsOnly", "suppressImplicitAnyIndexErrors", "suppressExcessPropertyErrors", "noStrictGenericChecks", "out", "importsNotUsedAsValues", "preserveValueImports", "noImplicitUseStrict", "prepend", "reactNamespace"]);
const TS_CONCEPTS: [string, string][] = [
  ["Generics", "2/generics.html"], ["Conditional types", "2/conditional-types.html"], ["Mapped types", "2/mapped-types.html"], ["Template literal types", "2/template-literal-types.html"],
  ["Indexed access types", "2/indexed-access-types.html"], ["Narrowing", "2/narrowing.html"], ["Discriminated unions", "2/narrowing.html"], ["Type guards", "2/narrowing.html"],
  ["Function overloads", "2/functions.html"], ["Declaration merging", "declaration-merging.html"], ["Declaration files (.d.ts)", "2/type-declarations.html"], ["Modules", "2/modules.html"],
  ["Decorators", "decorators.html"], ["Enums", "enums.html"], ["Triple-slash directives", "triple-slash-directives.html"], ["Type compatibility", "type-compatibility.html"],
  ["Variance annotations", "2/generics.html"], ["Project references", "project-references.html"], ["JSDoc types", "jsdoc-supported-types.html"], ["Symbols", "symbols.html"], ["Iterators and generators", "iterators-and-generators.html"],
];
function typescriptRows() {
  const out = new Rows();
  const t = ts as unknown as Record<string, { name: string; category?: unknown }[]>;
  const RANK = ["Type Checking", "Modules", "Language and Environment", "Interop Constraints", "Emit", "Projects", "JavaScript Support", "Completeness", "Editor Support", "Output Formatting", "Compiler Diagnostics", "Watch and Build Modes", "Command-line Options", "Backwards Compatibility"];
  const rank = (option: { name: string; category?: unknown }) => {
    const category = (option.category as { message?: string } | undefined)?.message ?? "";
    return (TS_DEPRECATED.has(option.name) ? 100 : 0) + (RANK.includes(category) ? RANK.indexOf(category) : 50);
  };
  for (const [name, page] of TS_CONCEPTS) out.add(name, { kind: "CON", module: "TypeScript handbook", url: `https://www.typescriptlang.org/docs/handbook/${page}` });
  const options = [...(t.optionDeclarations ?? []), ...(t.optionsForWatch ?? []), ...(t.typeAcquisitionDeclarations ?? [])].sort((a, b) => rank(a) - rank(b));
  for (const option of options) {
    if (!option.name || option.name === "help" || option.name === "all") continue;
    out.add(option.name, { kind: "OPT", module: "tsconfig.json", url: `https://www.typescriptlang.org/tsconfig/#${option.name}`, status: TS_DEPRECATED.has(option.name) ? "d" : "s" });
  }
  return out.list("typescript");
}

/* ================= NestJS ================= */
const NEST_PACKAGES = ["common", "core", "testing", "config", "jwt", "passport", "swagger", "microservices", "websockets", "schedule", "throttler", "cache-manager", "event-emitter", "terminus", "cqrs", "mapped-types"];
/** WebDAV verbs and internal helpers the docs never show. */
const NEST_SKIP = /^Api(Continue|SwitchingProtocols|Processing|Earlyhints|Accepted|NonAuthoritativeInformation|ResetContent|PartialContent|Ambiguous|MovedPermanently|Found|SeeOther|NotModified|TemporaryRedirect|PermanentRedirect|PaymentRequired|MethodNotAllowed|NotAcceptable|ProxyAuthenticationRequired|RequestTimeout|Gone|LengthRequired|PreconditionFailed|PayloadTooLarge|UriTooLong|UnsupportedMediaType|RequestedRangeNotSatisfiable|ExpectationFailed|IAmATeapot|Misdirected|FailedDependency|PreconditionRequired|NotImplemented|BadGateway|GatewayTimeout|HttpVersionNotSupported)Response$|^Grpc\w+Exception$|^(Grpc|Kafka|Mqtt|Nats|Redis|Rmq|Tcp)Status$|^(JsonSocket|TcpSocket|KafkaParser|KafkaReplyPartitionAssigner|KafkaLogger|NestMicroservice|createGrpcMethodMetadata|getGrpcPackageDefinition|GrpcMethodStreamingType|CONTEXT|DECORATORS|DECORATORS_PREFIX|refs|generateSchema|ApiDefaultGetter|ApiCallbacks|ApiLink|ApiWebhook|ApiIncludeEndpoint|SwaggerCustomOptions|Server)$|^(Propfind|Proppatch|Mkcol|Copy|Move|Lock|Unlock|QueryMethod|Search|flatten|mixin|assignMetadata|stripProtoKeys|filterLogLevels|LOG_LEVELS|SSE_ABORT_CONTROLLER|VERSION_NEUTRAL|IntrinsicException|Bind|Dependencies|RequestMapping|ConsoleLogger)$|^(Server|Client)(Grpc|Kafka|Mqtt|Nats|Redis|RMQ|TCP|Tcp)\w*$|^(Base|Abstract)|Serializer$|Deserializer$|^INVALID_|_METADATA$|^(KAFKA|NATS|MQTT|RQM|REDIS|TCP|GRPC)_|^(MicroserviceHealthIndicator|MongooseHealthIndicator|SequelizeHealthIndicator|PrismaHealthIndicator|MikroOrmHealthIndicator|GRPCHealthIndicator|HealthIndicator|HealthCheckError|HealthCheckExecutor|HealthIndicatorService)$|^(Mqtt|Nats|Rmq)Record(Builder)?$|^(Ofs?Type|AggregateRoot|ofType|UnhandledExceptionBus|DefaultPubSub|CommandBus|QueryBus|EventBus|EventPublisher)$/;
const NEST_INTERFACES = /^(OnModuleInit|OnModuleDestroy|OnApplicationBootstrap|OnApplicationShutdown|BeforeApplicationShutdown)$|^(CanActivate|NestInterceptor|PipeTransform|ExceptionFilter|NestMiddleware|NestModule|ExecutionContext|ArgumentsHost|CallHandler|DynamicModule|Provider|INestApplication|INestApplicationContext|INestMicroservice|LoggerService|ModuleMetadata|ArgumentMetadata|MiddlewareConsumer|ValidationPipeOptions|HttpServer|NestApplicationOptions|ClassProvider|ValueProvider|FactoryProvider|ExistingProvider|Type|OnGatewayInit|OnGatewayConnection|OnGatewayDisconnect|IQuery|ICommand|IEvent|ICommandHandler|IQueryHandler|IEventHandler|HealthIndicatorResult|ThrottlerOptions|JwtModuleOptions|JwtSignOptions|JwtVerifyOptions|ConfigModuleOptions|CacheModuleOptions)$/;
async function nestRows() {
  const out = new Rows();
  const work = mkdtempSync(join(tmpdir(), "nest-api-"));
  try {
    for (const pkg of NEST_PACKAGES) {
      const dir = join(work, pkg);
      const latest = JSON.parse(await text(`https://registry.npmjs.org/@nestjs/${pkg}/latest`)) as { dist: { tarball: string } };
      const archive = join(work, `${pkg}.tgz`);
      writeFileSync(archive, Buffer.from(await (await fetch(latest.dist.tarball, { headers: UA })).arrayBuffer()));
      mkdirSync(dir, { recursive: true });
      execFileSync("tar", ["-xzf", `${pkg}.tgz`, "-C", pkg, "--strip-components=1"], { cwd: work });
      const manifest = JSON.parse(readFileSync(join(dir, "package.json"), "utf8")) as { types?: string; typings?: string };
      const entry = [join(dir, "index.d.ts"), join(dir, manifest.types ?? manifest.typings ?? "dist/index.d.ts")].find(existsSync);
      if (!entry) continue;
      const program = ts.createProgram([entry], { skipLibCheck: true, types: [] });
      const checker = program.getTypeChecker(); const symbol = checker.getSymbolAtLocation(program.getSourceFile(entry)!);
      if (!symbol) continue;
      const mod = `@nestjs/${pkg}`;
      for (const exported of checker.getExportsOfModule(symbol)) {
        const name = exported.name; if (NEST_SKIP.test(name)) continue;
        const target = exported.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exported) : exported;
        const decl = target.declarations?.[0]; if (!decl) continue;
        const deprecated = (target.declarations ?? []).some(d => ts.getJSDocTags(d).some(tag => tag.tagName.text === "deprecated"));
        const k = decl.kind;
        let kind: string, display = name;
        if (k === ts.SyntaxKind.ClassDeclaration) kind = /Exception$/.test(name) ? "ERR" : "C";
        else if (k === ts.SyntaxKind.EnumDeclaration) kind = "E";
        else if (k === ts.SyntaxKind.InterfaceDeclaration) { if (!NEST_INTERFACES.test(name)) continue; kind = "I"; }
        else if (k === ts.SyntaxKind.TypeAliasDeclaration) continue;
        else if (/^[A-Z][a-z]/.test(name) && (k === ts.SyntaxKind.FunctionDeclaration || k === ts.SyntaxKind.VariableDeclaration)) { kind = "@"; display = `@${name}`; }
        else if (k === ts.SyntaxKind.FunctionDeclaration) kind = "F";
        else if (k === ts.SyntaxKind.VariableDeclaration && /^[A-Z_]+$/.test(name)) kind = "K";
        else continue;
        const heading = ["common", "core"].includes(pkg) ? undefined : mod;
        out.add(display, { kind, module: mod, url: "https://docs.nestjs.com/", status: deprecated ? "d" : "s", ...(heading ? { heading } : {}) });
      }
    }
  } finally { rmSync(work, { recursive: true, force: true }); }
  return out.list("nestjs");
}

/* ================= LangServe and Zustand (listed by hand) ================= */
const LANGSERVE_REPO = "https://github.com/langchain-ai/langserve";
function langserveRows() {
  const out = new Rows();
  const at = (file: string) => `${LANGSERVE_REPO}/blob/main/langserve/${file}`;
  for (const method of ["invoke", "ainvoke", "batch", "abatch", "stream", "astream", "astream_log", "astream_events"]) out.add(`RemoteRunnable.${method}`, { kind: "MTH", module: "langserve", url: at("client.py") });
  for (const param of ["url", "timeout", "auth", "headers", "cookies", "verify", "cert", "client_kwargs", "use_server_callback_events"]) out.add(`RemoteRunnable(${param})`, { kind: "OPT", module: "langserve", url: at("client.py") });
  for (const method of ["invoke", "batch", "stream", "stream_log", "astream_events", "input_schema", "output_schema", "config_schema", "playground", "create_feedback", "create_feedback_from_token", "create_public_trace_link"])
    out.add(`APIHandler.${method}`, { kind: "MTH", module: "langserve", url: at("api_handler.py") });
  for (const param of ["path", "input_type", "output_type", "include_callback_events", "enable_feedback_endpoint", "token_feedback_config", "enable_public_trace_link_endpoint", "disabled_endpoints", "stream_log_name_allow_list", "dependencies", "astream_events_version", "serializer"])
    out.add(param === "input_type" || param === "output_type" ? `add_routes(${param})` : param, { kind: "OPT", module: "langserve", url: at("server.py") });
  for (const route of ["GET /output_schema", "GET /config_schema", "POST /feedback", "POST /token_feedback", "GET /public_trace_link", "POST /c/{config_hash}/invoke"]) out.add(route, { kind: "SVC", module: "langserve", url: at("server.py") });
  out.add("CustomUserType", { kind: "C", module: "langserve", url: at("schema.py") });
  out.add("PerKeyFeedbackConfig", { kind: "T", module: "langserve.api_handler", url: at("api_handler.py") });
  out.add("TokenFeedbackConfig", { kind: "T", module: "langserve.api_handler", url: at("api_handler.py") });
  return out.list("langserve", name => name === "add_routes(input_type)" || name === "add_routes(output_type)" ? known("langserve").has("input_type and output_type") : false);
}
const ZUSTAND = "https://zustand.docs.pmnd.rs/reference/";
function zustandRows() {
  const out = new Rows();
  for (const method of ["getOptions", "setOptions", "clearStorage", "rehydrate", "hasHydrated", "onHydrate", "onFinishHydration"]) out.add(`persist.${method}`, { kind: "MTH", module: "zustand/middleware", url: `${ZUSTAND}middlewares/persist` });
  for (const option of ["name", "enabled", "anonymousActionType", "store"]) out.add(`devtools.${option}`, { kind: "OPT", module: "zustand/middleware", url: `${ZUSTAND}middlewares/devtools` });
  for (const option of ["reviver", "replacer"]) out.add(`createJSONStorage.${option}`, { kind: "OPT", module: "zustand/middleware", url: `${ZUSTAND}middlewares/persist` });
  out.add("StateStorage", { kind: "T", module: "zustand/middleware", url: `${ZUSTAND}middlewares/persist` });
  out.add("PersistStorage", { kind: "T", module: "zustand/middleware", url: `${ZUSTAND}middlewares/persist` });
  out.add("DevtoolsOptions", { kind: "T", module: "zustand/middleware", url: `${ZUSTAND}middlewares/devtools` });
  out.add("dispatch", { kind: "MTH", module: "zustand/middleware", url: `${ZUSTAND}middlewares/redux` });
  out.add("equalityFn", { kind: "OPT", module: "zustand/middleware", url: `${ZUSTAND}middlewares/subscribe-with-selector` });
  for (const [path, page] of [["zustand/vanilla", "apis/create-store"], ["zustand/traditional", "apis/create-with-equality-fn"], ["zustand/shallow", "apis/shallow"], ["zustand/react/shallow", "hooks/use-shallow"], ["zustand/middleware/immer", "middlewares/immer"]] as const)
    out.add(path, { kind: "M", module: path, url: `${ZUSTAND}${page}` });
  return out.list("zustand");
}

/* ================= scope ================= */
/**
 * How many new APIs each technology adds (user decision 2026-12-05: about 2,500 in all, cards and Hard/Complex examples
 * for each), and which come first when a technology has more: rank() orders a technology's rows, lowest first.
 */
const CAP: Record<string, number> = { python: 550, pandas: 450, playwright: 350, tanstack: 260, dsa: 200, nestjs: 180, fastapi: 100, typescript: 100 };
const PY_RANK = ("builtins pathlib os os.path sys json re collections itertools functools typing dataclasses enum datetime asyncio logging subprocess argparse contextlib " +
  "random unittest unittest.mock shutil glob csv time concurrent.futures threading abc copy heapq bisect string textwrap uuid secrets hashlib base64 statistics zoneinfo tempfile " +
  "urllib.parse pickle sqlite3 queue decimal io tomllib graphlib hmac math").split(" ");
const isMember = (row: Row) => ["MTH", "P", "OPT", "MAT"].includes(row.kind);
const order = (list: string[], value: string) => { const at = list.indexOf(value); return at < 0 ? list.length : at; };
const RANKS: Record<string, (row: Row) => number> = {
  python: row => order(PY_RANK, row.module) * 10 + (isMember(row) ? 5 : 0),
  pandas: row => order(["pandas", "pandas.DataFrame", "pandas.Series.str", "pandas.Series.dt", "pandas.api.typing.DataFrameGroupBy", "pandas.Series", "pandas.Index", "pandas.Timestamp", "pandas.api.typing.Resampler",
    "pandas.api.typing.Rolling", "pandas.Series.cat", "pandas.Timedelta", "pandas.api.typing.Expanding", "pandas.errors", "pandas.Categorical", "pandas.api.types"], row.module),
  playwright: row => order(["page", "locator", "MAT", "test", "testConfig", "testOptions", "browserContext", "browser", "apiRequestContext", "apiResponse", "request", "response", "route", "frameLocator",
    "keyboard", "mouse", "download", "dialog", "tracing", "clock", "fileChooser", "consoleMessage", "testInfo", "fixtures", "webStorage", "browserType", "playwright", "testProject", "frame"], row.kind === "MAT" ? "MAT" : row.name.split(".")[0]),
  tanstack: row => order(["@tanstack/react-query", "@tanstack/react-router", "@tanstack/react-form", "@tanstack/react-virtual", "@tanstack/react-table"], row.module) * 10 + (row.kind === "MTH" ? 5 : row.kind === "I" ? 3 : 0),
  dsa: row => order(["Python · built-ins", "Python · list", "Python · dict", "Python · set", "Python · collections", "Python · heapq", "Python · bisect", "Python · itertools", "Python · functools & math",
    "Python · graphs & queues", "JavaScript · Array", "JavaScript · Map & Set", "JavaScript · String", "JavaScript · Math & Number", "JavaScript · Object", "JavaScript · Typed arrays", "Python · str", "Python · array"], row.heading ?? ""),
  nestjs: row => order(["@nestjs/common", "@nestjs/core", "@nestjs/testing", "@nestjs/config", "@nestjs/jwt", "@nestjs/passport", "@nestjs/swagger", "@nestjs/mapped-types", "@nestjs/throttler", "@nestjs/schedule",
    "@nestjs/cache-manager", "@nestjs/event-emitter", "@nestjs/websockets", "@nestjs/microservices", "@nestjs/cqrs", "@nestjs/terminus"], row.module) * 10 + (row.kind === "I" ? 5 : 0),
  fastapi: row => (["C", "F", "@", "ERR"].includes(row.kind) ? 0 : row.kind === "MTH" ? 1 : 2),
};
function capped(id: string, rows: Row[]) {
  const cap = CAP[id]; if (!cap || rows.length <= cap) return rows;
  const rank = RANKS[id] ?? (() => 0);
  // A stable sort keeps each source's own order (docs order) within a rank.
  return rows.map((row, at) => ({ row, at, score: rank(row) })).sort((a, b) => a.score - b.score || a.at - b.at).slice(0, cap).sort((a, b) => a.at - b.at).map(item => item.row);
}

/* ================= write ================= */
const jobs: Record<string, () => Promise<Row[]> | Row[]> = {
  python: async () => pythonRows(await inventory(PY)),
  dsa: async () => dsaRows(await inventory(PY)),
  pandas: async () => pandasRows(await inventory(PANDAS)),
  fastapi: async () => fastapiRows(await inventory(FASTAPI)),
  playwright: playwrightRows, tanstack: tanstackRows, react: reactRows, nextjs: nextRows, typescript: typescriptRows, nestjs: nestRows, langserve: langserveRows, zustand: zustandRows,
};
async function main() {
const rowsPath = join(ROOT, "lib", "api-docs-more-reference.json"), sourcesPath = join(ROOT, "content", "official", "more-reference.json");
const lists: Record<string, Row[]> = existsSync(rowsPath) && only ? (() => {
  // With --only, keep the other technologies as last written.
  const rows = JSON.parse(readFileSync(rowsPath, "utf8")) as Record<string, Omit<Row, "module" | "url">[]>;
  const sources = JSON.parse(readFileSync(sourcesPath, "utf8")) as Record<string, Record<string, { module: string; url: string; heading?: string }>>;
  return Object.fromEntries(Object.entries(rows).map(([id, list]) => [id, list.map(row => ({ ...row, ...sources[id]?.[row.name] }) as Row)]));
})() : {};
for (const [id, job] of Object.entries(jobs)) {
  if (only && !only.includes(id)) continue;
  lists[id] = capped(id, await job());
  const kinds: Record<string, number> = {}; for (const row of lists[id]) kinds[row.kind] = (kinds[row.kind] ?? 0) + 1;
  console.log(`${id}: ${lists[id].length} new APIs (${Object.entries(kinds).map(([kind, count]) => `${kind} ${count}`).join(", ")})`);
}
console.log(`total: ${Object.values(lists).reduce((sum, list) => sum + list.length, 0)}`);
if (!dryRun) {
  const rows = Object.fromEntries(Object.entries(lists).map(([id, list]) => [id, list.map(({ name, kind, status }) => ({ name, kind, status }))]));
  writeFileSync(rowsPath, `${JSON.stringify(rows, null, 1)}\n`);
  const sources = Object.fromEntries(Object.entries(lists).map(([id, list]) => [id, Object.fromEntries(list.map(({ name, module, url, heading }) => [name, { module, url, ...(heading ? { heading } : {}) }]))]));
  writeFileSync(sourcesPath, `${JSON.stringify(sources, null, 1)}\n`);
  console.log("wrote lib/api-docs-more-reference.json and content/official/more-reference.json");
}
}
main().catch(error => { console.error(error); process.exit(1); });
