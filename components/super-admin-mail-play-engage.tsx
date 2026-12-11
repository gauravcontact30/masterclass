"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Ban, Copy, Edit3, Eye, Inbox, ListPlus, Loader2, MailCheck, MailOpen, MousePointerClick, Plus, RefreshCw, Search, Send, ShieldOff, Sparkles, Trash2, Upload,
  UserMinus, Users, X,
} from "lucide-react";
import {
  ART_THEMES, LIST_COLORS, TEMPLATE_GROUPS, personalize, placeholdersIn, renderEmail, type MailConfig, type MailInsights, type MailList, type MailListMember,
  type MailSuppression, type MailTemplate, type Recipient,
} from "@/lib/mail-play";
import { MailError, dayLabel, errorText, longDate, mailFetch, shortDate } from "@/lib/mail-play-client";
import { starterTemplates, type AnyTemplate } from "./super-admin-mail-play-composer";
import styles from "./super-admin-mail-play.module.css";

/*
 * Buddy - Mail Play, round two (user request 2026-12-11): the KPI strip, Insights, contact lists, the suppression list
 * and the grouped template gallery. Everything here reads migration 0065; before it is applied each view says so.
 */

type Toast = (text: string, tone?: "ok" | "error") => void;
const SITE = typeof window === "undefined" ? "https://example.com" : window.location.origin;
const pct = (part: number, whole: number) => whole ? `${Math.round(part / whole * 1000) / 10}%` : "—";
const fmt = (value: number) => value.toLocaleString("en-IN");
const needs0065 = (failure: unknown) => failure instanceof MailError && failure.code === "migration_required";

function useLoad<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async (signal?: AbortSignal) => {
    if (!url) return;
    setBusy(true);
    try { setData(await mailFetch<T>(url, { signal })); setError(null); }
    catch (failure) { if (!signal?.aborted) setError(failure); }
    finally { if (!signal?.aborted) setBusy(false); }
  }, [url]);
  useEffect(() => { const controller = new AbortController(); queueMicrotask(() => { if (!controller.signal.aborted) void load(controller.signal); }); return () => controller.abort(); }, [load]);
  return { data, error, busy, load, setData };
}

function Migration() {
  return <p className={styles.setup}><Sparkles size={16} aria-hidden="true" /><span><b>One more step.</b> Apply <code>supabase/migrations/0065_mail_play_engagement.sql</code> to turn on lists, unsubscribes and open/click tracking. Everything else already works.</span></p>;
}

/* ------------------------------------------------------------------ KPI strip */

/** Five numbers over the last 30 days above the mailbox. Hidden until migration 0065 is applied. */
export function MailKpis({ refresh, onInsights }: { refresh: number; onInsights: () => void }) {
  const { data, load } = useLoad<MailInsights>("/api/super-admin/mail-play/insights?days=30");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (refresh) void load(); }, [refresh]);
  if (!data) return null;
  const tiles: [string, string, string, typeof Send][] = [
    ["Delivered", fmt(data.delivered), `${fmt(data.campaigns)} campaign${data.campaigns === 1 ? "" : "s"}`, MailCheck],
    ["Open rate", pct(data.opens, data.delivered), `${fmt(data.opens)} unique opens`, MailOpen],
    ["Click rate", pct(data.clicks, data.delivered), `${fmt(data.clicks)} unique clicks`, MousePointerClick],
    ["Unsubscribed", fmt(data.unsubscribes), pct(data.unsubscribes, data.delivered), UserMinus],
    ["Contacts", fmt(data.contacts), `${fmt(data.lists)} list${data.lists === 1 ? "" : "s"} · ${fmt(data.suppressed)} blocked`, Users],
  ];
  return <button type="button" className={styles.kpis} onClick={onInsights} aria-label="Last 30 days; open Insights">
    {tiles.map(([label, value, sub, Icon]) => <span key={label} className={styles.kpi}><small><Icon size={13} aria-hidden="true" />{label}</small><b>{value}</b><em>{sub}</em></span>)}
    <span className={styles.kpiWindow}>Last 30 days →</span>
  </button>;
}

/* ------------------------------------------------------------------ insights */

export function MailInsightsView({ onOpen }: { onOpen: (id: string) => void }) {
  const [days, setDays] = useState(30);
  const { data, error, busy, load } = useLoad<MailInsights>(`/api/super-admin/mail-play/insights?days=${days}`);
  const series = useMemo(() => {
    // Every day of the window, zero-filled, so gaps show as gaps.
    if (!data) return [];
    const byDay = new Map(data.days.map(day => [day.day, day]));
    const out: { day: string; delivered: number; campaigns: number }[] = [];
    const end = Date.parse(data.generatedAt);
    for (let i = data.windowDays - 1; i >= 0; i--) {
      const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date(end - i * 86_400_000));
      out.push({ day, delivered: byDay.get(day)?.delivered ?? 0, campaigns: byDay.get(day)?.campaigns ?? 0 });
    }
    return out;
  }, [data]);
  const peak = Math.max(1, ...series.map(day => day.delivered));

  return <section className={styles.toolPage} aria-label="Insights">
    <div className={styles.toolHead}>
      <div><h2>Insights</h2><p>Delivery and engagement for everything sent in the window. Opens and clicks count unique people; image blocking in some mail apps means real opens are higher.</p></div>
      <span className={styles.grow} />
      <div className={styles.chips} role="group" aria-label="Window">{[7, 30, 90, 365].map(value => <button key={value} type="button" className={styles.chip} aria-pressed={days === value} onClick={() => setDays(value)}>{value === 365 ? "1 year" : `${value} days`}</button>)}
        <button type="button" className={styles.iconButton} onClick={() => void load()} aria-label="Refresh"><RefreshCw size={15} className={busy ? "spin" : ""} /></button></div>
    </div>
    {needs0065(error) ? <Migration /> : error ? <p className={styles.warn}>{errorText(error)}</p> : null}
    {data && <>
      <dl className={styles.insightTiles}>
        {([["Campaigns", fmt(data.campaigns)], ["Recipients", fmt(data.recipients)], ["Delivered", fmt(data.delivered), pct(data.delivered, data.recipients)], ["Failed", fmt(data.failed)],
          ["Opened", fmt(data.opens), pct(data.opens, data.delivered)], ["Clicked", fmt(data.clicks), pct(data.clicks, data.delivered)], ["Unsubscribed", fmt(data.unsubscribes), pct(data.unsubscribes, data.delivered)], ["Blocked addresses", fmt(data.suppressed)]] as [string, string, string?][])
          .map(([label, value, rate]) => <div key={label}><dt>{label}</dt><dd>{value}{rate && <small>{rate}</small>}</dd></div>)}
      </dl>

      <figure className={styles.chart}>
        <figcaption><b>Emails delivered per day</b><span className={styles.muted}>India time · peak {fmt(peak === 1 && !series.some(day => day.delivered) ? 0 : peak)}</span></figcaption>
        <div className={styles.bars} role="img" aria-label={`Emails delivered per day over the last ${days} days; ${fmt(data.delivered)} in total.`}>
          {series.map(day => <span key={day.day} className={styles.bar} data-empty={!day.delivered || undefined} style={{ ["--h" as string]: `${day.delivered / peak * 100}%` }}>
            <i /><span className={styles.barTip} role="tooltip"><b>{dayLabel(day.day)}</b>{fmt(day.delivered)} delivered · {day.campaigns} campaign{day.campaigns === 1 ? "" : "s"}</span>
          </span>)}
        </div>
        <div className={styles.barAxis} aria-hidden="true"><span>{series[0] && dayLabel(series[0].day)}</span><span>{series.length > 0 && dayLabel(series[series.length - 1].day)}</span></div>
      </figure>

      <div className={styles.insightCols}>
        <section className={styles.panelCard} aria-label="Best campaigns">
          <h3>Best campaigns by open rate</h3>
          {data.top.length ? <table className={styles.table}><thead><tr><th>Subject</th><th>Sent</th><th>Opened</th><th>Clicked</th></tr></thead>
            <tbody>{data.top.map(row => <tr key={row.id}><td><button type="button" className={styles.linkButton} onClick={() => onOpen(row.id)}>{row.subject || "(no subject)"}</button><br /><small className={styles.muted}>{shortDate(row.sent_at)}</small></td>
              <td>{fmt(row.sent_count)}</td><td>{pct(row.opens, row.sent_count)}</td><td>{pct(row.clicks, row.sent_count)}</td></tr>)}</tbody></table>
            : <p className={styles.note}>Nothing sent in this window yet.</p>}
        </section>
        <section className={styles.panelCard} aria-label="Latest activity">
          <h3>Latest activity</h3>
          {data.recent.length ? <ul className={styles.feed}>{data.recent.map((event, i) => <li key={`${event.created_at}-${i}`} data-kind={event.kind}>
            {event.kind === "open" ? <MailOpen size={14} aria-hidden="true" /> : event.kind === "click" ? <MousePointerClick size={14} aria-hidden="true" /> : <UserMinus size={14} aria-hidden="true" />}
            <span><b>{event.email}</b> {event.kind === "open" ? "opened" : event.kind === "click" ? "clicked a link in" : "unsubscribed from"} <i>{event.subject || "(no subject)"}</i>{event.url && <small className={styles.muted}> · {event.url.replace(/^https?:\/\//, "").slice(0, 60)}</small>}</span>
            <time dateTime={event.created_at}>{shortDate(event.created_at)}</time>
          </li>)}</ul> : <p className={styles.note}>Opens, clicks and unsubscribes appear here as they happen.</p>}
        </section>
      </div>
      <p className={styles.note}>Updated {longDate(data.generatedAt)}. Tracking applies to mail sent individually after migration 0065.</p>
    </>}
    {!data && busy && <p className={styles.note} role="status"><Loader2 size={14} className="spin" /> Loading insights…</p>}
  </section>;
}

/* ------------------------------------------------------------------ contact lists */

const SWATCH: Record<string, string> = { clay: "#d97757", blue: "#1c7ed6", green: "#2f9e44", violet: "#7048e8", amber: "#e8a33d", rose: "#d6336c", teal: "#0c8599", slate: "#495057" };

export function MailLists({ onCompose, onToast }: { onCompose: (people: Recipient[], listIds: string[]) => void; onToast: Toast }) {
  const { data, error, load } = useLoad<{ lists: MailList[] }>("/api/super-admin/mail-play/lists");
  const [active, setActive] = useState<string | null>(null);
  const [editing, setEditing] = useState<Partial<MailList> | null>(null);
  const lists = data?.lists ?? [];
  const current = lists.find(list => list.id === active) ?? null;

  async function save() {
    if (!editing?.name?.trim()) return;
    try {
      const { list } = await mailFetch<{ list: MailList }>("/api/super-admin/mail-play/lists", { method: "POST", json: { id: editing.id, name: editing.name, description: editing.description ?? "", color: editing.color ?? "clay" } });
      onToast(editing.id ? "List updated" : `List “${list.name}” created`); setEditing(null); setActive(list.id); await load();
    } catch (failure) { onToast(errorText(failure), "error"); }
  }
  async function remove(list: MailList) {
    if (!confirm(`Delete the list “${list.name}” and its ${list.members} contact${list.members === 1 ? "" : "s"}? Sent mail is not affected.`)) return;
    try { await mailFetch(`/api/super-admin/mail-play/lists?id=${list.id}`, { method: "DELETE" }); onToast("List deleted"); setActive(null); await load(); }
    catch (failure) { onToast(errorText(failure), "error"); }
  }
  async function compose(ids: string[]) {
    try {
      const result = await mailFetch<{ people: Recipient[]; suppressed: number }>(`/api/super-admin/mail-play/lists?recipients=${ids.join(",")}`);
      if (!result.people.length) { onToast("Those lists have nobody to mail yet", "error"); return; }
      onCompose(result.people, ids);
      if (result.suppressed) onToast(`${result.suppressed} unsubscribed or blocked address${result.suppressed === 1 ? " was" : "es were"} left out`);
    } catch (failure) { onToast(errorText(failure), "error"); }
  }

  return <section className={styles.toolPage} aria-label="Contact lists">
    <div className={styles.toolHead}>
      <div><h2>Contact lists</h2><p>Saved groups to mail again and again: “Board exam aspirants”, “Webinar attendees”, “Tech Pro members”. Fill them from the audience, a paste or a CSV file.</p></div>
      <span className={styles.grow} />
      <button type="button" className={styles.primaryButton} onClick={() => setEditing({ name: "", description: "", color: LIST_COLORS[lists.length % LIST_COLORS.length] })}><Plus size={15} />New list</button>
    </div>
    {needs0065(error) ? <Migration /> : error ? <p className={styles.warn}>{errorText(error)}</p> : null}

    {editing && <form className={styles.inlineForm} onSubmit={event => { event.preventDefault(); void save(); }}>
      <label className={styles.field}><span className={styles.fieldLabel}>Name</span><input autoFocus required maxLength={80} value={editing.name ?? ""} onChange={event => setEditing({ ...editing, name: event.target.value })} placeholder="e.g. SSC CGL aspirants" /></label>
      <label className={styles.field}><span className={styles.fieldLabel}>Note</span><input maxLength={300} value={editing.description ?? ""} onChange={event => setEditing({ ...editing, description: event.target.value })} placeholder="Who is on it (optional)" /></label>
      <div className={styles.swatches} role="radiogroup" aria-label="Colour">{LIST_COLORS.map(color => <button key={color} type="button" role="radio" aria-checked={editing.color === color} aria-label={color} className={styles.swatch} data-on={editing.color === color || undefined} style={{ background: SWATCH[color] }} onClick={() => setEditing({ ...editing, color })} />)}</div>
      <div className={styles.chips}><button type="submit" className={styles.primaryButton}>{editing.id ? "Save" : "Create list"}</button><button type="button" className={styles.ghostButton} onClick={() => setEditing(null)}>Cancel</button></div>
    </form>}

    {lists.length > 0 ? <ul className={styles.listCards}>
      {lists.map(list => <li key={list.id} data-active={active === list.id || undefined} style={{ ["--c" as string]: SWATCH[list.color] ?? SWATCH.clay }}>
        <button type="button" className={styles.listCardMain} onClick={() => setActive(active === list.id ? null : list.id)} aria-expanded={active === list.id}>
          <b>{list.name}</b><small>{list.description || "No note"}</small>
          <span><Users size={13} aria-hidden="true" />{fmt(list.members)} contact{list.members === 1 ? "" : "s"} · updated {shortDate(list.updated_at)}</span>
        </button>
        <div className={styles.listCardActions}>
          <button type="button" className={styles.primaryButton} disabled={!list.members} onClick={() => void compose([list.id])}><Send size={13} />Compose</button>
          <button type="button" className={styles.iconButton} onClick={() => setEditing(list)} aria-label={`Rename ${list.name}`}><Edit3 size={14} /></button>
          <button type="button" className={styles.iconButton} onClick={() => void remove(list)} aria-label={`Delete ${list.name}`}><Trash2 size={14} /></button>
        </div>
      </li>)}
    </ul> : !error && data && <div className={styles.emptyState}><ListPlus size={26} aria-hidden="true" /><b>No lists yet</b><p>Create one here, or select people in Audience and choose “Save as list”.</p></div>}

    {current && <ListMembers key={current.id} list={current} onChanged={() => void load()} onToast={onToast} />}
  </section>;
}

function ListMembers({ list, onChanged, onToast }: { list: MailList; onChanged: () => void; onToast: Toast }) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const { data, busy, load } = useLoad<{ members: (MailListMember & { suppressed: boolean })[]; total: number }>(`/api/super-admin/mail-play/lists?id=${list.id}&q=${encodeURIComponent(query)}&page=${page}`);
  const [text, setText] = useState("");
  const [adding, setAdding] = useState(false);
  useEffect(() => { const timer = setTimeout(() => { setQuery(search); setPage(0); }, 300); return () => clearTimeout(timer); }, [search]);

  async function add(raw: string) {
    if (!raw.trim()) return;
    setAdding(true);
    try { const result = await mailFetch<{ added: number; total: number }>("/api/super-admin/mail-play/lists", { method: "POST", json: { id: list.id, text: raw } }); onToast(`${fmt(result.added)} added · ${fmt(result.total)} on the list`); setText(""); await load(); onChanged(); }
    catch (failure) { onToast(errorText(failure), "error"); } finally { setAdding(false); }
  }
  async function removeOne(email: string) {
    try { await mailFetch("/api/super-admin/mail-play/lists", { method: "DELETE", json: { id: list.id, emails: [email] } }); await load(); onChanged(); }
    catch (failure) { onToast(errorText(failure), "error"); }
  }
  const pages = Math.max(1, Math.ceil((data?.total ?? 0) / 100));
  return <div className={styles.panelCard}>
    <h3>{list.name} <span className={styles.muted}>· {fmt(data?.total ?? list.members)} contacts</span></h3>
    <div className={styles.importBox}>
      <textarea rows={3} value={text} onChange={event => setText(event.target.value)} placeholder={"Paste emails: one per line, comma separated, “Name <email>”, or CSV with an email column"} aria-label="Add contacts" />
      <div className={styles.chips}>
        <button type="button" className={styles.primaryButton} disabled={adding || !text.trim()} onClick={() => void add(text)}>{adding ? <Loader2 size={14} className="spin" /> : <Plus size={14} />}Add</button>
        <label className={styles.ghostButton}><Upload size={14} aria-hidden="true" />CSV file<input type="file" accept=".csv,.txt,text/csv,text/plain" hidden onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void file.text().then(add); }} /></label>
      </div>
    </div>
    <div className={styles.audienceTools}>
      <label className={styles.search}><Search size={14} aria-hidden="true" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search this list" aria-label="Search this list" /></label>
      <span className={styles.grow} />
      {pages > 1 && <><span className={styles.muted}>Page {page + 1} of {pages}</span><button type="button" className={styles.ghostButton} disabled={!page} onClick={() => setPage(page - 1)}>Previous</button><button type="button" className={styles.ghostButton} disabled={page + 1 >= pages} onClick={() => setPage(page + 1)}>Next</button></>}
    </div>
    <div className={styles.tableWrap} style={{ maxHeight: 380 }}>
      <table className={styles.table}><thead><tr><th>Email</th><th>Name</th><th>Added</th><th /></tr></thead>
        <tbody>{(data?.members ?? []).map(member => <tr key={member.email}><td className={styles.mono}>{member.email}{member.suppressed && <span className={styles.tag} data-tone="red">blocked</span>}</td><td>{member.name ?? <span className={styles.muted}>—</span>}</td><td className={styles.muted}>{shortDate(member.added_at)}</td>
          <td><button type="button" className={styles.iconButton} onClick={() => void removeOne(member.email)} aria-label={`Remove ${member.email}`}><X size={14} /></button></td></tr>)}
          {!data?.members.length && <tr><td colSpan={4} className={styles.empty}>{busy ? "Loading…" : query ? "Nobody matches." : "No contacts yet. Paste some above."}</td></tr>}</tbody></table>
    </div>
  </div>;
}

/** "Save as list" from the audience: pick an existing list or name a new one. */
export async function saveToList(people: Recipient[], onToast: Toast) {
  try {
    const { lists } = await mailFetch<{ lists: MailList[] }>("/api/super-admin/mail-play/lists");
    const names = lists.map((list, i) => `${i + 1}. ${list.name} (${list.members})`).join("\n");
    const answer = prompt(`Save ${people.length} ${people.length === 1 ? "person" : "people"} to a list.\n${names ? `Type a number to add to an existing list, or a new name:\n${names}` : "Name the new list:"}`, lists.length ? "1" : "Today's sign-ins")?.trim();
    if (!answer) return;
    const existing = /^\d+$/.test(answer) ? lists[Number(answer) - 1] : lists.find(list => list.name.toLowerCase() === answer.toLowerCase());
    const id = existing?.id ?? (await mailFetch<{ list: MailList }>("/api/super-admin/mail-play/lists", { method: "POST", json: { name: answer.slice(0, 80), description: "Saved from Audience", color: LIST_COLORS[lists.length % LIST_COLORS.length] } })).list.id;
    const result = await mailFetch<{ added: number; total: number }>("/api/super-admin/mail-play/lists", { method: "POST", json: { id, people } });
    onToast(`${fmt(result.added)} added to “${existing?.name ?? answer}” · ${fmt(result.total)} on the list`);
  } catch (failure) { onToast(errorText(failure), "error"); }
}

/* ------------------------------------------------------------------ suppressions */

const REASON: Record<MailSuppression["reason"], string> = { unsubscribed: "Unsubscribed", bounced: "Bounced", complained: "Marked as spam", manual: "Blocked by admin" };

export function MailSuppressions({ onToast }: { onToast: Toast }) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const { data, error, busy, load } = useLoad<{ suppressions: MailSuppression[]; total: number }>(`/api/super-admin/mail-play/suppressions?q=${encodeURIComponent(query)}`);
  const [text, setText] = useState("");
  const [note, setNote] = useState("");
  useEffect(() => { const timer = setTimeout(() => setQuery(search), 300); return () => clearTimeout(timer); }, [search]);

  async function add() {
    const emails = text.split(/[\s,;]+/).filter(item => item.includes("@"));
    if (!emails.length) return;
    try { const result = await mailFetch<{ added: number }>("/api/super-admin/mail-play/suppressions", { method: "POST", json: { emails, note: note || null } }); onToast(`${result.added} address${result.added === 1 ? "" : "es"} blocked`); setText(""); setNote(""); await load(); }
    catch (failure) { onToast(errorText(failure), "error"); }
  }
  async function allow(email: string) {
    if (!confirm(`Allow mail to ${email} again? Only do this if they asked to receive emails again.`)) return;
    try { await mailFetch("/api/super-admin/mail-play/suppressions", { method: "DELETE", json: { emails: [email] } }); onToast(`${email} can receive mail again`); await load(); }
    catch (failure) { onToast(errorText(failure), "error"); }
  }

  return <section className={styles.toolPage} aria-label="Unsubscribes and blocked addresses">
    <div className={styles.toolHead}><div><h2>Unsubscribes &amp; blocked</h2><p>Nobody on this list is ever mailed: people who clicked Unsubscribe, addresses that bounced, and any you block. Sends skip them automatically and record them as “suppressed”.</p></div></div>
    {needs0065(error) ? <Migration /> : error ? <p className={styles.warn}>{errorText(error)}</p> : null}
    <form className={styles.importBox} onSubmit={event => { event.preventDefault(); void add(); }}>
      <textarea rows={2} value={text} onChange={event => setText(event.target.value)} placeholder="Emails to block, separated by commas or new lines" aria-label="Emails to block" />
      <div className={styles.chips}><input className={styles.noteInput} value={note} onChange={event => setNote(event.target.value)} maxLength={300} placeholder="Reason (optional)" aria-label="Reason" />
        <button type="submit" className={styles.dangerButton} disabled={!text.includes("@")}><Ban size={14} />Block</button></div>
    </form>
    <div className={styles.audienceTools}><label className={styles.search}><Search size={14} aria-hidden="true" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search email" aria-label="Search blocked addresses" /></label><span className={styles.grow} /><span className={styles.muted}>{data ? `${fmt(data.total)} address${data.total === 1 ? "" : "es"}` : ""}</span></div>
    <div className={styles.tableWrap}>
      <table className={styles.table}><thead><tr><th>Email</th><th>Reason</th><th>From</th><th>Since</th><th /></tr></thead>
        <tbody>{(data?.suppressions ?? []).map(row => <tr key={row.email}><td className={styles.mono}>{row.email}</td><td><span className={styles.status} data-tone={row.reason === "manual" ? undefined : row.reason === "unsubscribed" ? "amber" : "red"}>{REASON[row.reason]}</span>{row.note && <small className={styles.muted}> · {row.note}</small>}</td>
          <td className={styles.muted}>{row.subject ?? "—"}</td><td className={styles.muted}>{shortDate(row.created_at)}</td>
          <td><button type="button" className={styles.linkButton} onClick={() => void allow(row.email)}><ShieldOff size={13} />Allow</button></td></tr>)}
          {!data?.suppressions.length && <tr><td colSpan={5} className={styles.empty}>{busy ? "Loading…" : "No unsubscribes or blocked addresses."}</td></tr>}</tbody></table>
    </div>
  </section>;
}

/* ------------------------------------------------------------------ template gallery */

export function TemplateGallery({ saved, config, onUse, onEdit, onDeleted, onToast, onNew }: {
  saved: MailTemplate[]; config: MailConfig | null; onUse: (template: AnyTemplate) => void; onEdit: (template: AnyTemplate) => void; onDeleted: () => void; onToast: Toast; onNew: (ai: boolean) => void;
}) {
  const [group, setGroup] = useState("all");
  const [search, setSearch] = useState("");
  const [preview, setPreview] = useState<AnyTemplate | null>(null);
  const all = useMemo<AnyTemplate[]>(() => [...saved, ...starterTemplates()], [saved]);

  const counts = useMemo(() => { const map = new Map<string, number>(); for (const item of all) map.set(item.category, (map.get(item.category) ?? 0) + 1); return map; }, [all]);
  const groups = [...TEMPLATE_GROUPS.filter(item => counts.has(item.id)), ...[...counts.keys()].filter(id => !TEMPLATE_GROUPS.some(item => item.id === id)).map(id => ({ id, label: id.replace(/[-_]/g, " "), hint: "Your templates" }))];
  const term = search.trim().toLowerCase();
  const shown = all.filter(item => (group === "all" || (group === "saved" ? !item.builtIn : item.category === group)) && (!term || `${item.name} ${item.subject} ${item.category}`.toLowerCase().includes(term)));
  const label = (id: string) => groups.find(item => item.id === id)?.label ?? id;

  async function remove(template: AnyTemplate) {
    if (!confirm(`Delete the template “${template.name}”?`)) return;
    try { await mailFetch(`/api/super-admin/mail-play/templates?id=${template.id}`, { method: "DELETE" }); onToast("Template deleted"); onDeleted(); }
    catch (failure) { onToast(errorText(failure), "error"); }
  }

  return <section className={styles.toolPage} aria-label="Templates">
    <div className={styles.toolHead}>
      <div><h2>Templates</h2><p>{all.length} ready-to-send designs for Tech Pro, Board Exams, Govt. &amp; Competitive and IELTS learners, plus membership, engagement and greetings. Text in [square brackets] is yours to fill in.</p></div>
      <span className={styles.grow} />
      <button type="button" className={styles.ghostButton} onClick={() => onNew(false)}><Plus size={14} />New template</button>
      <button type="button" className={styles.primaryButton} onClick={() => onNew(true)} disabled={!config?.ai} title={config?.ai ? undefined : "Needs an AI provider"}><Sparkles size={15} />Generate with AI</button>
    </div>
    <div className={styles.galleryBar}>
      <label className={styles.search}><Search size={14} aria-hidden="true" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search templates" aria-label="Search templates" /></label>
      <div className={styles.groupTabs} role="tablist" aria-label="Template groups">
        <button type="button" role="tab" aria-selected={group === "all"} onClick={() => setGroup("all")}>All<b>{all.length}</b></button>
        {saved.length > 0 && <button type="button" role="tab" aria-selected={group === "saved"} onClick={() => setGroup("saved")}>Saved<b>{saved.length}</b></button>}
        {groups.map(item => <button key={item.id} type="button" role="tab" aria-selected={group === item.id} onClick={() => setGroup(item.id)} title={item.hint}>{item.label}<b>{counts.get(item.id)}</b></button>)}
      </div>
    </div>
    <ul className={styles.templateGrid}>
      {shown.map(template => { const theme = template.artSpec ? ART_THEMES[template.artSpec.theme] : null; const blanks = placeholdersIn(`${template.subject} ${template.body_html}`).length; return <li key={template.id}>
        <button type="button" className={styles.templateCover} onClick={() => setPreview(template)} aria-label={`Preview ${template.name}`}
          style={template.art[0] ? { backgroundImage: `url(${template.art[0].url})` } : theme ? { background: `linear-gradient(135deg, ${theme.from}, ${theme.to})`, color: theme.ink } : undefined}>
          {!template.art[0] && <>{template.artSpec?.badge && <small style={theme ? { background: theme.accent, color: theme.from } : undefined}>{template.artSpec.badge}</small>}<b>{template.artSpec?.headline ?? template.name}</b>{template.artSpec?.subline && <em>{template.artSpec.subline}</em>}</>}
          <span className={styles.coverHint}><Eye size={13} aria-hidden="true" />Preview</span>
        </button>
        <div className={styles.templateBody}>
          <small>{label(template.category)}{template.builtIn ? "" : " · saved"}{blanks ? ` · ${blanks} to fill` : ""}</small>
          <b>{template.name}</b>
          <p>{template.subject}</p>
        </div>
        <div className={styles.templateActions}>
          <button type="button" className={styles.primaryButton} onClick={() => onUse(template)}><Send size={14} />Use</button>
          <button type="button" className={styles.ghostButton} onClick={() => onEdit(template)}>{template.builtIn ? <><Copy size={14} />Customise</> : <><Edit3 size={14} />Edit</>}</button>
          {!template.builtIn && <button type="button" className={styles.iconButton} onClick={() => void remove(template)} aria-label={`Delete ${template.name}`}><Trash2 size={15} /></button>}
        </div>
      </li>; })}
    </ul>
    {!shown.length && <div className={styles.emptyState}><Inbox size={26} aria-hidden="true" /><b>No templates match</b></div>}
    {preview && <TemplatePreview template={preview} groupLabel={label(preview.category)} onClose={() => setPreview(null)} onUse={() => { setPreview(null); onUse(preview); }} onEdit={() => { setPreview(null); onEdit(preview); }} />}
  </section>;
}

function TemplatePreview({ template, groupLabel, onClose, onUse, onEdit }: { template: AnyTemplate; groupLabel: string; onClose: () => void; onUse: () => void; onEdit: () => void }) {
  const person = { email: "asha.verma@example.com", name: "Asha Verma" };
  const theme = template.artSpec ? ART_THEMES[template.artSpec.theme] : null;
  // Starter artwork is drawn on first use; the preview shows its layout in the email's banner slot.
  const banner = !template.art.length && template.artSpec && theme ? `<div style="margin:0 0 18px;padding:34px 28px;border-radius:16px;background:linear-gradient(135deg,${theme.from},${theme.to});color:${theme.ink};font-family:-apple-system,'Segoe UI',Roboto,sans-serif">${template.artSpec.badge ? `<span style="display:inline-block;padding:3px 12px;border-radius:999px;background:${theme.accent};color:${theme.from};font-size:12px;font-weight:700;text-transform:uppercase">${template.artSpec.badge}</span>` : ""}<div style="margin-top:10px;font-size:30px;font-weight:800;line-height:1.1">${template.artSpec.headline}</div>${template.artSpec.subline ? `<div style="margin-top:6px;opacity:.9">${template.artSpec.subline}</div>` : ""}</div>` : "";
  const html = renderEmail({ subject: personalize(template.subject, person, SITE, false), preheader: template.preheader, body_html: banner + personalize(template.body_html, person, SITE), art: template.art, brand: "MasterClass Buddy", siteUrl: SITE });
  const blanks = placeholdersIn(`${template.subject} ${template.body_html}`);
  return <div className={styles.pickerScrim} role="dialog" aria-modal="true" aria-label={`Preview: ${template.name}`} onKeyDown={event => { if (event.key === "Escape") onClose(); }} onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
    <div className={styles.previewModal}>
      <header className={styles.composerHead}><Eye size={16} aria-hidden="true" /><b>{template.name}</b><span className={styles.tag}>{groupLabel}</span><span className={styles.grow} />
        <button type="button" className={styles.ghostButton} onClick={onEdit}>{template.builtIn ? <><Copy size={14} />Customise</> : <><Edit3 size={14} />Edit</>}</button>
        <button type="button" className={styles.primaryButton} onClick={onUse}><Send size={14} />Use template</button>
        <button type="button" className={styles.iconButton} onClick={onClose} aria-label="Close" autoFocus><X size={16} /></button></header>
      <div className={styles.previewMeta}><span><b>Subject</b> {personalize(template.subject, person, SITE, false)}</span><span className={styles.muted}>{template.preheader}</span>
        {blanks.length > 0 && <span className={styles.blanks}>To fill in: {blanks.map(item => <code key={item}>{item}</code>)}</span>}</div>
      <iframe title="Template preview" className={styles.previewFrame} srcDoc={html} sandbox="" />
    </div>
  </div>;
}
