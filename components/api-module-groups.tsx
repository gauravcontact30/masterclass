"use client";
import { useId, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { headingIcon } from "@/lib/api-heading-icons";
import { isKindHeading } from "@/lib/api-modules";
import { ApiPathInfo, type PathInfoLine } from "./api-path-info";
import { moduleTint, technologyTint } from "@/lib/api-module-tints";
import { importStatement, type ImportLang } from "@/lib/api-paths";
import styles from "./api-module-groups.module.css";

/**
 * A technology's APIs under their package/module headings, each heading an accordion (user request 2026-12-04), in
 * the light tint of the technology's kind (lib/api-module-tints.ts). Shared by the landing API Studio, the Learning
 * API Docs index and each technology's API page, which pass their own rows in.
 *
 * Open: the `initial` headings (say, the one holding the chosen API) until the reader toggles one; every heading while
 * `expandAll` (a search or filter is on, so matches are never hidden).
 */
/** `path`: the heading's own module path (lib/api-paths.ts), shown in its info icon. */
export type ModuleGroup = { name: string; count: number; rows: ReactNode; path?: string };

/** A heading that is a module path (`numpy.linalg`, `node:fs`, `@tanstack/query`) is shown as code. */
const isPath = (name: string) => !isKindHeading(name) && !/ /.test(name.replace(/ \(.*\)$/, "")) && /[.:/@_]|^[a-z]/.test(name);

export function ApiModuleGroups({ groups, category, initial = [], expandAll = false, listClassName, ordered = false, label, technology, technologyId, lang }: {
  groups: ModuleGroup[]; category?: string; initial?: string[]; expandAll?: boolean; listClassName?: string; ordered?: boolean; label: string; technology?: string;
  /** The technology's id, which picks its info icons' colour; `lang` the language of its import lines. */
  technologyId?: string; lang?: string;
}) {
  const id = useId();
  // Toggles belong to one mode: those made during a search are forgotten when it clears, and the other way round.
  const [state, setState] = useState<{ expandAll: boolean; toggled: Record<string, boolean> }>({ expandAll, toggled: {} });
  const toggled = state.expandAll === expandAll ? state.toggled : {};
  const List = ordered ? "ol" : "ul";
  return <div className={styles.groups} style={technologyId ? technologyTint(technologyId) : moduleTint(category)} role="group" aria-label={label}>
    {groups.map((group, index) => {
      const open = toggled[group.name] ?? (expandAll || initial.includes(group.name));
      const panel = `${id}-${index}`;
      const Icon = headingIcon(group.name);
      return <section key={group.name} className={styles.group} data-open={open || undefined}>
        <h4 className={styles.heading}>
          {/* One open at a time (user request 2026-12-11): opening a heading closes the one opened before. While a search
              or filter is on, every heading holding a match stays open and each toggles on its own. */}
          <button type="button" aria-expanded={open} aria-controls={panel} onClick={() => setState({ expandAll, toggled: open || expandAll
            ? { ...toggled, [group.name]: !open }
            : Object.fromEntries(groups.map(other => [other.name, other.name === group.name])) })}>
            <span className={styles.icon} aria-hidden="true"><Icon size={14} /></span>
            {isPath(group.name) ? <code className={styles.name}>{group.name}</code> : <span className={styles.name}>{group.name}</span>}
            <span className={styles.count}>{group.count}</span>
            <ChevronDown size={15} aria-hidden="true" className={styles.chevron} />
          </button>
          <span className={styles.info}><ApiPathInfo label={`About ${group.name}`} title={group.name} lines={headingInfo(group, technology, lang)} /></span>
        </h4>
        <div id={panel} className={styles.panel} hidden={!open}>
          {open && <List className={listClassName}>{group.rows}</List>}
        </div>
      </section>;
    })}
  </div>;
}

/** Rows in their module order: `sections` first as given, then any module the index does not list. */
export function byModule<T>(items: T[], moduleOf: (item: T) => string, sections: string[] = []) {
  const buckets = new Map<string, T[]>();
  for (const item of items) { const name = moduleOf(item); buckets.set(name, [...(buckets.get(name) ?? []), item]); }
  const order = [...sections.filter(name => buckets.has(name)), ...[...buckets.keys()].filter(name => !sections.includes(name))];
  return order.map(name => ({ name, items: buckets.get(name)! }));
}

/** What a heading's info icon says: its name, its full module path when it has one, and how many APIs it holds. */
function headingInfo(group: ModuleGroup, technology?: string, lang?: string): PathInfoLine[] {
  const kind = isKindHeading(group.name);
  const statement = group.path ? moduleImport(group.path, lang) : undefined;
  return [
    ...(statement ? [{ label: "Import", value: statement, code: true }] : []),
    ...(technology ? [{ label: "Technology", value: technology }] : []),
    { label: kind ? "Group" : "Module", value: group.name, code: isPath(group.name) },
    ...(group.path ? [{ label: "Full path", value: group.path, code: true }] : []),
    { label: "APIs", value: `${group.count} ${group.count === 1 ? "API" : "APIs"} under this heading` },
  ];
}

/** The info icon beside one API name: its actual name, where it is imported from, and its fully qualified path. */
export function ApiNameInfo({ name, kind = "", lang, module, path, technology }: { name: string; kind?: string; lang?: string; module?: string; path?: { from: string; full: string }; technology?: string }) {
  const statement = importStatement(name, kind, path, (lang ?? "other") as ImportLang);
  const use = kind === "ENV" ? "Use in code" : kind === "CLI" ? "Run" : kind === "SVC" ? "Endpoint" : "Import";
  const lines: PathInfoLine[] = [
    ...(statement ? [{ label: use, value: statement, code: true }] : []),
    { label: "Name", value: name, code: true },
    ...(technology ? [{ label: "Technology", value: technology }] : []),
    ...(path ? [{ label: "Module path", value: path.from, code: true }, { label: "Full path", value: path.full, code: true }] : []),
    ...(module && module !== path?.from ? [{ label: isKindHeading(module) ? "Group" : "Listed under", value: module, code: isPath(module) }] : []),
  ];
  return <ApiPathInfo label={`Where ${name} comes from`} title={path?.full ?? name} lines={lines} />;
}

/** The line that imports a whole module: `import numpy.linalg`, `import * as navigation from "next/navigation";`. */
function moduleImport(path: string, lang?: string): string {
  if (path.includes("::")) return `use ${path};`;
  if (lang === "go") return `import "${path}"`;
  if (lang === "js" || /^@|\/|^node:/.test(path)) {
    const local = (path.split(/[/:]/).pop() ?? "pkg").replace(/[^\w$]+(\w)/g, (_, letter: string) => letter.toUpperCase()).replace(/[^\w$]/g, "") || "pkg";
    return `import * as ${local} from "${path}";`;
  }
  const tail = path.split(".").pop() ?? path;
  return /^[A-Z]/.test(tail) && path.includes(".") ? `from ${path.slice(0, path.lastIndexOf("."))} import ${tail}` : `import ${path}`;
}
