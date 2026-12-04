/**
 * Lists every public Python API of LangChain, LangGraph and LangSmith from reference.langchain.com, and Langflow's
 * components, REST endpoints, CLI commands and settings from docs.langflow.org (user request 2026-12-04: "each and
 * every almost all API details of each and every modules/packages" of the agentic frameworks; Python only).
 *
 * Writes two files, so the browser never downloads what only the server needs:
 *   lib/api-docs-agentic-reference.json      — per framework, each new API's name, kind and section (catalog rows);
 *   content/official/agentic-reference.json  — per framework and name, the module it is defined in and its official page.
 * Names the hand-written catalog already has are skipped: those keep their authored pages. Re-run to pick up new
 * releases; the official cards (npm run official:api) and Hard/Complex examples (npm run official:examples) follow.
 *
 *   node scripts/import-agentic-reference.mjs            # fetch, write both files, print counts
 *   node scripts/import-agentic-reference.mjs --dry-run  # counts only
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const dryRun = process.argv.includes("--dry-run");
const REFERENCE = "https://reference.langchain.com";
const LANGFLOW = "https://docs.langflow.org";
const headers = { "User-Agent": "Mozilla/5.0 (compatible; api-docs-indexer)" };

async function text(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const response = await fetch(url, { headers });
    if (response.ok) return response.text();
    if (response.status === 404) return "";
    await new Promise(done => setTimeout(done, 1000 * (attempt + 1)));
  }
  throw new Error(`fetch failed: ${url}`);
}
const locs = xml => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
const decode = html => html.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"").replace(/&#39;|&#x27;/g, "'").replace(/​/g, "").trim();

/* ---------------- reference.langchain.com ---------------- */

/** Public symbols of one reference package: a class or function whose parent page is a module, outside private modules. */
function symbols(urls, pkg) {
  const prefix = `python/${pkg}/`;
  const own = urls.filter(url => url.startsWith(prefix));
  const children = new Map();
  for (const url of urls) { const parent = url.slice(0, url.lastIndexOf("/")); children.set(parent, (children.get(parent) ?? 0) + 1); }
  const isModule = path => path === `python/${pkg}` || (children.has(path) && /^[a-z0-9_.-]+$/.test(path.split("/").pop()));
  return own.flatMap(url => {
    const parts = url.slice(prefix.length).split("/");
    // langgraph_sdk keeps its clients in private modules but exports them from the package: `from langgraph_sdk import get_client`.
    if (pkg === "langgraph-sdk" && /^_(a?sync)$/.test(parts[0]) && /^(get_(sync_)?client|(Sync)?LangGraphClient)$/.test(parts.at(-1))) return [{ name: parts.at(-1), module: "langgraph_sdk", url: `${REFERENCE}/${url}` }];
    if (parts.some(part => part.startsWith("_"))) return [];
    const parent = url.slice(0, url.lastIndexOf("/"));
    const name = parts.at(-1);
    if (!isModule(parent)) return [];
    if (!/^[A-Z]/.test(name) && children.has(url)) return [];
    // `python/langchain/agents`, `python/langchain-core/document-loaders`: a package's overview pages, not APIs.
    if (parts.length === 1 && /^[a-z]/.test(name)) return [];
    const modulePath = [pkg.replace(/-/g, "_"), ...parts.slice(0, -1)].join(".");
    return [{ name, module: modulePath, url: `${REFERENCE}/${url}` }];
  });
}

const kindOf = name => /^[A-Z][A-Z0-9_]+$/.test(name) ? "K" : /(Error|Exception|Interrupt)$/.test(name) && /^[A-Z]/.test(name) ? "ERR" : /^[A-Z]/.test(name) ? "C" : "F";

/** Which existing (or new) heading a module's APIs go under, per framework. First match wins. */
const SECTION_RULES = {
  langchain: [
    [/^langchain\.agents\.middleware/, "Middleware"], [/^langchain\.agents\.structured_output/, "Structured output"], [/^langchain\.agents/, "Agents"],
    [/^langchain\.mcp/, "MCP"], [/^langchain\.(chat_models|embeddings|messages)/, "Models & messages"], [/^langchain\.tools/, "Tools & runtime"],
    [/^langchain_core\.(messages|language_models|outputs|rate_limiters|caches|chat_history|chat_sessions|chat_loaders|embeddings|cross_encoders)/, "Models & messages"],
    [/^langchain_core\.(runnables|prompts|prompt_values|example_selectors)/, "Runnables & prompts"],
    [/^langchain_core\.tools/, "Tools & runtime"],
    [/^langchain_core\.(documents|document_loaders|document_transformers|retrievers|vectorstores|output_parsers|indexing|stores|structured_query)/, "Retrieval & parsing"],
    [/^langchain_core\.(callbacks|tracers)/, "Callbacks & tracing"],
    [/^langchain_core\./, "Core utilities"],
  ],
  langgraph: [
    [/^langgraph\.graph/, "Graph API"], [/^langgraph\.func/, "Functional API"], [/^langgraph\.types/, "Control flow & human-in-the-loop"], [/^langgraph\.stream/, "Streaming"],
    [/^langgraph\.checkpoint/, "Persistence & time travel"], [/^langgraph\.store/, "Memory store"], [/^langgraph\.(errors|warnings|callbacks)/, "Fault tolerance & caching"],
    [/^langgraph\.prebuilt|^langgraph_supervisor|^langgraph_swarm/, "Prebuilt & deployment"], [/^langgraph_sdk/, "LangGraph SDK"],
    [/^langgraph\./, "Pregel runtime & channels"],
  ],
  langsmith: [
    [/^langsmith\.(env|secret)/, "Setup"], [/^langsmith\.(run_helpers|run_trees|wrappers|anonymizer|middleware|uuid)/, "Tracing"], [/^langsmith\.evaluation/, "Evaluation"],
    [/^langsmith\.schemas/, "Schemas"], [/^langsmith\.prompt_cache/, "Prompts"], [/^langsmith\.pytest_plugin/, "Testing (pytest & Vitest)"], [/^langsmith\.(client|async_client)/, "Clients"],
    [/^langsmith\.sandbox/, "Sandboxes"], [/^langsmith\./, "Utilities"],
  ],
};
const sectionOf = (pkg, module) => SECTION_RULES[pkg].find(([pattern]) => pattern.test(module))?.[1] ?? "More reference";

/** LangSmith Client's own methods (its page lists them; the sitemap does not). Properties and settings are left out. */
async function clientMethods() {
  const html = await text(`${REFERENCE}/python/langsmith/client/Client`);
  const names = [...new Set([...html.matchAll(/langsmith\/client\/Client\/([a-z][a-z0-9_]+)/g)].map(match => match[1]))];
  const SETTINGS = new Set(["api_key", "api_url", "headers", "info", "session", "timeout_ms", "tracing_mode", "tracing_queue", "tracing_sample_rate", "retry_config", "workspace_id",
    "otel_exporter", "compressed_traces", "agents", "annotation_queues", "datasets", "evaluators", "runs", "sandboxes", "sessions", "threads", "traces", "public"]);
  return names.filter(name => !SETTINGS.has(name)).map(name => ({ name: `Client.${name}`, kind: "MTH", module: "langsmith.client.Client", url: `${REFERENCE}/python/langsmith/client/Client/${name}`, section: "Client methods" }));
}

/* ---------------- docs.langflow.org ---------------- */

async function langflow() {
  const pages = locs(await text(`${LANGFLOW}/sitemap.xml`)).map(url => url.replace(`${LANGFLOW}/`, "")).filter(path => !/^\d|^next\//.test(path));
  const out = [];
  const add = (name, kind, section, module, path) => { if (name && !out.some(item => item.name === name)) out.push({ name, kind, module, url: `${LANGFLOW}/${path}`, section }); };
  const skip = /^(see also|use |about|prerequisites|next steps|parameters|install|example|troubleshoot|legacy|deprecated|configure|set up|create|add |run |build |test|connect|get started|overview|components? (in|by)|bundles?\b)/i;
  for (const path of pages.filter(path => /^(bundles-|components-|legacy-core-components|component-webhook|a2a-agent-component|mcp-client|mcp-component-astra)/.test(path))) {
    const html = await text(`${LANGFLOW}/${path}`);
    const bundle = path.startsWith("bundles-") ? decode(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? path).replace(/\s*bundle$/i, "") : "";
    for (const match of html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/g)) {
      const name = decode(match[1]);
      if (!name || name.length > 48 || skip.test(name) || /(parameters|authentication|output|components?|settings)$/i.test(name) || /^(compatibility|performance|customization|flow process|other )/i.test(name)) continue;
      add(name, "Co", bundle ? "Bundles" : "Components", bundle ? `langflow bundles · ${bundle}` : "langflow core components", path);
    }
  }
  for (const path of pages.filter(path => /^api-/.test(path))) {
    const html = decode((await text(`${LANGFLOW}/${path}`)).replace(/<\/(p|div|li|code|span|h\d)>/g, "\n"));
    for (const match of html.matchAll(/\b(GET|POST|PUT|PATCH|DELETE)\s+(\/(?:api\/v\d|health|logs)[\w/{}.:-]*)/g)) add(`${match[1]} ${match[2]}`, "SVC", "REST API", "langflow REST API", path);
    for (const match of html.matchAll(/curl[^\n]*?-X\s+(GET|POST|PUT|PATCH|DELETE)[^\n]*?\$LANGFLOW_SERVER_URL(\/api\/v\d[\w/{}.$-]*)/g)) add(`${match[1]} ${match[2].replace(/\$(\w+)/g, (_, name) => `{${name.toLowerCase()}}`)}`, "SVC", "REST API", "langflow REST API", path);
  }
  const env = await text(`${LANGFLOW}/environment-variables`);
  for (const name of new Set([...env.matchAll(/\b(LANGFLOW_[A-Z0-9_]+)\b/g)].map(match => match[1]))) if (!name.endsWith("_")) add(name, "ENV", "Settings & headers", "langflow settings", "environment-variables");
  const cli = decode((await text(`${LANGFLOW}/configuration-cli`)).replace(/<\/(h\d|code)>/g, "\n"));
  for (const match of cli.matchAll(/^\s*((?:langflow|lfx) [a-z][a-z-]*)\s*$/gm)) add(match[1], "CLI", "Command line", "langflow CLI", "configuration-cli");
  return out;
}

/* ---------------- write ---------------- */

const catalog = JSON.parse(readFileSync(join(ROOT, "lib", "api-docs-catalog.json"), "utf8"));
const existing = id => new Set((catalog.packages.find(pkg => pkg.id === id)?.entries ?? []).map(entry => entry.name));
const urls = [...new Set(locs(await text(`${REFERENCE}/sitemap.xml`)).map(url => url.replace(`${REFERENCE}/`, "")))];

const PACKAGES = {
  langchain: ["langchain", "langchain-core"],
  langgraph: ["langgraph", "langgraph.checkpoint", "langgraph.checkpoint.postgres", "langgraph.checkpoint.sqlite", "langgraph.prebuilt", "langgraph.store", "langgraph.store.postgres", "langgraph-sdk", "langgraph-supervisor", "langgraph-swarm"],
  langsmith: ["langsmith"],
};
const SKIP_MODULES = { langsmith: /^langsmith\.(types|resources|address)\b/ };

const rows = {}; const sources = {};
/** Authored rows the reference also lists: only their module and page are kept, for the info icons' import lines. */
const authored = {};
for (const [id, packages] of Object.entries(PACKAGES)) {
  const known = existing(id); const taken = new Set(known); const list = [];
  const found = packages.flatMap(pkg => symbols(urls, pkg)).filter(item => !SKIP_MODULES[id]?.test(item.module));
  for (const item of found) {
    // The same name in two modules (`BaseStore` in core and in langgraph.store) keeps its module's last part to stay unique.
    let name = item.name;
    if (known.has(name)) { (authored[id] ??= {})[name] ??= { module: item.module, url: item.url }; continue; }
    if (taken.has(name)) name = `${item.module.split(".").pop()}.${item.name}`;
    if (taken.has(name)) continue;
    taken.add(name);
    list.push({ name, kind: kindOf(item.name), module: item.module, url: item.url, section: sectionOf(id, item.module) });
  }
  if (id === "langsmith") for (const method of await clientMethods()) if (!taken.has(method.name) && !known.has(method.name.slice(7))) { taken.add(method.name); list.push(method); }
  rows[id] = list;
}
{
  const known = existing("langflow");
  rows.langflow = (await langflow()).filter(item => !known.has(item.name));
}

for (const [id, list] of Object.entries(rows)) {
  const sections = [...new Set(list.map(item => item.section))];
  console.log(`${id}: ${list.length} new APIs — ${sections.map(section => `${section} ${list.filter(item => item.section === section).length}`).join(", ")}`);
}
if (!dryRun) {
  const compact = Object.fromEntries(Object.entries(rows).map(([id, list]) => [id, list.map(({ name, kind, section }) => ({ name, kind, status: "s", section }))]));
  writeFileSync(join(ROOT, "lib", "api-docs-agentic-reference.json"), `${JSON.stringify(compact, null, 1)}\n`);
  for (const [id, list] of Object.entries(rows)) sources[id] = { ...authored[id], ...Object.fromEntries(list.map(({ name, module, url }) => [name, { module, url }])) };
  writeFileSync(join(ROOT, "content", "official", "agentic-reference.json"), `${JSON.stringify(sources, null, 1)}\n`);
  console.log("wrote lib/api-docs-agentic-reference.json and content/official/agentic-reference.json");
}
