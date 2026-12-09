"use client";
import { useMemo, useState } from "react";
import { ArrowUpRight, Lock, Search } from "lucide-react";
import Link from "@/components/site-link";
import { API_TYPES } from "@/lib/api-docs";
import type { ApiMapRow } from "@/lib/server/api-previews";
import { ApiModuleGroups, ApiNameInfo, byModule } from "./api-module-groups";
import { SmartSearch } from "./smart-search";
import { KindCodeIcon } from "./api-kind-icon";
import styles from "./api-tech-guide.module.css";

const STATUS: Record<string, string> = { p: "Preview", x: "Experimental", d: "Deprecated" };

/**
 * The rest of a technology's APIs, filtered by name and type, under their package/module accordions (user request
 * 2026-12-04; lib/api-modules.ts). For non-members one API per accordion is open (its summary shown); the rest are
 * names only, and disabled.
 */
export function ApiGuideMap({ packageId, name, rows, member, modules, headingPaths, lang, category }: Readonly<{ packageId: string; name: string; rows: ApiMapRow[]; member: boolean; modules?: string[]; headingPaths?: Record<string, string>; lang?: string; category?: string }>) {
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const kinds = useMemo(() => API_TYPES.filter(type => rows.some(row => row.kind === type.k)), [rows]);
  const needle = query.trim().toLowerCase();
  const shown = rows.filter(row => (kind === "all" || row.kind === kind) && (!needle || row.name.toLowerCase().includes(needle)));
  const groups = byModule(shown, row => row.module, modules);
  return <>
    <div className={styles.mapTools}>
      <label className={styles.mapSearch}><Search size={15} aria-hidden="true" /><SmartSearch aria-label="Filter APIs by name" placeholder="Filter by name" value={query} onValueChange={setQuery} historyKey={`api-map:${packageId}`}
        suggestions={rows.map(row => ({ value: row.name, detail: row.module }))} /></label>
      {kinds.length > 1 && <div className={styles.mapKinds} role="group" aria-label="API type">
        <button type="button" aria-pressed={kind === "all"} onClick={() => setKind("all")}>All</button>
        {kinds.map(type => <button type="button" key={type.k} aria-pressed={kind === type.k} onClick={() => setKind(type.k)}><KindCodeIcon code={type.k} size={12} />{type.label}</button>)}
      </div>}
    </div>
    <ApiModuleGroups label={`${name} APIs by module`} technology={name} technologyId={packageId} lang={lang} category={category} expandAll={Boolean(needle) || kind !== "all"} initial={groups[0] ? [groups[0].name] : []} listClassName={styles.mapList}
      groups={groups.map(group => ({ name: group.name, path: headingPaths?.[group.name], count: group.items.length, rows: group.items.map(row => {
        const label = <><code>{row.name}</code>{STATUS[row.status] && <small data-status={row.status}>{STATUS[row.status]}</small>}{row.summary && <span>{row.summary}</span>}</>;
        // Members open every row; anyone else the one free API of each accordion (user request 2026-12-09).
        return <li key={row.name} className={styles.mapRow} data-free={!member && row.free ? "" : undefined}>{member || row.free
          ? <Link href={`/learning/api-docs/${encodeURIComponent(packageId)}/${encodeURIComponent(row.name)}`}>{label}{!member && <small className={styles.freeTag}>Free</small>}<ArrowUpRight size={14} aria-hidden="true" /></Link>
          : <div aria-disabled="true" data-locked="">{label}<Lock size={14} aria-label="Subscribers only" /></div>}<span className={styles.mapInfo}><ApiNameInfo name={row.name} kind={row.kind} lang={lang} technology={name} module={row.module} path={row.path} /></span></li>;
      }) }))} />
    {!shown.length && <p className={styles.mapEmpty} role="status">No API matches that filter.</p>}
  </>;
}
