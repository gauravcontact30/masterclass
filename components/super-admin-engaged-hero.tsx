"use client";
import { BookOpenText, Clock, Crown, Filter, Globe2, Megaphone, ShieldCheck, Timer, UserCheck, Users } from "lucide-react";
import { DEPTH_BANDS, type EngagedAudience } from "@/lib/engaged-audience";
import { countryName } from "./super-admin-audience";
import { CountryFlag } from "./country-flag";
import styles from "./super-admin-engaged-hero.module.css";

const n = (value: number) => new Intl.NumberFormat("en-IN").format(value);
const time = (ms: number | null) => {
  if (ms == null) return "—";
  const s = Math.round(ms / 1000);
  return s < 3600 ? `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, "0")}s` : `${Math.floor(s / 3600)}h ${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}m`;
};
const share = (part: number, whole: number) => whole ? Math.round((part / whole) * 100) : 0;

/**
 * The engaged-audience banner at the top of the Overview and User activities (user request 2026-11-30): how many real
 * visitors spent more than a minute on screen in the period, how deep they went, and how many short visits were left
 * out. Every figure comes from lib/engaged-audience.ts over the same visitors the rest of the page counts.
 * `live` shows the "on the site now" pill (the Overview); the reporting window omits it.
 */
export function EngagedHero({ data, windowLabel, live = false, loading = false }: Readonly<{ data: EngagedAudience | null; windowLabel: string; live?: boolean; loading?: boolean }>) {
  if (!data) return <section className={styles.hero} aria-busy="true" aria-label="Engaged audience"><p className={styles.wait}>{loading ? "Counting engaged visitors from your Supabase visit records…" : "Engaged-visitor figures are unavailable until the full visitor records load."}</p></section>;
  const ratio = share(data.engaged, data.realVisitors);
  const R = 46, C = 2 * Math.PI * R;
  const steps = [
    { icon: Users, label: "Real visitors", sub: "bots and visits under 10 s excluded", value: data.realVisitors },
    { icon: Timer, label: "Engaged > 1 min", sub: "shown on this page", value: data.engaged, key: true },
    { icon: BookOpenText, label: "Deep readers", sub: "10 minutes or more on screen", value: data.deepReaders },
    { icon: UserCheck, label: "Signed in", sub: "engaged and using an account", value: data.signedIn },
  ];
  const widest = Math.max(1, data.realVisitors);

  return <section className={styles.hero} aria-label="Engaged audience">
    <div className={styles.lead}>
      <p className={styles.eyebrow}><Filter size={13} aria-hidden="true" />Engaged visitors only · more than 1 minute on screen</p>
      <div className={styles.headline}>
        <svg className={styles.ring} viewBox="0 0 120 120" role="img" aria-label={`${ratio}% of real visitors were engaged`}>
          <circle cx="60" cy="60" r={R} className={styles.ringTrack} />
          <circle cx="60" cy="60" r={R} className={styles.ringValue} strokeDasharray={`${(ratio / 100) * C} ${C}`} transform="rotate(-90 60 60)" />
          <text x="60" y="57" textAnchor="middle" className={styles.ringPct}>{ratio}%</text>
          <text x="60" y="76" textAnchor="middle" className={styles.ringNote}>engaged</text>
        </svg>
        <div>
          <strong className={styles.big}>{n(data.engaged)}</strong>
          <span className={styles.bigLabel}>engaged {data.engaged === 1 ? "visitor" : "visitors"} · {windowLabel}</span>
          <span className={styles.bigSub}>{n(data.newVisitors)} new · {n(data.signedIn)} signed in · {time(data.totalEngagedMs)} on screen in total</span>
        </div>
      </div>
      {live && <p className={styles.live} data-on={data.liveNow > 0 || undefined}>
        <span className={styles.pulse} aria-hidden="true" />
        {data.liveNow ? <><b>{n(data.liveNow)}</b> engaged {data.liveNow === 1 ? "visitor is" : "visitors are"} on the site now{data.liveSignedIn ? ` · ${n(data.liveSignedIn)} signed in` : ""}</> : "No engaged visitor has a page open right now"}
      </p>}
    </div>

    <ol className={styles.funnel} aria-label="From real visitors to signed-in learners">
      {steps.map(step => <li key={step.label} data-key={step.key || undefined}>
        <span className={styles.stepIcon} aria-hidden="true"><step.icon size={15} /></span>
        <span className={styles.stepText}><b>{step.label}</b><small>{step.sub}</small></span>
        <span className={styles.stepValue}>{n(step.value)}<small>{step === steps[0] ? "100%" : `${share(step.value, data.realVisitors)}%`}</small></span>
        <span className={styles.stepBar} aria-hidden="true"><i style={{ width: `${(step.value / widest) * 100}%` }} /></span>
      </li>)}
    </ol>

    <div className={styles.depth}>
      <p className={styles.blockTitle}><Clock size={13} aria-hidden="true" />How long engaged visitors stayed on screen</p>
      <div className={styles.depthBar} role="img" aria-label={data.bands.map(b => `${b.label}: ${b.people}`).join(", ")}>
        {data.engaged ? data.bands.filter(b => b.people).map(b => <span key={b.id} data-band={b.id} style={{ flexGrow: b.people }} title={`${b.label}: ${b.people}`}>{share(b.people, data.engaged) >= 12 ? `${share(b.people, data.engaged)}%` : ""}</span>) : <span data-band="empty" />}
      </div>
      <ul className={styles.legend}>
        {DEPTH_BANDS.map(band => { const b = data.bands.find(x => x.id === band.id)!; return <li key={band.id}><i data-band={band.id} aria-hidden="true" />{band.label}<b>{n(b.people)}</b></li>; })}
      </ul>
    </div>

    <dl className={styles.facts}>
      <div><dt><Timer size={13} aria-hidden="true" />Average on screen</dt><dd>{time(data.avgEngagedMs)}</dd><small>median {time(data.medianEngagedMs)}</small></div>
      <div><dt><Globe2 size={13} aria-hidden="true" />Top country</dt><dd>{data.topCountry ? <><CountryFlag code={data.topCountry.code} size={16} />{countryName(data.topCountry.code) || data.topCountry.code}</> : "—"}</dd><small>{data.topCountry ? `${n(data.topCountry.people)} engaged` : "not resolved yet"}</small></div>
      <div><dt><Megaphone size={13} aria-hidden="true" />Top source</dt><dd>{data.topSource?.name ?? "—"}</dd><small>{data.topSource ? `${n(data.topSource.people)} engaged` : "no visits yet"}</small></div>
      <div><dt><Crown size={13} aria-hidden="true" />Most engaged</dt><dd title={data.leader?.who}>{data.leader?.who ?? "—"}</dd><small>{data.leader ? `${time(data.leader.ms)} on screen${data.leader.signedIn ? " · signed in" : ""}` : "nobody yet"}</small></div>
    </dl>

    <p className={styles.note}><ShieldCheck size={14} aria-hidden="true" /><span>{data.shortVisits
      ? <><b>{n(data.shortVisits)}</b> real {data.shortVisits === 1 ? "visitor" : "visitors"} stayed one minute or less {windowLabel} and {data.shortVisits === 1 ? "is" : "are"} left out of every figure on this page. </>
      : "No short visits to leave out in this period. "}
      Time on screen is measured by the page beacon and heartbeats, counted across all of a visitor&apos;s visits on record; hidden tabs do not count.</span></p>
  </section>;
}
