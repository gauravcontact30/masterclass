"use client";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Atom, Copy, FlaskConical, Receipt, Search, Sigma, type LucideIcon } from "lucide-react";
import { FORMULA_HUB, HUB_SUBJECTS, levelOf, type HubSubject } from "@/lib/board-exams/formula-hub";
import type { NotesDictionary } from "@/lib/board-exams/notes-dictionaries";
import styles from "./subject-notes.module.css";

const ICON: Record<HubSubject, LucideIcon> = { math: Sigma, physics: Atom, chemistry: FlaskConical, commerce: Receipt };
const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));

/**
 * Formula hub (Subject Notes, user request 2026-12-08): the most used Maths, Physics, Chemistry and Commerce formulas
 * as a section of their own, each subject in its own light colour, for the chosen class's stage (9–10 or 11–12). Every
 * group name and meaning follows the page's language; a click copies the formula.
 */
export function FormulaHub({ cls, hi, d, initial }: { cls: string; hi: boolean; d: NotesDictionary; initial: HubSubject }) {
  const [subject, setSubject] = useState<HubSubject>(initial);
  const [query, setQuery] = useState("");
  const level = levelOf(cls);
  const groups = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return FORMULA_HUB[subject].filter(group => group.level === level).map(group => ({
      ...group, items: group.items.filter(item => !words.length || words.every(word => `${item.f} ${item.en} ${item.hi} ${group.en} ${group.hi}`.toLowerCase().includes(word))),
    })).filter(group => group.items.length > 0);
  }, [subject, level, query]);
  const count = (id: HubSubject) => FORMULA_HUB[id].filter(group => group.level === level).reduce((sum, group) => sum + group.items.length, 0);
  const copy = async (text: string) => { try { await navigator.clipboard.writeText(text); toast.success(d.formulaCopied); } catch { toast.error(d.copyBlocked); } };
  let number = 0;

  return <div className={styles.hub} data-hub={subject}>
    <div className={styles.hubTop}>
      <div className={styles.hubTabs} role="tablist" aria-label={d.formulaHub}>
        {HUB_SUBJECTS.map(id => { const Icon = ICON[id]; return <button key={id} type="button" role="tab" id={`hub-tab-${id}`} aria-controls="hub-panel" aria-selected={id === subject} data-hub={id} onClick={() => setSubject(id)}>
          <Icon size={15} aria-hidden="true" />{d[id]}<small>{count(id)}</small>
        </button>; })}
      </div>
      <label className={styles.hubSearch}><Search size={15} aria-hidden="true" />
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={d.searchFormulas} aria-label={d.searchFormulas} />
      </label>
    </div>
    <div id="hub-panel" role="tabpanel" aria-labelledby={`hub-tab-${subject}`} className={styles.hubGrid}>
      {groups.length === 0 && <p className={styles.empty}>{d.noFormulas}</p>}
      {groups.map(group => <section key={group.en} className={styles.hubGroup} aria-label={hi ? group.hi : group.en}>
        <h4>{hi ? group.hi : group.en}<small>{fill(d.formulaCount, { n: group.items.length })}</small></h4>
        <ol>{group.items.map(item => { number++; return <li key={item.f}>
          <button type="button" onClick={() => void copy(item.f)} aria-label={`${hi ? item.hi : item.en}: ${item.f}`}>
            <span className={styles.hubNo} aria-hidden="true">{number}</span>
            <span className={styles.hubText}><code>{item.f}</code><small>{hi ? item.hi : item.en}</small></span>
            <Copy size={13} aria-hidden="true" className={styles.hubCopy} />
          </button>
        </li>; })}</ol>
      </section>)}
    </div>
  </div>;
}
