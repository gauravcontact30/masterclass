"use client";
import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { BarChart3, CalendarClock, LineChart as LineIcon, MousePointerClick, Users } from "lucide-react";
import { periodSummary, type PeriodSummary, type StreamVisitor } from "@/lib/live-visits";
import { useStreamVisitors } from "./use-stream-visitors";
import { AdminLoading } from "./super-admin-feedback";
import { Segmented } from "./super-admin-segmented";

/** Hours per page of the hour-by-hour table (user request 2026-11-01: 8 rows a page, so 3 pages for 24 hours). */
import styles from "./super-admin-three-days.module.css";

// Recharts loads with this section only (as in super-admin-week.tsx), never with the console's first paint.
const HourlyCompare = dynamic(() => import("./super-admin-three-days-charts").then(module => module.HourlyCompare), { ssr: false, loading: () => <div className={styles.chartSkeleton} /> });
const Donut = dynamic(() => import("./super-admin-week-charts").then(module => module.Donut), { ssr: false, loading: () => <div className={styles.chartSkeleton} /> });

const DAY_MS = 86_400_000, IST_MS = 19_800_000;
/** 00:00 IST of the day containing ms. */
const istMidnight = (ms: number) => Math.floor((ms + IST_MS) / DAY_MS) * DAY_MS - IST_MS;
const hourLabel = (hour: number) => `${String(hour).padStart(2, "0")}:00`;
const dateLabel = (ms: number) => new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(new Date(ms + 12 * 3600_000));
const clock = (ms: number) => new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata" }).format(new Date(ms));
/** Time-of-day bands (IST), for the donuts. */
const BANDS: [string, number, number][] = [["Night 00–06", 0, 6], ["Morning 06–12", 6, 12], ["Afternoon 12–18", 12, 18], ["Evening 18–24", 18, 24]];

/** A change against a baseline: arrow, percentage, and "new" when the baseline was zero. */

type Day = { label: string; date: string; start: number; end: number; sum: PeriodSummary; partial: boolean };

/**
 * Overview → "Three days, hour by hour": the day before yesterday, yesterday and today (so far), each a full IST
 * calendar day, compared hour by hour. Counted from the Live visitor stream's visitors (lib/live-visits.ts
 * periodSummary), so every figure agrees with the command centre above: bots, automated browsers and visitors with a
 * minute or less on screen left out (lib/engaged-audience.ts), one person per account or linked device. Today is compared with yesterday *up to the same time*,
 * which is the only fair comparison while the day is still running.
 */
export function SuperAdminThreeDays({ feed }: Readonly<{ feed?: { everyone: StreamVisitor[] | null; now: number; capped: boolean } }> = {}) {
  // On the Overview the section counts from the page's own live feed (one read for every panel); alone, it reads its own.
  const own = useStreamVisitors(60_000, !feed, true);
  const stream = feed ?? own;
  const [metric, setMetric] = useState<"views" | "people">("views");
  const [mode, setMode] = useState<"lines" | "bars">("lines");
  const data = useMemo(() => {
    if (!stream.everyone) return null;
    // The server's clock (refreshed every minute), so the windows match the rows' stamps.
    const now = stream.now, today = istMidnight(now);
    const days: Day[] = [["Day before yesterday", today - 2 * DAY_MS], ["Yesterday", today - DAY_MS], ["Today", today]].map(([label, start]) => {
      const from = Number(start), end = from + DAY_MS;
      return { label: String(label), date: dateLabel(from), start: from, end, sum: periodSummary(stream.everyone!, from, end), partial: end > now };
    });
    return { now, today, days, nowHour: new Date(now + IST_MS).getUTCHours() };
  }, [stream]);

  // Hour by hour for the chart (the side-by-side table was removed, user request 2026-12-10).
  const hourRows = useMemo(() => data ? Array.from({ length: 24 }, (_, hour) => ({ index: hour, hour: hourLabel(hour), values: data.days.map((day, i) => i === 2 && hour > data.nowHour ? null : (metric === "views" ? day.sum.hours : day.sum.hourPeople)[hour]) })) : [], [data, metric]);
  if (!data) return <section className={styles.panel} aria-labelledby="three-days-title"><h2 id="three-days-title" className={styles.loadingTitle}>Three days, hour by hour</h2><AdminLoading>Reading the last three days of visits…</AdminLoading></section>;
  const { days, nowHour, now } = data;
  const [dby, yesterday, today] = days;
  const series = (day: Day) => metric === "views" ? day.sum.hours : day.sum.hourPeople;
  const unit = metric === "views" ? "page views" : "visitors";
  // Hours of today that have not started yet are null: unknown, not zero.
  const rows = hourRows;
  const totals = days.map(day => series(day).reduce((sum, value) => sum + value, 0));
  const bandSlices = (day: Day, i: number) => BANDS.map(([name, from, to]) => ({ name, value: series(day).slice(from, i === 2 ? Math.min(to, nowHour + 1) : to).reduce((sum, value) => sum + value, 0) }));

  return <section className={styles.panel} aria-labelledby="three-days-title">
    <header className={styles.head}>
      <span className={styles.mark} aria-hidden="true"><CalendarClock size={18} /></span>
      <div>
        <h2 id="three-days-title">Three days, hour by hour</h2>
        <p>{dby.date} · {yesterday.date} · {today.date} (today until {clock(now)} IST). Each day runs 00:00–24:00 IST. Counted like the Live visitor stream: people only, one per account or linked device.</p>
      </div>
    </header>
    {stream.capped && <p className={styles.notice} role="status">The visitor stream hit its 20,000-event limit, so these figures are a lower bound.</p>}

    {/* Each day's totals are on User activities (Daily visitors) and today's in Today at a glance: this section compares
        the three days hour by hour only (user request 2026-11-28). */}
    <article className={styles.card}>
      <div className={styles.cardHead}>
        <h3>Hourly {unit}, IST</h3>
        <div className={styles.toggles}>
          <Segmented label="Measure" value={metric} onChange={setMetric} options={[{ value: "views", label: "Page views", icon: MousePointerClick }, { value: "people", label: "Visitors", icon: Users }]} />
          <Segmented label="Chart style" value={mode} onChange={setMode} options={[{ value: "lines", label: "Lines", icon: LineIcon }, { value: "bars", label: "Bars", icon: BarChart3 }]} />
        </div>
      </div>
      <HourlyCompare rows={rows} labels={days.map(day => `${day.label} (${day.date})`)} mode={mode} unit={unit} nowHour={nowHour} />
      {metric === "people" && <small className={styles.footnote}>A visitor active in several hours counts in each of them, so the hours add up to more than the day&apos;s visitors.</small>}
    </article>

    <div className={styles.donuts}>
      <Donut title={`${unit[0].toUpperCase()}${unit.slice(1)}, by day`} unit={unit} center={metric === "views" ? "page views" : "visitor-days"} empty={`No ${unit} in these three days.`} data={days.map((day, i) => ({ name: `${day.label}${i === 2 ? " (so far)" : ""}`, value: totals[i] }))} />
      {days.map((day, i) => <Donut key={day.label} title={`${day.label}: time of day`} unit={unit} empty={`No ${unit} ${i === 2 ? "yet today" : "that day"}.`} data={bandSlices(day, i)} />)}
    </div>


  </section>;
}
