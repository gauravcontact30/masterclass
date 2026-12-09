"use client";
import { Bar, BarChart, CartesianGrid, Cell, LabelList, Legend, Line, LineChart, ReferenceLine, Tooltip, XAxis, YAxis } from "recharts";

/*
 * Charts of Overview → "Engaged visitors, three days" (Recharts, loaded with that section only). Day colours are the
 * console's categorical slots in fixed order (components/super-admin-week-charts.tsx SERIES, validated): today slot 1,
 * yesterday slot 2, the day before slot 3. Two sit under 3:1 contrast, so peaks are labelled and every figure is also
 * in the comparison table.
 */
export const DAY_COLOURS = { today: "#2a78d6", yesterday: "#eb6834", dby: "#1baf7a" } as const;
const MUTED = "#73726c", GRID = "#ebe9e1", INK = "#3d3d3a";
const hour = (h: number) => `${String(h).padStart(2, "0")}:00`;

/** One day's engaged visitors per IST hour: its own chart, the peak hour labelled, later hours of today left blank. */
export function DayHoursChart({ hours, colour, nowHour, peak }: Readonly<{ hours: number[]; colour: string; nowHour: number | null; peak: number | null }>) {
  const data = hours.map((people, h) => ({ hour: hour(h), people: nowHour != null && h > nowHour ? null : people, peak: h === peak && people > 0 ? people : null }));
  return <BarChart responsive style={{ width: "100%", height: 150 }} data={data} margin={{ top: 18, right: 4, bottom: 0, left: -18 }} barCategoryGap={2} accessibilityLayer>
    <CartesianGrid vertical={false} stroke={GRID} />
    <XAxis dataKey="hour" tick={{ fill: MUTED, fontSize: 10 }} tickLine={false} axisLine={{ stroke: GRID }} interval={5} />
    <YAxis allowDecimals={false} tick={{ fill: MUTED, fontSize: 10 }} tickLine={false} axisLine={false} width={34} />
    <Tooltip cursor={{ fill: "rgba(20,20,19,.05)" }} formatter={value => [value == null ? "not yet" : `${Number(value).toLocaleString("en-IN")} engaged visitors`, ""]} separator="" labelFormatter={label => `${label} IST`} />
    <Bar dataKey="people" radius={[4, 4, 0, 0]} isAnimationActive={false}>
      {data.map(row => <Cell key={row.hour} fill={colour} fillOpacity={row.peak ? 1 : 0.72} />)}
      <LabelList dataKey="peak" position="top" style={{ fill: INK, fontSize: 11, fontWeight: 600 }} />
    </Bar>
  </BarChart>;
}

/** The three days hour by hour on one axis: the shape of each day side by side. Today stops at the current hour. */
export function HoursCompareChart({ series, nowHour }: Readonly<{ series: { name: string; colour: string; hours: (number | null)[] }[]; nowHour: number }>) {
  const data = Array.from({ length: 24 }, (_, h) => Object.fromEntries([["hour", hour(h)], ...series.map((s, i) => [`s${i}`, s.hours[h]])]));
  return <LineChart responsive style={{ width: "100%", height: 280 }} data={data} margin={{ top: 22, right: 14, bottom: 4, left: -8 }} accessibilityLayer>
    <CartesianGrid vertical={false} stroke={GRID} />
    <XAxis dataKey="hour" tick={{ fill: MUTED, fontSize: 11 }} tickLine={false} axisLine={{ stroke: GRID }} interval={2} />
    <YAxis allowDecimals={false} tick={{ fill: MUTED, fontSize: 11 }} tickLine={false} axisLine={false} width={40} />
    <ReferenceLine x={hour(nowHour)} stroke={MUTED} strokeDasharray="4 4" label={{ value: "now", fill: MUTED, fontSize: 11, position: "top" }} />
    <Tooltip formatter={(value, name) => [value == null ? "not yet" : `${Number(value).toLocaleString("en-IN")} visitors`, series[Number(String(name).slice(1))]?.name ?? String(name)]} labelFormatter={label => `${label} IST`} />
    <Legend formatter={(value: string) => series[Number(value.slice(1))]?.name ?? value} wrapperStyle={{ fontSize: 12, color: INK }} />
    {series.map((s, i) => <Line key={s.name} type="monotone" dataKey={`s${i}`} stroke={s.colour} strokeWidth={2} dot={{ r: 3, strokeWidth: 2, stroke: "#fff", fill: s.colour }} activeDot={{ r: 5 }} connectNulls={false} isAnimationActive={false} />)}
  </LineChart>;
}
