"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Crown, Download, ListPlus, LogIn, RefreshCw, Search, Send, UserPlus, Users } from "lucide-react";
import { AUDIENCE_PORTALS, istDate, type AudienceKind, type AudiencePlan, type AudiencePortal, type AudienceQuery, type AudienceReport, type Recipient } from "@/lib/mail-play";
import { dayLabel, errorText, longDate, mailFetch } from "@/lib/mail-play-client";
import styles from "./super-admin-mail-play.module.css";

const DAY = 86_400_000;
const PRESETS = [
  { id: "today", label: "Today", range: () => [istDate(), istDate()] },
  { id: "yesterday", label: "Yesterday", range: () => [istDate(Date.now() - DAY), istDate(Date.now() - DAY)] },
  { id: "7", label: "Last 7 days", range: () => [istDate(Date.now() - 6 * DAY), istDate()] },
  { id: "30", label: "Last 30 days", range: () => [istDate(Date.now() - 29 * DAY), istDate()] },
  { id: "90", label: "Last 90 days", range: () => [istDate(Date.now() - 89 * DAY), istDate()] },
] as const;
const KINDS: { value: AudienceKind; label: string; icon: typeof Users }[] = [
  { value: "both", label: "Sign-ups & sign-ins", icon: Users }, { value: "signup", label: "Sign-ups", icon: UserPlus }, { value: "signin", label: "Sign-ins", icon: LogIn },
];

const PLANS: { value: AudiencePlan; label: string }[] = [{ value: "all", label: "Any plan" }, { value: "members", label: "Members" }, { value: "free", label: "Free & trial" }];
const PORTAL_SHORT: Record<string, string> = { tech: "Tech", exams: "Exams", boards: "Boards", competitive: "Govt.", ielts: "IELTS" };

const csvCell = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;

/**
 * Who signed up and/or signed in, today or on each day of a window (India time), with their contact details. As a page
 * it composes to the selection; inside the composer (`onAdd`) it adds the selection to the recipients.
 */
export function MailAudience({ onCompose, onAdd, onSaveList, compact = false }: { onCompose?: (people: Recipient[], query: AudienceQuery) => void; onAdd?: (people: Recipient[], query: AudienceQuery) => void; onSaveList?: (people: Recipient[]) => void; compact?: boolean }) {
  const [kind, setKind] = useState<AudienceKind>("both");
  const [portal, setPortal] = useState<AudiencePortal>("all");
  const [plan, setPlan] = useState<AudiencePlan>("all");
  const [preset, setPreset] = useState<string>("today");
  const [[from, to], setRange] = useState<[string, string]>(() => [istDate(), istDate()]);
  const [report, setReport] = useState<AudienceReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [day, setDay] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<Set<string>>(new Set());

  const load = useCallback(async (signal?: AbortSignal) => {
    setBusy(true); setError("");
    try {
      const next = await mailFetch<AudienceReport>(`/api/super-admin/mail-play/audience?kind=${kind}&from=${from}&to=${to}&portal=${portal}&plan=${plan}`, { signal });
      // Unsubscribed people are listed but never picked: sends would skip them anyway.
      setReport(next); setPicked(new Set(next.people.filter(person => !person.suppressed).map(person => person.email))); setDay(null);
    } catch (failure) { if (!signal?.aborted) setError(errorText(failure)); }
    finally { if (!signal?.aborted) setBusy(false); }
  }, [kind, from, to, portal, plan]);
  useEffect(() => { const controller = new AbortController(); queueMicrotask(() => { if (!controller.signal.aborted) void load(controller.signal); }); return () => controller.abort(); }, [load]);

  const shown = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (report?.people ?? []).filter(person => (!day || person.days.includes(day)) && (!term || person.email.includes(term) || person.name?.toLowerCase().includes(term) || person.phone?.includes(term)));
  }, [report, day, search]);
  const selected = (report?.people ?? []).filter(person => picked.has(person.email));
  const allShownPicked = shown.length > 0 && shown.every(person => picked.has(person.email));
  const toggle = (email: string) => setPicked(current => { const next = new Set(current); if (next.has(email)) next.delete(email); else next.add(email); return next; });
  const toggleShown = () => setPicked(current => { const next = new Set(current); for (const person of shown) if (allShownPicked) next.delete(person.email); else next.add(person.email); return next; });
  const pickDay = (date: string) => { setDay(current => current === date ? null : date); setPicked(new Set((report?.people ?? []).filter(person => person.days.includes(date) && !person.suppressed).map(person => person.email))); };
  const recipients = selected.map(person => ({ email: person.email, name: person.name }));
  const query: AudienceQuery = { kind, from, to, portal, plan };

  function exportCsv() {
    const rows = [["Name", "Email", "Phone", "Portals", "Member", "Unsubscribed", "Signed up", "Last sign-in", "Sign-ins in window", "Active days"], ...shown.map(person => [person.name, person.email, person.phone, person.portals.join(" "), person.member ? "yes" : "no", person.suppressed ? "yes" : "no", person.signedUpAt, person.lastSignInAt, person.signins, person.days.join(" ")])];
    const url = URL.createObjectURL(new Blob([rows.map(row => row.map(csvCell).join(",")).join("\n")], { type: "text/csv" }));
    const link = Object.assign(document.createElement("a"), { href: url, download: `mail-audience-${kind}-${from}_${to}.csv` });
    link.click(); URL.revokeObjectURL(url);
  }

  const totals = report?.days.reduce((sum, item) => ({ signups: sum.signups + item.signups, signins: sum.signins + item.signins }), { signups: 0, signins: 0 });
  return <section className={styles.audience} aria-label="Audience: sign-ups and sign-ins">
    <div className={styles.audienceBar}>
      <div className={styles.chips} role="group" aria-label="Who">
        {KINDS.map(({ value, label, icon: Icon }) => <button key={value} type="button" className={styles.chip} aria-pressed={kind === value} onClick={() => setKind(value)}><Icon size={14} aria-hidden="true" />{label}</button>)}
      </div>
      <div className={styles.chips} role="group" aria-label="When">
        {PRESETS.map(item => <button key={item.id} type="button" className={styles.chip} aria-pressed={preset === item.id} onClick={() => { setPreset(item.id); setRange(item.range() as [string, string]); }}>{item.label}</button>)}
        <label className={styles.dateField}><CalendarDays size={14} aria-hidden="true" /><span className={styles.srOnly}>From</span><input type="date" value={from} max={to} onChange={event => { setPreset("custom"); setRange([event.target.value || from, to]); }} /></label>
        <span aria-hidden="true">–</span>
        <label className={styles.dateField}><span className={styles.srOnly}>To</span><input type="date" value={to} min={from} max={istDate()} onChange={event => { setPreset("custom"); setRange([from, event.target.value || to]); }} /></label>
        <button type="button" className={styles.iconButton} onClick={() => void load()} disabled={busy} aria-label="Refresh audience" title="Refresh"><RefreshCw size={15} className={busy ? "spin" : ""} /></button>
      </div>
      <div className={styles.segmentRow}>
        <div className={styles.modeSwitch} role="radiogroup" aria-label="Portal">
          {(Object.entries(AUDIENCE_PORTALS) as [AudiencePortal, string][]).map(([value, label]) => <button key={value} type="button" role="radio" aria-checked={portal === value} onClick={() => setPortal(value)}>{label}</button>)}
        </div>
        <div className={styles.modeSwitch} role="radiogroup" aria-label="Plan">
          {PLANS.map(item => <button key={item.value} type="button" role="radio" aria-checked={plan === item.value} onClick={() => setPlan(item.value)}>{item.label}</button>)}
        </div>
      </div>
    </div>

    {error && <p className={styles.warn} role="alert">{error}</p>}
    {report && <>
      <div className={styles.audienceStats}>
        <div><span>People</span><strong>{report.people.length}</strong></div>
        <div><span>Sign-ups</span><strong>{totals?.signups ?? 0}</strong></div>
        <div><span>Sign-ins</span><strong>{totals?.signins ?? 0}</strong></div>
        <div><span>Selected</span><strong>{selected.length}</strong></div>
      </div>
      {report.signinSource === "latest" && kind !== "signup" && <p className={styles.note}>Sign-ins use each account&apos;s latest sign-in only. Apply migration 0064 (and keep Auth audit logging on) to see every sign-in on every day.</p>}

      {report.days.length > 1 && <div className={styles.dayStrip} role="group" aria-label="Day by day">
        {report.days.map(item => <button key={item.date} type="button" className={styles.dayCard} aria-pressed={day === item.date} disabled={!item.people} onClick={() => pickDay(item.date)} title={`Select everyone from ${dayLabel(item.date)}`}>
          <b>{dayLabel(item.date)}</b>
          <span><UserPlus size={12} aria-hidden="true" />{item.signups}<LogIn size={12} aria-hidden="true" />{item.signins}</span>
          <i style={{ height: `${Math.min(100, item.people * 8 + (item.people ? 10 : 0))}%` }} aria-hidden="true" />
        </button>)}
      </div>}

      <div className={styles.audienceTools}>
        <label className={styles.search}><Search size={14} aria-hidden="true" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search name, email or phone" aria-label="Search audience" /></label>
        {day && <button type="button" className={styles.chip} aria-pressed onClick={() => setDay(null)}>{dayLabel(day)} ✕</button>}
        <span className={styles.grow} />
        <button type="button" className={styles.ghostButton} onClick={exportCsv} disabled={!shown.length}><Download size={14} aria-hidden="true" />CSV</button>
        {onSaveList && <button type="button" className={styles.ghostButton} disabled={!selected.length} onClick={() => onSaveList(recipients)}><ListPlus size={14} aria-hidden="true" />Save as list</button>}
        {onAdd && <button type="button" className={styles.primaryButton} disabled={!selected.length} onClick={() => onAdd(recipients, query)}><UserPlus size={15} aria-hidden="true" />Add {selected.length} to recipients</button>}
        {onCompose && <button type="button" className={styles.primaryButton} disabled={!selected.length} onClick={() => onCompose(recipients, query)}><Send size={15} aria-hidden="true" />Compose to {selected.length}</button>}
      </div>

      <div className={styles.tableWrap} style={compact ? { maxHeight: 360 } : undefined}>
        <table className={styles.table}>
          <thead><tr>
            <th><input type="checkbox" checked={allShownPicked} onChange={toggleShown} aria-label="Select all shown" /></th>
            <th>Name</th><th>Email</th><th>Phone</th><th>Portals</th><th>Signed up</th><th>Sign-ins</th><th>Days</th>
          </tr></thead>
          <tbody>
            {shown.map(person => <tr key={person.id} data-picked={picked.has(person.email) || undefined}>
              <td><input type="checkbox" checked={picked.has(person.email)} onChange={() => toggle(person.email)} aria-label={`Select ${person.email}`} /></td>
              <td>{person.name ?? <span className={styles.muted}>—</span>}{person.signedUp && <span className={styles.tag} data-tone="green">new</span>}{person.member && <span className={styles.tag} data-tone="amber" title="Active membership"><Crown size={10} aria-hidden="true" /> member</span>}{person.suppressed && <span className={styles.tag} data-tone="red" title="Unsubscribed or blocked: sends skip this address">unsubscribed</span>}</td>
              <td className={styles.mono}>{person.email}</td>
              <td className={styles.mono}>{person.phone ?? <span className={styles.muted}>—</span>}</td>
              <td>{person.portals.length ? person.portals.map(name => <span key={name} className={styles.portalTag}>{PORTAL_SHORT[name] ?? name}</span>) : <span className={styles.muted}>—</span>}</td>
              <td title={longDate(person.signedUpAt)}>{dayLabel(istDate(person.signedUpAt))}</td>
              <td title={person.lastSignInAt ? `Last: ${longDate(person.lastSignInAt)}` : undefined}>{person.signins || <span className={styles.muted}>0</span>}</td>
              <td className={styles.muted}>{person.days.slice(0, 3).map(dayLabel).join(", ")}{person.days.length > 3 ? ` +${person.days.length - 3}` : ""}</td>
            </tr>)}
            {!shown.length && <tr><td colSpan={8} className={styles.empty}>{busy ? "Loading…" : "Nobody signed up or signed in for this selection."}</td></tr>}
          </tbody>
        </table>
      </div>
      <p className={styles.note}>Days run from 00:00 IST. Accounts without an email address are not listed. Updated {longDate(report.generatedAt)}.</p>
    </>}
    {!report && busy && <p className={styles.note} role="status">Loading audience…</p>}
  </section>;
}
