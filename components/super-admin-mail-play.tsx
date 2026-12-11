"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle, ArchiveRestore, CalendarClock, CheckCircle2, ChevronLeft, ChevronRight, Copy, Download, Edit3, FileText, Image as ImageIcon, Inbox,
  LayoutTemplate, Loader2, Mail, MailWarning, Paintbrush, PenSquare, RefreshCw, RotateCcw, Search, Send, Sparkles, Star, Tag, Trash2, Users, X,
  Bookmark, FilePen, Wand2, BarChart3, ListChecks, Ban, MailOpen, MousePointerClick,
} from "lucide-react";
import {
  ART_KINDS, ART_THEMES, personalize, renderEmail, seasonalArt, type ArtSpec, type MailArt, type MailAttachment, type MailConfig, type MailDelivery, type MailFolder,
  type MailMessage, type MailTemplate, type Recipient, type AudienceQuery,
} from "@/lib/mail-play";
import { errorText, fileSize, longDate, mailFetch, shortDate } from "@/lib/mail-play-client";
import { MailComposer, draftFromMessage, emptyDraft, starterTemplates, type AnyTemplate, type Draft, type Panel } from "./super-admin-mail-play-composer";
import { MailAudience } from "./super-admin-mail-play-audience";
import { MailInsightsView, MailKpis, MailLists, MailSuppressions, TemplateGallery, saveToList } from "./super-admin-mail-play-engage";
import styles from "./super-admin-mail-play.module.css";

type ListItem = Omit<MailMessage, "body_html"> & { snippet: string };
type ListResponse = { messages: ListItem[]; counts: Record<MailFolder, number>; total: number; config: MailConfig };
type View = MailFolder | Tool;
type Tool = "insights" | "audience" | "lists" | "templates" | "studio" | "suppressions";
const TOOL_IDS: View[] = ["insights", "audience", "lists", "templates", "studio", "suppressions"];

const FOLDERS: { id: MailFolder; label: string; icon: typeof Inbox }[] = [
  { id: "inbox", label: "All mail", icon: Inbox }, { id: "starred", label: "Starred", icon: Star }, { id: "important", label: "Important", icon: Bookmark },
  { id: "scheduled", label: "Scheduled", icon: CalendarClock }, { id: "sent", label: "Sent", icon: Send }, { id: "draft", label: "Drafts", icon: FilePen },
  { id: "failed", label: "Failed", icon: MailWarning }, { id: "trash", label: "Trash", icon: Trash2 },
];
const TOOLS: { id: Tool; label: string; icon: typeof Inbox; hint: string }[] = [
  { id: "insights", label: "Insights", icon: BarChart3, hint: "Delivery, opens, clicks & unsubscribes" },
  { id: "audience", label: "Audience", icon: Users, hint: "Sign-ups & sign-ins by day, portal and plan" },
  { id: "lists", label: "Contact lists", icon: ListChecks, hint: "Saved groups to mail again" },
  { id: "templates", label: "Templates", icon: LayoutTemplate, hint: "Tech, boards, govt. exams, IELTS & more" },
  { id: "studio", label: "Art studio", icon: Paintbrush, hint: "Banners, cards & ads" },
  { id: "suppressions", label: "Unsubscribes", icon: Ban, hint: "Addresses that are never mailed" },
];
const SITE = typeof window === "undefined" ? "https://example.com" : window.location.origin;

function who(message: Pick<MailMessage, "to_recipients">) {
  const list = message.to_recipients;
  if (!list.length) return "(no recipients)";
  const first = list[0].name || list[0].email;
  return list.length === 1 ? first : `${first} +${list.length - 1}`;
}

function Status({ message }: { message: Pick<MailMessage, "folder" | "sent_count" | "failed_count" | "recipient_count" | "scheduled_at" | "previous_folder"> }) {
  switch (message.folder) {
    case "sending": return <span className={styles.status} data-tone="blue"><Loader2 size={11} className="spin" aria-hidden="true" />Sending</span>;
    case "sent": return <span className={styles.status} data-tone={message.failed_count ? "amber" : "green"}>{message.failed_count ? `${message.sent_count}/${message.recipient_count} delivered` : `Sent · ${message.sent_count}`}</span>;
    case "failed": return <span className={styles.status} data-tone="red">Failed</span>;
    case "scheduled": return <span className={styles.status} data-tone="violet">{message.scheduled_at ? shortDate(message.scheduled_at) : "Scheduled"}</span>;
    case "draft": return <span className={styles.status} data-tone="red">Draft</span>;
    default: return <span className={styles.status}>Trash</span>;
  }
}

/* ------------------------------------------------------------------ reading pane */

function Reader({ id, config, onBack, onChanged, onEdit, onReuse, onToast }: {
  id: string; config: MailConfig | null; onBack: () => void; onChanged: () => void; onEdit: (draft: Draft) => void; onReuse: (draft: Draft) => void; onToast: (text: string, tone?: "ok" | "error") => void;
}) {
  const [data, setData] = useState<{ message: MailMessage; deliveries: MailDelivery[] } | null>(null);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState<"all" | "sent" | "failed" | "suppressed" | "opened" | "clicked">("all");
  const load = useCallback(async (signal?: AbortSignal) => {
    try { setData(await mailFetch(`/api/super-admin/mail-play?id=${id}`, { signal })); setError(""); }
    catch (failure) { if (!signal?.aborted) setError(errorText(failure)); }
  }, [id]);
  useEffect(() => { const controller = new AbortController(); queueMicrotask(() => { if (!controller.signal.aborted) void load(controller.signal); }); return () => controller.abort(); }, [load]);
  // A message being sent is polled until it is filed as sent or failed.
  useEffect(() => {
    if (data?.message.folder !== "sending") return;
    const timer = setInterval(() => { void load().then(onChanged); }, 3000);
    return () => clearInterval(timer);
  }, [data?.message.folder, load, onChanged]);

  const act = async (patch: Record<string, unknown>, text: string, retry = false) => {
    try { await mailFetch("/api/super-admin/mail-play", { method: "PATCH", json: { ids: [id], patch, ...(retry ? { retry } : {}) } }); onToast(text); onChanged(); await load(); }
    catch (failure) { onToast(errorText(failure), "error"); }
  };
  const html = useMemo(() => {
    if (!data) return "";
    const person: Recipient | null = data.message.to_recipients[0] ?? null;
    return renderEmail({ subject: data.message.subject, preheader: data.message.preheader, body_html: personalize(data.message.body_html, person, SITE), art: data.message.art, brand: "MasterClass Buddy", siteUrl: SITE });
  }, [data]);

  if (error) return <div className={styles.reader}><button type="button" className={styles.linkButton} onClick={onBack}><ChevronLeft size={14} />Back</button><p className={styles.warn}>{error}</p></div>;
  if (!data) return <div className={styles.reader}><p className={styles.note} role="status"><Loader2 size={14} className="spin" /> Loading…</p></div>;
  const { message, deliveries } = data;
  const editable = ["draft", "scheduled", "failed"].includes(message.folder);
  const shownDeliveries = deliveries.filter(row => filter === "all" || (filter === "opened" ? row.opened : filter === "clicked" ? row.clicked : row.status === filter));
  const engagement = message.engagement;
  const tracked = message.track && message.send_mode === "individual";
  return <article className={styles.reader} aria-label={message.subject || "(no subject)"}>
    <div className={styles.readerBar}>
      <button type="button" className={styles.iconButton} onClick={onBack} aria-label="Back to list" title="Back"><ChevronLeft size={17} /></button>
      {message.folder === "trash"
        ? <button type="button" className={styles.ghostButton} onClick={() => void act({ move: "restore" }, "Restored")}><ArchiveRestore size={14} />Restore</button>
        : message.folder !== "sending" && <button type="button" className={styles.ghostButton} onClick={() => void act({ move: "trash" }, "Moved to Trash").then(onBack)}><Trash2 size={14} />Trash</button>}
      <button type="button" className={styles.iconButton} onClick={() => void act({ starred: !message.starred }, message.starred ? "Unstarred" : "Starred")} aria-label={message.starred ? "Unstar" : "Star"} aria-pressed={message.starred}><Star size={16} fill={message.starred ? "#f4b400" : "none"} color={message.starred ? "#f4b400" : "currentColor"} /></button>
      <button type="button" className={styles.iconButton} onClick={() => void act({ important: !message.important }, message.important ? "Marked not important" : "Marked important")} aria-label="Important" aria-pressed={message.important}><Bookmark size={16} fill={message.important ? "#e8a33d" : "none"} color={message.important ? "#e8a33d" : "currentColor"} /></button>
      <button type="button" className={styles.iconButton} onClick={() => { const label = prompt("Labels, comma separated", message.labels.join(", ")); if (label !== null) void act({ labels: label.split(",") }, "Labels updated"); }} aria-label="Labels" title="Labels"><Tag size={16} /></button>
      <span className={styles.grow} />
      {editable && <button type="button" className={styles.ghostButton} onClick={() => onEdit(draftFromMessage(message))}><Edit3 size={14} />Edit</button>}
      {message.folder === "scheduled" && <button type="button" className={styles.ghostButton} onClick={() => void act({ move: "draft" }, "Schedule cancelled; moved to Drafts")}><X size={14} />Cancel schedule</button>}
      {(message.folder === "failed" || (message.folder === "sent" && message.failed_count > 0)) && config?.configured && message.folder === "failed" && <button type="button" className={styles.primaryButton} onClick={() => void act({}, "Retrying…", true)}><RotateCcw size={14} />Retry send</button>}
      <button type="button" className={styles.ghostButton} onClick={() => { const { id: _id, ...rest } = draftFromMessage(message); void _id; onReuse({ ...rest, to_recipients: message.folder === "sent" && message.failed_count ? deliveries.filter(row => row.status === "failed").map(row => ({ email: row.email, name: row.name })) : rest.to_recipients }); }} title={message.failed_count ? "New message to the people it failed for" : "Copy into a new message"}><Copy size={14} />{message.folder === "sent" && message.failed_count ? "Resend to failed" : "Duplicate"}</button>
    </div>
    <header className={styles.readerHead}>
      <h2>{message.subject || "(no subject)"} {message.labels.map(label => <span key={label} className={styles.tag}>{label}</span>)}</h2>
      <div className={styles.readerMeta}>
        <Status message={message} />
        <span>To <b>{who(message)}</b>{message.send_mode === "individual" && message.to_recipients.length > 1 ? " · sent individually" : ""}</span>
        {message.cc.length > 0 && <span>Cc {message.cc.join(", ")}</span>}
        <span className={styles.muted}>{message.sent_at ? `Sent ${longDate(message.sent_at)}` : message.scheduled_at && message.folder === "scheduled" ? `Sends ${longDate(message.scheduled_at)}` : `Updated ${longDate(message.updated_at)}`}</span>
      </div>
      {message.last_error && <p className={styles.warn}><AlertTriangle size={14} aria-hidden="true" />{message.last_error}</p>}
    </header>
    {(message.folder === "sent" || message.folder === "failed" || message.folder === "sending") && <dl className={styles.audienceStats}>
      <div><dt>Recipients</dt><dd>{message.recipient_count}</dd></div>
      <div><dt>Delivered to provider</dt><dd>{message.sent_count}</dd></div>
      <div><dt>Failed</dt><dd>{message.failed_count}</dd></div>
      <div><dt>Success</dt><dd>{message.recipient_count ? Math.round(message.sent_count / message.recipient_count * 100) : 0}%</dd></div>
      {engagement && tracked && <>
        <div data-accent=""><dt>Opened</dt><dd>{engagement.opens}<small>{message.sent_count ? Math.round(engagement.opens / message.sent_count * 100) : 0}%</small></dd></div>
        <div data-accent=""><dt>Clicked</dt><dd>{engagement.clicks}<small>{message.sent_count ? Math.round(engagement.clicks / message.sent_count * 100) : 0}%</small></dd></div>
        <div><dt>Unsubscribed</dt><dd>{engagement.unsubscribes}</dd></div>
      </>}
    </dl>}
    {message.sent_at && !tracked && <p className={styles.note}>{message.send_mode === "together" ? "Sent together, so opens and clicks are not tracked per person." : "Tracking was off for this message."}</p>}
    {message.attachments.length > 0 && <ul className={styles.attachments}>{message.attachments.map(file => <li key={file.id}><FileText size={14} aria-hidden="true" /><a href={file.url} target="_blank" rel="noreferrer">{file.name}</a><span>{fileSize(file.size)}</span></li>)}</ul>}
    <iframe title="Message" className={styles.readerFrame} srcDoc={html} sandbox="allow-popups allow-popups-to-escape-sandbox" />
    {deliveries.length > 0 && <section className={styles.deliveries} aria-label="Deliveries">
      <div className={styles.audienceTools}>
        <b>Deliveries</b>
        <div className={styles.chips}>{(["all", "sent", "opened", "clicked", "failed", "suppressed"] as const).map(value => { const n = value === "all" ? deliveries.length : value === "opened" ? deliveries.filter(row => row.opened).length : value === "clicked" ? deliveries.filter(row => row.clicked).length : deliveries.filter(row => row.status === value).length; return (value === "all" || n > 0) && <button key={value} type="button" className={styles.chip} aria-pressed={filter === value} onClick={() => setFilter(value)}>{value} {n}</button>; })}</div>
      </div>
      <div className={styles.tableWrap} style={{ maxHeight: 320 }}>
        <table className={styles.table}><thead><tr><th>Recipient</th><th>Status</th><th>Engagement</th><th>Detail</th><th>Time</th></tr></thead>
          <tbody>{shownDeliveries.slice(0, 500).map(row => <tr key={row.id}><td><span className={styles.mono}>{row.email}</span>{row.name ? <span className={styles.muted}> · {row.name}</span> : null}</td><td><span className={styles.status} data-tone={row.status === "sent" ? "green" : row.status === "suppressed" ? "amber" : "red"}>{row.status === "suppressed" ? "skipped" : row.status}</span></td>
            <td className={styles.engageCell}>{row.opened && <span className={styles.tag} data-tone="green">opened</span>}{row.clicked && <span className={styles.tag} data-tone="blue">clicked</span>}{row.unsubscribed && <span className={styles.tag} data-tone="red">unsubscribed</span>}</td><td className={styles.muted}>{row.status === "suppressed" ? "Unsubscribed or blocked earlier" : row.error ?? row.provider_id ?? ""}</td><td className={styles.muted}>{shortDate(row.created_at)}</td></tr>)}</tbody></table>
      </div>
    </section>}
  </article>;
}

/* ------------------------------------------------------------------ art studio */

function ArtStudio({ onUse, onToast }: { onUse: (art: MailArt, flyer?: MailAttachment) => void; onToast: (text: string, tone?: "ok" | "error") => void }) {
  const [spec, setSpec] = useState<ArtSpec>(() => seasonalArt());
  const [made, setMade] = useState<MailArt[]>([]);
  const [busy, setBusy] = useState<"" | "art" | "flyer">("");
  const set = (patch: Partial<ArtSpec>) => setSpec(current => ({ ...current, ...patch }));
  const theme = ART_THEMES[spec.theme];
  async function draw() {
    setBusy("art");
    try { const { art } = await mailFetch<{ art: MailArt }>("/api/super-admin/mail-play/art", { method: "POST", json: { spec: { ...spec, subline: spec.subline || undefined, badge: spec.badge || undefined, cta: spec.cta || undefined } } }); setMade(list => [art, ...list]); }
    catch (failure) { onToast(errorText(failure), "error"); } finally { setBusy(""); }
  }
  async function flyer(art: MailArt) {
    setBusy("flyer");
    try { const { attachment } = await mailFetch<{ attachment: MailAttachment }>("/api/super-admin/mail-play/art", { method: "POST", json: { flyer: { spec: art.spec, body_html: `<p>${art.spec.subline ?? ""}</p>` } } }); window.open(attachment.url, "_blank", "noopener"); onUse(art, attachment); }
    catch (failure) { onToast(errorText(failure), "error"); } finally { setBusy(""); }
  }
  const presets: ArtSpec[] = [seasonalArt(), { kind: "promo", theme: "sunset", headline: "Year-end sale", subline: "Every course and practice set", badge: "40% off", cta: "Shop now" }, { kind: "welcome", theme: "royal", headline: "Welcome aboard!", subline: "Your learning journey starts today", badge: "New member" }, { kind: "event", theme: "ocean", headline: "Live class this Friday", subline: "Ask questions, get answers", badge: "Free seat", cta: "Save my seat" }, { kind: "greeting", theme: "birthday", headline: "Happy Birthday!", subline: "Wishing you a year of big wins", badge: "Celebrate" }, { kind: "thanks", theme: "festive", headline: "Thank you!", subline: "For learning and growing with us", badge: "With gratitude" }];
  return <section className={styles.toolPage} aria-label="Art studio">
    <div className={styles.toolHead}><div><h2>Art studio</h2><p>Design header banners, greeting cards, promotional ads and invites. Use one in a new email, download it, or turn it into a PDF flyer.</p></div></div>
    <div className={styles.chips}>{presets.map(item => <button key={`${item.kind}-${item.headline}`} type="button" className={styles.chip} onClick={() => setSpec(item)}><Wand2 size={13} aria-hidden="true" />{item.headline}</button>)}</div>
    <div className={styles.studio}>
      <form className={styles.artForm} onSubmit={event => { event.preventDefault(); void draw(); }}>
        <label>Type<select value={spec.kind} onChange={event => set({ kind: event.target.value as ArtSpec["kind"] })}>{Object.entries(ART_KINDS).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}</select></label>
        <label>Theme<select value={spec.theme} onChange={event => set({ theme: event.target.value as ArtSpec["theme"] })}>{Object.entries(ART_THEMES).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}</select></label>
        <label className={styles.wide}>Headline<input required maxLength={40} value={spec.headline} onChange={event => set({ headline: event.target.value })} /></label>
        <label className={styles.wide}>Sub-line<input maxLength={80} value={spec.subline ?? ""} onChange={event => set({ subline: event.target.value })} /></label>
        <label>Badge<input maxLength={22} value={spec.badge ?? ""} onChange={event => set({ badge: event.target.value })} /></label>
        <label>Button<input maxLength={22} value={spec.cta ?? ""} onChange={event => set({ cta: event.target.value })} /></label>
        <div className={styles.swatches}>{Object.entries(ART_THEMES).map(([key, item]) => <i key={key} title={item.label} data-on={spec.theme === key || undefined} style={{ background: `linear-gradient(135deg, ${item.from}, ${item.to})` }} onClick={() => set({ theme: key as ArtSpec["theme"] })} />)}</div>
        <button type="submit" className={styles.primaryButton} disabled={!!busy}>{busy === "art" ? <Loader2 size={15} className="spin" /> : <Paintbrush size={15} />}Draw artwork</button>
        <p className={styles.note}>{ART_KINDS[spec.kind].hint}.</p>
      </form>
      {/* A quick sketch of the layout while you type; Draw renders the real image. */}
      <div className={styles.sketch} style={{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})`, color: theme.ink }} data-centered={["greeting", "thanks", "welcome"].includes(spec.kind) || undefined} aria-hidden="true">
        {spec.badge && spec.kind !== "promo" && <span style={{ background: theme.accent, color: theme.from }}>{spec.badge}</span>}
        <b>{spec.headline || "Headline"}</b>{spec.subline && <small>{spec.subline}</small>}{spec.cta && <em style={{ background: theme.ink, color: theme.from }}>{spec.cta} →</em>}
        {spec.kind === "promo" && spec.badge && <i style={{ background: theme.accent, color: theme.from }}>{spec.badge}</i>}
      </div>
    </div>
    {made.length > 0 && <ul className={styles.gallery}>{made.map(art => <li key={art.id}>
      <img src={art.url} alt={art.spec.headline} />
      <div className={styles.templateActions}>
        <button type="button" className={styles.primaryButton} onClick={() => onUse(art)}><Send size={14} />Use in email</button>
        <a className={styles.ghostButton} href={art.url} download target="_blank" rel="noreferrer"><Download size={14} />PNG</a>
        <button type="button" className={styles.ghostButton} onClick={() => void flyer(art)} disabled={!!busy}>{busy === "flyer" ? <Loader2 size={14} className="spin" /> : <FileText size={14} />}Email with PDF flyer</button>
      </div>
    </li>)}</ul>}
  </section>;
}

/* ------------------------------------------------------------------ page */

/** Super admin → Growth → Buddy - Mail Play: a Gmail-style mail room for bulk mail, templates, artwork and the sign-up/sign-in audience. */
export function SuperAdminMailPlay() {
  const [view, setView] = useState<View>("inbox");
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [list, setList] = useState<ListResponse | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<string | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [composer, setComposer] = useState<{ draft: Draft; kind: "mail" | "template"; key: number; panel?: Panel } | null>(null);
  const [saved, setSaved] = useState<MailTemplate[]>([]);
  const [toast, setToast] = useState<{ text: string; tone: "ok" | "error"; id: number } | null>(null);
  const folder: MailFolder = TOOL_IDS.includes(view) ? "inbox" : view as MailFolder;
  const [kpiTick, setKpiTick] = useState(0);

  const notify = useCallback((text: string, tone: "ok" | "error" = "ok") => setToast({ text, tone, id: Date.now() }), []);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(null), 4000); return () => clearTimeout(timer); }, [toast]);

  const load = useCallback(async (signal?: AbortSignal) => {
    try {
      const next = await mailFetch<ListResponse>(`/api/super-admin/mail-play?folder=${folder}&page=${page}&q=${encodeURIComponent(query)}`, { signal });
      setList(next); setError("");
    } catch (failure) { if (!signal?.aborted) setError(errorText(failure)); }
    finally { if (!signal?.aborted) setLoading(false); }
  }, [folder, page, query]);
  useEffect(() => { const controller = new AbortController(); queueMicrotask(() => { if (!controller.signal.aborted) void load(controller.signal); }); return () => controller.abort(); }, [load]);
  // Sending messages update their counts; the list re-reads every 4 seconds while one is in flight, else every minute.
  const sending = list?.messages.some(item => item.folder === "sending");
  useEffect(() => { const timer = setInterval(() => { if (document.visibilityState === "visible") void load(); }, sending ? 4000 : 60_000); return () => clearInterval(timer); }, [load, sending]);
  const loadTemplates = useCallback(async () => { try { setSaved((await mailFetch<{ templates: MailTemplate[] }>("/api/super-admin/mail-play/templates")).templates); } catch { /* The starters still show. */ } }, []);
  useEffect(() => { queueMicrotask(() => void loadTemplates()); }, [loadTemplates]);
  useEffect(() => { const timer = setTimeout(() => { setQuery(search); setPage(0); }, 350); return () => clearTimeout(timer); }, [search]);

  const config = list?.config ?? null;
  const templates: AnyTemplate[] = useMemo(() => [...saved, ...starterTemplates()], [saved]);
  const compose = (draft: Draft = emptyDraft(), kind: "mail" | "template" = "mail", panel?: Panel) => setComposer({ draft, kind, key: Date.now(), panel });
  const go = (next: View) => { setView(next); setOpen(null); setSelected(new Set()); setPage(0); };

  const bulk = async (patch: Record<string, unknown>, text: string) => {
    try { await mailFetch("/api/super-admin/mail-play", { method: "PATCH", json: { ids: [...selected], patch } }); notify(text); setSelected(new Set()); await load(); }
    catch (failure) { notify(errorText(failure), "error"); }
  };
  const deleteForever = async (all = false) => {
    if (!confirm(all ? "Delete every message in the Trash forever?" : `Delete ${selected.size} message${selected.size === 1 ? "" : "s"} forever?`)) return;
    try { const result = await mailFetch<{ deleted: number }>(`/api/super-admin/mail-play?${all ? "empty=trash" : `ids=${[...selected].join(",")}`}`, { method: "DELETE" }); notify(`${result.deleted} deleted forever`); setSelected(new Set()); await load(); }
    catch (failure) { notify(errorText(failure), "error"); }
  };
  const star = async (item: ListItem) => {
    setList(current => current && { ...current, messages: current.messages.map(row => row.id === item.id ? { ...row, starred: !item.starred } : row) });
    try { await mailFetch("/api/super-admin/mail-play", { method: "PATCH", json: { ids: [item.id], patch: { starred: !item.starred } } }); void load(); } catch (failure) { notify(errorText(failure), "error"); void load(); }
  };

  const startFromTemplate = async (template: AnyTemplate, recipients: Recipient[] = [], audience: AudienceQuery | null = null) => {
    let art = template.art;
    if (!art.length && template.artSpec) {
      try { art = [(await mailFetch<{ art: MailArt }>("/api/super-admin/mail-play/art", { method: "POST", json: { spec: template.artSpec } })).art]; } catch (failure) { notify(errorText(failure), "error"); }
    }
    compose({ ...emptyDraft(), subject: template.subject, preheader: template.preheader, body_html: template.body_html, art, template_id: template.id, to_recipients: recipients, audience });
  };

  const messages = list?.messages ?? [];
  const allPicked = messages.length > 0 && messages.every(item => selected.has(item.id));
  const pages = Math.max(1, Math.ceil((list?.total ?? 0) / 50));
  const isTool = TOOL_IDS.includes(view);
  const asDraft = (template: AnyTemplate): Draft => ({ ...emptyDraft(), id: template.builtIn ? undefined : template.id, name: template.builtIn ? `${template.name} (copy)` : template.name, category: template.category, subject: template.subject, preheader: template.preheader, body_html: template.body_html, art: template.art });

  return <div className={styles.shell}>
    <aside className={styles.rail} aria-label="Mail Play navigation">
      <button type="button" className={styles.compose} onClick={() => compose()}><PenSquare size={18} aria-hidden="true" />Compose</button>
      <nav className={styles.folders}>
        {FOLDERS.map(({ id, label, icon: Icon }) => <button key={id} type="button" aria-current={view === id ? "page" : undefined} onClick={() => go(id)}>
          <Icon size={16} aria-hidden="true" /><span>{label}</span>{!!list?.counts[id] && id !== "inbox" && <b>{list.counts[id]}</b>}
        </button>)}
      </nav>
      <p className={styles.railLabel}>Grow &amp; engage</p>
      <nav className={styles.folders}>
        {TOOLS.map(({ id, label, icon: Icon, hint }) => <button key={id} type="button" aria-current={view === id ? "page" : undefined} onClick={() => go(id)} title={hint}><Icon size={16} aria-hidden="true" /><span>{label}</span></button>)}
      </nav>
      <div className={styles.railStatus} data-on={config?.configured || undefined}>
        <span aria-hidden="true" />{config ? config.configured ? <>Sending from<br /><b>{config.from}</b></> : <>Sending is off<br /><small>Set RESEND_API_KEY and MAIL_FROM</small></> : "Checking…"}
      </div>
    </aside>

    <div className={styles.workspace}>
      {!isTool && <div className={styles.searchBar}>
        <label className={styles.search}><Search size={16} aria-hidden="true" /><input value={search} onChange={event => setSearch(event.target.value)} placeholder="Search subject, message or recipient" aria-label="Search mail" />{search && <button type="button" onClick={() => setSearch("")} aria-label="Clear search"><X size={14} /></button>}</label>
        <button type="button" className={styles.iconButton} onClick={() => { setLoading(true); void load(); }} aria-label="Refresh" title="Refresh"><RefreshCw size={16} className={loading ? "spin" : ""} /></button>
      </div>}
      {error && <p className={styles.warn} role="alert"><AlertTriangle size={14} aria-hidden="true" />{error}</p>}
      {config && !config.configured && !isTool && <p className={styles.setup}><Mail size={16} aria-hidden="true" /><span><b>Connect a sender to start mailing.</b> Add <code>RESEND_API_KEY</code> and <code>MAIL_FROM</code> (for example <code>MasterClass Buddy &lt;hello@your-domain&gt;</code>, on a domain verified in Resend) to the environment. Drafts, templates, the audience and the art studio already work.</span></p>}

      {!isTool && !open && <MailKpis refresh={kpiTick} onInsights={() => go("insights")} />}
      {view === "insights" && <MailInsightsView onOpen={id => { go("sent"); setOpen(id); }} />}
      {view === "audience" && <section className={styles.toolPage}>
        <div className={styles.toolHead}><div><h2>Audience</h2><p>Everyone who signed up or signed in today or on any day you pick, by portal (Tech Pro, Board Exams, Govt. &amp; Competitive, IELTS) and plan. Select people and compose, or save them as a list.</p></div></div>
        <MailAudience onCompose={(people, audience) => compose({ ...emptyDraft(), to_recipients: people, audience })} onSaveList={people => void saveToList(people, notify)} />
      </section>}
      {view === "lists" && <MailLists onToast={notify} onCompose={(people, listIds) => compose({ ...emptyDraft(), to_recipients: people, list_ids: listIds })} />}
      {view === "suppressions" && <MailSuppressions onToast={notify} />}
      {view === "templates" && <TemplateGallery saved={saved} config={config} onToast={notify} onDeleted={() => void loadTemplates()}
        onUse={template => void startFromTemplate(template)} onEdit={template => compose(asDraft(template), "template")} onNew={ai => compose({ ...emptyDraft(), name: "", category: "general" }, "template", ai ? "ai" : "design")} />}
      {view === "studio" && <ArtStudio onToast={notify} onUse={(art, flyer) => compose({ ...emptyDraft(), subject: art.spec.headline, art: [art], attachments: flyer ? [flyer] : [] })} />}

      {!isTool && (open
        ? <Reader key={open} id={open} config={config} onToast={notify} onBack={() => setOpen(null)} onChanged={() => void load()} onEdit={draft => compose(draft)} onReuse={draft => compose(draft)} />
        : <section className={styles.list} aria-label={FOLDERS.find(item => item.id === folder)?.label}>
          <div className={styles.listBar}>
            <input type="checkbox" checked={allPicked} onChange={() => setSelected(allPicked ? new Set() : new Set(messages.map(item => item.id)))} aria-label="Select all" />
            {selected.size > 0 ? <>
              <span className={styles.muted}>{selected.size} selected</span>
              {folder === "trash" ? <>
                <button type="button" className={styles.ghostButton} onClick={() => void bulk({ move: "restore" }, "Restored")}><ArchiveRestore size={14} />Restore</button>
                <button type="button" className={styles.dangerButton} onClick={() => void deleteForever()}><Trash2 size={14} />Delete forever</button>
              </> : <>
                <button type="button" className={styles.ghostButton} onClick={() => void bulk({ move: "trash" }, "Moved to Trash")}><Trash2 size={14} />Trash</button>
                <button type="button" className={styles.ghostButton} onClick={() => void bulk({ starred: true }, "Starred")}><Star size={14} />Star</button>
                <button type="button" className={styles.ghostButton} onClick={() => void bulk({ starred: false }, "Unstarred")}>Unstar</button>
                <button type="button" className={styles.ghostButton} onClick={() => void bulk({ important: true }, "Marked important")}><Bookmark size={14} />Important</button>
              </>}
            </> : folder === "trash" && (list?.counts.trash ?? 0) > 0 ? <button type="button" className={styles.linkButton} onClick={() => void deleteForever(true)}>Empty Trash now</button> : null}
            <span className={styles.grow} />
            <span className={styles.muted}>{list ? `${list.total ? page * 50 + 1 : 0}–${Math.min(list.total, page * 50 + 50)} of ${list.total}` : ""}</span>
            <button type="button" className={styles.iconButton} disabled={page === 0} onClick={() => setPage(page - 1)} aria-label="Newer"><ChevronLeft size={16} /></button>
            <button type="button" className={styles.iconButton} disabled={page + 1 >= pages} onClick={() => setPage(page + 1)} aria-label="Older"><ChevronRight size={16} /></button>
          </div>
          <ul className={styles.rows}>
            {messages.map(item => <li key={item.id} data-selected={selected.has(item.id) || undefined} data-draft={item.folder === "draft" || undefined}>
              <input type="checkbox" checked={selected.has(item.id)} onChange={() => setSelected(current => { const next = new Set(current); if (next.has(item.id)) next.delete(item.id); else next.add(item.id); return next; })} aria-label={`Select ${item.subject || "message"}`} />
              <button type="button" className={styles.starButton} onClick={() => void star(item)} aria-label={item.starred ? "Unstar" : "Star"} aria-pressed={item.starred}><Star size={16} fill={item.starred ? "#f4b400" : "none"} color={item.starred ? "#f4b400" : "currentColor"} /></button>
              <button type="button" className={styles.row} onClick={() => item.folder === "draft" ? void mailFetch<{ message: MailMessage }>(`/api/super-admin/mail-play?id=${item.id}`).then(result => compose(draftFromMessage(result.message))).catch(failure => notify(errorText(failure), "error")) : setOpen(item.id)}>
                <span className={styles.rowWho}>{who(item)}</span>
                <span className={styles.rowText}><b>{item.subject || "(no subject)"}</b>{item.labels.map(label => <span key={label} className={styles.tag}>{label}</span>)}<span className={styles.muted}> — {item.snippet}</span></span>
                <span className={styles.rowIcons}>{(item.attachments.length > 0 || item.art.some(art => art.attach)) && <FileText size={14} aria-label="Has attachments" />}{item.art.length > 0 && <ImageIcon size={14} aria-label="Has artwork" />}</span>
                {item.engagement && item.sent_count > 0 ? <span className={styles.rowStats} title={`${item.engagement.opens} opened · ${item.engagement.clicks} clicked of ${item.sent_count}`}><MailOpen size={12} aria-hidden="true" />{Math.round(item.engagement.opens / item.sent_count * 100)}%<MousePointerClick size={12} aria-hidden="true" />{Math.round(item.engagement.clicks / item.sent_count * 100)}%</span> : <span />}
                <Status message={item} />
                <time className={styles.rowTime} dateTime={item.sent_at ?? item.updated_at}>{shortDate(item.sent_at ?? item.updated_at)}</time>
              </button>
            </li>)}
          </ul>
          {!messages.length && !loading && <div className={styles.emptyState}>
            {folder === "inbox" && !query ? <><Sparkles size={28} aria-hidden="true" /><b>Your mail room is ready</b><p>Pick today&apos;s sign-ups and sign-ins from Audience, start from a template, or compose from scratch.</p>
              <div className={styles.chips}><button type="button" className={styles.primaryButton} onClick={() => compose()}><PenSquare size={15} />Compose</button><button type="button" className={styles.ghostButton} onClick={() => go("audience")}><Users size={15} />Today&apos;s audience</button><button type="button" className={styles.ghostButton} onClick={() => go("templates")}><LayoutTemplate size={15} />Templates</button></div></>
              : <><CheckCircle2 size={26} aria-hidden="true" /><b>{query ? "No messages match your search" : "Nothing here"}</b></>}
          </div>}
          {loading && !list && <p className={styles.note} role="status"><Loader2 size={14} className="spin" /> Loading mail…</p>}
        </section>)}
    </div>

    {composer && <MailComposer key={composer.key} initial={composer.draft} kind={composer.kind} startPanel={composer.panel} config={config} templates={templates} onToast={notify}
      onClose={() => setComposer(null)}
      onSaved={({ message, template, action }) => { if (template) void loadTemplates(); if (message) void load(); if (action === "send") setKpiTick(tick => tick + 1); }} />}
    {toast && <div key={toast.id} className={styles.toast} data-tone={toast.tone} role="status" aria-live="polite">{toast.text}<button type="button" onClick={() => setToast(null)} aria-label="Dismiss"><X size={14} /></button></div>}
  </div>;
}
