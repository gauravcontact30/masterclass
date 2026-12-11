import type { AnswerFile } from "@/lib/pro-learn/types";
import type { TechTopic } from "./meta";

/*
 * The Code section of a Tech Notes topic as a small project (user request 2026-12-09: a light, Apple-style IDE with the
 * whole codebase in separate file tabs). Each code block becomes a source file named for its language and folder
 * convention; the project adds the manifest that language expects (package.json, requirements.txt, pom.xml,
 * Cargo.toml) and a README with the topic's structured notes, so every topic opens as a complete set of files.
 */
type Kind = { ext: string; dir: string; family: "node" | "python" | "java" | "rust" | "other" };
const KIND: Record<string, Kind> = {
  javascript: { ext: "js", dir: "src", family: "node" }, js: { ext: "js", dir: "src", family: "node" },
  typescript: { ext: "ts", dir: "src", family: "node" }, ts: { ext: "ts", dir: "src", family: "node" },
  tsx: { ext: "tsx", dir: "src/components", family: "node" }, jsx: { ext: "jsx", dir: "src/components", family: "node" },
  vue: { ext: "vue", dir: "src/components", family: "node" }, html: { ext: "html", dir: "public", family: "node" },
  css: { ext: "css", dir: "src/styles", family: "node" }, graphql: { ext: "graphql", dir: "schema", family: "node" },
  python: { ext: "py", dir: "app", family: "python" }, py: { ext: "py", dir: "app", family: "python" },
  java: { ext: "java", dir: "src/test/java/example", family: "java" },
  rust: { ext: "rs", dir: "src", family: "rust" },
  sql: { ext: "sql", dir: "db", family: "other" }, bash: { ext: "sh", dir: "scripts", family: "other" }, sh: { ext: "sh", dir: "scripts", family: "other" },
  yaml: { ext: "yaml", dir: "config", family: "other" }, json: { ext: "json", dir: "config", family: "other" },
  robot: { ext: "robot", dir: "tests", family: "python" }, text: { ext: "txt", dir: "notes", family: "other" },
};

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "example";
const pascal = (text: string) => slug(text).split("-").map(part => part[0]?.toUpperCase() + part.slice(1)).join("").replace(/^(\d)/, "Example$1") || "Example";

/** Third-party imports a file pulls in, for the manifest. */
function imports(code: string, family: Kind["family"]) {
  if (family === "python") return [...code.matchAll(/^\s*(?:from|import)\s+([A-Za-z_]\w*)/gm)].map(match => match[1]).filter(name => !/^(?:os|sys|re|json|time|math|typing|asyncio|dataclasses|collections|functools|itertools|pathlib|datetime|uuid|logging|random|abc|enum|contextlib|unittest|__future__)$/.test(name));
  if (family === "node") return [...code.matchAll(/(?:from\s+|import\s+|require\()["']([^"'./][^"']*)["']/g)].map(match => match[1]).filter(name => !name.startsWith("node:")).map(name => name.split("/").slice(0, name.startsWith("@") ? 2 : 1).join("/"));
  return [];
}

/** A code block; `file` (e.g. "chain.py") keeps an authored file name instead of one made from the title. */
type Block = TechTopic["code"][number] & { file?: string };

/** A worked example for the technology, added under examples/ (lib/tech-notes/code-examples.ts). */
type Example = { file: string; title: string; lang: string; src: string };

export function topicCodebase(techName: string, topic: Pick<TechTopic, "title" | "unit" | "notes" | "tips"> & { code: Block[]; interview?: TechTopic["interview"] }, examples: Example[] = []): { files: AnswerFile[]; entry: string } {
  const used = new Set<string>();
  const sources = topic.code.map((block, index) => {
    const kind = KIND[block.lang.toLowerCase()] ?? { ext: "txt", dir: "src", family: "other" as const };
    const named = block.file && /^[\w.-]+$/.test(block.file) ? block.file : null;
    const base = kind.family === "java" ? (block.src.match(/\bclass\s+(\w+)/)?.[1] ?? `${pascal(block.title)}Test`) : kind.family === "rust" && index === 0 && /fn main\s*\(/.test(block.src) ? "main" : slug(block.title);
    let path = named ? `/${kind.dir}/${named}` : `/${kind.dir}/${base}.${kind.ext}`;
    for (let n = 2; used.has(path); n++) path = `/${kind.dir}/${base}-${n}.${kind.ext}`;
    used.add(path);
    return { path, code: block.src, note: block.title.slice(0, 200), kind, title: block.title };
  });
  const families = new Set(sources.map(source => source.kind.family));
  const deps = [...new Set(sources.flatMap(source => imports(source.code, source.kind.family)))];
  const manifests: AnswerFile[] = [];
  if (families.has("node")) manifests.push({ path: "/package.json", code: `${JSON.stringify({ name: slug(topic.title), private: true, type: "module", scripts: { start: sources.some(s => s.kind.ext === "ts") ? "npx tsx " + sources.find(s => s.kind.ext === "ts")!.path.slice(1) : "node " + (sources.find(s => s.kind.ext === "js")?.path.slice(1) ?? "src/index.js") }, dependencies: Object.fromEntries(deps.filter(d => !/^[A-Z]/.test(d)).map(name => [name, "latest"])) }, null, 2)}\n`, note: "" });
  if (families.has("python")) manifests.push({ path: "/requirements.txt", code: deps.length && !families.has("node") ? `${deps.map(name => name.replaceAll("_", "-")).join("\n")}\n` : "# Standard library only\n", note: "" });
  if (families.has("java")) manifests.push({ path: "/pom.xml", code: `<project xmlns="http://maven.apache.org/POM/4.0.0">\n  <modelVersion>4.0.0</modelVersion>\n  <groupId>example</groupId>\n  <artifactId>${slug(topic.title)}</artifactId>\n  <version>1.0.0</version>\n  <properties>\n    <maven.compiler.release>21</maven.compiler.release>\n  </properties>\n  <!-- Add ${techName} and JUnit 5 as test dependencies, then run: mvn test -->\n</project>\n`, note: "" });
  if (families.has("rust")) manifests.push({ path: "/Cargo.toml", code: `[package]\nname = "${slug(topic.title).replaceAll("-", "_")}"\nversion = "0.1.0"\nedition = "2021"\n\n[dependencies]\n`, note: "" });

  const run = families.has("java") ? "mvn test" : families.has("rust") ? "cargo run" : families.has("python") ? (sources.some(s => s.kind.ext === "robot") ? "robot tests/" : `python ${sources.find(s => s.kind.ext === "py")?.path.slice(1) ?? "app/main.py"}`) : families.has("node") ? "npm install && npm start" : "Open the files and follow the notes.";
  const readme = [
    `# ${topic.title}`, "", `${techName} · ${topic.unit}`, "",
    ...(sources.length ? ["## Files", ...sources.map(source => `- \`${source.path.slice(1)}\`: ${source.title}`), ...manifests.map(file => `- \`${file.path.slice(1)}\`: project manifest`), "", "## Run it", "```", run, "```", ""] : []),
    ...topic.notes.flatMap(section => [`## ${section.h}`, ...section.points.map(point => `- ${point}`), ""]),
  ].join("\n").slice(0, 6000);
  const files: AnswerFile[] = [...sources.map(({ path, code, note }) => ({ path, code: code.slice(0, 6000), note })), ...manifests, { path: "/README.md", code: readme, note: "" }];
  // Worked examples for the technology (user request 2026-12-11), then practice tasks from the topic's questions.
  for (const example of examples) if (/^[\w.-]+$/.test(example.file)) files.push({ path: `/examples/${example.file}`, code: example.src.slice(0, 8000), note: example.title.slice(0, 200) });
  if (examples.length) files.push({ path: "/examples/README.md", code: [`# ${techName}: worked examples`, "", "Short, complete files in the style of the official documentation. Read the comments, run them, then change one thing and predict the result.", "", ...examples.map(example => `- \`${example.file}\`: ${example.title}`), ""].join("\n"), note: "" });
  const tasks = (topic.interview ?? []).slice(0, 6);
  if (tasks.length) files.push({ path: "/EXERCISES.md", code: [`# Practise: ${topic.title}`, "", "Answer each aloud in under two minutes, then build or change the code to prove it.", "", ...tasks.map((q, i) => `${i + 1}. ${q.q}`), "", "## Build it", "", `1. Re-create the main example from memory, without looking.`, `2. Add one test for the happy path and one for a failure.`, `3. Explain one trade-off of this approach in ${techName} in a README section.`, ""].join("\n"), note: "" });
  if (topic.tips.length) files.push({ path: "/NOTES.md", code: [`# Pitfalls and good practice`, "", ...topic.tips.map((tip, i) => `${i + 1}. ${tip}`), ""].join("\n").slice(0, 6000), note: "" });
  return { files, entry: sources[0]?.path ?? "/README.md" };
}
