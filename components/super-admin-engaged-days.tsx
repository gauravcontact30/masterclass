"use client";
import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowDownRight, ArrowUpRight, CalendarRange, Clock, Eye, Flame, Globe2, Laptop, Minus, Radio, Search, Smartphone, Sparkles, Tablet, Timer, UserCheck, UserRound, Users } from "lucide-react";
import type { StreamVisitor } from "@/lib/live-visits";
import { change, DAY_ENGAGED_MS, engagedDays, istHourOf, type DayReport, type DayVisitor } from "@/lib/engaged-days";
import { stayText } from "@/lib/time-on-site";
import { countryName } from "./super-admin-audience";
import { CountryFlag } from "./country-flag";
import { DAY_COLOURS } from "./super-admin-engaged-days-charts";
import styles from "./super-admin-engaged-days.module.css";

// Recharts loads with this section only, never with the console's first paint.
const DayHoursChart = dynamic(() => import("./super-admin-engaged-days-charts").then(m => m.DayHoursChart), { ssr: false, loading: () => <div className={styles.skeleton} data-size="small" /> });
const HoursCompareChart = dynamic(() => import("./super-admin-engaged-days-charts").then(m => m.HoursCompareChart), { ssr: false, loading: () => <div className={styles.skeleton} /> });

const PAGE = 10;
const n = (value: number | null | undefined) => value == null ? "—" : value.toLocaleString("en-IN");
const pct = (value: number | null) => value == null ? "—" : `${Math.round(value * 1000) / 10}%`;
const dateLabel = (ms: number) => new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(new Date(ms + 12 * 3_600_000));
const clock = (ms: number) => new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).format(new Date(ms));
const hourRange = (h: number) => `${String(h).padStart(2, "0")}:00–${String((h + 1) % 24).padStart(2, "0")}:00`;
const DEVICE_ICON: Record<string, typeof Laptop> = { mobile: Smartphone, tablet: Tablet, desktop: Laptop };

/** A change against a baseline: arrow, signed percentage, or a plain note when there is no baseline. */
function Delta({ now, before, lowerIsBetter = false, label }: Readonly<{ now: number | null; before: number | null; lowerIsBetter?: boolean; label?: string }>) {
  const value = change(now, before);
  if (value == null) return <span className={styles.delta} data-trend="flat"><Minus size={11} aria-hidden="true" />{before === 0 && now ? "new" : "—"}{label ? ` ${label}` : ""}</span>;
  const trend = value === 0 ? "flat" : (value > 0) !== lowerIsBetter ? "up" : "down";
  const Icon = value === 0 ? Minus : value > 0 ? ArrowUpRight : ArrowDownRight;
  return <span className={styles.delta} data-trend={trend}><Icon size={11} aria-hidden="true" />{value > 0 ? "+" : ""}{value}%{label ? ` ${label}` : ""}</span>;
}

type Metric = { id: string; label: string; icon: typeof Users; value: (d: DayReport) => number | null; show: (v: number | null) => string; lowerIsBetter?: boolean };
const METRICS: Metric[] = [
  { id: "total", label: "Total visitors (all real)", icon: Users, value: d => d.people + d.shortVisitors, show: n },
  { id: "share", label: "Engaged share (more than 20 s)", icon: Flame, value: d => d.people + d.shortVisitors ? d.people / (d.people + d.shortVisitors) : null, show: pct },
  { id: "people", label: "Engaged visitors", icon: Users, value: d => d.people, show: n },
  { id: "signed", label: "Signed in", icon: UserCheck, value: d => d.signedIn, show: n },
  { id: "new", label: "New visitors", icon: Sparkles, value: d => d.newVisitors, show: n },
  { id: "returning", label: "Returning visitors", icon: UserRound, value: d => d.returning, show: n },
  { id: "visits", label: "Visits", icon: CalendarRange, value: d => d.visits, show: n },
  { id: "views", label: "Page views", icon: Eye, value: d => d.views, show: n },
  { id: "vpv", label: "Pages per visitor", icon: Eye, value: d => d.viewsPerVisitor, show: v => v == null ? "—" : String(v) },
  { id: "avg", label: "Avg. time on screen", icon: Timer, value: d => d.avgReadingMs, show: v => v == null ? "—" : stayText(v) },
  { id: "median", label: "Median time on screen", icon: Timer, value: d => d.medianReadingMs, show: v => v == null ? "—" : stayText(v) },
  { id: "screen", label: "Total time on screen", icon: Clock, value: d => d.readingMs, show: v => v == null ? "—" : stayText(v) },
  { id: "bounce", label: "Single-page visits", icon: ArrowDownRight, value: d => d.bounceRate, show: pct, lowerIsBetter: true },
  { id: "short", label: "Left out (20 s or less)", icon: Minus, value: d => d.shortVisitors, show: n, lowerIsBetter: true },
];

/**
 * Overview → "Engaged visitors: today, yesterday and the day before" (user request 2026-12-09). Only people with MORE
 * than 20 seconds on screen on that day are counted (lib/engaged-days.ts), from the same Supabase visitor stream as
 * every other Overview panel. Each day has its own card and hour chart; then a head-to-head table, the three days on
 * one hour axis, how long people stayed, where they came from, and every visitor of the chosen day.
 */
export function SuperAdminEngagedDays({ all, now, exact, ownHosts }: Readonly<{ all: StreamVisitor[] | null; now: number; exact: boolean; ownHosts: string[] }>) {
  const data = useMemo(() => all ? engagedDays(all, now, ownHosts) : null, [all, now, ownHosts]);
  const [pick, setPick] = useState<DayReport["id"]>("today");
  if (!data) return <div className={styles.panel}><div className={styles.skeleton} /><p className={styles.note}>Loading the visitor stream from Supabase…</p></div>;
  const [dby, yesterday, today] = data.days;
  const nowHour = istHourOf(now);
  const colour = (d: DayReport) => DAY_COLOURS[d.id];
  const before = (d: DayReport) => d.id === "today" ? data.yesterdaySoFar : d.id === "yesterday" ? dby : null;
  const max = (m: Metric) => Math.max(1, ...data.days.map(d => m.value(d) ?? 0));
  const leader = [...data.days].sort((a, b) => b.people - a.people)[0];

  return <div className={styles.panel}>
    {!exact && <p className={styles.notice}>The visitor stream is still loading every day on record, so these figures may rise for a moment.</p>}

    <ol className={styles.days} aria-label="Engaged visitors per day">
      {data.days.map(d => {
        const base = before(d);
        return <li key={d.id} className={styles.day} style={{ ["--day" as string]: colour(d) }}>
          <header>
            <i aria-hidden="true" />
            <div><h3>{d.label}</h3><small>{dateLabel(d.start)}{d.partial ? ` · until ${clock(now)} IST` : " · full day"}</small></div>
            {d.id === leader.id && d.people > 0 && <span className={styles.crown}><Flame size={12} aria-hidden="true" />Busiest</span>}
          </header>
          <div className={styles.hero}>
            <b>{n(d.people)}</b>
            <span>engaged {d.people === 1 ? "visitor" : "visitors"} <small className={styles.ofTotal}>of {n(d.people + d.shortVisitors)} total · {pct(d.people + d.shortVisitors ? d.people / (d.people + d.shortVisitors) : null)}</small><br />{base ? <Delta now={d.people} before={base.people} label={d.id === "today" ? "vs yesterday by now" : "vs day before"} /> : <span className={styles.delta} data-trend="flat">baseline day</span>}</span>
          </div>
          <dl className={styles.mini}>
            <div><dt>Signed in</dt><dd>{n(d.signedIn)}</dd></div>
            <div><dt>New</dt><dd>{n(d.newVisitors)}</dd></div>
            <div><dt>Avg. on screen</dt><dd>{d.avgReadingMs == null ? "—" : stayText(d.avgReadingMs)}</dd></div>
            <div><dt>Pages / visitor</dt><dd>{d.viewsPerVisitor ?? "—"}</dd></div>
            <div><dt>Visits</dt><dd>{n(d.visits)}</dd></div>
            <div><dt>{d.id === "today" ? "On the site now" : "Page views"}</dt><dd>{d.id === "today" ? n(d.live) : n(d.views)}</dd></div>
          </dl>
          <figure className={styles.dayChart}>
            <figcaption>Engaged visitors by hour (IST)</figcaption>
            <DayHoursChart hours={d.hours} colour={colour(d)} nowHour={d.id === "today" ? nowHour : null} peak={d.peakHour?.hour ?? null} />
          </figure>
          <p className={styles.peak}><Flame size={13} aria-hidden="true" />{d.peakHour ? <>Peak <b>{hourRange(d.peakHour.hour)}</b> with {n(d.peakHour.people)}</> : "No engaged visitors yet"}</p>
          <p className={styles.tops}>
            {d.countries[0] && <span><Globe2 size={12} aria-hidden="true" />{countryName(d.countries[0].name) ?? d.countries[0].name}</span>}
            {d.devices[0] && <span><Laptop size={12} aria-hidden="true" />{d.devices[0].name}</span>}
            {d.sources[0] && <span><ArrowUpRight size={12} aria-hidden="true" />{d.sources[0].name}</span>}
          </p>
        </li>;
      })}
    </ol>

    <p className={styles.fair}><Clock size={14} aria-hidden="true" />Fair comparison: by {clock(now)} IST yesterday, <b>{n(data.yesterdaySoFar.people)}</b> engaged visitors had come; today <b>{n(today.people)}</b> <Delta now={today.people} before={data.yesterdaySoFar.people} /></p>

    <section className={styles.card} aria-labelledby="ed-compare">
      <h3 id="ed-compare">Head to head</h3>
      <div className={styles.tableWrap}>
        <table className={styles.compare}>
          <thead><tr><th scope="col">Measure</th>{data.days.map(d => <th key={d.id} scope="col" style={{ ["--day" as string]: colour(d) }}><i aria-hidden="true" />{d.label}<small>{dateLabel(d.start)}</small></th>)}<th scope="col">Yesterday vs day before</th><th scope="col">Today vs yesterday by now</th></tr></thead>
          <tbody>{METRICS.map(m => <tr key={m.id}>
            <th scope="row"><m.icon size={13} aria-hidden="true" />{m.label}</th>
            {data.days.map(d => { const v = m.value(d); return <td key={d.id} style={{ ["--day" as string]: colour(d) }}><span className={styles.cellBar} style={{ width: `${((v ?? 0) / max(m)) * 100}%` }} aria-hidden="true" /><b>{m.show(v)}</b></td>; })}
            <td><Delta now={m.value(yesterday)} before={m.value(dby)} lowerIsBetter={m.lowerIsBetter} /></td>
            <td><Delta now={m.value(today)} before={m.value(data.yesterdaySoFar)} lowerIsBetter={m.lowerIsBetter} /></td>
          </tr>)}</tbody>
        </table>
      </div>
    </section>

    <section className={styles.card} aria-labelledby="ed-hours">
      <h3 id="ed-hours">The three days, hour by hour</h3>
      <HoursCompareChart nowHour={nowHour} series={data.days.map(d => ({ name: d.label, colour: colour(d), hours: d.hours.map((v, h) => d.id === "today" && h > nowHour ? null : v) }))} />
    </section>

    <div className={styles.split}>
      <section className={styles.card} aria-labelledby="ed-bands">
        <h3 id="ed-bands">How long they stayed</h3>
        <div className={styles.bands}>{data.days.map(d => <div key={d.id} className={styles.bandRow}>
          <span className={styles.bandDay} style={{ ["--day" as string]: colour(d) }}><i aria-hidden="true" />{d.label}</span>
          <div className={styles.stack} role="img" aria-label={`${d.label}: ${d.bands.map(b => `${b.label} ${b.people}`).join(", ")}`}>
            {d.people ? d.bands.filter(b => b.people).map(b => <span key={b.id} data-band={b.id} style={{ flexGrow: b.people }} title={`${b.label}: ${b.people}`}>{b.people}</span>) : <em>No engaged visitors</em>}
          </div>
        </div>)}</div>
        <ul className={styles.bandKey}>{today.bands.map(b => <li key={b.id} data-band={b.id}><i aria-hidden="true" />{b.label}</li>)}</ul>
      </section>
      <section className={styles.card} aria-labelledby="ed-mix">
        <h3 id="ed-mix">Where they came from</h3>
        <div className={styles.mix}>{data.days.map(d => <div key={d.id} style={{ ["--day" as string]: colour(d) }}>
          <h4><i aria-hidden="true" />{d.label}</h4>
          <Ranked title="Countries" rows={d.countries.slice(0, 3).map(r => ({ name: countryName(r.name) ?? r.name, people: r.people, flag: r.name }))} total={d.people} />
          <Ranked title="Sources" rows={d.sources.slice(0, 3)} total={d.people} />
          <Ranked title="Devices" rows={d.devices.slice(0, 3)} total={d.people} />
        </div>)}</div>
      </section>
    </div>

    <section className={styles.card} aria-labelledby="ed-pages">
      <h3 id="ed-pages">What they read most</h3>
      <div className={styles.mix}>{data.days.map(d => <div key={d.id} style={{ ["--day" as string]: colour(d) }}>
        <h4><i aria-hidden="true" />{d.label}</h4>
        {d.pages.length ? <ol className={styles.pages}>{d.pages.map(p => <li key={p.path}><b title={p.path}>{p.title || p.path}</b><small>{n(p.people)} {p.people === 1 ? "reader" : "readers"} · {stayText(p.ms)}</small></li>)}</ol> : <p className={styles.note}>No pages yet.</p>}
      </div>)}</div>
    </section>

    <VisitorDetails days={data.days} pick={pick} onPick={setPick} />
  </div>;
}

function Ranked({ title, rows, total }: Readonly<{ title: string; rows: { name: string; people: number; flag?: string }[]; total: number }>) {
  return <div className={styles.ranked}>
    <p>{title}</p>
    {rows.length ? <ul>{rows.map(r => <li key={r.name}>
      <span>{r.flag && <CountryFlag code={r.flag} size={14} />}{r.name}</span>
      <b>{n(r.people)}</b>
      <i aria-hidden="true" style={{ width: `${total ? (r.people / total) * 100 : 0}%` }} />
    </li>)}</ul> : <em>—</em>}
  </div>;
}

/** Every engaged visitor of the chosen day: who, where, how they came, how long and what they read. 10 a page. */
function VisitorDetails({ days, pick, onPick }: Readonly<{ days: DayReport[]; pick: DayReport["id"]; onPick: (id: DayReport["id"]) => void }>) {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const day = days.find(d => d.id === pick)!;
  const rows = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return words.length ? day.visitors.filter(v => { const hay = [v.who, v.country, countryName(v.country ?? "") ?? "", v.city, v.device, v.browser, v.os, v.source, v.topPage?.title, ...v.categories].join(" ").toLowerCase(); return words.every(w => hay.includes(w)); }) : day.visitors;
  }, [day, query]);
  const pages = Math.max(1, Math.ceil(rows.length / PAGE)), current = Math.min(page, pages);
  const shown = rows.slice((current - 1) * PAGE, current * PAGE);
  return <section className={styles.card} aria-labelledby="ed-visitors">
    <div className={styles.cardHead}>
      <h3 id="ed-visitors">Visitor details</h3>
      <div className={styles.tabs} role="tablist" aria-label="Day">
        {days.map(d => <button key={d.id} type="button" role="tab" aria-selected={d.id === pick} style={{ ["--day" as string]: DAY_COLOURS[d.id] }} onClick={() => { onPick(d.id); setPage(1); }}><i aria-hidden="true" />{d.label}<small>{n(d.people)}</small></button>)}
      </div>
    </div>
    <label className={styles.search}><Search size={14} aria-hidden="true" /><input type="search" value={query} onChange={e => { setQuery(e.target.value); setPage(1); }} placeholder="Search by email, country, city, device, source or page" aria-label="Search visitors" /></label>
    {!rows.length ? <p className={styles.note}>{day.visitors.length ? "No visitor matches this search." : `No visitor spent more than ${DAY_ENGAGED_MS / 1000} seconds on screen ${day.id === "today" ? "today yet" : `on ${day.label.toLowerCase()}`}.`}</p> : <>
      <div className={styles.tableWrap}>
        <table className={styles.visitors}>
          <thead><tr><th scope="col">#</th><th scope="col">Visitor</th><th scope="col">Where</th><th scope="col">Device</th><th scope="col">Came from</th><th scope="col">Visits</th><th scope="col">Pages</th><th scope="col">On screen</th><th scope="col">Arrived – left (IST)</th><th scope="col">Read the longest</th></tr></thead>
          <tbody>{shown.map((v, i) => <VisitorRow key={v.key} v={v} n={(current - 1) * PAGE + i + 1} />)}</tbody>
        </table>
      </div>
      <nav className={styles.pager} aria-label="Visitor pages">
        <span>{n((current - 1) * PAGE + 1)}–{n(Math.min(current * PAGE, rows.length))} of {n(rows.length)}</span>
        <button type="button" disabled={current <= 1} onClick={() => setPage(current - 1)}>Previous</button>
        <span>Page {current} of {pages}</span>
        <button type="button" disabled={current >= pages} onClick={() => setPage(current + 1)}>Next</button>
      </nav>
    </>}
  </section>;
}

function VisitorRow({ v, n: no }: Readonly<{ v: DayVisitor; n: number }>) {
  const Device = DEVICE_ICON[(v.device ?? "").toLowerCase()] ?? Laptop;
  return <tr>
    <td className={styles.no}>{no}</td>
    <td><div className={styles.who}><b>{v.who}</b><span>
      {v.signedIn ? <em data-kind="signed">Signed in</em> : <em>Guest</em>}
      {v.isNew ? <em data-kind="new">New</em> : <em data-kind="back">Returning</em>}
      {v.live && <em data-kind="live"><Radio size={10} aria-hidden="true" />Live</em>}
    </span></div></td>
    <td><span className={styles.place}><CountryFlag code={v.country} size={16} />{[v.city, countryName(v.country ?? "") ?? v.country].filter(Boolean).join(", ") || "Unknown"}</span></td>
    <td><span className={styles.place}><Device size={14} aria-hidden="true" />{[v.browser, v.os].filter(Boolean).join(" · ") || v.device || "Unknown"}</span></td>
    <td>{v.source}</td>
    <td className={styles.num}>{v.visits}</td>
    <td className={styles.num}>{v.views}</td>
    <td className={styles.num}><b>{stayText(v.readingMs)}</b></td>
    <td className={styles.when}>{clock(v.arrived)} – {v.live ? "now" : clock(v.left)}</td>
    <td>{v.topPage ? <span className={styles.page} title={v.topPage.path}>{v.topPage.title || v.topPage.path}<small>{stayText(v.topPage.ms)}</small></span> : "—"}</td>
  </tr>;
}
