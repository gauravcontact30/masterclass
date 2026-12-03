"use client";
import { useId, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, BookOpen, Clock3, Compass, FileCode2, GraduationCap, Hourglass, Layers, Link2, Shapes, Sparkles } from "lucide-react";
import Link from "@/components/site-link";
import { API_STATUSES, API_TYPES } from "@/lib/api-docs";
import type { LearnTopic, RelatedApi } from "@/lib/server/api-detail-store";
import { PillPager } from "./pill-pager";
import styles from "./api-next-steps.module.css";

/*
 * The end of an API Docs page (user request 2026-12-03: "more creative, professional and user friendly, learning
 * content in more detail"): a learning path of the technology's lessons, each with its module, level, study time and
 * the outcome it teaches, and a related-API browser that says why each API is listed, its kind, status and what it
 * does. Both page through their cards, with filters for module and for the reason an API is related.
 */
const LESSONS_PER_PAGE = 6;
const APIS_PER_PAGE = 9;
const TONES = ["violet", "green", "amber", "blue", "rose", "teal"] as const;

/** Filter chips over a list, with counts; hidden when there is only one choice. */
function Chips<T extends string>({ options, value, onChange, label }: { options: { id: T; label: string; n: number; icon?: ReactNode }[]; value: T; onChange: (id: T) => void; label: string }) {
  if (options.filter(option => option.n > 0).length < 2) return null;
  return <div className={styles.chips} role="group" aria-label={label}>
    {options.filter(option => option.n > 0).map(option => <button key={option.id} type="button" aria-pressed={option.id === value} onClick={() => onChange(option.id)}>
      {option.icon}{option.label}<small>{option.n}</small></button>)}
  </div>;
}

/** Cards in pages, the pager under them. */
function Paged<T>({ items, perPage, label, noun, className, itemKey, render }: { items: readonly T[]; perPage: number; label: string; noun: string; className: string; itemKey: (item: T) => string; render: (item: T, index: number) => ReactNode }) {
  const id = useId();
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(items.length / perPage));
  const at = Math.min(page, pages - 1);
  return <>
    <ol id={id} className={className} start={at * perPage + 1}>
      {items.slice(at * perPage, (at + 1) * perPage).map((item, i) => <li key={itemKey(item)} data-tone={TONES[(at * perPage + i) % TONES.length]}>{render(item, at * perPage + i)}</li>)}
    </ol>
    {pages > 1 && <PillPager className={styles.pager} page={at} pages={pages} total={items.length} perPage={perPage} onPage={setPage} label={label} noun={noun} controls={id} />}
  </>;
}

const minutesText = (minutes: number) => minutes >= 60 ? `${Math.floor(minutes / 60)} h ${minutes % 60 ? `${minutes % 60} min` : ""}`.trim() : `${minutes} min`;

/** "Learn <package> in the app": the course as a learning path. */
export function LearnPath({ packageName, topics }: { packageName: string; topics: LearnTopic[] }) {
  const [module, setModule] = useState("all");
  const lessons = topics.filter(topic => topic.kind === "lesson" && !topic.soon);
  const minutes = lessons.reduce((sum, topic) => sum + (topic.minutes ?? 0), 0);
  const modules = useMemo(() => [...new Set(topics.map(topic => topic.module).filter((name): name is string => Boolean(name)))], [topics]);
  const shown = module === "all" ? topics : topics.filter(topic => topic.module === module);
  const soon = topics.filter(topic => topic.soon).length;
  return <section id="api-topics" className={styles.block} aria-labelledby="api-topics-title">
    <header className={styles.head}>
      <span className={styles.headIcon} data-tone="violet" aria-hidden="true"><GraduationCap size={20} /></span>
      <div>
        <p className={styles.eyebrow}>Learning path</p>
        <h2 id="api-topics-title">Learn {packageName} in the app</h2>
        <p className={styles.lede}>Lessons that put this API to work, in course order. Each one says what you will be able to do, its level and how long it takes.</p>
      </div>
      <dl className={styles.stats}>
        <div><dt><BookOpen size={13} aria-hidden="true" />Ready</dt><dd>{lessons.length}</dd></div>
        {minutes > 0 && <div><dt><Clock3 size={13} aria-hidden="true" />Study time</dt><dd>{minutesText(minutes)}</dd></div>}
        {modules.length > 0 && <div><dt><Layers size={13} aria-hidden="true" />Modules</dt><dd>{modules.length}</dd></div>}
        {soon > 0 && <div><dt><Hourglass size={13} aria-hidden="true" />Coming</dt><dd>{soon}</dd></div>}
      </dl>
    </header>
    <Chips label="Modules" value={module} onChange={setModule}
      options={[{ id: "all", label: "All lessons", n: topics.length }, ...modules.map(name => ({ id: name, label: name, n: topics.filter(topic => topic.module === name).length }))]} />
    <Paged key={module} items={shown} perPage={LESSONS_PER_PAGE} label={`${packageName} lessons`} noun="lessons" className={styles.lessons} itemKey={topic => topic.title}
      render={(topic, index) => <Link className={styles.lesson} href={topic.href} data-soon={topic.soon || undefined} aria-label={`${topic.title}${topic.soon ? " (being written)" : ""}`}>
        <span className={styles.lessonTop}>
          <span className={styles.lessonN} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          {topic.level && <span className={styles.level} data-level={topic.level}>{topic.level}</span>}
          {topic.minutes ? <span className={styles.meta}><Clock3 size={12} aria-hidden="true" />{topic.minutes} min</span> : null}
          {topic.soon ? <span className={styles.soon}><Hourglass size={11} aria-hidden="true" />Being written</span> : topic.kind === "topic" ? <span className={styles.meta}><Compass size={12} aria-hidden="true" />Core topic</span> : null}
        </span>
        <b className={styles.lessonTitle}>{topic.title}</b>
        {topic.summary ? <span className={styles.lessonSummary}>{topic.summary}</span>
          : topic.kind === "topic" ? <span className={styles.lessonSummary}>A core {packageName} topic: opens the course, where its lessons are listed in order.</span> : null}
        <span className={styles.lessonFoot}>
          {topic.module ? <span className={styles.module}><Layers size={12} aria-hidden="true" />{topic.module}</span> : <span />}
          <span className={styles.go}>{topic.soon ? "Preview" : topic.kind === "topic" ? "Open course" : "Start lesson"}<ArrowRight size={14} aria-hidden="true" /></span>
        </span>
      </Link>} />
  </section>;
}

const REASONS: { id: RelatedApi["reason"]; label: string; hint: string }[] = [
  { id: "related", label: "Used together", hint: "Named by this API's own documentation" },
  { id: "kind", label: "Same kind", hint: "Another API of the same kind" },
  { id: "more", label: "More in the package", hint: "The rest of the package" },
];

/** "Related APIs": every other identifier of the package, grouped by why it is listed. */
export function RelatedApis({ packageName, items, href }: { packageName: string; items: RelatedApi[]; href: (name: string) => string }) {
  const [reason, setReason] = useState<"all" | RelatedApi["reason"]>("all");
  const shown = reason === "all" ? items : items.filter(item => item.reason === reason);
  const count = (id: RelatedApi["reason"]) => items.filter(item => item.reason === id).length;
  const written = items.filter(item => item.written).length;
  return <section id="api-related" className={styles.block} aria-labelledby="api-related-title">
    <header className={styles.head}>
      <span className={styles.headIcon} data-tone="blue" aria-hidden="true"><Link2 size={20} /></span>
      <div>
        <p className={styles.eyebrow}>Keep exploring</p>
        <h2 id="api-related-title">Related {packageName} APIs</h2>
        <p className={styles.lede}>The APIs this one is used with come first, then others of the same kind, then the rest of {packageName}. Each card shows its kind, status and what it does.</p>
      </div>
      <dl className={styles.stats}>
        <div><dt><Shapes size={13} aria-hidden="true" />APIs</dt><dd>{items.length.toLocaleString("en-IN")}</dd></div>
        <div><dt><Sparkles size={13} aria-hidden="true" />Full pages</dt><dd>{written.toLocaleString("en-IN")}</dd></div>
        {count("related") > 0 && <div><dt><Link2 size={13} aria-hidden="true" />Used together</dt><dd>{count("related")}</dd></div>}
      </dl>
    </header>
    <Chips label="Why it is listed" value={reason} onChange={setReason}
      options={[{ id: "all" as const, label: "All", n: items.length }, ...REASONS.map(item => ({ id: item.id, label: item.label, n: count(item.id) }))]} />
    <Paged key={reason} items={shown} perPage={APIS_PER_PAGE} label={`More ${packageName} identifiers`} noun="APIs" className={styles.apis} itemKey={item => item.name}
      render={item => {
        const type = API_TYPES.find(entry => entry.k === item.kind);
        const status = API_STATUSES.find(entry => entry.id === item.status);
        return <Link className={styles.api} href={href(item.name)} style={{ "--kind": type?.c ?? "#87867f" } as CSSProperties}>
          <span className={styles.apiTop}>
            <span className={styles.apiIcon} aria-hidden="true"><FileCode2 size={15} /></span>
            <code className={styles.apiName}>{item.name}</code>
            <ArrowUpRight className={styles.apiArrow} size={14} aria-hidden="true" />
          </span>
          <span className={styles.apiTags}>
            {type && <span className={styles.kind}>{type.label}</span>}
            {status && <span className={styles.status} data-status={item.status}><i aria-hidden="true" />{status.label}</span>}
            {item.reason === "related" && <span className={styles.together}><Link2 size={11} aria-hidden="true" />Used together</span>}
          </span>
          <span className={styles.apiSummary}>{item.summary ?? (item.written ? `Open the page for its syntax, parameters and examples.` : `Its kind and status are in the catalog; the full page is being written.`)}</span>
        </Link>;
      }} />
  </section>;
}
