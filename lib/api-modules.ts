/**
 * The package or module each API belongs to (user request 2026-12-04: "each API divided according to its
 * package/module name ... in accordion"). Used by the landing API Studio, the Learning API Docs index and each
 * technology's API page, so one API sits under the same heading everywhere.
 *
 * Worked out from what the catalog already knows, most reliable first:
 *   1. the API's own name, when it carries its module (`np.linalg.norm`, `node:fs`, `req.query`, `vi.fn`, `git push`);
 *   2. the official page its verified card was written from (`nodejs.org/api/fs.html` → `node:fs`,
 *      `…/generated/sklearn.linear_model.Ridge.html` → `sklearn.linear_model`);
 *   3. otherwise its kind, as a plain heading ("Functions", "Concepts").
 * groupModules then folds one-API modules into their kind's heading and caps the number of headings, so a list never
 * becomes a wall of single-item accordions. Pure: the server passes the card's source URL in.
 */

const KIND_PLURAL: Record<string, string> = {
  C: "Classes", Co: "Components", F: "Functions", H: "Hooks", I: "Interfaces", T: "Types", K: "Constants", E: "Enums", "@": "Decorators",
  M: "Modules", D: "Directives", P: "Properties", CLI: "Commands", SVC: "Services", MTH: "Methods", CON: "Concepts", OPT: "Options",
  ENV: "Environment variables", MAT: "Matchers", ERR: "Errors", PRV: "Providers", TL: "Tools", RES: "Resources", MAC: "Macros", TRT: "Traits",
  ND: "Nodes", EXP: "Expressions",
};
/** The heading for an API with no module of its own. */
export const kindHeading = (kind: string) => KIND_PLURAL[kind] ?? "More APIs";
const KIND_HEADINGS = new Set([...Object.values(KIND_PLURAL), "More APIs"]);
/** True for a heading that names a kind rather than a module (shown after the module headings). */
export const isKindHeading = (heading: string) => KIND_HEADINGS.has(heading);

/* ---------------- helpers ---------------- */

const GENERIC = new Set(["docs", "doc", "api", "apis", "reference", "references", "en", "en-us", "latest", "stable", "current", "master", "main", "guide", "guides",
  "learn", "docs-markdown", "html", "index", "overview", "getting-started", "develop", "developer-tools", "manual", "userguide", "user", "topics", "concepts"]);
const isVersion = (segment: string) => /^(v?\d+(\.\d+)*x?|\d+x)$/i.test(segment);
/** A URL's path segments without the host, version numbers, file extensions and empty parts. */
function segments(url: string): { host: string; parts: string[] } {
  try {
    const parsed = new URL(url);
    return { host: parsed.hostname.replace(/^www\./, ""), parts: parsed.pathname.split("/").map(part => decodeURIComponent(part).replace(/\.(html?|md|go)$/, "")).filter(part => part && !isVersion(part)) };
  } catch { return { host: "", parts: [] }; }
}
/**
 * Words a docs slug lowercases that code and the official docs spell otherwise (user request 2026-12-09: every name in
 * the case it has in code). Small joining words stay lowercase inside a heading.
 */
const SLUG_WORDS: Record<string, string> = {
  Api: "API", Apis: "APIs", Cli: "CLI", Ui: "UI", Sql: "SQL", Http: "HTTP", Https: "HTTPS", Json: "JSON", Jsdoc: "JSDoc", Jsx: "JSX", Tsx: "TSX", Sfc: "SFC", Url: "URL", Urls: "URLs",
  Html: "HTML", Css: "CSS", Dom: "DOM", Ssr: "SSR", Rsc: "RSC", Orm: "ORM", Jwt: "JWT", Oauth: "OAuth", Sdk: "SDK", Llm: "LLM", Mcp: "MCP", Graphql: "GraphQL", Ide: "IDE",
  Typescript: "TypeScript", Javascript: "JavaScript", Websocket: "WebSocket", Websockets: "WebSockets", Apiresponse: "APIResponse", Ins: "ins",
};
const SMALL_WORDS = new Set(["and", "or", "of", "over", "in", "on", "the", "to", "for", "with", "a", "an"]);
const title = (slug: string) => slug.replace(/[-_]+/g, " ").replace(/\b\w/g, letter => letter.toUpperCase())
  .replace(/\b[A-Z][a-z]+\b/g, word => SLUG_WORDS[word] ?? word)
  .replace(/(?<=\S )([A-Z][a-z]+)\b/g, word => SMALL_WORDS.has(word.toLowerCase()) ? word.toLowerCase() : word)
  .replace(/\bBuilt ins\b/g, "Built-ins");
/**
 * Headings a docs URL gives in its slug form, as the module or class is spelt in code: `fastapi.apirouter` is
 * `fastapi.APIRouter`, Vue's `sfc-script-setup` page is `<script setup>`.
 */
const CODE_HEADINGS: Record<string, string> = {
  "fastapi.apirouter": "fastapi.APIRouter", "fastapi.uploadfile": "fastapi.UploadFile", "fastapi.request": "fastapi.Request", "fastapi.response": "fastapi.Response",
  "fastapi.parameters": "fastapi.params", "fastapi.httpconnection": "fastapi.HTTPConnection", "fastapi.background": "fastapi.BackgroundTasks",
  "pydantic.base_model": "pydantic.main (BaseModel)", "pydantic.type_adapter": "pydantic.TypeAdapter",
  "API: SFC Script Setup": "API: SFC <script setup>", "Request Response": "Request & Response", "Apiresponse": "APIResponse",
};
/** A heading in the spelling code uses. */
export const codeHeading = (heading: string) => CODE_HEADINGS[heading] ?? heading;
/** `pkg.sub.Name` in a Sphinx page name → `pkg.sub`, dropping class names, private `core`/`modules` levels and the API itself. */
function sphinxModule(file: string, root: string, keepClass = false) {
  const parts = file.split(".");
  if (parts[0] !== root || parts.length < 2) return undefined;
  const out: string[] = [];
  for (const part of parts.slice(0, -1)) {
    if (part === "core" || part === "modules" || part.startsWith("_")) continue;
    out.push(part);
    if (/^[A-Z]/.test(part)) { if (!keepClass) out.pop(); break; }
  }
  return out.join(".") || root;
}
/** The dotted prefix of a name like `np.linalg.norm` or `req.query()`; undefined when the name is not a dotted identifier. */
function dotted(name: string) {
  const clean = name.replace(/\(.*\)$/, "").trim();
  if (!/^[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)+$/.test(clean)) return undefined;
  return clean.slice(0, clean.lastIndexOf("."));
}
const first = (name: string) => name.split(/[\s.(]/)[0];

/* ---------------- per technology ---------------- */

type Rule = (name: string, kind: string, url: string) => string | undefined;

const PY_ALIAS: Record<string, Record<string, string>> = {
  numpy: { np: "numpy", "np.random": "numpy.random", "np.linalg": "numpy.linalg", "np.fft": "numpy.fft", "np.ma": "numpy.ma", "np.char": "numpy.char", "np.polynomial": "numpy.polynomial", "np.testing": "numpy.testing", "np.strings": "numpy.strings", "np.emath": "numpy.emath", "np.lib": "numpy.lib", "np.exceptions": "numpy.exceptions", "np.rec": "numpy.rec", "np.ctypeslib": "numpy.ctypeslib", "np.random.Generator": "numpy.random.Generator", dtype: "numpy.dtype", ufunc: "numpy.ufunc", ndarray: "numpy.ndarray", arr: "numpy.ndarray", a: "numpy.ndarray", rng: "numpy.random.Generator" },
  pandas: { pd: "pandas", df: "pandas.DataFrame", DataFrame: "pandas.DataFrame", s: "pandas.Series", ser: "pandas.Series", series: "pandas.Series", Series: "pandas.Series", "df.groupby": "DataFrameGroupBy", gb: "DataFrameGroupBy", grouped: "DataFrameGroupBy", "s.str": "Series.str", "s.dt": "Series.dt", "df.plot": "DataFrame.plot", Index: "pandas.Index", idx: "pandas.Index" },
  polars: { pl: "polars", df: "polars.DataFrame", lf: "polars.LazyFrame", s: "polars.Series", "pl.col": "polars.Expr", expr: "polars.Expr" },
  scipy: { stats: "scipy.stats", integrate: "scipy.integrate", linalg: "scipy.linalg", optimize: "scipy.optimize", sparse: "scipy.sparse", signal: "scipy.signal", interpolate: "scipy.interpolate", fft: "scipy.fft", spatial: "scipy.spatial", ndimage: "scipy.ndimage", special: "scipy.special", cluster: "scipy.cluster", io: "scipy.io", constants: "scipy.constants" },
  pytorch: { torch: "torch", nn: "torch.nn", F: "torch.nn.functional", "nn.functional": "torch.nn.functional", "nn.init": "torch.nn.init", "nn.utils": "torch.nn.utils", optim: "torch.optim", lr_scheduler: "torch.optim.lr_scheduler", "optim.lr_scheduler": "torch.optim.lr_scheduler", data: "torch.utils.data", "torch.utils.data": "torch.utils.data", tensor: "torch.Tensor", x: "torch.Tensor", model: "torch.nn.Module", "torch.cuda": "torch.cuda", "torch.linalg": "torch.linalg", "torch.distributed": "torch.distributed", "torch.autograd": "torch.autograd", "torch.amp": "torch.amp", "torch.jit": "torch.jit", "torch.fx": "torch.fx", "torch.onnx": "torch.onnx", "torch.backends": "torch.backends", "torch.compiler": "torch.compiler" },
  tensorflow: { tf: "tf", layers: "tf.keras.layers", losses: "tf.keras.losses", optimizers: "tf.keras.optimizers", callbacks: "tf.keras.callbacks", metrics: "tf.keras.metrics", models: "tf.keras.models", keras: "tf.keras", "tf.keras": "tf.keras", "tf.data": "tf.data", "tf.data.Dataset": "tf.data", dataset: "tf.data", ds: "tf.data", "tf.nn": "tf.nn", "tf.math": "tf.math", "tf.io": "tf.io", "tf.image": "tf.image", "tf.saved_model": "tf.saved_model", "tf.distribute": "tf.distribute", "tf.random": "tf.random", "tf.linalg": "tf.linalg", "tf.strings": "tf.strings", "tf.lite": "tf.lite", "tf.config": "tf.config", "tf.train": "tf.train", "tf.summary": "tf.summary", "tf.keras.layers": "tf.keras.layers", model: "tf.keras.Model" },
  keras: { layers: "keras.layers", losses: "keras.losses", optimizers: "keras.optimizers", callbacks: "keras.callbacks", metrics: "keras.metrics", models: "keras.models", activations: "keras.activations", initializers: "keras.initializers", regularizers: "keras.regularizers", applications: "keras.applications", utils: "keras.utils", ops: "keras.ops", model: "keras.Model", keras: "keras", "keras.ops": "keras.ops", "keras.layers": "keras.layers", "keras.utils": "keras.utils", "keras.random": "keras.random", schedules: "keras.optimizers.schedules", "optimizers.schedules": "keras.optimizers.schedules", "keras.optimizers.schedules": "keras.optimizers.schedules" },
  plotly: { px: "plotly.express", go: "plotly.graph_objects", fig: "Figure methods", pio: "plotly.io", ff: "plotly.figure_factory", make_subplots: "plotly.subplots", "plotly.io": "plotly.io", "plotly.express": "plotly.express", "plotly.graph_objects": "plotly.graph_objects", "plotly.subplots": "plotly.subplots", dash: "dash", "px.colors": "plotly.express.colors" },
  sklearn: {},
  seaborn: { sns: "seaborn", "sns.objects": "seaborn.objects", so: "seaborn.objects" },
  requests: { requests: "requests", response: "Response", r: "Response", session: "Session", s: "Session", "requests.Session": "Session", "requests.exceptions": "requests.exceptions", "requests.adapters": "requests.adapters", "requests.auth": "requests.auth" },
  httpx: { httpx: "httpx", response: "Response", r: "Response", client: "Client", "httpx.Client": "Client", "httpx.AsyncClient": "AsyncClient" },
  scrapy: { response: "Response", scrapy: "scrapy", "scrapy.Request": "Request", request: "Request", item: "Item", settings: "Settings", "scrapy.http": "scrapy.http", "scrapy.spiders": "scrapy.spiders", "scrapy.linkextractors": "scrapy.linkextractors", crawler: "Crawler" },
};
/** The NumPy reference's own routine sections, for the top-level `numpy` namespace (one heading of 120 is no help). */
const NUMPY_SECTIONS: [string, RegExp][] = [
  ["numpy · Array creation", /^(array|asarray|asanyarray|ascontiguousarray|zeros|ones|empty|full|zeros_like|ones_like|empty_like|full_like|arange|linspace|logspace|geomspace|eye|identity|diag|diagflat|meshgrid|fromfunction|frombuffer|fromiter|fromstring|copy|tri|tril|triu|vander|mgrid|ogrid|indices)$/],
  ["numpy · Data types", /^(dtype|astype|float\d*|int\d*|uint\d*|bool_?|complex\d*|iinfo|finfo|can_cast|result_type|issubdtype|promote_types|newaxis|nan|inf|pi|e)$/],
  ["numpy · Set routines", /^(unique|intersect1d|union1d|setdiff1d|setxor1d|in1d|isin|unique_values|unique_counts)$/],
  ["numpy · Array manipulation", /^(reshape|ravel|flatten|transpose|swapaxes|moveaxis|rollaxis|squeeze|expand_dims|concatenate|concat|stack|vstack|hstack|dstack|column_stack|split|array_split|hsplit|vsplit|dsplit|tile|repeat|flip|fliplr|flipud|roll|rot90|append|insert|delete|resize|atleast_1d|atleast_2d|atleast_3d|broadcast_to|broadcast_arrays|broadcast|pad|trim_zeros|block|permute_dims|matrix_transpose|unstack)$/],
  ["numpy · Indexing & selection", /^(where|take|put|choose|nonzero|argwhere|extract|select|compress|place|take_along_axis|put_along_axis|ix_|diag_indices|unravel_index|ravel_multi_index|flatnonzero|fill_diagonal|diagonal|putmask|copyto|nditer|ndindex|ndenumerate)$/],
  ["numpy · Sorting & searching", /^(sort|argsort|lexsort|partition|argpartition|argmax|argmin|nanargmax|nanargmin|searchsorted|count_nonzero|sort_complex)$/],
  ["numpy · Statistics", /^(mean|median|std|var|average|percentile|quantile|histogram|histogram2d|histogramdd|histogram_bin_edges|corrcoef|cov|correlate|bincount|digitize|ptp|max|min|amax|amin|nanmean|nanmedian|nanstd|nanvar|nansum|nanmax|nanmin|nanpercentile|nanquantile|nanprod|nancumsum)$/],
  ["numpy · Logic & comparison", /^(all|any|isclose|allclose|array_equal|array_equiv|isnan|isinf|isfinite|isnat|isneginf|isposinf|logical_and|logical_or|logical_not|logical_xor|greater|greater_equal|less|less_equal|equal|not_equal|isscalar|isreal|iscomplex|isfortran)$/],
  ["numpy · Input & output", /^(save|load|savez|savez_compressed|savetxt|loadtxt|genfromtxt|fromfile|tofile|memmap|set_printoptions|printoptions|array2string|array_repr|array_str|format_float_positional)$/],
];
/** A dotted name through the technology's alias table, longest prefix first. */
function aliased(pkg: string, name: string) {
  const prefix = dotted(name); const table = PY_ALIAS[pkg];
  if (!prefix || !table) return undefined;
  for (let at = prefix.split(".").length; at > 0; at--) {
    const head = prefix.split(".").slice(0, at).join(".");
    if (table[head]) return table[head];
  }
  return undefined;
}

const SPHINX_ROOT: Record<string, { host: string; root: string; keepClass?: boolean }> = {
  numpy: { host: "numpy.org", root: "numpy", keepClass: true }, pandas: { host: "pandas.pydata.org", root: "pandas", keepClass: true }, polars: { host: "docs.pola.rs", root: "polars", keepClass: true },
  scipy: { host: "docs.scipy.org", root: "scipy" }, sklearn: { host: "scikit-learn.org", root: "sklearn" }, pytorch: { host: "docs.pytorch.org", root: "torch", keepClass: true },
  seaborn: { host: "seaborn.pydata.org", root: "seaborn" }, plotly: { host: "plotly.com", root: "plotly" },
};
function fromSphinx(pkg: string, url: string) {
  const spec = SPHINX_ROOT[pkg]; if (!spec) return undefined;
  const { host, parts } = segments(url);
  if (!host.endsWith(spec.host) || !parts.length) return undefined;
  const file = parts[parts.length - 1];
  const found = sphinxModule(file, spec.root, spec.keepClass);
  if (found && pkg === "pandas") return found.replace(/^pandas\.api\.typing\./, "").replace(/^pandas\.(DataFrameGroupBy|SeriesGroupBy)$/, "$1");
  return found;
}

const NODE_MODULES = new Set(["fs", "path", "http", "https", "http2", "net", "os", "url", "util", "events", "stream", "buffer", "crypto", "child_process", "cluster", "worker_threads", "zlib", "dns", "readline", "process", "timers", "assert", "test", "perf_hooks", "async_hooks", "vm", "v8", "querystring", "string_decoder", "module", "tls", "dgram", "inspector", "diagnostics_channel", "sqlite", "globals", "console", "errors", "webcrypto", "esm", "packages", "cli", "report", "wasi", "repl", "tty", "domain", "permissions", "single-executable-applications", "webstreams", "fetch"]);
const NODE_TITLE: Record<string, string> = { globals: "Globals", esm: "ES modules", packages: "Packages (package.json)", cli: "Command line", errors: "Errors", webstreams: "node:stream/web" };
const nodeModule = (mod: string) => NODE_TITLE[mod] ?? `node:${mod}`;

const GIT_GROUPS: [string, RegExp][] = [
  ["Setup & config", /^git (config|help|init|clone|version|bugreport)\b/],
  ["Snapshotting", /^git (add|status|diff|commit|restore|reset|rm|mv|notes|stage)\b/],
  ["Branching & merging", /^git (branch|checkout|switch|merge|mergetool|stash|tag|worktree)\b/],
  ["Sharing & remotes", /^git (fetch|pull|push|remote|submodule|archive|bundle)\b/],
  ["History & inspection", /^git (log|show|shortlog|describe|blame|bisect|grep|reflog|ls-files|ls-tree|range-diff|whatchanged|cat-file|rev-parse|rev-list|for-each-ref)\b/],
  ["Patching & rewriting", /^git (apply|cherry-pick|rebase|revert|am|format-patch|commit --amend|filter-branch|filter-repo|replace|rerere)\b/],
  ["Maintenance", /^git (clean|gc|fsck|prune|maintenance|count-objects|repack|sparse-checkout|lfs)\b/],
];

const REDIS_GROUPS: [string, RegExp][] = [
  ["Strings", /^(GET|SET|SETNX|SETEX|PSETEX|MGET|MSET|MSETNX|GETSET|GETDEL|GETEX|GETRANGE|SETRANGE|APPEND|STRLEN|INCR|INCRBY|INCRBYFLOAT|DECR|DECRBY|LCS|SUBSTR)$/],
  ["Lists", /^(L(PUSH|PUSHX|POP|RANGE|LEN|INDEX|SET|REM|TRIM|INSERT|MOVE|POS|MPOP)|R(PUSH|PUSHX|POP|POPLPUSH)|BL(POP|MOVE|MPOP)|BR(POP|POPLPUSH))$/],
  ["Hashes", /^H[A-Z]+$/],
  ["Sets", /^S(ADD|REM|MEMBERS|ISMEMBER|MISMEMBER|CARD|INTER|INTERCARD|INTERSTORE|UNION|UNIONSTORE|DIFF|DIFFSTORE|POP|RANDMEMBER|MOVE|SCAN)$/],
  ["Sorted sets", /^(Z[A-Z]+|BZ[A-Z]+)$/],
  ["Streams", /^X[A-Z]+$/],
  ["Geospatial", /^GEO[A-Z]+$/],
  ["HyperLogLog & bitmaps", /^(PF[A-Z]+|SETBIT|GETBIT|BITCOUNT|BITOP|BITPOS|BITFIELD(_RO)?)$/],
  ["Pub/Sub", /^(P?SUBSCRIBE|P?UNSUBSCRIBE|PUBLISH|PUBSUB|SSUBSCRIBE|SPUBLISH)$/],
  ["Transactions & scripting", /^(MULTI|EXEC|DISCARD|WATCH|UNWATCH|EVAL|EVALSHA|EVAL_RO|SCRIPT|FUNCTION|FCALL|FCALL_RO)$/],
  ["Keys", /^(DEL|UNLINK|EXISTS|EXPIRE|EXPIREAT|PEXPIRE|PEXPIREAT|TTL|PTTL|PERSIST|TYPE|KEYS|SCAN|RENAME|RENAMENX|DUMP|RESTORE|COPY|MOVE|OBJECT|RANDOMKEY|TOUCH|EXPIRETIME|SORT|SORT_RO|WAIT|MIGRATE)$/],
  ["Server & connection", /^(PING|ECHO|AUTH|SELECT|INFO|CONFIG|FLUSHDB|FLUSHALL|DBSIZE|CLIENT|MONITOR|SAVE|BGSAVE|BGREWRITEAOF|SHUTDOWN|SLOWLOG|LATENCY|MEMORY|ACL|HELLO|QUIT|RESET|TIME|LASTSAVE|COMMAND|DEBUG|REPLICAOF|FAILOVER|CLUSTER|READONLY|READWRITE|SWAPDB|MODULE)$/],
  ["JSON, search & time series", /^(JSON|FT|TS|BF|CF|TOPK|CMS|TDIGEST|VADD|VSIM)\./],
];

const RULES: Record<string, Rule> = {
  python(name, _kind, url) {
    const { host, parts } = segments(url);
    if (host === "docs.python.org") {
      const at = parts.indexOf("library");
      if (at >= 0 && parts[at + 1]) {
        const page = parts[at + 1];
        if (page === "functions") return "builtins";
        if (page === "stdtypes") return "Built-in types";
        if (page === "exceptions") return "Built-in exceptions";
        if (page === "constants") return "builtins";
        return page.replace(/^(os\.path|os)$/, "$1");
      }
      if (parts.includes("builtins")) return "builtins";
      if (parts.includes("reference")) return "Language reference";
      if (parts.includes("tutorial")) return "Tutorial topics";
      if (parts.includes("howto")) return "How-to topics";
    }
    const prefix = dotted(name);
    if (prefix && /^[a-z_][\w.]*$/.test(prefix) && !["str", "list", "dict", "set", "tuple", "self"].includes(prefix)) return prefix;
    if (prefix && ["str", "list", "dict", "set", "tuple"].includes(prefix)) return "Built-in types";
    return undefined;
  },
  node(name, _kind, url) {
    const named = /^node:([\w/]+)/.exec(name); if (named) return nodeModule(named[1].split("/")[0]);
    const head = dotted(name)?.split(".")[0];
    if (head && NODE_MODULES.has(head)) return nodeModule(head);
    if (NODE_MODULES.has(name)) return nodeModule(name);
    const { host, parts } = segments(url);
    if (host === "nodejs.org" && parts.length) { const page = parts[parts.length - 1]; if (NODE_MODULES.has(page)) return nodeModule(page); }
    return undefined;
  },
  express(name, _kind, url) {
    const head = first(name);
    const byName: Record<string, string> = { req: "Request (req)", res: "Response (res)", app: "Application (app)", router: "Router", express: "express()" };
    if (name.includes(".") && byName[head]) return byName[head];
    if (name === "express") return "express()";
    const { parts } = segments(url);
    const page = parts[parts.indexOf("api") + 1];
    const byPage: Record<string, string> = { request: "Request (req)", response: "Response (res)", application: "Application (app)", router: "Router", express: "express()" };
    if (page && byPage[page]) return byPage[page];
    if (/middleware/i.test(name) || parts.some(part => /middleware/.test(part))) return "Middleware";
    return undefined;
  },
  typescript(name, kind, url) {
    const { parts } = segments(url);
    if (parts.includes("tsconfig")) return "tsconfig options";
    const page = parts[parts.length - 1];
    if (page === "utility-types") return "Utility types";
    if (kind === "OPT" || /^(strict|no[A-Z]|allow|es[A-Z]|module|target|lib|jsx|paths|baseUrl|outDir|rootDir|declaration|skipLibCheck|isolatedModules|verbatim)/.test(name)) return "tsconfig options";
    if (page?.startsWith("typescript-") || parts.includes("release-notes")) return "Release notes";
    if (page && /types|everyday|narrowing|generics|keyof|typeof|indexed|conditional|mapped|template-literal|objects|functions|classes|modules|enums|declaration|decorators|namespaces|iterators|symbols|mixins|jsx|type-inference|type-compatibility|advanced-types|basic-types|interfaces|literal/.test(page))
      return title(page.replace(/^(2|typescript-in-5-minutes)$/, "basics"));
    return undefined;
  },
  react(name, kind, url) {
    const { parts } = segments(url);
    const at = parts.indexOf("reference");
    const pkg = at >= 0 ? parts[at + 1] : undefined;
    if (pkg === "react-dom") return parts[at + 2] === "components" ? "react-dom components" : parts[at + 2] === "server" ? "react-dom/server" : parts[at + 2] === "client" ? "react-dom/client" : parts[at + 2] === "static" ? "react-dom/static" : "react-dom";
    if (pkg === "rsc") return "React Server Components";
    if (pkg === "dev-tools" || pkg === "eslint-plugin-react-hooks") return "Tooling";
    if (/^use[A-Z]/.test(name) || kind === "H") return "react · Hooks";
    if (kind === "Co" || pkg === "react" && /^[A-Z]/.test(name) && /Suspense|Fragment|Profiler|StrictMode|Activity|ViewTransition/.test(name)) return "react · Components";
    if (pkg === "react") return "react · APIs";
    if (kind === "T" || kind === "I") return "Types (@types/react)";
    return undefined;
  },
  nextjs(name, kind, url) {
    if (/^use[A-Z]/.test(name)) return "Hooks";
    const { parts } = segments(url);
    const at = parts.indexOf("api-reference");
    if (at >= 0 && parts[at + 1]) return parts[at + 1] === "file-conventions" ? "File conventions" : parts[at + 1] === "config" ? "next.config.js" : parts[at + 1] === "cli" ? "CLI" : title(parts[at + 1]);
    if (parts.includes("getting-started")) return "Getting started";
    if (/^(Next|Get|Static|Inferred)[A-Z]/.test(name) && (kind === "T" || kind === "I")) return "Types";
    return undefined;
  },
  go(name, _kind, url) {
    const prefix = dotted(name)?.split(".")[0];
    const goPath: Record<string, string> = { http: "net/http", json: "encoding/json", url: "net/url", filepath: "path/filepath", atomic: "sync/atomic", rand: "math/rand", template: "html/template", signal: "os/signal", exec: "os/exec", httptest: "net/http/httptest", ioutil: "io/ioutil", csv: "encoding/csv", xml: "encoding/xml", base64: "encoding/base64", hex: "encoding/hex", sha256: "crypto/sha256", slog: "log/slog", utf8: "unicode/utf8", heap: "container/heap", list: "container/list", pprof: "net/http/pprof", fs: "io/fs" };
    if (prefix && /^[a-z]+$/.test(prefix)) return goPath[prefix] ?? prefix;
    const { host, parts } = segments(url);
    if (host === "go.dev" && parts[0] === "src") return parts.slice(1, -1).join("/") || undefined;
    if (host === "pkg.go.dev" && parts.length) return parts.join("/").replace(/^golang\.org\/x\/tools\/cmd\//, "go tool ");
    if (host === "go.dev" && parts.includes("spec")) return "Language spec";
    if (/^go [a-z]+/.test(name)) return "go command";
    return undefined;
  },
  rust(name, _kind, url) {
    const path = /^(std|core|alloc)::([\w]+)/.exec(name); if (path) return `${path[1]}::${path[2]}`;
    if (/^cargo\b/.test(name)) return "Cargo";
    if (name.endsWith("!")) return "Macros";
    const { parts } = segments(url);
    const at = parts.indexOf("std");
    if (at >= 0 && parts[at + 1] && !parts[at + 1].includes(".")) return `std::${parts[at + 1]}`;
    if (parts.includes("cargo")) return "Cargo";
    if (parts.includes("reference")) return "Language reference";
    if (parts.includes("rust-by-example") || parts.includes("book")) return "Language features";
    return undefined;
  },
  vue(name, _kind, url) {
    if (/^v-[a-z]+/.test(name)) return "Template directives";
    const { parts } = segments(url);
    const at = parts.indexOf("api");
    if (at >= 0 && parts[at + 1]) return `API: ${title(parts[at + 1])}`;
    const guide = parts.indexOf("guide");
    if (guide >= 0 && parts[guide + 1]) return `Guide: ${title(parts[guide + 1])}`;
    return undefined;
  },
  angular(name, _kind, url) {
    if (/^@(if|for|switch|defer|let|else|case|default|empty)\b/.test(name)) return "Control flow (@core)";
    const { parts } = segments(url);
    const at = parts.indexOf("api");
    if (at >= 0 && parts[at + 1]) { const sub = parts.slice(at + 1, -1).filter(part => !part.startsWith("@")); return `@angular/${sub.join("/")}`; }
    if (/^Http|HttpClient|provideHttpClient|withFetch|withInterceptors/.test(name)) return "@angular/common/http";
    if (/^(Router|ActivatedRoute|provideRouter|RouterLink|RouterOutlet|CanActivate|Resolve|withComponentInputBinding)/.test(name)) return "@angular/router";
    if (/^(FormControl|FormGroup|FormBuilder|FormArray|Validators|ReactiveFormsModule|FormsModule|NgModel)/.test(name)) return "@angular/forms";
    if (/^(signal|computed|effect|input|output|model|inject|Injectable|Component|Directive|Pipe|NgModule|ChangeDetectorRef|ViewChild|ContentChild|Signals|linkedSignal|resource)/i.test(name)) return "@angular/core";
    return undefined;
  },
  git(name) {
    for (const [heading, pattern] of GIT_GROUPS) if (pattern.test(name)) return heading;
    if (/^git /.test(name)) return "More git commands";
    return undefined;
  },
  docker(name, _kind, url) {
    if (/^docker compose\b/.test(name)) return "docker compose";
    if (/^docker (buildx|build)\b/.test(name)) return "docker build";
    if (/^docker (network|volume)\b/.test(name)) return "Networks & volumes";
    if (/^docker\b/.test(name)) return "docker CLI";
    if (/^[A-Z]+$/.test(name)) return "Dockerfile instructions";
    const { parts } = segments(url);
    if (parts.includes("compose-file") || parts.includes("compose")) return "Compose file";
    if (parts.includes("build")) return "Builds";
    if (parts.includes("engine")) return "Docker Engine";
    return undefined;
  },
  postgresql(_name, _kind, url) {
    const { parts } = segments(url);
    const page = parts[parts.length - 1] ?? "";
    if (page.startsWith("sql-")) return "SQL commands";
    if (page.startsWith("functions-")) return `Functions: ${title(page.slice(10))}`;
    if (page.startsWith("datatype")) return "Data types";
    if (/index|gist|gin|brin|btree/.test(page)) return "Indexes";
    if (/^(ddl|dml|queries)/.test(page)) return title(page.split("-")[0]).replace("Ddl", "Data definition").replace("Dml", "Data manipulation");
    if (page.startsWith("app-")) return "Client & server apps";
    if (/^(runtime|config|wal|backup|mvcc|transaction|explicit-locking)/.test(page)) return "Server administration";
    if (/^(plpgsql|trigger|xfunc|extend)/.test(page)) return "Programming the server";
    return undefined;
  },
  linux(name, _kind, url) {
    const { parts } = segments(url);
    const section = parts.find(part => /^man\d$/.test(part));
    const heading: Record<string, string> = { man1: "User commands (man1)", man2: "System calls (man2)", man3: "Library functions (man3)", man5: "File formats (man5)", man7: "Concepts (man7)", man8: "Admin commands (man8)" };
    if (section) return heading[section] ?? section;
    if (/^[a-z][\w-]*$/.test(name)) return "User commands (man1)";
    return undefined;
  },
  kubernetes(name, _kind, url) {
    if (/^kubectl\b/.test(name)) return "kubectl";
    if (/^helm\b/.test(name)) return "Helm";
    const { parts } = segments(url);
    const at = parts.indexOf("concepts");
    if (at >= 0 && parts[at + 1]) return title(parts[at + 1]).replace("Services Networking", "Services & networking").replace("Scheduling Eviction", "Scheduling & eviction");
    if (parts.includes("kubectl")) return "kubectl";
    if (parts.includes("tasks")) return "Tasks";
    return undefined;
  },
  redis(name, _kind, url) {
    const upper = name.toUpperCase().split(/\s/)[0];
    if (name === name.toUpperCase()) for (const [heading, pattern] of REDIS_GROUPS) if (pattern.test(upper)) return heading;
    const { parts } = segments(url);
    if (parts.includes("clients")) return "Client libraries";
    if (parts.includes("commands")) return "More commands";
    if (/^(redis|client)\./.test(name) || /^createClient|^createCluster/.test(name)) return "Client libraries";
    return undefined;
  },
  jest(name, kind, url) {
    if (/^jest\./.test(name)) return "The jest object";
    if (/^mock[A-Z]|^mockFn|^\.mock/.test(name)) return "Mock functions";
    if (kind === "MAT" || /^(to[A-Z]|not\.|expect\.|resolves|rejects)/.test(name)) return "expect";
    if (/^(describe|test|it|before|after|xit|xtest|fit|xdescribe)/.test(name)) return "Globals";
    const { parts } = segments(url);
    const page = parts[parts.length - 1];
    const byPage: Record<string, string> = { api: "Globals", expect: "expect", "jest-object": "The jest object", "mock-function-api": "Mock functions", configuration: "Configuration", cli: "Jest CLI", "timer-mocks": "The jest object", "snapshot-testing": "Snapshots" };
    if (page && byPage[page]) return byPage[page];
    if (kind === "OPT") return "Configuration";
    return undefined;
  },
  vitest(name, kind, url) {
    if (/^vi\./.test(name)) return "vi utilities";
    if (/^(describe|test|it|bench|suite)\b/.test(name)) return "Test API";
    if (/^(before|after|on)[A-Z]/.test(name)) return "Hooks";
    if (kind === "MAT" || /^(to[A-Z]|expect)/.test(name)) return "expect";
    const { parts } = segments(url);
    if (parts.includes("config")) return "Config";
    if (parts.includes("api")) { const page = parts[parts.length - 1]; return page === "vi" ? "vi utilities" : page === "expect" ? "expect" : page === "describe" || page === "test" ? "Test API" : `API: ${title(page)}`; }
    if (parts.includes("guide")) return "Guides";
    if (kind === "OPT" || /^(test|coverage|pool|environment|globals|reporters)\./.test(name)) return "Config";
    return undefined;
  },
  rtl(name, kind) {
    if (/^(get|query|find)(All)?By/.test(name)) return "Queries";
    if (/^fireEvent/.test(name)) return "fireEvent";
    if (/^(userEvent|user\.)/.test(name)) return "@testing-library/user-event";
    if (kind === "MAT" || /^to[A-Z]/.test(name)) return "jest-dom matchers";
    if (/^(render|renderHook|cleanup|act|screen|within|waitFor|waitForElementToBeRemoved|configure|rerender|unmount|prettyDOM|debug)/.test(name)) return "@testing-library/react";
    return undefined;
  },
  playwright(name, _kind, url) {
    const head = dotted(name)?.split(".")[0];
    const objects: Record<string, string> = { page: "Page", locator: "Locator", test: "Test", expect: "Assertions", browser: "Browser", context: "BrowserContext", browserContext: "BrowserContext", request: "APIRequestContext", frame: "Frame", keyboard: "Keyboard", mouse: "Mouse", route: "Route", response: "Response", elementHandle: "ElementHandle", download: "Download", dialog: "Dialog", testInfo: "TestInfo", tracing: "Tracing", frameLocator: "FrameLocator" };
    if (head && objects[head]) return objects[head];
    const { parts } = segments(url);
    const page = parts[parts.length - 1] ?? "";
    if (page.startsWith("class-")) { const cls = page.slice(6); return /assertions$/.test(cls) ? "Assertions" : cls === "test" ? "Test" : title(cls).replace(/ /g, "").replace(/^Browsercontext$/, "BrowserContext").replace(/^Apirequestcontext$/, "APIRequestContext").replace(/^Testconfig$/, "TestConfig").replace(/^Testinfo$/, "TestInfo").replace(/^Testoptions$/, "TestOptions").replace(/^Framelocator$/, "FrameLocator").replace(/^Elementhandle$/, "ElementHandle"); }
    if (/^to[A-Z]/.test(name)) return "Assertions";
    if (page.startsWith("test-")) return "Test runner";
    return undefined;
  },
  cypress(name, _kind, url) {
    if (/^cy\./.test(name)) return "cy commands";
    if (/^Cypress\./.test(name)) return "Cypress API";
    const { parts } = segments(url);
    const at = parts.indexOf("api");
    if (at >= 0 && parts[at + 1]) return parts[at + 1] === "commands" ? "cy commands" : parts[at + 1] === "cypress-api" ? "Cypress API" : `API: ${title(parts[at + 1])}`;
    if (parts.includes("app")) return "Test structure & config";
    return undefined;
  },
  zod(name) {
    if (/^z\.coerce/.test(name)) return "z.coerce";
    if (/^z\./.test(name)) return "zod schemas (z.*)";
    if (/^\./.test(name)) return "Schema methods";
    if (/^Zod[A-Z]/.test(name)) return "Zod classes & types";
    return undefined;
  },
  redux(name, _kind, url) {
    if (/^(use[A-Z]|Provider|connect|shallowEqual)/.test(name)) return "react-redux";
    const { parts } = segments(url);
    if (parts.includes("rtk-query")) return "RTK Query (@reduxjs/toolkit/query)";
    if (parts.includes("toolkit")) return "@reduxjs/toolkit";
    if (parts.includes("api")) return "redux core";
    return undefined;
  },
  pydantic(name, _kind, url) {
    const { parts } = segments(url);
    // The companion packages' pages: /api/pydantic-core/pydantic_core_schema/, /api/pydantic_settings/, /api/pydantic-extra-types/...
    if (parts.includes("pydantic-core")) return parts.includes("pydantic_core_schema") ? "pydantic_core.core_schema" : "pydantic_core";
    if (parts.includes("pydantic-extra-types")) return "pydantic_extra_types";
    if (parts.includes("pydantic_settings")) return "pydantic_settings";
    const at = parts.lastIndexOf("pydantic");
    if (at >= 0 && parts[at + 1]) return `pydantic.${parts[at + 1]}`;
    if (parts.includes("config")) return "pydantic.config";
    const concept = parts.indexOf("concepts");
    if (concept >= 0 && parts[concept + 1]) return `Concepts: ${title(parts[concept + 1])}`;
    if (/^model_/.test(name)) return "pydantic.main (BaseModel)";
    return undefined;
  },
  tanstack(_name, _kind, url) {
    const { host, parts } = segments(url);
    if (host === "tanstack.com" && parts[0]) return `@tanstack/${parts[0]}`;
    return undefined;
  },
  zustand(_name, _kind, url) {
    const { parts } = segments(url);
    const at = parts.indexOf("reference");
    if (at >= 0 && parts[at + 1]) return { apis: "zustand", hooks: "zustand (hooks)", middlewares: "zustand/middleware", integrations: "Integrations", migrations: "Migrations", previous: "Previous versions" }[parts[at + 1]] ?? title(parts[at + 1]);
    if (parts.includes("guides")) return "Guides";
    return undefined;
  },
  conform(_name, _kind, url) {
    const { parts } = segments(url);
    const at = parts.indexOf("api");
    if (at >= 0 && parts[at + 1]) return `@conform-to/${parts[at + 1]}`;
    return undefined;
  },
  authjs(_name, _kind, url) {
    const { parts } = segments(url);
    const at = parts.indexOf("reference");
    if (at >= 0 && parts[at + 1]) {
      if (parts.includes("providers")) return "Providers";
      if (parts[at + 1] === "nextjs") return parts[at + 2] === "react" ? "next-auth/react" : "next-auth";
      if (parts[at + 1] === "core") return parts[at + 2] === "types" ? "@auth/core/types" : parts[at + 2] === "adapters" ? "Adapters" : "@auth/core";
      return `@auth/${parts[at + 1]}`;
    }
    if (parts.includes("authentication")) return "Authentication methods";
    if (parts.includes("adapters") || parts.includes("database")) return "Adapters";
    return undefined;
  },
  clerk(_name, _kind, url) {
    const { parts } = segments(url);
    const at = parts.indexOf("reference");
    if (at >= 0 && parts[at + 1]) {
      const area = parts[at + 1];
      if (area === "backend") return "@clerk/backend";
      if (area === "components") return parts[at + 2] === "control" ? "Control components" : "UI components";
      if (area === "hooks") return "Hooks";
      if (area === "objects") return "Objects (Clerk, User, Session)";
      return { nextjs: "@clerk/nextjs", express: "@clerk/express", react: "@clerk/clerk-react", javascript: "@clerk/clerk-js", "react-router": "@clerk/react-router", astro: "@clerk/astro", vue: "@clerk/vue", expo: "@clerk/clerk-expo" }[area] ?? title(area);
    }
    if (parts.includes("guides")) return "Guides & customizing";
    return undefined;
  },
  prisma(name, _kind, url) {
    const { parts } = segments(url);
    const page = parts[parts.length - 1] ?? "";
    if (page === "prisma-client-reference" || parts.includes("prisma-client")) return /^\$/.test(name) ? "Client methods ($)" : /^(find|create|update|delete|upsert|count|aggregate|groupBy)/.test(name) ? "Model queries" : "Prisma Client";
    if (parts.includes("prisma-schema")) return "Prisma schema";
    if (parts.includes("accelerate") || parts.includes("postgres")) return "Prisma Accelerate & Postgres";
    if (parts.includes("cli") || /^prisma /.test(name)) return "Prisma CLI";
    if (parts.includes("migrate")) return "Prisma Migrate";
    return undefined;
  },
  drizzle(name, _kind, url) {
    if (/^\./.test(name)) return "Query builder";
    const { parts } = segments(url);
    const page = parts[parts.length - 1] ?? "";
    if (/column-types|indexes-constraints|schema|relations|sequences|views|rls/.test(page)) return "Schema";
    if (/select|insert|update|delete|joins|operators|sql|query|batch|transactions|set-operations|dynamic/.test(page)) return "Queries & sql";
    if (/kit|migrations|drizzle-config/.test(page)) return "drizzle-kit";
    if (/connect|get-started/.test(page)) return "Connecting";
    return undefined;
  },
  graphql(name, _kind, url) {
    if (/^GraphQL[A-Z]|^is[A-Z]|^assert[A-Z]|^get(Named|Nullable)/.test(name)) return "graphql-js type system";
    if (/^(graphql|parse|validate|execute|subscribe|buildSchema|printSchema|introspection)/i.test(name) && !/ /.test(name)) return "graphql-js execution";
    const { parts } = segments(url);
    const at = parts.indexOf("learn");
    if (at >= 0 && parts[at + 1]) return `Learn: ${title(parts[at + 1])}`;
    return undefined;
  },
  supabase(name, _kind, url) {
    if (/^supabase /.test(name)) return "Supabase CLI";
    const head = dotted(name)?.split(".")[0];
    if (head === "auth" || /^auth\./.test(name)) return "supabase.auth";
    if (head === "storage") return "supabase.storage";
    if (head === "functions") return "supabase.functions";
    if (head === "channel" || /realtime/i.test(name)) return "Realtime";
    if (/^\./.test(name)) return "Database filters & modifiers";
    const { parts } = segments(url);
    if (parts.includes("cli")) return "Supabase CLI";
    const guide = parts.indexOf("guides");
    if (guide >= 0 && parts[guide + 1]) return title(parts[guide + 1]);
    return undefined;
  },
  flutter(_name, _kind, url) {
    const { host, parts } = segments(url);
    if (host === "api.flutter.dev" && parts[1]) return parts[1].startsWith("dart-") ? parts[1].replace("dart-", "dart:") : parts[1];
    return undefined;
  },
  nestjs(name) {
    if (/Exception$/.test(name)) return "Exceptions";
    if (/^@(Get|Post|Put|Patch|Delete|Options|Head|All|Sse|Redirect|Render|HttpCode|Header|Version)$/.test(name)) return "Route decorators";
    if (/^@(Body|Param|Query|Headers|Req|Res|Ip|Session|HostParam|UploadedFiles?|Next)$/.test(name)) return "Request decorators";
    if (/^@/.test(name)) return "Core decorators";
    if (/Pipe$/.test(name)) return "Pipes";
    if (/Guard|Interceptor|Middleware|Filter|ExecutionContext|ArgumentsHost/.test(name)) return "Request lifecycle";
    return undefined;
  },
  n8n(_name, _kind, url) {
    const { parts } = segments(url);
    const at = parts.indexOf("builtin");
    if (at >= 0 && parts[at + 1]) return title(parts[at + 1]);
    if (parts.includes("expression-reference") || parts.includes("work-with-data")) return "Data & expressions";
    if (parts.includes("deploy") || parts.includes("hosting")) return "Hosting";
    return undefined;
  },
  aitools(_name, _kind, url) {
    const { host, parts } = segments(url);
    if (host === "ai-sdk.dev") {
      if (parts[0] === "providers") return "AI SDK providers";
      const at = parts.indexOf("reference");
      if (at >= 0 && parts[at + 1]) return { "ai-sdk-core": "ai (AI SDK Core)", "ai-sdk-ui": "@ai-sdk/react (AI SDK UI)", "ai-sdk-rsc": "@ai-sdk/rsc", "ai-sdk-errors": "AI SDK errors" }[parts[at + 1]] ?? title(parts[at + 1]);
      if (parts[0]) return { "ai-sdk-core": "ai (AI SDK Core)", "ai-sdk-ui": "@ai-sdk/react (AI SDK UI)" }[parts[0]] ?? "AI SDK guides";
    }
    return undefined;
  },
  fastapi(name, _kind, url) {
    const { parts } = segments(url);
    const at = parts.indexOf("reference");
    if (at >= 0 && parts[at + 1]) return parts[at + 1] === "fastapi" ? "fastapi (FastAPI app)" : `fastapi.${parts[at + 1].replace(/-/g, "_")}`;
    if (/^@(app|router)\./.test(name)) return "Path operations";
    if (parts.includes("tutorial")) return "Tutorial topics";
    if (parts.includes("advanced")) return "Advanced topics";
    if (parts.includes("deployment")) return "Deployment";
    return undefined;
  },
  scrapy(name, _kind, url) {
    const fromName = aliased("scrapy", name); if (fromName) return fromName;
    const { parts } = segments(url);
    const at = parts.indexOf("topics");
    if (at >= 0 && parts[at + 1]) return title(parts[at + 1]);
    return undefined;
  },
};

/** A technology whose name and docs don't name modules: generic docs-path headings would only mislead. */
const KIND_ONLY = new Set(["ai", "agents", "jspuzzles", "systemdesign", "devops", "t3", "inngest", "arcjet", "neon", "upstash", "kinde", "betterauth", "aws"]);

/** The docs page section for sites with no rule of their own: the first non-generic folder of the page's path. */
function fromPath(url: string) {
  const { parts } = segments(url);
  const useful = parts.slice(0, -1).filter(part => !GENERIC.has(part.toLowerCase()) && !/^(oss|python|javascript|js|ts|typescript)$/.test(part));
  return useful[0] ? title(useful[0]) : undefined;
}

/** The module heading for one API, or undefined to file it under its kind. */
export function apiModule(pkg: string, name: string, kind: string, sourceUrl = ""): string | undefined {
  const heading = moduleFor(pkg, name, kind, sourceUrl);
  return heading && codeHeading(heading);
}

function moduleFor(pkg: string, name: string, kind: string, sourceUrl: string): string | undefined {
  const rule: Rule | undefined = RULES[pkg];
  const byRule = rule?.(name, kind, sourceUrl);
  if (byRule) return byRule;
  // A technology with its own rule says what its modules are; the generic docs-path guess would only add noise.
  if (pkg in RULES) return undefined;
  if (PY_ALIAS[pkg] || SPHINX_ROOT[pkg]) {
    const found = aliased(pkg, name) ?? fromSphinx(pkg, sourceUrl);
    if (found === "numpy") {
      const fn = name.replace(/^(np|numpy)\./, "").replace(/\(.*$/, "");
      return NUMPY_SECTIONS.find(([, pattern]) => pattern.test(fn))?.[0] ?? "numpy · Mathematical functions";
    }
    if (found) return found;
    if (pkg === "tensorflow" || pkg === "keras") {
      const { parts } = segments(sourceUrl);
      const at = parts.indexOf("python");
      if (pkg === "tensorflow" && at >= 0 && parts.length > at + 2) return parts.slice(at + 1, -1).join(".");
      const api = parts.indexOf("api");
      if (pkg === "keras" && api >= 0 && parts[api + 1]) return `keras.${parts[api + 1].replace(/_api$/, "").replace(/_/g, "")}`.replace("keras.models", "keras.Model").replace("keras.kerasapi", "keras");
    }
    return undefined;
  }
  if (KIND_ONLY.has(pkg)) return undefined;
  return sourceUrl ? fromPath(sourceUrl) : undefined;
}

export type ModuleIndex = { sections: string[]; of: Record<string, string> };
/**
 * A ModuleIndex as sent to the browser: `at[i]` is the section of the technology's i-th catalog entry, so names are not
 * repeated. With paths (lib/server/api-modules.ts): `headingPaths[j]` is section j's module path ("" for none), the
 * i-th entry is imported from `from[pathAt[i]]` (-1 for unknown), qualified as `full[i]` or else source + name.
 */
export type CompactModules = { sections: string[]; at: number[]; headingPaths?: string[]; from?: string[]; pathAt?: number[]; full?: Record<number, string>; lang?: string };

/** The i-th entry's import path from a CompactModules, or undefined. */
export function compactPath(index: CompactModules | undefined, at: number, name: string): { from: string; full: string } | undefined {
  const source = index?.from?.[index.pathAt?.[at] ?? -1];
  if (!source) return undefined;
  return { from: source, full: index?.full?.[at] ?? `${source}${source.includes("::") ? "::" : "."}${name}` };
}

/**
 * One technology's headings: modules in the order the catalog first meets them, then kind headings. A module with a
 * single API joins its kind's heading; past `max` headings the smallest modules do too.
 */
export function groupModules(entries: { name: string; kind: string; module?: string }[], max = 14): ModuleIndex {
  const of: Record<string, string> = {};
  const count = new Map<string, number>();
  for (const entry of entries) if (entry.module) count.set(entry.module, (count.get(entry.module) ?? 0) + 1);
  const kept = new Set([...count].filter(([, size]) => size >= 2).sort((a, b) => b[1] - a[1]).slice(0, max).map(([module]) => module));
  for (const entry of entries) of[entry.name] = entry.module && kept.has(entry.module) ? entry.module : kindHeading(entry.kind);
  const order = [...new Set(entries.map(entry => of[entry.name]))];
  return { sections: [...order.filter(section => !isKindHeading(section)), ...order.filter(isKindHeading)], of };
}
