/**
 * Lists every public API of NumPy and Pydantic (with pydantic-settings, pydantic-core and pydantic-extra-types) from
 * the official documentation's own inventories, the objects.inv files Sphinx and mkdocstrings publish for
 * cross-references (user request 2026-12-04: "Add more API details for … Pydantic, Numpy").
 *
 * Writes two files, like scripts/import-agentic-reference.mjs:
 *   lib/api-docs-python-reference.json      — per technology, each new API's name, kind and status (catalog rows);
 *   content/official/python-reference.json  — per technology and name, the module it is imported from and its page.
 * Names the hand-written catalog already has are skipped as rows (they keep their authored pages) but still get their
 * module and page. Re-run to pick up new releases; the official cards (npm run official:api) and Hard/Complex
 * examples (npm run official:examples) follow.
 *
 *   node scripts/import-python-reference.mjs            # fetch, write both files, print counts
 *   node scripts/import-python-reference.mjs --dry-run  # counts only
 */
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { inflateSync } from "node:zlib";

const ROOT = process.cwd();
const dryRun = process.argv.includes("--dry-run");
const NUMPY = "https://numpy.org/doc/stable/";
const PYDANTIC = "https://docs.pydantic.dev/latest/";

/** One objects.inv as rows of { name, role, url }. */
async function inventory(base) {
  const response = await fetch(`${base}objects.inv`, { headers: { "User-Agent": "Mozilla/5.0 (compatible; api-docs-indexer)" } });
  if (!response.ok) throw new Error(`fetch failed: ${base}objects.inv (${response.status})`);
  const bytes = Buffer.from(await response.arrayBuffer());
  let at = 0; for (let line = 0; line < 4; line++) at = bytes.indexOf(10, at) + 1;
  if (!bytes.subarray(0, at).toString().startsWith("# Sphinx inventory version 2")) throw new Error(`not an inventory: ${base}`);
  return inflateSync(bytes.subarray(at)).toString("utf8").split("\n").flatMap(line => {
    const match = line.match(/^(.+?)\s+(py:\w+)\s+-?\d+\s+(\S+)\s+/);
    if (!match) return [];
    const [, name, role, uri] = match;
    return [{ name, role, url: base + uri.replace(/\$$/, name) }];
  });
}

const catalog = JSON.parse(readFileSync(join(ROOT, "lib", "api-docs-catalog.json"), "utf8"));
const existing = id => new Set(catalog.packages.find(pkg => pkg.id === id).entries.map(entry => entry.name));
const isPrivate = name => name.split(".").some(part => part.startsWith("_"));

/* ---------------- NumPy ---------------- */

/** Classes whose methods and attributes are listed, and the short name readers write them with. */
const NUMPY_OWNERS = {
  "numpy.ndarray": "ndarray", "numpy.random.Generator": "rng", "numpy.dtype": "dtype", "numpy.ufunc": "ufunc",
  "numpy.polynomial.polynomial.Polynomial": "np.polynomial.Polynomial", "numpy.lib.npyio.NpzFile": "np.lib.npyio.NpzFile",
};
/** Modules left out: build tooling, deprecated or legacy copies of other modules, typing helpers, version strings. */
const NUMPY_SKIP = /^numpy\.(distutils|f2py|matlib|char|dtypes|version|typing|testing\.overrides|lib\.format|lib\.mixins|polynomial\.(chebyshev|legendre|laguerre|hermite|hermite_e)\.\w+$)/;
/** NumPy's documented data that really is a value; the rest of its `data` entries are ufuncs (np.absolute), called like functions. */
const NUMPY_CONSTANTS = /^numpy\.(e|pi|inf|nan|newaxis|euler_gamma|c_|r_|s_|mgrid|ogrid|ma\.(masked|nomask|masked_print_option|mr_)|polynomial\.polynomial\.poly(domain|one|x|zero))$/;
const NUMPY_KIND = { "py:function": "F", "py:class": "C", "py:exception": "ERR", "py:data": "K", "py:method": "MTH", "py:attribute": "P", "py:property": "P" };

function numpyRows(items) {
  const known = existing("numpy");
  const out = new Map();
  for (const item of items) {
    const kind = item.role === "py:data" && !NUMPY_CONSTANTS.test(item.name) ? "F" : NUMPY_KIND[item.role];
    if (!kind || isPrivate(item.name) || NUMPY_SKIP.test(item.name) || !item.name.startsWith("numpy.")) continue;
    let name, modulePath;
    if (["MTH", "P"].includes(kind)) {
      const owner = item.name.slice(0, item.name.lastIndexOf("."));
      if (!NUMPY_OWNERS[owner]) continue;
      name = `${NUMPY_OWNERS[owner]}.${item.name.slice(owner.length + 1)}`;
      modulePath = owner;
    } else {
      // A class of a module of its own (numpy.polynomial.chebyshev.Chebyshev) is listed; its loose functions are not.
      name = item.name.replace(/^numpy\./, "np.");
      modulePath = item.name.slice(0, item.name.lastIndexOf("."));
    }
    if (!out.has(name)) out.set(name, { name, kind, module: modulePath, url: item.url, isNew: !known.has(name) });
  }
  // The catalog's own names (np.zeros, ndarray.shape, np.random.Generator) get the page and module too.
  for (const name of known) if (!out.has(name)) {
    const full = name.replace(/^np\./, "numpy.").replace(/^ndarray\./, "numpy.ndarray.").replace(/^dtype$/, "numpy.dtype").replace(/^ndarray$/, "numpy.ndarray");
    const item = items.find(entry => entry.name === full);
    if (item) out.set(name, { name, kind: "", module: full.slice(0, full.lastIndexOf(".")) || "numpy", url: item.url, isNew: false });
  }
  return [...out.values()];
}

/* ---------------- Pydantic ---------------- */

/** The import a reader writes: the public package that re-exports a name, else its own module. */
const PYDANTIC_PACKAGES = ["pydantic", "pydantic_settings", "pydantic_core", "pydantic_extra_types"];
const DECORATORS = /^(pydantic\.(functional_validators|functional_serializers|validate_call_decorator|fields)\.|pydantic\.(field_validator|model_validator|field_serializer|model_serializer|computed_field|validate_call|with_config)$|pydantic\.dataclasses\.dataclass$)/;
/** Override hooks of the JSON schema generator, one per core schema type: kept as the class, not as ninety methods. */
const PYDANTIC_SKIP = /^pydantic\.(v1|_internal|deprecated)\b|\.GenerateJsonSchema\.\w+_schema$|^pydantic_settings\..*Source\.\w+$|^pydantic_core\._pydantic_core\./;

function pydanticRows(items) {
  const known = existing("pydantic");
  const roles = new Map(items.map(item => [item.name, item.role]));
  const classOf = name => { const owner = name.slice(0, name.lastIndexOf(".")); return roles.get(owner) === "py:class" ? owner : undefined; };
  const out = new Map();
  const add = (name, row) => {
    // pydantic_extra_types re-exports nothing at its top: `from pydantic_extra_types.color import Color`.
    if (/^pydantic_extra_types(\.[A-Z]\w*)?$/.test(row.module)) return;
    const current = out.get(name);
    // The same object is listed under each module that exports it: the shortest import wins (pydantic over pydantic.main).
    if (!current || row.module.split(".").length < current.module.split(".").length) out.set(name, row);
  };
  for (const item of items) {
    if (!PYDANTIC_PACKAGES.some(pkg => item.name.startsWith(`${pkg}.`)) || isPrivate(item.name) || PYDANTIC_SKIP.test(item.name)) continue;
    const owner = ["py:method", "py:attribute", "py:property"].includes(item.role) ? classOf(item.name) : undefined;
    if (owner) {
      const className = owner.split(".").pop(); const member = item.name.slice(owner.length + 1);
      // The catalog lists BaseModel's model_* methods and ConfigDict's settings by their bare names.
      const bare = known.has(member) && ["BaseModel", "ConfigDict", "RootModel"].includes(className) ? member : undefined;
      const kind = item.role === "py:method" ? "MTH" : /ConfigDict$/.test(className) ? "OPT" : "P";
      add(bare ?? `${className}.${member}`, { kind, module: owner, url: item.url });
      continue;
    }
    if (!["py:class", "py:function", "py:data", "py:exception"].includes(item.role)) continue;
    const short = item.name.split(".").pop();
    const modulePath = item.name.slice(0, item.name.lastIndexOf("."));
    // core_schema's builders (int_schema, str_schema …) read as core_schema.<name>, the way the docs call them.
    const name = modulePath === "pydantic_core.core_schema" && item.role === "py:function" ? `core_schema.${short}` : short;
    const kind = item.role === "py:exception" || (item.role === "py:class" && /(Error|Exception|Warning)$/.test(short)) ? "ERR"
      : item.role === "py:class" ? "C"
      : item.role === "py:data" ? (/^[A-Z][A-Z0-9_]+$/.test(short) ? "K" : "T")
      : DECORATORS.test(item.name) && /^[a-z]/.test(short) && !/^(Field|PrivateAttr)$/.test(short) ? "@" : "F";
    add(name, { kind, module: modulePath, url: item.url });
  }
  return [...out].map(([name, row]) => ({ name, ...row, isNew: !known.has(name) }));
}

/* ---------------- write ---------------- */

const lists = {
  numpy: numpyRows(await inventory(NUMPY)),
  pydantic: pydanticRows(await inventory(PYDANTIC)),
};
for (const [id, list] of Object.entries(lists)) {
  const fresh = list.filter(row => row.isNew);
  const kinds = {}; for (const row of fresh) kinds[row.kind] = (kinds[row.kind] ?? 0) + 1;
  console.log(`${id}: ${fresh.length} new APIs (${Object.entries(kinds).map(([kind, count]) => `${kind} ${count}`).join(", ")}); ${list.length - fresh.length} catalog names placed`);
}
if (!dryRun) {
  const rows = Object.fromEntries(Object.entries(lists).map(([id, list]) => [id, list.filter(row => row.isNew).map(({ name, kind }) => ({ name, kind, status: "s" }))]));
  writeFileSync(join(ROOT, "lib", "api-docs-python-reference.json"), `${JSON.stringify(rows, null, 1)}\n`);
  const sources = Object.fromEntries(Object.entries(lists).map(([id, list]) => [id, Object.fromEntries(list.map(({ name, module, url }) => [name, { module, url }]))]));
  writeFileSync(join(ROOT, "content", "official", "python-reference.json"), `${JSON.stringify(sources, null, 1)}\n`);
  console.log("wrote lib/api-docs-python-reference.json and content/official/python-reference.json");
}
