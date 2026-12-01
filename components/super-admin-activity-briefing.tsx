"use client";
import { useEffect, useState } from "react";
import { AlertTriangle, ArrowDownRight, ArrowUpRight, BookOpenText, CheckCircle2, Compass, Globe, Info, Megaphone, Minus, Radio, Sparkles } from "lucide-react";
import type { PeriodSummary } from "@/lib/live-visits";
import type { Count, VisitRow } from "@/lib/visitor-report";
import { CountryFlag } from "./country-flag";
import { countryName } from "./super-admin-audience";
import styles from "./super-admin-activity-briefing.module.css";

const number = (value: number | null | undefined) => value == null ? "—" : new Intl.NumberFormat("en-IN").format(value);
const share = (part: number, whole: number) => whole ? Math.round((part / whole) * 100) : null;
const minutes = (ms: number | null | undefined) => ms == null ? "—" : ms < 60_000 ? `${Math.round(ms / 1000)} s` : `${Math.floor(ms / 60_000)} m ${Math.round((ms % 60_000) / 1000)} s`;
const since = (ms: number) => ms < 60_000 ? `${Math.max(0, Math.round(ms / 1000))} s ago` : ms < 3_600_000 ? `${Math.round(ms / 60_000)} min ago` : ms < 86_400_000 ? `${Math.round(ms / 3_600_000)} h ago` : `${Math.round(ms / 86_400_000)} d ago`;
/** Percentage change from `before` to `now`; null when there is nothing to compare with. */
export function change(now: number, before: number | null | undefined): number | null {
  return before == null || before === 0 ? null : Math.round(((now - before) / before) * 100);
}

/** The time now, ticking every `everyMs`, so "how long ago" labels stay true between data reads. */
export function useNow(everyMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const timer = window.setInterval(() => setNow(Date.now()), everyMs); return () => window.clearInterval(timer); }, [everyMs]);
  return now;
}

/** "Live · updated 4 s ago · next refresh in 11 s": the page reads the visit stream every `refreshMs`. */
export function Freshness({ at, refreshMs }: { at: number; refreshMs: number }) {
  const now = useNow(1000);
  const age = Math.max(0, now - at);
  const next = Math.max(0, Math.ceil((refreshMs - (age % refreshMs)) / 1000));
  return <span className={styles.freshness} data-stale={age > refreshMs * 4 || undefined}>
    <span className={styles.pulse} aria-hidden="true" />
    <b>Live</b> updated {since(age)} <span className={styles.next}>· next refresh in {next} s</span>
  </span>;
}

type Signal = { tone: "good" | "warn" | "info"; text: string };
/** The few things worth acting on, most important first, worked out from this window's figures. */
export function signals({ sum, prev, visits, groups }: { sum: PeriodSummary; prev: PeriodSummary | null; visits: VisitRow[]; groups: { newPeople: number; newSignedUp: number } }): Signal[] {
  const out: (Signal & { rank: number })[] = [];
  const trend = change(sum.people, prev?.people);
  if (trend != null && trend <= -15) out.push({ tone: "warn", rank: 1, text: `Engaged visitors are down ${Math.abs(trend)}% on the previous period (${number(prev!.people)} → ${number(sum.people)}).` });
  if (trend != null && trend >= 15) out.push({ tone: "good", rank: 2, text: `Engaged visitors are up ${trend}% on the previous period (${number(prev!.people)} → ${number(sum.people)}).` });
  if (sum.bounceRate != null && sum.bounceRate >= 60) out.push({ tone: "warn", rank: 3, text: `${sum.bounceRate}% of visits opened only one page: give the top entry pages clearer next steps.` });
  else if (sum.bounceRate != null && sum.bounceRate <= 35 && sum.sessions >= 5) out.push({ tone: "good", rank: 6, text: `Only ${sum.bounceRate}% of visits ended after one page: visitors are exploring.` });
  const live = visits.filter(visit => visit.open).length;
  if (live) out.push({ tone: "info", rank: 4, text: `${number(live)} ${live === 1 ? "visit is" : "visits are"} still in progress right now.` });
  if (groups.newPeople) {
    const rate = share(groups.newSignedUp, groups.newPeople)!;
    out.push(rate >= 10
      ? { tone: "good", rank: 5, text: `${number(groups.newSignedUp)} of ${number(groups.newPeople)} new visitors signed up (${rate}%).` }
      : { tone: groups.newPeople >= 10 ? "warn" : "info", rank: 7, text: `${number(groups.newSignedUp)} of ${number(groups.newPeople)} new visitors signed up (${rate}%): the sign-up prompt is worth a look.` });
  }
  const slow = sum.pages.find(page => page.people >= 3 && page.avgReadMs != null && page.avgReadMs < 15_000);
  if (slow) out.push({ tone: "warn", rank: 8, text: `${slow.title || slow.path} is read for ${minutes(slow.avgReadMs)} on average by ${number(slow.people)} visitors: check it answers what they came for.` });
  if (!out.length) out.push({ tone: "info", rank: 9, text: "Nothing unusual in this window." });
  return out.sort((a, b) => a.rank - b.rank).slice(0, 4).map(({ tone, text }) => ({ tone, text }));
}

/**
 * The top of User activities (user request 2026-12-01): the most important facts first. One headline with the change
 * against the previous period of the same length, the top source, entry page, country and most-read page, the signals
 * worth acting on, and the latest visits as they happen. Everything is counted from the same engaged visitors as the
 * rest of the page.
 */
export function ActivityBriefing({ sum, prev, windowLabel, sources, landings, countries, visits, groups, onOpen }: {
  sum: PeriodSummary; prev: PeriodSummary | null; windowLabel: string;
  sources: Count[]; landings: Count[]; countries: Count[]; visits: VisitRow[];
  groups: { newPeople: number; newSignedUp: number; returningPeople: number };
  onOpen: (key: string, label: string) => void;
}) {
  const now = useNow(15_000);
  const trend = change(sum.people, prev?.people);
  const Trend = trend == null || trend === 0 ? Minus : trend > 0 ? ArrowUpRight : ArrowDownRight;
  const topPage = sum.pages[0];
  const country = countries.find(c => c.key !== "Unknown");
  const tiles = [
    { icon: Megaphone, label: "Top source", value: sources[0]?.label ?? "—", note: sources[0] ? `${number(sources[0].visits)} visits · ${share(sources[0].visits, sum.sessions) ?? "—"}% of all` : "No visits yet" },
    { icon: Compass, label: "Top entry page", value: landings[0]?.label ?? "—", note: landings[0] ? `${number(landings[0].people)} visitors started here` : "No visits yet", mono: true },
    { icon: Globe, label: "Top country", value: country ? countryName(country.key) || country.key : "—", note: country ? `${number(country.people)} visitors · ${share(country.people, sum.people) ?? "—"}%` : "Not resolved yet", flag: country?.key },
    { icon: BookOpenText, label: "Most-read page", value: topPage ? topPage.title || topPage.path : "—", note: topPage ? `${number(topPage.people)} readers · ${minutes(topPage.avgReadMs)} avg read` : "No pages read yet" },
  ];
  const latest = visits.slice(0, 6);
  return <section className={styles.briefing} id="ac-briefing" aria-labelledby="ac-briefing-title">
    <div className={styles.headline}>
      <p className={styles.kicker}><Sparkles size={14} aria-hidden="true" />At a glance · {windowLabel}</p>
      <h2 id="ac-briefing-title"><span className={styles.big}>{number(sum.people)}</span> engaged visitors
        {trend != null && <span className={styles.trend} data-dir={trend > 0 ? "up" : trend < 0 ? "down" : "flat"}><Trend size={15} aria-hidden="true" />{trend > 0 ? "+" : ""}{trend}%</span>}</h2>
      <p className={styles.sentence}>{prev ? <>Against {number(prev.people)} in the previous period of the same length. </> : <>No earlier period of the same length is on record yet. </>}
        {number(sum.sessions)} visits and {number(sum.views)} page views; {share(sum.signedIn, sum.people) ?? 0}% were signed in.</p>
      <dl className={styles.mini}>
        <div><dt>New</dt><dd>{number(groups.newPeople)}</dd></div>
        <div><dt>Returning</dt><dd>{number(groups.returningPeople)}</dd></div>
        <div><dt>Pages / visit</dt><dd>{sum.pagesPerSession ?? "—"}</dd></div>
        <div><dt>Avg. visit</dt><dd>{minutes(sum.avgStayMs)}</dd></div>
        <div><dt>Bounce</dt><dd>{sum.bounceRate == null ? "—" : `${sum.bounceRate}%`}</dd></div>
      </dl>
    </div>

    <div className={styles.tiles}>{tiles.map(({ icon: Icon, label, value, note, mono, flag }) => <div key={label} className={styles.tile}>
      <span className={styles.tileLabel}><Icon size={14} aria-hidden="true" />{label}</span>
      <b className={mono ? styles.mono : undefined} title={value}>{flag && <CountryFlag code={flag} size={16} />}{value}</b>
      <small>{note}</small>
    </div>)}</div>

    <div className={styles.lower}>
      <div className={styles.panel}>
        <h3><AlertTriangle size={15} aria-hidden="true" />Worth your attention</h3>
        <ul className={styles.signals}>{signals({ sum, prev, visits, groups }).map(signal => <li key={signal.text} data-tone={signal.tone}>
          {signal.tone === "good" ? <CheckCircle2 size={15} aria-hidden="true" /> : signal.tone === "warn" ? <AlertTriangle size={15} aria-hidden="true" /> : <Info size={15} aria-hidden="true" />}<span>{signal.text}</span>
        </li>)}</ul>
      </div>
      <div className={styles.panel}>
        <h3><Radio size={15} aria-hidden="true" />Latest visits</h3>
        {latest.length ? <ol className={styles.feed}>{latest.map(visit => <li key={visit.key} data-open={visit.open || undefined}>
          <span className={styles.dot} aria-hidden="true" />
          <div>
            <p><button type="button" onClick={() => onOpen(visit.timelineKey, visit.who)}>{visit.who}</button>
              <span className={styles.when}>{visit.open ? "on the site now" : since(Math.max(0, now - visit.end))}</span></p>
            <p className={styles.path}>{visit.entry}{visit.exit && visit.exit !== visit.entry ? ` → ${visit.exit}` : ""}</p>
            <small>{number(visit.views)} {visit.views === 1 ? "page" : "pages"} · {minutes(visit.readingMs)} read · {visit.source}{visit.place ? ` · ${visit.place}` : ""}</small>
          </div>
        </li>)}</ol> : <p className={styles.empty}>No visits in this window yet.</p>}
      </div>
    </div>
  </section>;
}
