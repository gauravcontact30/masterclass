"use client";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { ArrowDownWideNarrow, ArrowRight, BookOpenText, RotateCcw, Rows3, Users, X, Search, Clock, Compass, Eye, Hourglass, Route, Sparkles, Crown, Laptop, LogIn, LogOut, Medal, MousePointerClick, Radio, Repeat, Smartphone, Tablet, Target, Trophy, UserCheck, type LucideIcon } from "lucide-react";
import { engagedLeaderboard, POINT_RULES, READ_MS, type LeaderEntry } from "@/lib/engaged-leaderboard";
import type { StreamVisitor } from "@/lib/live-visits";
import { Flag, countryName } from "./super-admin-audience";
import { Pager } from "./super-admin-pager";
import { Segmented } from "./super-admin-segmented";
import { SmartSearch } from "./smart-search";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./ui/input-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Label } from "./ui/label";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import styles from "./super-admin-engaged-leaders.module.css";

/** Cards per page by default (user request 2026-12-06: three). */
const PAGE = 3;
const PAGE_SIZES = [3, 6, 12, 24];
type LeaderFilter = "all" | "live" | "signedIn" | "new" | "learning";
const FILTERS: Record<LeaderFilter, { label: string; icon: LucideIcon; test: (e: LeaderEntry) => boolean }> = {
  all: { label: "All", icon: Users, test: () => true },
  live: { label: "On site now", icon: Radio, test: e => e.live },
  signedIn: { label: "Signed in", icon: UserCheck, test: e => e.signedIn },
  new: { label: "New", icon: Sparkles, test: e => e.isNew },
  learning: { label: "Reading learning", icon: BookOpenText, test: e => e.learning.length > 0 },
};
type LeaderSort = "engaged" | "points" | "pages" | "recent";
const SORTS: Record<LeaderSort, { label: string; compare: (a: LeaderEntry, b: LeaderEntry) => number }> = {
  engaged: { label: "Longest engaged", compare: (a, b) => a.rank - b.rank },
  points: { label: "Most points", compare: (a, b) => b.points - a.points || a.rank - b.rank },
  pages: { label: "Most pages", compare: (a, b) => b.content.length - a.content.length || a.rank - b.rank },
  recent: { label: "Latest arrival", compare: (a, b) => b.arrivedAt - a.arrivedAt || a.rank - b.rank },
};
const SORT_ITEMS = (Object.keys(SORTS) as LeaderSort[]).map(id => ({ value: id, label: SORTS[id].label }));
const SIZE_ITEMS = PAGE_SIZES.map(size => ({ value: String(size), label: `${size} cards` }));
/** Everything a search can match on a card. */
const searchText = (e: LeaderEntry) => [e.who, e.email, e.source, e.campaign, e.device, e.browser, e.os, e.place.city, e.place.region, e.place.country, e.level, ...e.content.flatMap(r => [r.name, r.path, r.category])].filter(Boolean).join(" ").toLowerCase();
const LEARNING_SHOWN = 4;
const n = (value: number) => new Intl.NumberFormat("en-IN").format(value);
const clock = (ms: number) => new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).format(new Date(ms));
const span = (ms: number | null) => {
  if (ms == null) return "—";
  const s = Math.round(ms / 1000);
  if (s < 60) return `${s}s`;
  return s < 3600 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s` : `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}m`;
};
function DeviceIcon({ device }: Readonly<{ device: string | null }>) {
  if (/mobile|phone/i.test(device ?? "")) return <Smartphone size={11} aria-hidden="true" />;
  if (/tablet/i.test(device ?? "")) return <Tablet size={11} aria-hidden="true" />;
  return <Laptop size={11} aria-hidden="true" />;
}

/**
 * The engaged-visitor leaderboard (user request 2026-12-06), second on the Overview after the engaged-audience banner:
 * a card for every visitor with more than a minute on screen today, ranked longest engaged first and scored with points (lib/engaged-leaderboard.ts), each
 * with their learning pages and the time they arrived on and left each one. Reads the same visitors as the rest of the
 * page, so it refreshes with them; blank until the stream holds the whole day, so no rank is ever built on part of it.
 */
export function EngagedLeaders({ everyone, from, ownHosts, ready }: Readonly<{ everyone: StreamVisitor[]; from: number; ownHosts: string[]; ready: boolean }>) {
  const entries = useMemo(() => ready ? engagedLeaderboard(everyone, from, Infinity, ownHosts) : [], [ready, everyone, from, ownHosts]);
  // Pagination with search, filters, sort and page size (user request 2026-12-06). Ranks stay the engagement rank
  // whatever is filtered or sorted; any change of view goes back to the first page.
  const [view, setView] = useState<{ query: string; filter: LeaderFilter; sort: LeaderSort; size: number }>({ query: "", filter: "all", sort: "engaged", size: PAGE });
  const [page, setPage] = useState(1);
  const sectionRef = useRef<HTMLElement>(null);
  const change = (next: Partial<typeof view>) => { setView(current => ({ ...current, ...next })); setPage(1); };
  const filtered = useMemo(() => {
    const q = view.query.trim().toLowerCase();
    const list = entries.filter(e => FILTERS[view.filter].test(e) && (!q || searchText(e).includes(q)));
    return view.sort === "engaged" ? list : [...list].sort(SORTS[view.sort].compare);
  }, [entries, view]);
  const pages = Math.max(1, Math.ceil(filtered.length / view.size));
  // Live refreshes can shrink the list: stay on the last page that exists.
  const current = Math.min(page, pages);
  const shown = filtered.slice((current - 1) * view.size, current * view.size);
  const totalPoints = entries.reduce((sum, e) => sum + e.points, 0);
  const turn = (next: number) => { setPage(next); sectionRef.current?.scrollIntoView({ block: "start", behavior: "smooth" }); };
  const counts = useMemo(() => Object.fromEntries((Object.keys(FILTERS) as LeaderFilter[]).map(id => [id, entries.filter(FILTERS[id].test).length])) as Record<LeaderFilter, number>, [entries]);

  return <section ref={sectionRef} className={styles.board} aria-labelledby="ov-leaders-title">
    <header className={styles.head}>
      <span className={styles.badge} aria-hidden="true"><Trophy size={18} /></span>
      <div>
        <p className={styles.eyebrow}>Engaged visitors · more than 1 minute on screen · today</p>
        <h2 id="ov-leaders-title">Learner leaderboard</h2>
        <p className={styles.question}>Every visitor with more than a minute on screen who was here today, longest engaged today on top. Each card lists every page they spent time on, by its full title, with arrival and departure times, plus points, focus, visits, place and device. Read live from the visit records in the database.</p>
      </div>
      {entries.length > 0 && <dl className={styles.totals}>
        <div><dt>Ranked</dt><dd>{n(entries.length)}</dd></div>
        <div><dt>Points today</dt><dd>{n(totalPoints)}</dd></div>
        <div><dt>Learning now</dt><dd>{n(entries.filter(e => e.live).length)}</dd></div>
      </dl>}
    </header>

    {!ready ? <p className={styles.empty}>Ranking appears once today&apos;s full visitor records have loaded…</p>
      : !entries.length ? <p className={styles.empty}>No visitor has spent more than a minute on screen today yet.</p>
      : <>
        {/* The finder (user request 2026-12-08): shadcn/ui controls only. An InputGroup search with a clear button and the
            match count, the filters as a ToggleGroup (Segmented) with their counts, and Selects for the order and page size. */}
        <div className={styles.finder} role="search" aria-label="Find engaged visitors">
          <div className={styles.finderTop}>
            <InputGroup className={styles.finderSearch}>
              <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
              <SmartSearch as={InputGroupInput} clearable={false} value={view.query} onChange={event => change({ query: event.target.value })} placeholder="Search visitor, page, place, device or source" aria-label="Search engaged visitors" />
              {view.query && <InputGroupAddon align="inline-end"><InputGroupButton size="icon-xs" aria-label="Clear search" onClick={() => change({ query: "" })}><X aria-hidden="true" /></InputGroupButton></InputGroupAddon>}
            </InputGroup>
            <div className={styles.finderSelects}>
              <div className={styles.finderField}>
                <Label htmlFor="leaders-sort"><ArrowDownWideNarrow aria-hidden="true" />Sort</Label>
                <Select items={SORT_ITEMS} value={view.sort} onValueChange={value => { if (value) change({ sort: value as LeaderSort }); }}>
                  <SelectTrigger id="leaders-sort" size="sm" className={styles.finderTrigger}><SelectValue /></SelectTrigger>
                  <SelectContent>{SORT_ITEMS.map(item => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className={styles.finderField}>
                <Label htmlFor="leaders-size"><Rows3 aria-hidden="true" />Per page</Label>
                <Select items={SIZE_ITEMS} value={String(view.size)} onValueChange={value => { if (value) change({ size: Number(value) }); }}>
                  <SelectTrigger id="leaders-size" size="sm" className={styles.finderTrigger} data-narrow=""><SelectValue /></SelectTrigger>
                  <SelectContent>{SIZE_ITEMS.map(item => <SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <div className={styles.finderBottom}>
            <Segmented label="Show" value={view.filter} onChange={filter => change({ filter })} className={styles.finderFilters}
              options={(Object.keys(FILTERS) as LeaderFilter[]).map(id => ({ value: id, label: FILTERS[id].label, icon: FILTERS[id].icon, count: counts[id] }))} />
            <p className={styles.finderResult} role="status">
              <Badge variant="secondary">{n(filtered.length)}</Badge>
              <span>of {n(entries.length)} {entries.length === 1 ? "visitor" : "visitors"}</span>
              {(view.query || view.filter !== "all") && <Button variant="ghost" size="xs" onClick={() => change({ query: "", filter: "all" })}><RotateCcw aria-hidden="true" />Reset</Button>}
            </p>
          </div>
        </div>
        {filtered.length ? <>
          <ol className={styles.grid} aria-label="Engaged visitors by rank">
            {shown.map(entry => <LeaderCard key={entry.key} entry={entry} leader={entries[0].onScreenMs} />)}
          </ol>
          <Pager page={current} pages={pages} total={filtered.length} size={view.size} onPage={turn} />
        </> : <p className={styles.empty}>No engaged visitor matches {view.query.trim() ? <>“{view.query.trim()}”</> : "this filter"}. <Button size="sm" className={styles.clear} onClick={() => change({ query: "", filter: "all" })}><RotateCcw aria-hidden="true" />Clear filters</Button></p>}
      </>}

    <details className={styles.rules}>
      <summary>How points are counted</summary>
      <ul>
        <li><b>{POINT_RULES.perMinute}</b> per full minute on screen today (visible time only: a hidden tab earns nothing)</li>
        <li><b>{POINT_RULES.perPageRead}</b> per learning page read for {READ_MS / 1000} s or more, <b>{POINT_RULES.perPageGlance}</b> per learning page only opened (each page once)</li>
        <li><b>{POINT_RULES.perTopic}</b> per learning topic explored</li>
        <li>Up to <b>{POINT_RULES.focusMax}</b> for focus: half the share of the visit spent on screen</li>
        <li><b>{POINT_RULES.perClick}</b> per click, up to {POINT_RULES.clicksMax}; <b>{POINT_RULES.perReturnVisit}</b> per extra visit today, up to {POINT_RULES.returnVisitsMax}; <b>{POINT_RULES.signedIn}</b> for learning signed in</li>
        <li>Order: the longest time engaged on screen ranks first; equal times are ordered by points. Equal time and points share a rank.</li>
        <li>Levels: Champion 400+, Scholar 200+, Learner 80+, Explorer below.</li>
        <li>Learning pages are everything except the landing page, plans and checkout, sign-in, about, contact and legal pages. Those still appear on the card as site pages but earn no page points.</li>
        <li>Who is listed: everyone the engaged-audience banner above counts, meaning more than one minute on screen in total and active today. They are ranked by their time on screen today.</li>
      </ul>
    </details>
  </section>;
}

function LeaderCard({ entry: e, leader }: Readonly<{ entry: LeaderEntry; leader: number }>) {
  const place = [e.place.city, e.place.region].filter(Boolean).join(", ");
  const extra = e.content.length - LEARNING_SHOWN;
  const learningMs = e.learning.reduce((sum, r) => sum + (r.ms ?? 0), 0);
  // The section they used most across all their pages, by clicks.
  const busiest = [...e.content.flatMap(r => r.sections).reduce((all, section) => all.set(section.name, (all.get(section.name) ?? 0) + section.clicks), new Map<string, number>())]
    .sort((a, b) => b[1] - a[1])[0];
  const device = [e.browser, e.os].filter(Boolean).join(" on ") || e.device;
  type Insight = { icon: ReactNode; text: ReactNode };
  const insights = ([
    e.journey.length > 1 ? { icon: <Route size={12} />, text: <>Journey: {e.journey.map((name, i) => <span key={`${name}-${i}`}>{i ? <ArrowRight size={10} aria-hidden="true" className={styles.arrow} /> : null}<b>{name}</b></span>)}</> } : null,
    e.topPage ? { icon: <Hourglass size={12} />, text: <>Held longest by <b>{e.topPage.name}</b>: {span(e.topPage.ms)}, {e.topPage.share}% of their time on screen</> } : null,
    busiest && busiest[1] > 0 ? { icon: <MousePointerClick size={12} />, text: <>Most active in <b>{busiest[0]}</b> ({busiest[1]} {busiest[1] === 1 ? "click" : "clicks"}); {e.pace} clicks a minute overall</> } : { icon: <Eye size={12} />, text: <>Read without clicking anything</> },
    { icon: <BookOpenText size={12} />, text: e.learning.length ? <><b>{e.learning.length}</b> learning {e.learning.length === 1 ? "page" : "pages"} for {span(learningMs)}{e.topTopic ? <>, mostly <b>{e.topTopic.name}</b></> : null}</> : <>No learning content opened yet: site pages only (home, plans, sign-in)</> },
    { icon: <Target size={12} />, text: <>Focus <b>{e.focus}%</b>: on screen {span(e.onScreenMs)} of a {span(e.stayMs)} stay{e.visits > 1 ? <> over <b>{e.visits}</b> visits</> : null}</> },
    { icon: <Compass size={12} />, text: <>Came via <b>{e.source}</b>{place || e.place.country ? <> from <b>{place || countryName(e.place.country!)}</b></> : null}{device ? <> on <b>{device}</b></> : null}</> },
  ] as (Insight | null)[]).filter((item): item is Insight => item != null);

  // One timeline step per page they engaged with: its plain name in full, what they did there point by point, and the times.
  const page = (r: LeaderEntry["content"][number], i: number) => {
    const share = Math.round(((r.ms ?? 0) / Math.max(1, e.onScreenMs)) * 100);
    const where = r.trail.join(" › ");
    return <li key={`${r.path}-${r.arrivedAt}-${i}`} className={styles.page} data-open={r.open || undefined} data-kind={r.learning ? "learning" : "site"}>
      <span className={styles.step} aria-hidden="true">{i + 1}</span>
      <div className={styles.pageBody}>
        <div className={styles.pageHead}>
          <p className={styles.pageTitle}>{r.name}</p>
          <span className={styles.pageTime}>{span(r.ms)}</span>
        </div>
        <p className={styles.pageMeta}><em>{r.learning ? "Learning" : "Site page"}</em><span>{r.category}</span>{where !== r.name && r.path !== "/" ? <span>· {where}</span> : null}<code title="Address">{r.path}</code></p>
        <span className={styles.share} aria-hidden="true"><i style={{ width: `${Math.max(2, share)}%` }} /></span>
        <ul className={styles.points2}>
          <li><Clock size={11} aria-hidden="true" /><span>{clock(r.arrivedAt)} to {r.leftAt == null ? <span className={styles.now}>on it now</span> : clock(r.leftAt)} IST</span></li>
          <li><Target size={11} aria-hidden="true" /><span>{share}% of their time on screen · {r.clicks} {r.clicks === 1 ? "click" : "clicks"}</span></li>
          {r.sections.map(section => <li key={section.name}><MousePointerClick size={11} aria-hidden="true" /><span><b>{section.name}</b>{section.chosen.length ? <>: chose {section.chosen.slice(0, 8).join(", ")}{section.chosen.length > 8 ? ` and ${section.chosen.length - 8} more` : ""}</> : <>: browsed</>}{section.moves ? <small> ({section.moves} {section.moves === 1 ? "page turn or close" : "page turns or closes"})</small> : null}</span></li>)}
          {!r.sections.length && <li><Eye size={11} aria-hidden="true" />Read without clicking</li>}
          {r.nextPages.length > 0 && <li><ArrowRight size={11} aria-hidden="true" /><span>Went on to {r.nextPages.map((next, j) => <span key={next.path}>{j ? ", " : ""}<b>{next.name}</b> <code>{next.path}</code></span>)}</span></li>}
        </ul>
      </div>
    </li>;
  };

  return <li className={styles.card} data-rank={e.rank <= 3 ? e.rank : undefined} data-live={e.live || undefined}>
    <header className={styles.cardHead}>
      <span className={styles.rank} aria-label={`Rank ${e.rank}`}>{e.rank <= 3 ? <Medal size={15} aria-hidden="true" /> : null}#{e.rank}</span>
      <div className={styles.who}>
        <strong title={e.who}>{e.who}</strong>
        <span className={styles.tags}>
          {e.live && <em data-tone="live"><Radio size={10} aria-hidden="true" />On site now</em>}
          {e.signedIn && <em data-tone="account"><UserCheck size={10} aria-hidden="true" />Signed in</em>}
          {e.isNew ? <em>New</em> : e.visits > 1 ? <em><Repeat size={10} aria-hidden="true" />{e.visits} visits</em> : null}
          <em data-tone="level">{e.level === "Champion" && <Crown size={10} aria-hidden="true" />}{e.level}</em>
        </span>
      </div>
      <span className={styles.points}><b>{n(e.points)}</b><small>points</small></span>
    </header>
    <p className={styles.engaged}><Clock size={12} aria-hidden="true" /><b>{span(e.onScreenMs)}</b> engaged today{e.totalMs - e.onScreenMs >= 1000 ? <small> · {span(e.totalMs)} in total</small> : null}{leader > e.onScreenMs ? <small> · {Math.round((e.onScreenMs / leader) * 100)}% of the top visitor</small> : null}</p>
    <span className={styles.meter} aria-hidden="true"><i style={{ width: `${Math.max(3, (e.onScreenMs / Math.max(1, leader)) * 100)}%` }} /></span>

    <div className={styles.insights}>
      <p className={styles.blockTitle}><Sparkles size={12} aria-hidden="true" />Key insights</p>
      <ul>{insights.map((item, i) => <li key={i}><span className={styles.insightIcon} aria-hidden="true">{item.icon}</span><span>{item.text}</span></li>)}</ul>
    </div>

    <dl className={styles.facts}>
      <div><dt><LogIn size={11} aria-hidden="true" />Arrived</dt><dd>{clock(e.arrivedAt)}</dd></div>
      <div><dt><LogOut size={11} aria-hidden="true" />Departed</dt><dd>{e.leftAt == null ? <span className={styles.now}>On site now</span> : clock(e.leftAt)}</dd></div>
      <div><dt><Clock size={11} aria-hidden="true" />On screen</dt><dd>{span(e.onScreenMs)}</dd></div>
      <div><dt><Target size={11} aria-hidden="true" />Focus</dt><dd>{e.focus}%<small> of {span(e.stayMs)}</small></dd></div>
      <div><dt><BookOpenText size={11} aria-hidden="true" />Learning pages</dt><dd>{e.learning.length}<small> of {e.pagesViewed} viewed</small></dd></div>
      <div><dt><MousePointerClick size={11} aria-hidden="true" />Clicks</dt><dd>{e.clicks}</dd></div>
    </dl>

    <div className={styles.block}>
      <p className={styles.blockTitle}><BookOpenText size={12} aria-hidden="true" />Content engaged with · {e.content.length} {e.content.length === 1 ? "page" : "pages"}<span> · in the order they opened them</span></p>
      {e.content.length ? <>
        <ol className={styles.pages} aria-label={`Pages ${e.who} engaged with`}>{e.content.slice(0, LEARNING_SHOWN).map(page)}</ol>
        {extra > 0 && <details className={styles.more}><summary>{extra} more {extra === 1 ? "page" : "pages"}</summary><ol className={styles.pages}>{e.content.slice(LEARNING_SHOWN).map((r, i) => page(r, i + LEARNING_SHOWN))}</ol></details>}
      </> : <p className={styles.none}>No single page held them for a second or more.</p>}
    </div>

    <details className={styles.breakdown}>
      <summary>Points breakdown</summary>
      <ul>{e.breakdown.map(line => <li key={line.id} data-zero={line.points ? undefined : ""}><span><b>{line.label}</b><small>{line.detail}</small></span><em>+{line.points}</em></li>)}</ul>
    </details>

    <footer className={styles.foot}>
      <span title={e.place.country ? countryName(e.place.country) : "Country not resolved"}>{e.place.country ? <Flag code={e.place.country} /> : null}{place || (e.place.country ? countryName(e.place.country) : "Place unknown")}</span>
      <span><DeviceIcon device={e.device} />{[e.browser, e.os].filter(Boolean).join(" · ") || e.device || "Device unknown"}</span>
      <span title={e.campaign ?? undefined}>via {e.source}</span>
      <span>{e.stage} · {e.intensity}</span>
    </footer>
  </li>;
}
