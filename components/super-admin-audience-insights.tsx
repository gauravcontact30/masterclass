"use client";
import { useMemo, useState, type CSSProperties } from "react";
import { ArrowRight, BookOpenText, Clock, Compass, Eye, Globe2, Laptop, LogIn, MapPin, Medal, Radio, Repeat, Route as RouteIcon, Smartphone, Sparkles, Tablet, Timer, Trophy, UserRound, Users, Zap } from "lucide-react";
import { Flag, countryName } from "./super-admin-audience";
import type { StreamVisitor } from "@/lib/live-visits";
import { BRIEF_BANDS, BRIEF_MAX_MS, BRIEF_MIN_MS, briefAudience, routeGroup, type BriefVisitor, type LiveTrace, countryRanking, engagingContent, liveTracking, routeTraffic, type Tier } from "@/lib/audience-insights";
import { useListControls, type ListFilterDef } from "./super-admin-list-controls";
import styles from "./super-admin-audience-insights.module.css";

/*
 * Overview → live tracking and tracing, brief visitors (10 s – 1 min), most engaging learning content, most visited
 * routes and pages, and countries ranked (user request 2026-12-02). Each panel reads the Overview's own visitor stream
 * (`all`: every real visitor, from Supabase site_visits and site_presence, re-read every 5 seconds), so its figures
 * move with the rest of the page and can never disagree with it. lib/audience-insights.ts does the counting.
 */
type Feed = { all: StreamVisitor[]; now: number; dayStart: number; days: number; exact: boolean; ownHosts: string[] };
type Span = "today" | "24h" | "all";

const n = (value: number) => new Intl.NumberFormat("en-IN").format(value);
const pct = (share: number) => `${share >= 0.1 ? Math.round(share * 100) : (share * 100).toFixed(1)}%`;
const spent = (ms: number | null) => {
  if (ms == null) return "—";
  const s = Math.round(ms / 1000);
  return s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`;
};
const ago = (at: number, now: number) => { const s = Math.max(0, (now - at) / 1000); return s < 60 ? "just now" : s < 3600 ? `${Math.round(s / 60)}m ago` : s < 86400 ? `${Math.round(s / 3600)}h ago` : `${Math.round(s / 86400)}d ago`; };
const clock = (at: number) => new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).format(new Date(at));
const TIER: Record<Tier, { label: string; tone: string }> = { engaged: { label: "Engaged · 1 min +", tone: "mint" }, brief: { label: "Brief · 10 s – 1 min", tone: "butter" }, glance: { label: "Just arrived", tone: "sky" } };

/** Filters shared by the people lists: account, country, device and source. */
type PersonRow = { signedIn: boolean; firstTime: boolean; country: string | null; device: string | null; source: string };
const personFilters = <T extends PersonRow>(): ListFilterDef<T>[] => [
  { id: "who", label: "Visitor", value: r => r.signedIn ? "Signed in" : r.firstTime ? "New guest" : "Returning guest", order: ["Signed in", "New guest", "Returning guest"] },
  { id: "country", label: "Country", value: r => r.country, format: countryName },
  { id: "device", label: "Device", value: r => r.device },
  { id: "source", label: "Source", value: r => r.source },
];

function DeviceIcon({ device }: { device: string | null }) {
  const d = (device ?? "").toLowerCase();
  const Icon = d.includes("mobile") || d.includes("phone") ? Smartphone : d.includes("tablet") ? Tablet : Laptop;
  return <Icon size={13} aria-label={device ?? "Unknown device"} />;
}
function Place({ country, city }: { country: string | null; city: string | null }) {
  return <span className={styles.place}>{country && <Flag code={country} />}{[city, country ? countryName(country) : null].filter(Boolean).join(", ") || "Location not reported"}</span>;
}

/** Today (from 00:00 IST), the rolling 24 hours, or everything the stream holds. */
function useSpan(feed: Feed) {
  const [span, setSpan] = useState<Span>("today");
  const from = span === "today" ? feed.dayStart : span === "24h" ? feed.now - 86_400_000 : feed.now - feed.days * 86_400_000;
  const label = span === "today" ? "today (since 00:00 IST)" : span === "24h" ? "in the last 24 hours" : `in the last ${feed.days} days`;
  const control = <div className={styles.span} role="group" aria-label="Period">
    {([["today", "Today"], ["24h", "24 h"], ["all", `${feed.days} days`]] as const).map(([id, text]) => <button key={id} type="button" aria-pressed={span === id} onClick={() => setSpan(id)}>{text}</button>)}
  </div>;
  return { from, label, control };
}
function Waiting({ exact }: { exact: boolean }) {
  return exact ? null : <p className={styles.wait} role="status">Counting from the complete visitor stream once it has loaded…</p>;
}
function Stat({ icon: Icon, label, value, note, tone }: { icon: typeof Users; label: string; value: string; note?: string; tone?: string }) {
  return <div className={styles.stat} data-tone={tone}><span className={styles.statIcon}><Icon size={15} aria-hidden="true" /></span><div><small>{label}</small><b>{value}</b>{note && <em>{note}</em>}</div></div>;
}

/* ---------- 1. Live tracking and tracing ---------- */
export function LiveTracking({ feed }: { feed: Feed }) {
  const data = useMemo(() => liveTracking(feed.all, feed.ownHosts), [feed.all, feed.ownHosts]);
  const list = useListControls(data.people, {
    noun: "live visitors", placeholder: "Search visitor, page, city…",
    search: p => `${p.who} ${p.title} ${p.path} ${p.city ?? ""} ${p.country ? countryName(p.country) : ""} ${p.source} ${p.device ?? ""} ${p.browser ?? ""}`,
    filters: [{ id: "tier", label: "Engagement", value: p => TIER[p.tier].label, order: Object.values(TIER).map(t => t.label) }, ...personFilters<LiveTrace>()],
  });
  return <section className={styles.panel} data-tone="mint" aria-label="Live tracking and tracing">
    <div className={styles.pulseBar}>
      <div className={styles.pulseLead}><span className={styles.beacon} aria-hidden="true"><i /><i /></span><b>{n(data.people.length)}</b><span>{data.people.length === 1 ? "person" : "people"} on the site now</span></div>
      <div className={styles.pulseMix} aria-label="By time on screen">
        <span data-tone="mint"><i />{n(data.engaged)} engaged</span><span data-tone="butter"><i />{n(data.brief)} brief</span><span data-tone="sky"><i />{n(data.glance)} just arrived</span>
        <span><LogIn size={12} aria-hidden="true" />{n(data.signedIn)} signed in</span><span><Globe2 size={12} aria-hidden="true" />{n(data.countries)} {data.countries === 1 ? "country" : "countries"}</span>
      </div>
    </div>
    {data.pages.length > 0 && <p className={styles.hotPages}><Zap size={13} aria-hidden="true" /><span>Being read now</span>{data.pages.map(page => <code key={page.path} title={page.path}>{page.title}<b>{page.people}</b></code>)}</p>}
    {!data.people.length ? <p className={styles.empty}><Radio size={15} aria-hidden="true" />No one is on the site at this moment. A visitor appears here within seconds of opening a page.</p>
      : <>{list.controls}<ol className={styles.traces}>{list.shown.map(p => <li key={p.key} className={styles.trace} data-tier={p.tier}>
        <div className={styles.traceHead}>
          <span className={styles.liveDot} aria-hidden="true" />
          <b className={styles.who}>{p.signedIn ? p.who : p.firstTime ? "New guest" : "Returning guest"}</b>
          <span className={styles.tier} data-tone={TIER[p.tier].tone}>{TIER[p.tier].label}</span>
          {p.privateWindow && <span className={styles.tag}>Private window</span>}
          <span className={styles.traceTime}><Timer size={12} aria-hidden="true" />{spent(p.totalMs)} on site</span>
        </div>
        <div className={styles.now}><span>Reading</span><b>{p.title}</b><code>{p.path}</code><em>{spent(p.pageMs)} on this page</em></div>
        {p.trail.length > 1 && <ol className={styles.trail} aria-label="This visit's path">{p.trail.slice(-5).map((step, i, list) => <li key={`${step.path}-${i}`} data-now={i === list.length - 1 || undefined} title={step.path}>{step.title}{step.ms != null && i < list.length - 1 && <small>{spent(step.ms)}</small>}</li>)}</ol>}
        <p className={styles.meta}><Place country={p.country} city={p.city} /><span><DeviceIcon device={p.device} />{[p.device, p.browser, p.os].filter(Boolean).join(" · ") || "Device not reported"}</span><span><Compass size={12} aria-hidden="true" />{p.source}</span><span><Clock size={12} aria-hidden="true" />arrived {clock(p.arrivedAt)} IST</span></p>
      </li>)}</ol>{list.pager}</>}
  </section>;
}

/* ---------- 2. Brief visitors: more than 10 seconds, at most a minute ---------- */
export function BriefVisitors({ feed }: { feed: Feed }) {
  const { from, label, control } = useSpan(feed);
  const data = useMemo(() => feed.exact ? briefAudience(feed.all, from, Infinity, feed.ownHosts) : null, [feed.exact, feed.all, from, feed.ownHosts]);
  const list = useListControls(data?.people ?? [], {
    noun: "brief visitors", placeholder: "Search visitor, page, city…",
    search: p => `${p.who} ${p.pages.map(page => `${page.title} ${page.path}`).join(" ")} ${p.city ?? ""} ${p.country ? countryName(p.country) : ""} ${p.source} ${p.device ?? ""}`,
    filters: [{ id: "live", label: "Now", value: p => p.live ? "On the site" : "Left", order: ["On the site", "Left"] }, ...personFilters<BriefVisitor>(),
      { id: "time", label: "Time", value: p => BRIEF_BANDS.find(band => p.ms < band.maxMs)?.label ?? null, order: BRIEF_BANDS.map(band => band.label) }],
  });
  if (!data) return <section className={styles.panel} data-tone="butter"><Waiting exact={feed.exact} /></section>;
  const peak = Math.max(1, ...data.bands.map(b => b.people));
  const share = data.realVisitors ? data.people.length / data.realVisitors : 0;
  return <section className={styles.panel} data-tone="butter" aria-label="Brief visitors, 10 seconds to 1 minute">
    <div className={styles.bar}><p className={styles.lede}><b>{n(data.people.length)}</b> {data.people.length === 1 ? "visitor" : "visitors"} stayed between 10 seconds and a minute {label}: <b>{pct(share)}</b> of {n(data.realVisitors)} real visitors. They are left out of the engaged figures above.</p>{control}</div>
    <div className={styles.stats}>
      <Stat icon={Users} label="Brief visitors" value={n(data.people.length)} note={`${n(data.live)} on the site now`} tone="butter" />
      <Stat icon={Timer} label="Average on screen" value={spent(data.avgMs)} note={`median ${spent(data.medianMs)}`} tone="peach" />
      <Stat icon={Sparkles} label="First-time guests" value={n(data.firstTime)} note={`${n(data.signedIn)} signed in`} tone="lavender" />
      <Stat icon={MapPin} label="Top country" value={data.topCountry ? countryName(data.topCountry.code) : "—"} note={data.topCountry ? `${n(data.topCountry.people)} visitors` : undefined} tone="sky" />
      <Stat icon={Compass} label="Top source" value={data.topSource?.name ?? "—"} note={data.topSource ? `${n(data.topSource.people)} visitors` : undefined} tone="mint" />
    </div>
    <div className={styles.split}>
      <div className={styles.card}>
        <p className={styles.cardTitle}><Timer size={14} aria-hidden="true" />Time on screen</p>
        <ul className={styles.bands}>{data.bands.map(band => <li key={band.id}><span>{band.label}</span><i><b style={{ width: `${(band.people / peak) * 100}%` }} /></i><em>{n(band.people)}</em></li>)}</ul>
        <p className={styles.funnel}><span data-tone="sky">{n(data.glances)} glanced (10 s or less)</span><ArrowRight size={12} aria-hidden="true" /><span data-tone="butter">{n(data.people.length)} brief</span><ArrowRight size={12} aria-hidden="true" /><span data-tone="mint">{n(data.engaged)} engaged (1 min +)</span></p>
      </div>
      <div className={styles.card}>
        <p className={styles.cardTitle}><RouteIcon size={14} aria-hidden="true" />Where brief visits start</p>
        {data.topEntry ? <p className={styles.entry}><b>{data.topEntry.title}</b><code>{data.topEntry.path}</code><span>{n(data.topEntry.people)} of {n(data.people.length)} brief visitors landed here first. A page that loses people this fast is worth a look: its first screen, its speed, or what promised it.</span></p>
          : <p className={styles.muted}>No brief visits {label}.</p>}
      </div>
    </div>
    {list.controls}
    {list.shown.length > 0 && <ul className={styles.briefGrid}>{list.shown.map(p => <li key={p.key} className={styles.brief}>
      <div className={styles.ring} style={{ "--p": Math.min(1, p.ms / BRIEF_MAX_MS) } as CSSProperties} aria-label={`${spent(p.ms)} on screen`}><span>{Math.round(p.ms / 1000)}<small>s</small></span></div>
      <div className={styles.briefBody}>
        <p className={styles.briefWho}>{p.live && <span className={styles.liveDot} aria-label="On the site now" />}<b>{p.signedIn ? p.who : p.firstTime ? "New guest" : "Returning guest"}</b>{p.privateWindow && <span className={styles.tag}>Private</span>}</p>
        <p className={styles.briefPage} title={p.entry.path}>{p.pages.length > 1 ? `${p.entry.title} +${p.pages.length - 1} more` : p.entry.title}</p>
        <p className={styles.meta}><Place country={p.country} city={p.city} /><span><DeviceIcon device={p.device} />{p.device ?? "—"}</span><span><Compass size={12} aria-hidden="true" />{p.source}</span><span><Clock size={12} aria-hidden="true" />{ago(p.lastAt, feed.now)}</span></p>
      </div>
    </li>)}</ul>}
    {list.pager}
  </section>;
}

/* ---------- 3. Most engaging learning content ---------- */
export function EngagingContent({ feed }: { feed: Feed }) {
  const { from, label, control } = useSpan(feed);
  const data = useMemo(() => feed.exact ? engagingContent(feed.all, from, Infinity, Infinity) : null, [feed.exact, feed.all, from]);
  const list = useListControls(data?.rows ?? [], {
    noun: "learning pages", placeholder: "Search page title or path…", search: r => `${r.title} ${r.path} ${r.category}`,
    filters: [{ id: "category", label: "Kind", value: r => r.category }, { id: "back", label: "Readers", value: r => r.returning ? "Some came back" : "No repeat readers", order: ["Some came back", "No repeat readers"] }],
  });
  if (!data) return <section className={styles.panel} data-tone="lavender"><Waiting exact={feed.exact} /></section>;
  const lead = data.rows[0]?.readingMs ?? 1;
  return <section className={styles.panel} data-tone="lavender" aria-label="Most engaging learning content">
    <div className={styles.bar}><p className={styles.lede}>Learning pages ranked by <b>attention</b>: the on-screen time visitors gave them {label}, from everyone with more than {BRIEF_MIN_MS / 1000} seconds on the site. <b>{spent(data.totalMs)}</b> of reading across <b>{n(data.pages)}</b> pages.</p>{control}</div>
    {data.categories.length > 0 && <div className={styles.catMix} aria-label="Reading time by kind of content">{data.categories.map(c => <span key={c.category} style={{ flexGrow: c.ms }} title={`${c.category}: ${spent(c.ms)}`}><b>{c.category}</b><small>{pct(data.totalMs ? c.ms / data.totalMs : 0)}</small></span>)}</div>}
    {!data.rows.length ? <p className={styles.empty}><BookOpenText size={15} aria-hidden="true" />No learning page was read {label}.</p>
      : <>{list.controls}<ol className={styles.ranks}>{list.shown.map(row => <li key={row.path} data-rank={row.rank}>
        <span className={styles.rankNo}>{row.rank <= 3 ? <Medal size={14} aria-hidden="true" /> : null}{row.rank}</span>
        <div className={styles.rankWhat}><b title={row.title}>{row.title}</b><small><span className={styles.cat}>{row.category}</span><code>{row.path}</code></small><i className={styles.meter}><b style={{ width: `${(row.readingMs / lead) * 100}%` }} /></i></div>
        <dl className={styles.figs}>
          <div><dt>Reading time</dt><dd>{spent(row.readingMs)}</dd></div>
          <div><dt>Per reader</dt><dd>{spent(row.avgPerVisitorMs)}</dd></div>
          <div><dt>Readers</dt><dd>{n(row.visitors)}</dd></div>
          <div><dt>Came back</dt><dd><Repeat size={11} aria-hidden="true" />{n(row.returning)}</dd></div>
        </dl>
      </li>)}</ol>{list.pager}</>}
  </section>;
}

/* ---------- 4. Most visited routes and pages ---------- */
export function RouteTraffic({ feed }: { feed: Feed }) {
  const { from, label, control } = useSpan(feed);
  const [view, setView] = useState<"pages" | "groups">("pages");
  const data = useMemo(() => feed.exact ? routeTraffic(feed.all, from, Infinity, Infinity) : null, [feed.exact, feed.all, from]);
  const pageList = useListControls(data?.rows ?? [], {
    noun: "pages", placeholder: "Search page title or path…", search: r => `${r.title} ${r.path} ${r.category}`,
    filters: [{ id: "kind", label: "Kind", value: r => r.learning ? "Learning content" : "Site page", order: ["Learning content", "Site page"] }, { id: "group", label: "Route", value: r => routeGroup(r.path) }, { id: "category", label: "Section", value: r => r.category }],
  });
  const groupList = useListControls(data?.groups ?? [], {
    noun: "route groups", placeholder: "Search a route…", search: g => g.group,
    filters: [{ id: "learning", label: "Content", value: g => g.learning ? "Has learning pages" : "No learning pages", order: ["Has learning pages", "No learning pages"] }],
  });
  if (!data) return <section className={styles.panel} data-tone="sky"><Waiting exact={feed.exact} /></section>;
  const lead = data.rows[0]?.views ?? 1;
  return <section className={styles.panel} data-tone="sky" aria-label="Most visited routes and pages">
    <div className={styles.bar}><p className={styles.lede}><b>{n(data.views)}</b> page views by <b>{n(data.visitors)}</b> real visitors across <b>{n(data.pages)}</b> pages {label}; <b>{pct(data.views ? data.learningViews / data.views : 0)}</b> of views were learning content.</p>
      <div className={styles.barRight}><div className={styles.span} role="group" aria-label="Show"><button type="button" aria-pressed={view === "pages"} onClick={() => setView("pages")}>Pages</button><button type="button" aria-pressed={view === "groups"} onClick={() => setView("groups")}>Route groups</button></div>{control}</div>
    </div>
    {!data.rows.length ? <p className={styles.empty}><RouteIcon size={15} aria-hidden="true" />No pages were opened {label}.</p>
      : view === "pages" ? <>{pageList.controls}{pageList.shown.length > 0 && <div className={styles.tableWrap}><table className={styles.table}>
        <thead><tr><th scope="col">#</th><th scope="col">Page</th><th scope="col">Views</th><th scope="col">Visitors</th><th scope="col">Avg. per view</th><th scope="col">Entries</th><th scope="col">Exits</th></tr></thead>
        <tbody>{pageList.shown.map(row => <tr key={row.path}>
          <td className={styles.num}>{row.rank}</td>
          <td><div className={styles.pageCell}><b title={row.title}>{row.title}</b><span><code>{row.path}</code>{row.learning ? <em data-tone="lavender">Learning</em> : <em>Site page</em>}</span><i className={styles.meter}><b style={{ width: `${(row.views / lead) * 100}%` }} /></i></div></td>
          <td className={styles.num}><b>{n(row.views)}</b><small>{pct(row.share)}</small></td><td className={styles.num}>{n(row.visitors)}</td><td className={styles.num}>{spent(row.avgPerViewMs)}</td><td className={styles.num}>{n(row.entries)}</td><td className={styles.num}>{n(row.exits)}</td>
        </tr>)}</tbody>
      </table></div>}{pageList.pager}</>
      : <>{groupList.controls}<ul className={styles.groups}>{groupList.shown.map(g => <li key={g.group}><code>{g.group === "/" ? "/ (home)" : `${g.group}/*`}</code><i className={styles.meter}><b style={{ width: `${g.share * 100}%` }} /></i><span><b>{n(g.views)}</b> views · {pct(g.share)}</span><small>{n(g.pages)} {g.pages === 1 ? "page" : "pages"} · {spent(g.readingMs)} read</small></li>)}</ul>{groupList.pager}</>}
  </section>;
}

/* ---------- 5. Countries ranked ---------- */
export function CountryRanking({ feed }: { feed: Feed }) {
  const { from, label, control } = useSpan(feed);
  const data = useMemo(() => feed.exact ? countryRanking(feed.all, from) : null, [feed.exact, feed.all, from]);
  const list = useListControls(data?.rows ?? [], {
    noun: "countries", placeholder: "Search country or city…", search: r => `${countryName(r.code)} ${r.code} ${r.topCity ?? ""}`,
    filters: [{ id: "live", label: "Live", value: r => r.live ? "Visitors on the site" : "Nobody on now", order: ["Visitors on the site", "Nobody on now"] },
      { id: "engaged", label: "Engaged", value: r => r.engaged ? "Has engaged visitors" : "No engaged visitors", order: ["Has engaged visitors", "No engaged visitors"] },
      { id: "signed", label: "Accounts", value: r => r.signedIn ? "Has signed-in visitors" : "Guests only", order: ["Has signed-in visitors", "Guests only"] }],
  });
  if (!data) return <section className={styles.panel} data-tone="peach"><Waiting exact={feed.exact} /></section>;
  const podium = data.rows.slice(0, 3);
  return <section className={styles.panel} data-tone="peach" aria-label="Countries ranked by visitors">
    <div className={styles.bar}><p className={styles.lede}><b>{n(data.visitors)}</b> real visitors from <b>{n(data.countries)}</b> {data.countries === 1 ? "country" : "countries"} {label}, ranked by people.{data.unknown ? ` ${n(data.unknown)} did not report a location.` : ""}</p>{control}</div>
    {!data.rows.length ? <p className={styles.empty}><Globe2 size={15} aria-hidden="true" />No visitors {label}.</p> : <>
      <ol className={styles.podium}>{podium.map(row => <li key={row.code} data-rank={row.rank}>
        <span className={styles.podiumRank}><Trophy size={14} aria-hidden="true" />#{row.rank}</span>
        <span className={styles.podiumFlag}><Flag code={row.code} /></span>
        <b>{countryName(row.code)}</b>
        <p className={styles.podiumBig}>{n(row.visitors)}<small>{row.visitors === 1 ? "visitor" : "visitors"} · {pct(row.share)}</small></p>
        <p className={styles.podiumMeta}><span><Eye size={12} aria-hidden="true" />{n(row.views)} views</span><span><Timer size={12} aria-hidden="true" />{spent(row.avgPerVisitorMs)} each</span><span><UserRound size={12} aria-hidden="true" />{n(row.engaged)} engaged</span>{row.live > 0 && <span className={styles.liveNow}><i />{n(row.live)} live</span>}</p>
        {row.topCity && <small className={styles.podiumCity}><MapPin size={11} aria-hidden="true" />{row.topCity}{row.cities > 1 ? ` +${row.cities - 1} more` : ""}</small>}
      </li>)}</ol>
      {list.controls}
      {list.shown.length > 0 && <ol className={styles.countryList}>{list.shown.map(row => <li key={row.code}>
        <span className={styles.num}>{row.rank}</span><span className={styles.countryName}><Flag code={row.code} />{countryName(row.code)}{row.live > 0 && <span className={styles.liveNow}><i />{row.live}</span>}</span>
        <i className={styles.meter}><b style={{ width: `${(row.visitors / podium[0].visitors) * 100}%` }} /></i>
        <span className={styles.num}><b>{n(row.visitors)}</b> · {pct(row.share)}</span><small>{n(row.views)} views · {spent(row.avgPerVisitorMs)} each{row.topCity ? ` · ${row.topCity}` : ""}</small>
      </li>)}</ol>}
      {list.pager}
    </>}
  </section>;
}
