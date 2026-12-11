"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { BookOpen, ChevronDown, Clock, Compass, Copy, Check, Eye, Ghost, Globe, Layers, Mail, MapPin, MonitorSmartphone, LogIn, LogOut, Phone, RefreshCw, Search, Sparkles, Timer, UserRound, Users } from "lucide-react";
import { duration, engagementLevel, type TodayPeople, type TodayPerson } from "@/lib/today-people";
import styles from "./super-admin-today-people.module.css";

type Kind = "users" | "visitors";
type Filter = "all" | "engaged" | "deep" | "bounced" | "signedIn" | "new";

const FILTERS: Record<Kind, { id: Filter; label: string }[]> = {
  users: [{ id: "all", label: "All" }, { id: "signedIn", label: "Signed in today" }, { id: "engaged", label: "Engaged 1 min+" }, { id: "deep", label: "Deep study" }, { id: "new", label: "New accounts" }, { id: "bounced", label: "Bounced" }],
  visitors: [{ id: "all", label: "All" }, { id: "engaged", label: "Engaged 1 min+" }, { id: "deep", label: "Deep study" }, { id: "new", label: "First visit" }, { id: "bounced", label: "Bounced" }],
};
const REFRESH_MS = 60_000;

/** Which half of the IST day someone arrived in: AM is 00:00–11:59, PM is 12:00–23:59. */
const IST_HOUR = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Kolkata", hour: "2-digit", hourCycle: "h23" });
export const arrivalHour = (iso: string) => Number(IST_HOUR.format(new Date(iso)));
export const arrivalHalf = (iso: string): "am" | "pm" => arrivalHour(iso) < 12 ? "am" : "pm";
/** 0 → "12:00 AM – 12:59 AM", 13 → "1:00 PM – 1:59 PM". */
export const hourLabel = (hour: number) => { const h = hour % 12 || 12, part = hour < 12 ? "AM" : "PM"; return `${h}:00 ${part} – ${h}:59 ${part}`; };
/** "More than 1 minute" is more than 60 seconds on screen; a full minute or less is the other group. */
const ENGAGED_AFTER = 60;
/** Seen within this long of the report: still on the site, so no departure time yet. */
const STILL_HERE_MS = 2 * 60_000;
/** "12:00:05 AM": arrival to the second, IST. */
const clock = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit", second: "2-digit" });

/**
 * One half of today's visitors, earliest arrival first, in two groups: more than 1 minute on screen and 1 minute or
 * less (user requests 2026-12-11). Hours 0–11 IST are AM, 12–23 PM.
 */
export function halfGroups(people: TodayPerson[], half: "am" | "pm") {
  const mine = people.filter(person => arrivalHalf(person.firstSeen) === half).sort((a, b) => a.firstSeen.localeCompare(b.firstSeen));
  return [
    { id: "long" as const, title: "Engaged more than 1 minute", note: "More than 60 seconds on screen", people: mine.filter(person => person.engagedSeconds > ENGAGED_AFTER) },
    { id: "short" as const, title: "1 minute or less", note: "60 seconds or less on screen", people: mine.filter(person => person.engagedSeconds <= ENGAGED_AFTER) },
  ];
}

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
/**
 * `half` (visitors only, user request 2026-12-11): only the visitors who arrived in that half of today (IST), each as their
 * own light card, earliest arrival first, in two groups (more than 1 minute on screen, 1 minute or less), all on one
 * page: no pagination.
 */
export function SuperAdminTodayPeople({ kind, half }: { kind: Kind; half?: "am" | "pm" }) {
  const [report, setReport] = useState<TodayPeople | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(true);
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<"engaged" | "recent">("engaged");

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

  const people = useMemo(() => {
    // Signed-in users, AM visitors and PM visitors are three separate sections (user request 2026-12-11): a half holds
    // only the anonymous visitors who arrived in it; everyone who signed in is in the signed-in section.
    const all = report ? (kind === "users" ? report.users : report.visitors) : [];
    return half ? all.filter(person => arrivalHalf(person.firstSeen) === half) : all;
  }, [report, kind, half]);
  const text = query.trim().toLowerCase();
  const list = useMemo(() => people.filter(person => matches(person, filter, text))
    .sort(sort === "recent" ? (a, b) => b.lastSeen.localeCompare(a.lastSeen) : (a, b) => b.engagedSeconds - a.engagedSeconds), [people, filter, text, sort]);
  // By half of the day: every visitor as their own card, earliest first, no pages (user request 2026-12-11).
  const halves = useMemo(() => half ? halfGroups(list, half) : [], [half, list]);
  const max = Math.max(60, ...people.map(person => person.engagedSeconds));

  const summary = useMemo(() => {
    const total = people.reduce((sum, person) => sum + person.engagedSeconds, 0);
    const engaged = people.filter(person => half ? person.engagedSeconds > ENGAGED_AFTER : person.engagedSeconds >= 60).length;
    const areas = new Map<string, number>();
    for (const person of people) for (const area of person.areas) areas.set(area.area, (areas.get(area.area) ?? 0) + area.seconds);
    const topArea = [...areas].sort((a, b) => b[1] - a[1])[0];
    return { count: people.length, engaged, total, average: people.length ? total / people.length : 0, fresh: people.filter(person => /^new/.test(person.status)).length,
      reachable: people.filter(person => person.email || person.phone).length, topArea };
  }, [people, half]);

  const isUsers = kind === "users";
  const halfName = half === "am" ? "AM visitors (00:00–11:59 IST)" : "PM visitors (12:00–23:59 IST)";
  const filters = half ? FILTERS[kind].filter(item => item.id !== "engaged" && item.id !== "bounced") : FILTERS[kind];
  return <section className={styles.root} aria-label={half ? `Today's ${halfName}` : isUsers ? "Today's signed-in users" : "Today's visitors"} data-kind={kind} data-half={half}>
    <div className={styles.summary}>
      <Stat tone="sky" icon={isUsers ? UserRound : Users} label={isUsers ? "Signed-in users" : "Visitors"} value={summary.count} note={`${summary.fresh} ${isUsers ? (summary.fresh === 1 ? "new account" : "new accounts") : (summary.fresh === 1 ? "first visit" : "first visits")}`} />
      {half ? <>
        <Stat tone="mint" icon={Sparkles} label="More than 1 min" value={summary.engaged} note={summary.count ? `${Math.round(100 * summary.engaged / summary.count)}% of visitors` : "None yet"} />
        <Stat tone="butter" icon={Timer} label="1 min or less" value={summary.count - summary.engaged} note={summary.count ? `${Math.round(100 * (summary.count - summary.engaged) / summary.count)}% of visitors` : "None yet"} />
      </> : <Stat tone="mint" icon={Sparkles} label="Engaged 1 min+" value={summary.engaged} note={summary.count ? `${Math.round(100 * summary.engaged / summary.count)}% of ${isUsers ? "users" : "visitors"}` : "None yet"} />}
      <Stat tone="lavender" icon={Clock} label="Time on screen" value={duration(summary.total)} note={`${duration(summary.average)} on average`} />
      <Stat tone="peach" icon={Compass} label="Most studied" value={summary.topArea?.[0] ?? "—"} note={summary.topArea ? `${duration(summary.topArea[1])} in all` : "No pages yet"} />
      {isUsers && <Stat tone="butter" icon={Phone} label="Reachable" value={summary.reachable} note="With an email or mobile" />}
    </div>

    <div className={styles.controls}>
      <label className={styles.search}><Search size={15} aria-hidden="true" />
        <input type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder={isUsers ? "Search name, email, mobile, city or page" : "Search city, device, source or page"} aria-label="Search people" />
      </label>
      <div className={styles.chips} role="group" aria-label="Filter">
        {filters.map(item => <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)}>{item.label}</button>)}
      </div>
      {!half && <div className={styles.chips} role="group" aria-label="Sort">
        <button type="button" aria-pressed={sort === "engaged"} onClick={() => setSort("engaged")}>Most engaged</button>
        <button type="button" aria-pressed={sort === "recent"} onClick={() => setSort("recent")}>Latest</button>
      </div>}
      <button type="button" className={styles.refresh} onClick={() => refresh(true)} disabled={busy} aria-label="Refresh" title="Refresh"><RefreshCw size={15} aria-hidden="true" data-spin={busy || undefined} /></button>
    </div>
    <p className={styles.meta}>
      {half ? (half === "am" ? "Arrived 00:00–11:59 IST" : "Arrived 12:00–23:59 IST, so far") : "Since 00:00 IST"}{report ? ` · updated ${time(report.generatedAt)} · refreshes every minute` : ""} · bots and automated sessions excluded
      {!isUsers && " · anonymous visitors share no email or mobile; anyone who signs in or signs up is listed under Today's signed-in users"}
      {report?.capped && " · busy day: the list holds the 400 most recent people"}
    </p>

    {error && <p className={styles.error} role="alert">{error}</p>}
    {!report && !error && <div className={styles.grid} aria-busy="true">{Array.from({ length: 6 }, (_, i) => <div key={i} className={styles.skeleton} />)}</div>}
    {report && !list.length && <p className={styles.empty}>{people.length ? "Nobody matches this filter." : isUsers ? "No signed-in users yet today." : half === "am" ? "No visitors arrived this morning." : half === "pm" ? "No visitors have arrived since noon yet." : "No visitors yet today."}</p>}

    {half && report && list.length > 0 && <HalfCards groups={halves} now={report.generatedAt} />}

    {/* Everyone on one page, three cards a row, no pagination (user request 2026-12-11). Signed-in users get the same light
        colour cards as the AM and PM visitors, with their full name, email and mobile. */}
    {!half && isUsers && report && list.length > 0 && <div className={styles.cardWrap}><ol className={styles.cardGrid} aria-label="Signed-in users">
      {list.map((person, index) => <VisitorCard key={person.id} person={person} index={index} now={report.generatedAt} />)}
    </ol></div>}
    {!half && !isUsers && list.length > 0 && <ul className={styles.grid}>{list.map(person => <PersonCard key={person.id} person={person} max={max} />)}</ul>}
  </section>;
}

/** "9:30 AM": the arrival badge on each visitor card, IST. */
const shortClock = (iso: string) => new Date(iso).toLocaleTimeString("en-US", { timeZone: "Asia/Kolkata", hour: "numeric", minute: "2-digit" });

type HalfGroup = ReturnType<typeof halfGroups>[number];

/**
 * A half of today's visitors (user request 2026-12-11): two groups (more than 1 minute on screen, 1 minute or less),
 * each a grid of light colour cards, earliest arrival first, every detail in view: no accordion, no pages.
 */
function HalfCards({ groups, now }: { groups: HalfGroup[]; now: string }) {
  return <div className={styles.acc}>
    {groups.map(group => {
      const total = group.people.reduce((sum, person) => sum + person.engagedSeconds, 0);
      const first = group.people[0], last = group.people.at(-1);
      return <section key={group.id} className={styles.accGroup} data-group={group.id} aria-label={group.title}>
        <header className={styles.accHead}>
          <span className={styles.accIcon} aria-hidden="true">{group.id === "long" ? <Sparkles size={17} /> : <Timer size={17} />}</span>
          <span className={styles.accTitle}><b>{group.title}</b><small>{group.note} · earliest arrival first</small></span>
          <span className={styles.accStats}>
            <span><Clock size={12} aria-hidden="true" />{duration(total)} on screen</span>
            {first && last && <span><LogIn size={12} aria-hidden="true" />{first === last ? shortClock(first.firstSeen) : `${shortClock(first.firstSeen)} – ${shortClock(last.firstSeen)}`}</span>}
          </span>
          <span className={styles.accCount} aria-label={`${group.people.length} ${group.people.length === 1 ? "visitor" : "visitors"}`}>{group.people.length}</span>
        </header>
        <div className={styles.accPanel}>
          {group.people.length
            ? <ol className={styles.cardGrid} aria-label={group.title}>{group.people.map((person, index) => <VisitorCard key={person.id} person={person} index={index} now={now} />)}</ol>
            : <p className={styles.empty}>Nobody in this group yet.</p>}
        </div>
      </section>;
    })}
  </div>;
}

/**
 * One visitor as a light colour card (user request 2026-12-11): arrival time, who and where, how long they stayed, and
 * the full visit below it, all from today's visit records.
 */
function VisitorCard({ person, index, now }: { person: TodayPerson; index: number; now: string }) {
  const stillHere = Date.parse(now) - Date.parse(person.lastSeen) < STILL_HERE_MS;
  const place = [person.city, person.country].filter(Boolean).join(", ") || "Unknown place";
  const level = engagementLevel(person.engagedSeconds);
  const user = person.kind === "user";
  const joinedToday = user && /^new/.test(person.status);
  const shared = [person.name, person.email, person.phone].filter(Boolean).length;
  return <li className={styles.vRow} data-tone={index % 8} data-kind={person.kind}>
    <article className={styles.vCard}>
      <header className={styles.vSummary}>
        <span className={styles.vNo} aria-hidden="true">{user ? initials(person) : String(index + 1).padStart(2, "0")}</span>
        <span className={styles.vWho}>
          <b>{user ? person.name ?? person.email ?? "Signed-in user" : /^new/.test(person.status) ? "First-time visitor" : "Returning visitor"}</b>
          <small><MapPin size={11} aria-hidden="true" />{place}{person.device ? ` · ${person.device}` : ""}</small>
        </span>
        <time className={styles.vRail} dateTime={person.firstSeen}>{shortClock(person.firstSeen)}</time>
      </header>
      <div className={styles.vChips}>
        {user && <span data-kind="account"><UserRound size={12} aria-hidden="true" />{joinedToday ? "Signed up today" : "Signed in"}</span>}
        {user && person.plan && <span data-kind="plan">{person.plan}</span>}
        <span className={styles.visitLevel} data-tone={TONE_OF[level.tone]}>{level.label}</span>
        <span><BookOpen size={12} aria-hidden="true" />{person.pageCount} {person.pageCount === 1 ? "page" : "pages"}</span>
        {stillHere && <span data-kind="live"><i aria-hidden="true" />Live now</span>}
      </div>
      {/* Full name, email and mobile on every card (user requests 2026-12-11), each copyable. Signed-in people show their
          account details; anonymous visitors show whatever the visit record holds, and "Not shared" for the rest. */}
      {/* Show/hide panel (user request 2026-12-11): open by default when the card holds at least one of name, email or
          mobile, closed when it holds none. */}
      <details className={styles.vContactAcc} open={shared > 0} data-anonymous={shared > 0 ? undefined : ""}>
        <summary>
          <span><UserRound size={12} aria-hidden="true" />Full name, email and mobile</span>
          <b>{shared > 0 ? `${shared} of 3 on file` : "Not shared"}</b>
          <ChevronDown size={14} className={styles.vContactChevron} aria-hidden="true" />
        </summary>
      <dl className={styles.vContact} aria-label="Contact details" data-anonymous={user ? undefined : ""}>
        <div><dt><UserRound size={12} aria-hidden="true" />Full name</dt><dd>{person.name ?? <span className={styles.muted}>{user ? "No name on file" : "Not shared (anonymous visitor)"}</span>}</dd></div>
        <div><dt><Mail size={12} aria-hidden="true" />Email</dt><dd>{person.email ? <><a href={`mailto:${person.email}`}>{person.email}</a><CopyValue value={person.email} label="email" /></> : <span className={styles.muted}>{user ? "No email on file" : "Not shared"}</span>}</dd></div>
        <div><dt><Phone size={12} aria-hidden="true" />Mobile</dt><dd>{person.phone ? <><a href={`tel:${person.phone}`}>{person.phone}</a><CopyValue value={person.phone} label="mobile number" /></> : <span className={styles.muted}>{user ? "No mobile on file" : "Not shared"}</span>}</dd></div>
      </dl>
      </details>
      <div className={styles.vBody}><VisitDetails person={person} stillHere={stillHere} /></div>
    </article>
  </li>;
}

/**
 * The full visit (user request 2026-12-11): when they arrived and left (or that they are still here), how long they
 * stayed on screen and how long the visit spanned, where they came from and on what, and every section and page they
 * explored with the time spent on each. All from today's visit records, nothing estimated.
 */
function VisitDetails({ person, stillHere }: { person: TodayPerson; stillHere: boolean }) {
  const span = Math.max(0, Math.round((Date.parse(person.lastSeen) - Date.parse(person.firstSeen)) / 1000));
  const tech = [person.device, person.browser, person.os].filter(Boolean).join(" · ") || "Unknown device";
  const source = person.campaign ? `${person.referrer ?? "Campaign"} · ${person.campaign}` : person.referrer ?? "Direct / bookmark";
  const pages = [...person.pages].sort((a, b) => b.seconds - a.seconds);
  const areaTotal = person.areas.reduce((sum, area) => sum + area.seconds, 0) || 1;
  return <>
    <dl className={styles.visitTimes}>
      <div data-kind="stay"><dt><Clock size={12} aria-hidden="true" />Stay duration</dt><dd>{duration(person.engagedSeconds)}</dd><small>on screen{span > person.engagedSeconds + 60 ? ` · visit spanned ${duration(span)}` : ""}</small></div>
      <div data-kind="arrived"><dt><LogIn size={12} aria-hidden="true" />Arrived</dt><dd>{clock(person.firstSeen)}</dd><small>IST</small></div>
      <div data-kind="left"><dt><LogOut size={12} aria-hidden="true" />{stillHere ? "Status" : "Departed"}</dt><dd>{stillHere ? "Still on site" : clock(person.lastSeen)}</dd><small>{stillHere ? `last seen ${clock(person.lastSeen)}` : "IST, last activity"}</small></div>
    </dl>

    <ul className={styles.visitFacts} aria-label="Visit details">
      <li><MonitorSmartphone size={12} aria-hidden="true" />{tech}</li>
      <li><Globe size={12} aria-hidden="true" />{source}</li>
      <li><Eye size={12} aria-hidden="true" />{person.views} {person.views === 1 ? "page view" : "page views"} · {person.sessions} {person.sessions === 1 ? "visit" : "visits"}</li>
    </ul>

    {person.areas.length > 0 && <section className={styles.visitAreas} aria-label="Sections explored">
      <h5><Layers size={12} aria-hidden="true" />Sections explored</h5>
      <div className={styles.visitAreaBar} aria-hidden="true">{person.areas.map(area => <i key={area.area} style={{ flexGrow: Math.max(1, area.seconds / areaTotal * 100) }} />)}</div>
      <ul>{person.areas.map(area => <li key={area.area}><span>{area.area}</span><b>{duration(area.seconds)}</b></li>)}</ul>
    </section>}

    {person.pages.length === 0 ? <p className={styles.visitMore}>No tracked pages: signed in without opening one.</p> : <section className={styles.visitPages} aria-label="Pages and contents explored">
      {/* An accordion, closed by default (user request 2026-12-11): the heading and page count show, the list opens on click. */}
      <details className={styles.visitPagesAcc}>
      <summary><h5><BookOpen size={12} aria-hidden="true" />Pages and contents explored<b>{person.pageCount}</b></h5><ChevronDown size={15} className={styles.visitPagesChevron} aria-hidden="true" /></summary>
      <ol>{pages.map(page => <li key={page.path}>
        <div><span title={page.title}>{page.title || page.path}</span><small title={page.path}>{page.area} · {page.path}</small></div>
        <b>{duration(page.seconds)}</b>
        <small>{page.views} {page.views === 1 ? "view" : "views"}</small>
      </li>)}</ol>
      {person.pageCount > pages.length && <p className={styles.visitMore}>+{person.pageCount - pages.length} more {person.pageCount - pages.length === 1 ? "page" : "pages"} with less time</p>}
      </details>
    </section>}
  </>;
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
