"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BookOpen, Clock, Compass, Copy, Check, Eye, Ghost, Globe, Layers, Mail, MapPin, MonitorSmartphone, Phone, RefreshCw, Search, Sparkles, UserRound, Users } from "lucide-react";
import { duration, engagementLevel, type TodayPeople, type TodayPerson } from "@/lib/today-people";
import { Pager } from "./super-admin-pager";
import styles from "./super-admin-today-people.module.css";

type Kind = "users" | "visitors";
type Filter = "all" | "engaged" | "deep" | "bounced" | "signedIn" | "new";

const FILTERS: Record<Kind, { id: Filter; label: string }[]> = {
  users: [{ id: "all", label: "All" }, { id: "signedIn", label: "Signed in today" }, { id: "engaged", label: "Engaged 1 min+" }, { id: "deep", label: "Deep study" }, { id: "new", label: "New accounts" }, { id: "bounced", label: "Bounced" }],
  visitors: [{ id: "all", label: "All" }, { id: "engaged", label: "Engaged 1 min+" }, { id: "deep", label: "Deep study" }, { id: "new", label: "First visit" }, { id: "bounced", label: "Bounced" }],
};
/** Six cards a page, three to a row (user request 2026-12-10). */
const PAGE = 6;
const REFRESH_MS = 60_000;

/** Both sections read one report: a fetch in flight is shared, so switching sections never asks twice. */
let inflight: Promise<TodayPeople> | null = null;
/** Forgets the shared request, so the next load fetches again (tests start each case from nothing). */
export function resetTodayPeopleCache() { inflight = null; }
function load(force = false): Promise<TodayPeople> {
  if (!inflight || force) {
    inflight = fetch("/api/super-admin/today-people", { cache: "no-store" }).then(async response => {
      if (!response.ok) throw new Error(response.status === 503 ? "The visit report needs its database migration." : "Could not load today's people.");
      return checked(await response.json());
    }).finally(() => setTimeout(() => { inflight = null; }, 5000));
  }
  return inflight;
}

/** Only a today-people report is shown: anything else (an error page, another endpoint's body) is an error, not cards. */
function checked(body: unknown): TodayPeople {
  const report = body as Partial<TodayPeople> | null;
  const people = (list: unknown) => Array.isArray(list) && list.every(item => item && typeof item === "object" && typeof (item as TodayPerson).id === "string"
    && Array.isArray((item as TodayPerson).pages) && Array.isArray((item as TodayPerson).areas));
  if (!report || typeof report.since !== "string" || !people(report.users) || !people(report.visitors)) throw new Error("Today's people came back in an unexpected shape. Refresh to try again.");
  return report as TodayPeople;
}

const time = (iso: string) => new Date(iso).toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });
const initials = (person: TodayPerson) => (person.name ?? person.email ?? "?").split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map(part => part[0]!.toUpperCase()).join("");

function matches(person: TodayPerson, filter: Filter, text: string) {
  const level = engagementLevel(person.engagedSeconds).tone;
  if (filter === "engaged" && person.engagedSeconds < 60) return false;
  if (filter === "deep" && level !== "deep") return false;
  if (filter === "bounced" && level !== "bounce") return false;
  if (filter === "signedIn" && !person.signedInToday) return false;
  if (filter === "new" && !/^new/.test(person.status)) return false;
  if (!text) return true;
  const haystack = [person.name, person.email, person.phone, person.city, person.country, person.device, person.browser, person.referrer, person.campaign, person.id,
    ...person.pages.map(page => `${page.title} ${page.path}`), ...person.areas.map(area => area.area)].join(" ").toLowerCase();
  return haystack.includes(text);
}

/**
 * Today's signed-in users, or today's anonymous visitors (user request 2026-12-10): one light card per person with
 * their contact details, how long they engaged, where their time went and what they studied, since 00:00 IST.
 */
export function SuperAdminTodayPeople({ kind }: { kind: Kind }) {
  const [report, setReport] = useState<TodayPeople | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"engaged" | "recent">("engaged");
  const [page, setPage] = useState(1);

  const apply = useCallback((request: Promise<TodayPeople>) => request
    .then(data => { setReport(data); setError(""); }, (reason: Error) => setError(reason.message))
    .finally(() => setBusy(false)), []);
  const refresh = (force = false) => { setBusy(true); void apply(load(force)); };
  // The first load, then a quiet refresh every minute while the tab is visible.
  useEffect(() => {
    void apply(load());
    const timer = setInterval(() => { if (document.visibilityState === "visible") void apply(load(true)); }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [apply]);

  const people = useMemo(() => report ? (kind === "users" ? report.users : report.visitors) : [], [report, kind]);
  const text = query.trim().toLowerCase();
  const list = useMemo(() => people.filter(person => matches(person, filter, text))
    .sort(sort === "recent" ? (a, b) => b.lastSeen.localeCompare(a.lastSeen) : (a, b) => b.engagedSeconds - a.engagedSeconds), [people, filter, text, sort]);
  // A refresh can shorten the list: stay on the last page that still exists.
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const current = Math.min(page, pages);
  const max = Math.max(60, ...people.map(person => person.engagedSeconds));

  const summary = useMemo(() => {
    const total = people.reduce((sum, person) => sum + person.engagedSeconds, 0);
    const engaged = people.filter(person => person.engagedSeconds >= 60).length;
    const areas = new Map<string, number>();
    for (const person of people) for (const area of person.areas) areas.set(area.area, (areas.get(area.area) ?? 0) + area.seconds);
    const topArea = [...areas].sort((a, b) => b[1] - a[1])[0];
    return { count: people.length, engaged, total, average: people.length ? total / people.length : 0, fresh: people.filter(person => /^new/.test(person.status)).length,
      reachable: people.filter(person => person.email || person.phone).length, topArea };
  }, [people]);

  const isUsers = kind === "users";
  return <section className={styles.root} aria-label={isUsers ? "Today's signed-in users" : "Today's visitors"} data-kind={kind}>
    <div className={styles.summary}>
      <Stat tone="sky" icon={isUsers ? UserRound : Users} label={isUsers ? "Signed-in users" : "Visitors"} value={summary.count} note={`${summary.fresh} ${isUsers ? "new accounts" : "first visits"}`} />
      <Stat tone="mint" icon={Sparkles} label="Engaged 1 min+" value={summary.engaged} note={summary.count ? `${Math.round(100 * summary.engaged / summary.count)}% of ${isUsers ? "users" : "visitors"}` : "None yet"} />
      <Stat tone="lavender" icon={Clock} label="Time on screen" value={duration(summary.total)} note={`${duration(summary.average)} on average`} />
      <Stat tone="peach" icon={Compass} label="Most studied" value={summary.topArea?.[0] ?? "—"} note={summary.topArea ? `${duration(summary.topArea[1])} in all` : "No pages yet"} />
      {isUsers && <Stat tone="butter" icon={Phone} label="Reachable" value={summary.reachable} note="With an email or mobile" />}
    </div>

    <div className={styles.controls}>
      <label className={styles.search}><Search size={15} aria-hidden="true" />
        <input type="search" value={query} onChange={event => { setQuery(event.target.value); setPage(1); }} placeholder={isUsers ? "Search name, email, mobile, city or page" : "Search city, device, source or page"} aria-label="Search people" />
      </label>
      <div className={styles.chips} role="group" aria-label="Filter">
        {FILTERS[kind].map(item => <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => { setFilter(item.id); setPage(1); }}>{item.label}</button>)}
      </div>
      <div className={styles.chips} role="group" aria-label="Sort">
        <button type="button" aria-pressed={sort === "engaged"} onClick={() => { setSort("engaged"); setPage(1); }}>Most engaged</button>
        <button type="button" aria-pressed={sort === "recent"} onClick={() => { setSort("recent"); setPage(1); }}>Latest</button>
      </div>
      <button type="button" className={styles.refresh} onClick={() => refresh(true)} disabled={busy} aria-label="Refresh" title="Refresh"><RefreshCw size={15} aria-hidden="true" data-spin={busy || undefined} /></button>
    </div>
    <p className={styles.meta}>
      Since 00:00 IST{report ? ` · updated ${time(report.generatedAt)} · refreshes every minute` : ""} · bots and automated sessions excluded
      {!isUsers && " · anonymous visitors share no email or mobile; they appear under Signed-in users once they sign in"}
      {report?.capped && " · busy day: the list holds the 400 most recent people"}
    </p>

    {error && <p className={styles.error} role="alert">{error}</p>}
    {!report && !error && <div className={styles.grid} aria-busy="true">{Array.from({ length: 6 }, (_, i) => <div key={i} className={styles.skeleton} />)}</div>}
    {report && !list.length && <p className={styles.empty}>{people.length ? "Nobody matches this filter." : isUsers ? "No signed-in users yet today." : "No visitors yet today."}</p>}

    {list.length > 0 && <>
      <ul className={styles.grid}>{list.slice((current - 1) * PAGE, current * PAGE).map(person => <PersonCard key={person.id} person={person} max={max} />)}</ul>
      {pages > 1 && <div className={styles.pager}><Pager page={current} pages={pages} total={list.length} size={PAGE} onPage={setPage} /></div>}
    </>}
  </section>;
}

function Stat({ tone, icon: Icon, label, value, note }: { tone: string; icon: typeof Users; label: string; value: string | number; note: string }) {
  return <div className={styles.stat} data-tone={tone}><span><Icon size={14} aria-hidden="true" />{label}</span><strong>{value}</strong><small>{note}</small></div>;
}

function CopyValue({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" className={styles.copy} aria-label={`Copy ${label}`} title={`Copy ${label}`} onClick={() => {
    void navigator.clipboard?.writeText(value).then(() => { setDone(true); setTimeout(() => setDone(false), 1400); });
  }}>{done ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}</button>;
}

const TONE_OF = { deep: "mint", engaged: "sky", light: "butter", bounce: "rose" } as const;

function PersonCard({ person, max }: { person: TodayPerson; max: number }) {
  const [open, setOpen] = useState(false);
  const level = engagementLevel(person.engagedSeconds);
  const visitor = person.kind === "visitor";
  const areaTotal = person.areas.reduce((sum, area) => sum + area.seconds, 0);
  const pages = open ? person.pages : person.pages.slice(0, 3);
  const place = [person.city, person.country].filter(Boolean).join(", ");
  const tech = [person.device, person.browser, person.os].filter(Boolean).join(" · ");
  return <li className={styles.card} data-tone={TONE_OF[level.tone]}>
    <header className={styles.cardHead}>
      <span className={styles.avatar} aria-hidden="true">{visitor ? <Ghost size={17} /> : initials(person)}</span>
      <div className={styles.who}>
        <strong title={person.name ?? person.email ?? person.id}>{visitor ? `Visitor ${person.id.slice(8, 14)}` : person.name ?? person.email ?? "Unnamed account"}</strong>
        <small>{person.status}{person.signedInToday ? " · signed in today" : ""}{person.browsers > 1 ? ` · ${person.browsers} browsers` : ""}</small>
      </div>
      <span className={styles.level}>{level.label}</span>
    </header>

    <div className={styles.badges}>
      {person.plan && <span data-tone="plan">{person.plan}</span>}
      {!visitor && !person.plan && <span>Free</span>}
      {person.accountCreatedAt && !visitor && <span title="Account created">Joined {new Date(person.accountCreatedAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>}
      {person.campaign ? <span data-tone="source">{person.campaign}</span> : person.referrer ? <span data-tone="source">via {person.referrer}</span> : <span>Direct</span>}
    </div>

    <dl className={styles.contact}>
      {visitor ? <div><dt><Mail size={13} aria-hidden="true" /></dt><dd className={styles.muted}>Anonymous: no email or mobile shared</dd></div> : <>
        <div><dt><Mail size={13} aria-label="Email" /></dt><dd>{person.email ? <><a href={`mailto:${person.email}`}>{person.email}</a><CopyValue value={person.email} label="email" /></> : <span className={styles.muted}>No email</span>}</dd></div>
        <div><dt><Phone size={13} aria-label="Mobile" /></dt><dd>{person.phone ? <><a href={`tel:${person.phone}`}>{person.phone}</a><CopyValue value={person.phone} label="mobile number" /></> : <span className={styles.muted}>No mobile on file</span>}</dd></div>
      </>}
    </dl>

    <div className={styles.engage}>
      <div className={styles.engageTop}><span><Clock size={13} aria-hidden="true" /><b>{duration(person.engagedSeconds)}</b> on screen</span><span>{time(person.firstSeen)} – {time(person.lastSeen)}</span></div>
      <div className={styles.bar} role="img" aria-label={`${duration(person.engagedSeconds)} on screen`}><i style={{ width: `${Math.max(3, Math.round(100 * person.engagedSeconds / max))}%` }} /></div>
      <div className={styles.counts}><span><Eye size={12} aria-hidden="true" />{person.views} views</span><span><Layers size={12} aria-hidden="true" />{person.pageCount} pages</span><span><Globe size={12} aria-hidden="true" />{person.sessions} {person.sessions === 1 ? "session" : "sessions"}</span></div>
    </div>

    {person.areas.length > 0 && areaTotal > 0 && <div className={styles.areas} aria-label="Where their time went">
      <div className={styles.areaBar}>{person.areas.slice(0, 5).map((area, i) => <i key={area.area} data-i={i} style={{ flexGrow: Math.max(1, area.seconds) }} title={`${area.area} · ${duration(area.seconds)}`} />)}</div>
      <ul>{person.areas.slice(0, 4).map((area, i) => <li key={area.area}><i data-i={i} aria-hidden="true" />{area.area}<small>{duration(area.seconds)}</small></li>)}</ul>
    </div>}

    {person.pages.length > 0 ? <div className={styles.pages}>
      <p className={styles.pagesHead}><BookOpen size={13} aria-hidden="true" />Studied today</p>
      <ol>{pages.map(page => <li key={page.path}>
        <a href={page.path} target="_blank" rel="noreferrer" title={page.path}>{page.title}</a>
        <small>{page.area} · {page.seconds ? duration(page.seconds) : `${page.views} ${page.views === 1 ? "view" : "views"}`}</small>
      </li>)}</ol>
      {person.pages.length > 3 && <button type="button" className={styles.toggle} aria-expanded={open} onClick={() => setOpen(value => !value)}>{open ? "Show fewer" : `Show all ${person.pageCount} pages`}</button>}
    </div> : <p className={styles.muted}>No tracked pages: signed in without opening one.</p>}

    {(place || tech) && <footer className={styles.cardFoot}>
      {place && <span><MapPin size={12} aria-hidden="true" />{place}</span>}
      {tech && <span><MonitorSmartphone size={12} aria-hidden="true" />{tech}</span>}
    </footer>}
  </li>;
}
