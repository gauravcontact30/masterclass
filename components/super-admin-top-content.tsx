"use client";
import { Fragment, useMemo, useState } from "react";
import { AlertTriangle, BookOpenText, ChevronDown, Clock, Eye, Laptop, Smartphone, Tablet, Trophy, UserRound, Users } from "lucide-react";
import { Flag, countryName } from "./super-admin-audience";
import type { StreamVisitor } from "@/lib/live-visits";
import { topLearningContent, type ContentReader } from "@/lib/top-content";
import { useListControls } from "./super-admin-list-controls";
import styles from "./super-admin-top-content.module.css";

/*
 * Overview → "Most visited learning content", Rank 1 to Rank 10 (user request 2026-11-28; lib/top-content.ts). It reads
 * the Overview's own visitors (`everyone`), so its people are exactly the ones the rest of the page counts: real
 * visitors only. Each rank opens to show who read it, in plain words: a signed-in learner's email, otherwise
 * "Guest from <city, country>", with their device, reading time and when they last read it.
 */
const n = (value: number) => new Intl.NumberFormat("en-IN").format(value);
const spent = (ms: number) => { const s = Math.round(ms / 1000); return s < 60 ? `${s}s` : s < 3600 ? `${Math.floor(s / 60)}m ${s % 60}s` : `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m`; };
const when = (at: number, now: number) => { const s = Math.max(0, (now - at) / 1000); return s < 60 ? "just now" : s < 3600 ? `${Math.round(s / 60)}m ago` : s < 86400 ? `${Math.round(s / 3600)}h ago` : `${Math.round(s / 86400)}d ago`; };
const plural = (count: number, one: string, many = `${one}s`) => `${n(count)} ${count === 1 ? one : many}`;
const READERS_SHOWN = 25;

function DeviceIcon({ device }: { device: string | null }) {
  const d = (device ?? "").toLowerCase();
  const Icon = d.includes("mobile") || d.includes("phone") ? Smartphone : d.includes("tablet") ? Tablet : Laptop;
  return <Icon size={13} aria-label={device ?? "Unknown device"} />;
}
function readerName(r: ContentReader) {
  if (r.email) return r.email;
  const place = [r.city, r.country ? countryName(r.country) : null].filter(Boolean).join(", ");
  return `${r.firstTime ? "New guest" : "Guest"}${place ? ` from ${place}` : ""}`;
}

export function SuperAdminTopContent({ everyone, dayStart, now, days, exact }: { everyone: StreamVisitor[]; dayStart: number; now: number; days: number; exact: boolean }) {
  const [span, setSpan] = useState<"today" | "all">("today");
  const [open, setOpen] = useState<string | null>(null);
  const from = span === "today" ? dayStart : now - days * 86_400_000;
  // Every learning page, ranked, 10 a page with search and filters (user request 2026-12-02); it used to stop at ten.
  const top = useMemo(() => topLearningContent(everyone, from, Infinity, Infinity), [everyone, from]);
  const list = useListControls(top.rows, {
    noun: "learning pages", placeholder: "Search page title, path or reader…",
    search: r => `${r.title} ${r.path} ${r.category} ${r.readers.map(reader => `${reader.email ?? ""} ${reader.city ?? ""} ${reader.country ? countryName(reader.country) : ""}`).join(" ")}`,
    filters: [
      { id: "category", label: "Kind", value: r => r.category },
      { id: "readers", label: "Readers", value: r => r.signedIn && r.guests ? "Learners and guests" : r.signedIn ? "Signed-in learners only" : "Guests only", order: ["Learners and guests", "Signed-in learners only", "Guests only"] },
      { id: "new", label: "First-timers", value: r => r.firstTime ? "Read by first-time visitors" : "No first-time visitors", order: ["Read by first-time visitors", "No first-time visitors"] },
    ],
  });
  const leader = top.rows[0]?.visitors ?? 0;
  const label = span === "today" ? "today (since 00:00 IST)" : `in the last ${plural(days, "day")}`;

  return <section className={styles.wrap} data-tone="butter" aria-label="Most visited learning content">
    <div className={styles.bar}>
      <p className={styles.summary}>
        {top.readers
          ? <><b>{plural(top.readers, "real visitor")}</b> read learning content {label}, out of <b>{n(top.visitors)}</b> on the site. They opened <b>{plural(top.pages, "learning page")}</b>, ranked below by the people who opened each.</>
          : <>No real visitor has opened a learning page {label} yet.</>}
      </p>
      <div className={styles.toggle} role="group" aria-label="Window">
        <button type="button" aria-pressed={span === "today"} onClick={() => { setSpan("today"); setOpen(null); }}>Today</button>
        <button type="button" aria-pressed={span === "all"} onClick={() => { setSpan("all"); setOpen(null); }}>Last {plural(days, "day")}</button>
      </div>
    </div>
    {!exact && <p className={styles.partial}><AlertTriangle size={14} aria-hidden="true" />The visitor stream has not finished loading the whole window, so this ranking may still change. It settles once the stream is complete.</p>}

    {list.controls}
    {list.shown.length > 0 && <ol className={styles.list}>
      {list.shown.map(row => { const expanded = open === row.path;
        return <li key={row.path} className={styles.item} data-rank={row.rank <= 3 ? row.rank : undefined}>
          <button type="button" className={styles.row} aria-expanded={expanded} onClick={() => setOpen(expanded ? null : row.path)}>
            <span className={styles.rank} aria-label={`Rank ${row.rank}`}>{row.rank <= 3 ? <Trophy size={14} aria-hidden="true" /> : null}{row.rank}</span>
            <span className={styles.what}>
              <b>{row.title}</b>
              <small><span className={styles.cat}>{row.category}</span><code>{row.path}</code></small>
              <span className={styles.meter} aria-hidden="true"><span style={{ width: `${leader ? Math.max(4, (row.visitors / leader) * 100) : 0}%` }} /></span>
            </span>
            <span className={styles.figures}>
              <span title="Distinct real visitors"><Users size={13} aria-hidden="true" /><b>{n(row.visitors)}</b> {row.visitors === 1 ? "visitor" : "visitors"}</span>
              <span title="Times the page was opened"><Eye size={13} aria-hidden="true" />{plural(row.views, "view")}</span>
              <span title="Average on-screen time per visitor"><Clock size={13} aria-hidden="true" />{row.avgReadingMs == null ? "—" : `${spent(row.avgReadingMs)} each`}</span>
              <span className={styles.split}>{n(row.signedIn)} signed in · {n(row.guests)} {row.guests === 1 ? "guest" : "guests"}</span>
            </span>
            <ChevronDown size={16} className={styles.chev} aria-hidden="true" />
          </button>
          {expanded && <div className={styles.detail}>
            <p className={styles.detailHead}><BookOpenText size={14} aria-hidden="true" />
              {Math.round(row.share * 100)}% of the people who read learning content {label} opened this page, for <b>{spent(row.readingMs)}</b> on screen in all.
              {row.firstTime > 0 && <> {plural(row.firstTime, "of them was a first-time visitor", "of them were first-time visitors")}.</>}
            </p>
            <table className={styles.readers}>
              <thead><tr><th scope="col">Who</th><th scope="col">From</th><th scope="col">Device</th><th scope="col">Reading</th><th scope="col">Opened</th><th scope="col">Last read</th></tr></thead>
              <tbody>{row.readers.slice(0, READERS_SHOWN).map(r => <Fragment key={r.key}><tr>
                <td><span className={styles.who}><UserRound size={13} aria-hidden="true" />{readerName(r)}{r.signedIn ? <em className={styles.badge}>Signed in</em> : r.firstTime ? <em className={styles.badgeNew}>First visit</em> : null}</span></td>
                <td>{r.country ? <span className={styles.place}><Flag code={r.country} />{[r.city, countryName(r.country)].filter(Boolean).join(", ")}</span> : "—"}</td>
                <td><span className={styles.place}><DeviceIcon device={r.device} />{r.device ?? "—"}</span></td>
                <td>{r.readingMs ? spent(r.readingMs) : "under a second"}</td>
                <td>{plural(r.views, "time")}</td>
                <td>{when(r.lastAt, now)}</td>
              </tr></Fragment>)}</tbody>
            </table>
            {row.readers.length > READERS_SHOWN && <p className={styles.more}>And {plural(row.readers.length - READERS_SHOWN, "more visitor")}; the Visitor stream below has each one&apos;s full trail.</p>}
          </div>}
        </li>; })}
    </ol>}
    {list.pager}
    <p className={styles.note}>Counted from the same real visitors as the rest of the Overview: crawlers, automated browsers, this site&apos;s own machines and anyone with a minute or less on screen are left out, and one person is one visitor however many times they open a page. Learning content means every content page; the home page, sign-in, plans, legal pages, settings and a learner&apos;s own notes are not ranked. Visits are kept for {plural(days, "day")}, so that is the longest window.</p>
  </section>;
}
