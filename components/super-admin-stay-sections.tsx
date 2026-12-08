"use client";
import { useMemo, useState } from "react";
import { Clock, Crown, EyeOff, Hourglass, MapPin, Monitor, Radio, Search, ShieldCheck, Sparkles, Timer, UserRound, Users, X, type LucideIcon } from "lucide-react";
import type { StreamVisitor } from "@/lib/live-visits";
import { staySections, type StayRow, type StaySection } from "@/lib/stay-sections";
import { stayText } from "@/lib/time-on-site";
import { GROUP_LABEL } from "@/lib/visitor-report";
import { countryName } from "./super-admin-audience";
import { CountryFlag } from "./country-flag";
import { Pager } from "./super-admin-pager";
import styles from "./super-admin-stay-sections.module.css";
import { SmartSearch } from "./smart-search";
import { Segmented } from "./super-admin-segmented";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "./ui/input-group";
import { Badge } from "./ui/badge";

/*
 * Overview → Live command centre: today's visitors by how long they stayed (user request 2026-12-03), one light-toned
 * section per band, no overlap: 1–5 minutes, 5–15 minutes, 15 minutes or more and < 1 minute. The figures and lists come from the
 * visitor stream the rest of the Overview reads from Supabase (site_visits and site_presence, refreshed every 5 s and
 * on each Realtime signal) through lib/stay-sections.ts, so they agree with the visitor cards to the second. Each band
 * lists its visitors by the hour of the day (IST) they first came, latest hour first, under an hour heading with
 * that hour's count (user request 2026-12-07); "Longest stay" switches back to the band's own order.
 */
const PER_PAGE = 10;
const ICONS: Record<StaySection["id"], LucideIcon> = { "1m": Timer, "5m": Clock, "15m": Hourglass, under1m: Radio };
const n = (value: number) => new Intl.NumberFormat("en-IN").format(value);
const clock = (ms: number) => new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).format(new Date(ms));
/** The IST hour (0–23) a visitor first came today, and its label ("10 PM – 11 PM"). */
const hourOf = (ms: number) => Number(new Intl.DateTimeFormat("en-GB", { hour: "2-digit", hourCycle: "h23", timeZone: "Asia/Kolkata" }).format(new Date(ms))) % 24;
const hourName = (hour: number) => { const h = (x: number) => `${x % 12 || 12} ${x % 24 < 12 ? "AM" : "PM"}`; return `${h(hour)} – ${h(hour + 1)}`; };
const place = (row: StayRow) => [row.city, row.region, row.country ? countryName(row.country) : null].filter(Boolean).join(", ") || "Unknown";

/**
 * `everyone`: every real visitor of the stream (not only the engaged ones), so "< 1 minute" is complete.
 * `ready`: the stream has loaded the whole day; until then nothing is shown, so the first figure on screen is right.
 */
export function StaySections({ everyone, from, ownHosts, ready }: Readonly<{ everyone: StreamVisitor[]; from: number; ownHosts: readonly string[]; ready: boolean }>) {
  const summary = useMemo(() => ready ? staySections(everyone, from, ownHosts) : null, [ready, everyone, from, ownHosts]);
  if (!summary) return <p className={styles.wait} role="status">Loading today&apos;s visits from Supabase…</p>;
  return <div className={styles.wrap}>
    <nav className={styles.summary} aria-label="Visitors by time on the site today">
      {summary.sections.map(section => { const Icon = ICONS[section.id];
        return <a key={section.id} href={`#stay-${section.id}`} data-tone={section.tone}>
          <span className={styles.sumIcon} aria-hidden="true"><Icon size={16} /></span>
          <span className={styles.sumText}><small>{section.short}</small><b>{n(section.rows.length)}</b><em>{section.share == null ? "—" : `${section.share}% of ${n(summary.visitors)}`}</em></span>
        </a>; })}
    </nav>
    {summary.sections.map(section => <Section key={section.id} section={section} total={summary.visitors} />)}
    <p className={styles.note}><ShieldCheck size={14} aria-hidden="true" /><span><b>How the time is measured.</b> Time on site is the time the site&apos;s pages were visible on screen today (from 00:00 IST), across all of a visitor&apos;s visits: each page&apos;s leave beacon, plus the running clock of a page still open from its heartbeat. A hidden tab or a second window is not counted twice. Visit length runs from arrival to the last activity and includes hidden-tab time. The bands do not overlap: each visitor is in exactly one (1&ndash;5 min means at least 1 and under 5 minutes; 5&ndash;15 min means at least 5 and under 15), so the four counts add up to today&apos;s visitors. Crawlers, automated browsers and loads under a second are not counted. Everything comes from site_visits and site_presence in Supabase and updates as visits arrive.</span></p>
  </div>;
}

function Section({ section, total }: Readonly<{ section: StaySection; total: number }>) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  // By hour of the day (user request 2026-12-07): the hour each visitor first came today, latest hour first, newest
  // first inside each hour; "Longest stay" keeps the band's own order.
  const [order, setOrder] = useState<"hour" | "stay">("hour");
  const Icon = ICONS[section.id];
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtered = terms.length ? section.rows.filter(row => {
    const text = [row.who, row.email, row.city, row.region, row.country && countryName(row.country), row.country, row.device, row.browser, row.os, row.source, row.topPage, row.entry, row.exit, row.currentPage].filter(Boolean).join(" ").toLowerCase();
    return terms.every(term => text.includes(term));
  }) : section.rows;
  const ordered = order === "hour" ? [...filtered].sort((a, b) => b.firstAt - a.firstAt) : filtered;
  const perHour = new Map<number, number>();
  if (order === "hour") for (const row of ordered) perHour.set(hourOf(row.firstAt), (perHour.get(hourOf(row.firstAt)) ?? 0) + 1);
  const shown = ordered;
  const pages = Math.max(1, Math.ceil(shown.length / PER_PAGE)), at = Math.min(page, pages);
  const rows = shown.slice((at - 1) * PER_PAGE, at * PER_PAGE);
  const listId = `stay-${section.id}-list`;
  const stats: [string, string, LucideIcon][] = [
    ["Share of today's visitors", section.share == null ? "—" : `${section.share}%`, Users],
    ["Avg. time on site", stayText(section.avgOnScreenMs), Timer],
    ["Avg. visit length", stayText(section.avgStayMs), Clock],
    ["Total time on site", stayText(section.totalOnScreenMs), Hourglass],
    ["On the site now", n(section.live), Radio],
    ["Signed in", n(section.signedIn), UserRound],
    ["New today", n(section.newVisitors), Sparkles],
    ["Pages viewed", n(section.views), Monitor],
  ];
  return <section id={`stay-${section.id}`} className={styles.section} data-tone={section.tone} aria-labelledby={`stay-${section.id}-title`}>
    <header className={styles.head}>
      <span className={styles.icon} aria-hidden="true"><Icon size={20} /></span>
      <div>
        <p className={styles.kicker}>{section.short} · today</p>
        <h3 id={`stay-${section.id}-title`}>{section.label}</h3>
      </div>
      <p className={styles.count}><b>{n(section.rows.length)}</b><span>of {n(total)} visitors</span></p>
    </header>
    <dl className={styles.stats}>{stats.map(([label, value, StatIcon]) => <div key={label}><dt><StatIcon size={12} aria-hidden="true" />{label}</dt><dd>{value}</dd></div>)}</dl>
    {section.rows.length ? <>
      {/* shadcn/ui controls (user request 2026-12-08), as on the leaderboard: an InputGroup search with a clear button and
          the match count, and the order as a ToggleGroup (Segmented). */}
      <div className={styles.tools} role="search" aria-label={`Find ${section.label.toLowerCase()}`}>
        <InputGroup className={styles.finderSearch}>
          <InputGroupAddon><Search aria-hidden="true" /></InputGroupAddon>
          <SmartSearch as={InputGroupInput} clearable={false} value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} placeholder="Search visitor, page, place, device or source" aria-label={`Search ${section.label.toLowerCase()}`} />
          {query && <InputGroupAddon align="inline-end"><InputGroupButton size="icon-xs" aria-label="Clear search" onClick={() => { setQuery(""); setPage(1); }}><X aria-hidden="true" /></InputGroupButton></InputGroupAddon>}
        </InputGroup>
        <Segmented label="Order the visitors" value={order} onChange={next => { setOrder(next); setPage(1); }}
          options={[{ value: "hour", label: "By hour of the day", icon: Clock }, { value: "stay", label: "Longest stay", icon: Hourglass }]} />
        <p className={styles.finderResult} role="status"><Badge variant="secondary">{n(filtered.length)}</Badge><span>of {n(section.rows.length)} {section.rows.length === 1 ? "visitor" : "visitors"}</span></p>
      </div>
      {rows.length ? <div className={styles.tableWrap}><table className={styles.table} id={listId}>
        <thead><tr><th scope="col">Visitor</th><th scope="col">Time on site</th><th scope="col">Visit length</th><th scope="col">Visits · pages</th><th scope="col">First came · last seen (IST)</th><th scope="col">Pages</th><th scope="col">Came from</th><th scope="col">Location</th><th scope="col">Device</th></tr></thead>
        <tbody>{rows.flatMap((row, i) => {
          const hour = hourOf(row.firstAt);
          const heading = order === "hour" && (i === 0 || hourOf(rows[i - 1].firstAt) !== hour)
            ? [<tr key={`h-${hour}`} className={styles.hourRow}><th scope="rowgroup" colSpan={9}><Clock size={13} aria-hidden="true" />{hourName(hour)} <small>IST</small><span>{n(perHour.get(hour) ?? 0)} {perHour.get(hour) === 1 ? "visitor" : "visitors"}</span></th></tr>] : [];
          return [...heading, <tr key={row.key} data-live={row.live || undefined}>
          <td data-label="Visitor"><b className={styles.who}>{row.who}</b><span className={styles.badges}>
            {row.live && <span data-kind="live"><Radio size={11} aria-hidden="true" />On the site now</span>}
            {row.signedIn ? <span data-kind="signed"><Crown size={11} aria-hidden="true" />Signed in</span> : <span data-kind="guest">Guest</span>}
            <span data-kind={row.group}>{GROUP_LABEL[row.group]}</span>
            {row.privateWindow && <span data-kind="private"><EyeOff size={11} aria-hidden="true" />Private window</span>}
          </span></td>
          <td data-label="Time on site"><b className={styles.time}>{stayText(row.onScreenMs)}</b></td>
          <td data-label="Visit length">{stayText(row.stayMs)}</td>
          <td data-label="Visits · pages">{n(row.visits)} · {n(row.views)}</td>
          <td data-label="First came · last seen">{clock(row.firstAt)}<small>{row.live ? "still here" : clock(row.lastAt)}</small></td>
          <td data-label="Pages" className={styles.pages}>
            <span><i>Entry</i><code>{row.entry}</code></span>
            {row.topPage && <span><i>Most read</i><code>{row.topPage}</code>{row.topPageMs > 0 && <small>{stayText(row.topPageMs)}</small>}</span>}
            <span><i>{row.live ? "Now on" : "Left from"}</i><code>{row.live ? row.currentPage : row.exit ?? "—"}</code></span>
          </td>
          <td data-label="Came from">{row.source}</td>
          <td data-label="Location"><span className={styles.place}>{row.country ? <CountryFlag code={row.country} size={16} title={countryName(row.country)} /> : <MapPin size={13} aria-hidden="true" />}{place(row)}</span></td>
          <td data-label="Device">{row.device}<small>{[row.browser, row.os].filter(Boolean).join(" · ") || "—"}</small></td>
        </tr>];
        })}</tbody>
      </table></div> : <p className={styles.empty}>No visitor in this section matches &ldquo;{query}&rdquo;.</p>}
      {rows.length > 0 && <Pager page={at} pages={pages} total={shown.length} size={PER_PAGE} onPage={setPage} />}
    </> : <p className={styles.empty}>No visitor {section.id === "under1m" ? "has left within a minute" : section.id === "15m" ? "has stayed 15 minutes or more" : `has stayed ${section.short}`} today yet.</p>}
  </section>;
}
