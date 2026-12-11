"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlignCenter, AlignLeft, Bold, Bot, Braces, CalendarClock, ChevronDown, Clock, Eye, FileText, Heading2, Image as ImageIcon, Italic, LayoutTemplate,
  Link2, List, ListOrdered, Loader2, Maximize2, Minimize2, MousePointerClick, Paintbrush, Paperclip, Redo2, RemoveFormatting, Save, Send, Smartphone,
  Sparkles, Trash2, Underline, Undo2, UserPlus, Users, Wand2, X, Monitor, FlaskConical, ListChecks, Activity, AlertTriangle,
} from "lucide-react";
import {
  ART_KINDS, ART_THEMES, MAIL_TOKENS, STARTER_TEMPLATES, TEMPLATE_GROUPS, isEmail, mergeRecipients, parseRecipients, personalize, placeholdersIn, renderEmail, seasonalArt,
  type ArtKind, type ArtSpec, type ArtTheme, type AudienceQuery, type MailArt, type MailAttachment, type MailConfig, type MailList, type MailMessage, type MailTemplate,
  type Recipient, type SendMode,
} from "@/lib/mail-play";
import { errorText, fileSize, mailFetch } from "@/lib/mail-play-client";
import { MailAudience } from "./super-admin-mail-play-audience";
import styles from "./super-admin-mail-play.module.css";

export type Draft = {
  id?: string; subject: string; preheader: string; body_html: string; from_name: string; reply_to: string | null;
  to_recipients: Recipient[]; cc: string[]; bcc: string[]; art: MailArt[]; attachments: MailAttachment[]; labels: string[];
  audience: AudienceQuery | null; send_mode: SendMode; template_id: string | null;
  /** Open/click tracking and the unsubscribe link (individual sends); the contact lists the recipients came from. */
  track?: boolean; list_ids?: string[];
  /** Template editing only. */
  name?: string; category?: string;
};
export const emptyDraft = (): Draft => ({ subject: "", preheader: "", body_html: "", from_name: "", reply_to: null, to_recipients: [], cc: [], bcc: [], art: [], attachments: [], labels: [], audience: null, send_mode: "individual", template_id: null, track: true, list_ids: [] });
export const draftFromMessage = (message: MailMessage): Draft => ({
  id: message.id, subject: message.subject, preheader: message.preheader, body_html: message.body_html, from_name: message.from_name, reply_to: message.reply_to,
  to_recipients: message.to_recipients, cc: message.cc, bcc: message.bcc, art: message.art, attachments: message.attachments, labels: message.labels,
  audience: message.audience, send_mode: message.send_mode, template_id: message.template_id, track: message.track, list_ids: message.list_ids,
});

const SITE = typeof window === "undefined" ? "https://example.com" : window.location.origin;
const BRAND = "MasterClass Buddy";
const TONES = ["Warm and professional", "Friendly and upbeat", "Formal", "Celebratory", "Urgent but polite", "Inspiring"];
export type Panel = "design" | "ai" | "templates" | "preview";

/** Starter templates with their artwork drawn on first use; saved templates carry their own. */
export type AnyTemplate = MailTemplate & { artSpec?: ArtSpec };
export const starterTemplates = (): AnyTemplate[] => STARTER_TEMPLATES.map(item => ({ ...item, art: [], created_at: "", updated_at: "" }));

async function drawArt(spec: ArtSpec, placement: "top" | "bottom" = "top", attach = false) {
  return (await mailFetch<{ art: MailArt }>("/api/super-admin/mail-play/art", { method: "POST", json: { spec, placement, attach } })).art;
}

/* ------------------------------------------------------------------ recipients */

function RecipientField({ label, value, onChange, onAudience, onLists, autoFocus }: { label: string; value: Recipient[]; onChange: (next: Recipient[]) => void; onAudience?: () => void; onLists?: () => void; autoFocus?: boolean }) {
  const [text, setText] = useState("");
  const [invalid, setInvalid] = useState<string[]>([]);
  const [all, setAll] = useState(false);
  const commit = (raw = text) => {
    if (!raw.trim()) return;
    const { recipients, invalid: bad } = parseRecipients(raw);
    onChange(mergeRecipients(value, recipients)); setInvalid(bad); setText(bad.join(", "));
  };
  const visible = all ? value : value.slice(0, 24);
  return <div className={styles.field}>
    <span className={styles.fieldLabel}>{label}</span>
    <div className={styles.recipients}>
      {visible.map(person => <span key={person.email} className={styles.recipient} title={person.email}>{person.name ? `${person.name}` : person.email}
        <button type="button" onClick={() => onChange(value.filter(item => item.email !== person.email))} aria-label={`Remove ${person.email}`}><X size={12} /></button></span>)}
      {value.length > 24 && <button type="button" className={styles.linkButton} onClick={() => setAll(!all)}>{all ? "Show fewer" : `+${value.length - 24} more`}</button>}
      <input value={text} autoFocus={autoFocus} aria-label={label} placeholder={value.length ? "" : "Type or paste emails"} onChange={event => setText(event.target.value)}
        onKeyDown={event => { if (event.key === "Enter" || event.key === "," || event.key === ";" || event.key === "Tab" && text.trim()) { event.preventDefault(); commit(); } else if (event.key === "Backspace" && !text && value.length) onChange(value.slice(0, -1)); }}
        onBlur={() => commit()} onPaste={event => { const pasted = event.clipboardData.getData("text"); if (/[,;\n]/.test(pasted)) { event.preventDefault(); commit(`${text}${pasted}`); } }} />
    </div>
    {value.length > 1 && <button type="button" className={styles.linkButton} onClick={() => onChange([])}>Clear</button>}
    {onAudience && <button type="button" className={styles.ghostButton} onClick={onAudience} title="Add people who signed up or signed in"><Users size={14} aria-hidden="true" />Audience</button>}
    {onLists && <button type="button" className={styles.ghostButton} onClick={onLists} title="Add everyone on a saved contact list"><ListChecks size={14} aria-hidden="true" />Lists</button>}
    {invalid.length > 0 && <span className={styles.fieldError}>Not valid: {invalid.slice(0, 3).join(", ")}{invalid.length > 3 ? "…" : ""}</span>}
  </div>;
}

/* ------------------------------------------------------------------ editor */

function Tool({ label, icon, onRun }: { label: string; icon: React.ReactNode; onRun: () => void }) {
  // mousedown is cancelled so the editor keeps its selection while a toolbar button is pressed.
  return <button type="button" className={styles.tool} title={label} aria-label={label} onMouseDown={event => event.preventDefault()} onClick={onRun}>{icon}</button>;
}

function Editor({ html, onChange, editorRef }: { html: string; onChange: (html: string) => void; editorRef: React.RefObject<HTMLDivElement | null> }) {
  // The editor owns its DOM; `html` is only read when the editor mounts (the composer remounts it to load new content).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { if (editorRef.current) editorRef.current.innerHTML = html; }, []);
  const exec = (command: string, value?: string) => { editorRef.current?.focus(); document.execCommand(command, false, value); onChange(editorRef.current?.innerHTML ?? ""); };
  return <div className={styles.editorWrap}>
    <div className={styles.toolbar} role="toolbar" aria-label="Formatting">
      {<Tool label="Undo" icon={<Undo2 size={15} />} onRun={() => exec("undo")} />}{<Tool label="Redo" icon={<Redo2 size={15} />} onRun={() => exec("redo")} />}
      <span className={styles.toolSep} />
      {<Tool label="Bold" icon={<Bold size={15} />} onRun={() => exec("bold")} />}{<Tool label="Italic" icon={<Italic size={15} />} onRun={() => exec("italic")} />}{<Tool label="Underline" icon={<Underline size={15} />} onRun={() => exec("underline")} />}
      <label className={styles.tool} title="Text colour"><Paintbrush size={15} aria-hidden="true" /><input type="color" aria-label="Text colour" onChange={event => exec("foreColor", event.target.value)} /></label>
      {<Tool label="Heading" icon={<Heading2 size={15} />} onRun={() => exec("formatBlock", "h3")} />}
      {<Tool label="Bulleted list" icon={<List size={15} />} onRun={() => exec("insertUnorderedList")} />}{<Tool label="Numbered list" icon={<ListOrdered size={15} />} onRun={() => exec("insertOrderedList")} />}
      {<Tool label="Align left" icon={<AlignLeft size={15} />} onRun={() => exec("justifyLeft")} />}{<Tool label="Align centre" icon={<AlignCenter size={15} />} onRun={() => exec("justifyCenter")} />}
      {<Tool label="Link" icon={<Link2 size={15} />} onRun={() => { const url = prompt("Link address", "https://"); if (url && /^(https?:|mailto:|\{\{)/.test(url)) exec("createLink", url); }} />}
      {<Tool label="Button" icon={<MousePointerClick size={15} />} onRun={() => {
        const label = prompt("Button text", "Start learning"); if (!label) return;
        const url = prompt("Button link", "{{site_url}}") || "{{site_url}}";
        exec("insertHTML", `<p style="margin:22px 0"><a href="${url.replace(/"/g, "")}" style="display:inline-block;padding:12px 22px;border-radius:999px;background:#d97757;color:#ffffff;font-weight:600;text-decoration:none">${label.replace(/[<>]/g, "")}</a></p><p><br></p>`);
      }} />}
      {<Tool label="Clear formatting" icon={<RemoveFormatting size={15} />} onRun={() => exec("removeFormat")} />}
      <span className={styles.toolSep} />
      <details className={styles.tokens}><summary title="Personalise"><Braces size={15} aria-hidden="true" />Personalise<ChevronDown size={12} aria-hidden="true" /></summary>
        <div>{MAIL_TOKENS.map(item => <button key={item.token} type="button" onMouseDown={event => event.preventDefault()} onClick={event => { exec("insertText", item.token); (event.currentTarget.closest("details") as HTMLDetailsElement).open = false; }}>{item.label}<code>{item.token}</code></button>)}</div>
      </details>
    </div>
    <div ref={editorRef} className={styles.editor} contentEditable suppressContentEditableWarning role="textbox" aria-multiline aria-label="Message body"
      onInput={event => onChange(event.currentTarget.innerHTML)} onBlur={event => onChange(event.currentTarget.innerHTML)} data-placeholder="Write your message… Use Personalise to add each person's name." />
  </div>;
}

/* ------------------------------------------------------------------ artwork */

function ArtForm({ initial, onDraw, busy }: { initial?: ArtSpec; onDraw: (spec: ArtSpec) => void; busy: boolean }) {
  const [spec, setSpec] = useState<ArtSpec>(initial ?? seasonalArt());
  const set = (patch: Partial<ArtSpec>) => setSpec(current => ({ ...current, ...patch }));
  return <form className={styles.artForm} onSubmit={event => { event.preventDefault(); if (spec.headline.trim()) onDraw({ ...spec, subline: spec.subline || undefined, badge: spec.badge || undefined, cta: spec.cta || undefined }); }}>
    <label>Type<select value={spec.kind} onChange={event => set({ kind: event.target.value as ArtKind })}>{Object.entries(ART_KINDS).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}</select></label>
    <label>Theme<select value={spec.theme} onChange={event => set({ theme: event.target.value as ArtTheme })}>{Object.entries(ART_THEMES).map(([value, item]) => <option key={value} value={value}>{item.label}</option>)}</select></label>
    <label className={styles.wide}>Headline<input value={spec.headline} maxLength={40} required onChange={event => set({ headline: event.target.value })} /></label>
    <label className={styles.wide}>Sub-line<input value={spec.subline ?? ""} maxLength={80} onChange={event => set({ subline: event.target.value })} /></label>
    <label>Badge<input value={spec.badge ?? ""} maxLength={22} placeholder={spec.kind === "promo" ? "40% off" : "Optional"} onChange={event => set({ badge: event.target.value })} /></label>
    <label>Button<input value={spec.cta ?? ""} maxLength={22} placeholder="Optional" onChange={event => set({ cta: event.target.value })} /></label>
    <div className={styles.swatches} aria-hidden="true">{Object.entries(ART_THEMES).map(([key, theme]) => <i key={key} title={theme.label} data-on={spec.theme === key || undefined} style={{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }} onClick={() => set({ theme: key as ArtTheme })} />)}</div>
    <button type="submit" className={styles.primaryButton} disabled={busy}>{busy ? <Loader2 size={15} className="spin" /> : <Paintbrush size={15} />}Draw artwork</button>
  </form>;
}

/* ------------------------------------------------------------------ composer */

export function MailComposer({ initial, kind = "mail", startPanel, config, templates, onClose, onSaved, onToast }: {
  initial: Draft; kind?: "mail" | "template"; startPanel?: Panel; config: MailConfig | null; templates: AnyTemplate[];
  onClose: () => void; onSaved: (result: { message?: MailMessage; template?: MailTemplate; action: string }) => void; onToast: (text: string, tone?: "ok" | "error") => void;
}) {
  const [draft, setDraft] = useState<Draft>(initial);
  const [editorKey, setEditorKey] = useState(0);
  const editorRef = useRef<HTMLDivElement>(null);
  const [panel, setPanel] = useState<Panel>(startPanel ?? (kind === "template" ? "design" : initial.body_html ? "preview" : "templates"));
  const [minimized, setMinimized] = useState(false);
  const [showCc, setShowCc] = useState(initial.cc.length > 0 || initial.bcc.length > 0);
  const [picker, setPicker] = useState(false);
  const [listPicker, setListPicker] = useState<MailList[] | null>(null);
  const [busy, setBusy] = useState<"" | "draft" | "send" | "schedule" | "test" | "art" | "ai" | "upload" | "flyer" | "template">("");
  const [error, setError] = useState("");
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleAt, setScheduleAt] = useState(() => { const t = new Date(Date.now() + 3600_000); t.setMinutes(0, 0, 0); return new Date(t.getTime() - t.getTimezoneOffset() * 60_000).toISOString().slice(0, 16); });
  const [autoArt, setAutoArt] = useState(kind === "mail");
  const [aiBrief, setAiBrief] = useState("");
  const [aiTone, setAiTone] = useState(TONES[0]);
  const [aiArt, setAiArt] = useState(true);
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");
  const fileRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLInputElement>(null);
  const savedSnapshot = useRef(JSON.stringify(initial));
  const draftRef = useRef(draft);
  useEffect(() => { draftRef.current = draft; }, [draft]);

  const update = (patch: Partial<Draft>) => setDraft(current => ({ ...current, ...patch }));
  const loadBody = (patch: Partial<Draft>) => { update(patch); setEditorKey(key => key + 1); };
  const body = () => editorRef.current?.innerHTML ?? draftRef.current.body_html;
  const current = (): Draft => ({ ...draftRef.current, body_html: body() });

  const busyRef = useRef(busy);
  useEffect(() => { busyRef.current = busy; }, [busy]);
  /** What the mail routes take: a draft without the template-only fields. */
  const payload = ({ name: _name, category: _category, ...rest }: Draft) => { void _name; void _category; return rest; };

  // Gmail-style autosave: a changed mail draft is saved every 20 seconds while the composer is open.
  useEffect(() => {
    if (kind !== "mail") return;
    const timer = setInterval(() => {
      const now = current(); const snapshot = JSON.stringify(now);
      if (snapshot === savedSnapshot.current || busyRef.current || (!now.subject && !now.to_recipients.length && !now.body_html.replace(/<[^>]+>/g, "").trim())) return;
      void mailFetch<{ message: MailMessage }>("/api/super-admin/mail-play", { method: "POST", json: { action: "draft", message: payload(now) } })
        .then(result => { savedSnapshot.current = JSON.stringify({ ...now, id: result.message.id }); update({ id: result.message.id }); onSaved({ message: result.message, action: "autosave" }); })
        .catch(() => { /* The next tick retries; a visible error here would interrupt writing. */ });
    }, 20_000);
    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind]);

  async function withBusy(kindOf: typeof busy, run: () => Promise<void>) {
    setBusy(kindOf); setError("");
    try { await run(); } catch (failure) { setError(errorText(failure)); } finally { setBusy(""); }
  }

  /** Artwork for the current draft: the AI designer when available, else a suggestion from the subject and season. */
  async function autoDesign(value = current()): Promise<MailArt> {
    let spec: ArtSpec;
    if (config?.ai) {
      try { spec = (await mailFetch<{ draft: { art: ArtSpec } }>("/api/super-admin/mail-play/ai", { method: "POST", json: { mode: "art", current: { subject: value.subject, body_html: value.body_html } } })).draft.art; }
      catch { spec = (await mailFetch<{ spec: ArtSpec }>("/api/super-admin/mail-play/art", { method: "POST", json: { suggest: value.subject } })).spec; }
    } else spec = (await mailFetch<{ spec: ArtSpec }>("/api/super-admin/mail-play/art", { method: "POST", json: { suggest: value.subject } })).spec;
    return drawArt(spec);
  }

  async function submit(action: "draft" | "send" | "schedule" | "test") {
    if (action === "send" || action === "schedule") {
      const blanks = placeholdersIn(`${draftRef.current.subject} ${body()}`);
      if (blanks.length && !confirm(`These placeholders are still in the message:\n\n${blanks.join("\n")}\n\nRecipients will see them as written. ${action === "send" ? "Send" : "Schedule"} anyway?`)) return;
    }
    await withBusy(action, async () => {
      let value = current();
      if ((action === "send" || action === "schedule") && autoArt && !value.art.length) {
        const art = await autoDesign(value); value = { ...value, art: [art] }; update({ art: value.art });
      }
      if (action === "test") {
        const result = await mailFetch<{ to: string }>("/api/super-admin/mail-play", { method: "POST", json: { action, message: payload(value) } });
        onToast(`Test sent to ${result.to}`); return;
      }
      const scheduled_at = action === "schedule" ? new Date(scheduleAt).toISOString() : undefined;
      const result = await mailFetch<{ message: MailMessage }>("/api/super-admin/mail-play", { method: "POST", json: { action, message: payload(value), scheduled_at } });
      savedSnapshot.current = JSON.stringify({ ...value, id: result.message.id });
      update({ id: result.message.id });
      onSaved({ message: result.message, action });
      if (action !== "draft") onClose();
      onToast(action === "send" ? `Sending to ${value.to_recipients.length} ${value.to_recipients.length === 1 ? "person" : "people"}…` : action === "schedule" ? "Scheduled" : "Draft saved");
    });
  }

  async function saveTemplate() {
    await withBusy("template", async () => {
      const value = current();
      const name = kind === "template" ? value.name?.trim() : prompt("Template name", value.subject.slice(0, 60) || "My template")?.trim();
      if (!name) return;
      const result = await mailFetch<{ template: MailTemplate }>("/api/super-admin/mail-play/templates", { method: "POST", json: {
        id: kind === "template" ? value.id : undefined, name, category: (value.category || "general").toLowerCase().replace(/[^a-z0-9_-]+/g, "-").slice(0, 40) || "general",
        subject: value.subject, preheader: value.preheader, body_html: value.body_html, art: value.art,
      } });
      onSaved({ template: result.template, action: "template" });
      onToast(`Template “${result.template.name}” saved`);
      if (kind === "template") onClose();
    });
  }

  async function applyTemplate(template: AnyTemplate) {
    const hasContent = body().replace(/<[^>]+>/g, "").trim();
    if (hasContent && !confirm(`Replace the current message with “${template.name}”?`)) return;
    loadBody({ subject: template.subject, preheader: template.preheader, body_html: template.body_html, template_id: template.id, art: template.art });
    setPanel("preview");
    if (!template.art.length && template.artSpec) await withBusy("art", async () => { const art = await drawArt(template.artSpec!); update({ art: [art] }); });
  }

  async function runAi(mode: "write" | "improve" | "shorter" | "friendlier" | "formal" | "template") {
    await withBusy("ai", async () => {
      const value = current();
      const audienceText = value.audience ? `${value.audience.kind === "signup" ? "people who just signed up" : value.audience.kind === "signin" ? "people who signed in recently" : "new and returning members"}` : "";
      const result = await mailFetch<{ draft: { subject: string; preheader: string; body_html: string; art: ArtSpec; template_name?: string; category?: string } }>("/api/super-admin/mail-play/ai", {
        method: "POST", json: { mode, brief: aiBrief, tone: aiTone, audience: audienceText, current: mode === "write" || mode === "template" ? undefined : { subject: value.subject, body_html: value.body_html } },
      });
      loadBody({ subject: result.draft.subject, preheader: result.draft.preheader, body_html: result.draft.body_html, ...(kind === "template" && result.draft.template_name ? { name: result.draft.template_name, category: result.draft.category } : {}) });
      if (aiArt) { const art = await drawArt(result.draft.art); update({ art: [art, ...draftRef.current.art.filter(item => item.placement !== "top")] }); }
      setPanel("preview");
    });
  }

  async function upload(file: File, inline: boolean) {
    await withBusy("upload", async () => {
      const form = new FormData(); form.set("file", file); if (inline) form.set("inline", "1");
      const { attachment } = await mailFetch<{ attachment: MailAttachment }>("/api/super-admin/mail-play/upload", { method: "POST", body: form });
      if (inline) { editorRef.current?.focus(); document.execCommand("insertHTML", false, `<img src="${attachment.url}" alt="${file.name.replace(/"/g, "")}" style="max-width:100%;height:auto;border-radius:10px">`); update({ body_html: body() }); }
      else update({ attachments: [...draftRef.current.attachments, attachment] });
    });
  }

  async function addFlyer() {
    await withBusy("flyer", async () => {
      const value = current();
      const spec = value.art[0]?.spec ?? (await mailFetch<{ spec: ArtSpec }>("/api/super-admin/mail-play/art", { method: "POST", json: { suggest: value.subject } })).spec;
      const { attachment } = await mailFetch<{ attachment: MailAttachment }>("/api/super-admin/mail-play/art", { method: "POST", json: { flyer: { spec, body_html: value.body_html } } });
      update({ attachments: [...draftRef.current.attachments, attachment] });
      onToast("PDF flyer attached");
    });
  }

  async function openLists() {
    try { setListPicker((await mailFetch<{ lists: MailList[] }>("/api/super-admin/mail-play/lists")).lists); }
    catch (failure) { onToast(errorText(failure), "error"); }
  }
  async function addList(list: MailList) {
    await withBusy("draft", async () => {
      const result = await mailFetch<{ people: Recipient[]; suppressed: number }>(`/api/super-admin/mail-play/lists?recipients=${list.id}`);
      update({ to_recipients: mergeRecipients(draftRef.current.to_recipients, result.people), list_ids: [...new Set([...(draftRef.current.list_ids ?? []), list.id])] });
      setListPicker(null);
      onToast(`${result.people.length} from “${list.name}” added${result.suppressed ? ` · ${result.suppressed} unsubscribed left out` : ""}`);
    });
  }

  const preview = useMemo(() => {
    if (panel !== "preview") return "";
    // The editor reports every keystroke, so the draft's body is current here.
    const value = draft;
    const person = value.to_recipients[0] ?? { email: "learner@example.com", name: "Asha Verma" };
    return renderEmail({ subject: personalize(value.subject, person, SITE, false), preheader: value.preheader, body_html: personalize(value.body_html, person, SITE), art: value.art, brand: BRAND, siteUrl: SITE });
  }, [panel, draft]);

  const count = draft.to_recipients.length;
  const blanks = useMemo(() => placeholdersIn(`${draft.subject} ${draft.body_html}`), [draft.subject, draft.body_html]);
  const withFiles = draft.attachments.length > 0 || draft.art.some(item => item.attach);
  const limitNote = draft.send_mode === "together" ? count > 50 ? "Send together allows at most 50 people." : "" : withFiles && config && count > config.maxWithFiles ? `With attachments, at most ${config.maxWithFiles} people per send.` : config && count > config.maxRecipients ? `At most ${config.maxRecipients} people per send.` : "";
  const canSend = kind === "mail" && config?.configured && count > 0 && !busy && !limitNote;
  const title = kind === "template" ? (draft.id ? "Edit template" : "New template") : draft.id ? "Edit message" : "New message";

  async function close() {
    const now = current();
    if (kind === "mail" && JSON.stringify(now) !== savedSnapshot.current && (now.subject || now.to_recipients.length || now.body_html.replace(/<[^>]+>/g, "").trim())) {
      try { const result = await mailFetch<{ message: MailMessage }>("/api/super-admin/mail-play", { method: "POST", json: { action: "draft", message: payload(now) } }); onSaved({ message: result.message, action: "autosave" }); onToast("Saved to Drafts"); }
      catch (failure) { if (!confirm(`${errorText(failure)}\n\nClose without saving?`)) return; }
    }
    onClose();
  }

  if (minimized) return <div className={styles.composerMin}>
    <button type="button" onClick={() => setMinimized(false)}><b>{draft.subject || title}</b><span>{count ? `${count} recipient${count === 1 ? "" : "s"}` : ""}</span></button>
    <button type="button" onClick={() => setMinimized(false)} aria-label="Expand"><Maximize2 size={14} /></button>
    <button type="button" onClick={() => void close()} aria-label="Close"><X size={14} /></button>
  </div>;

  return <div className={styles.composerScrim} onKeyDown={event => { if (event.key === "Escape" && !picker) void close(); }}>
    <div className={styles.composer} role="dialog" aria-modal="true" aria-label={title}>
      <header className={styles.composerHead}>
        <b>{title}</b>
        {kind === "mail" && <span className={styles.muted}>{draft.id ? "Autosaves to Drafts" : ""}</span>}
        <span className={styles.grow} />
        {kind === "mail" && <button type="button" className={styles.iconButton} onClick={() => setMinimized(true)} aria-label="Minimise" title="Minimise"><Minimize2 size={15} /></button>}
        <button type="button" className={styles.iconButton} onClick={() => void close()} aria-label="Close" title="Save & close"><X size={16} /></button>
      </header>

      <div className={styles.composerBody}>
        <div className={styles.composerMain}>
          {kind === "template" ? <div className={styles.fieldRow}>
            <label className={styles.field}><span className={styles.fieldLabel}>Name</span><input value={draft.name ?? ""} onChange={event => update({ name: event.target.value })} placeholder="Template name" maxLength={120} /></label>
            <label className={styles.field}><span className={styles.fieldLabel}>Group</span><input list="mail-template-groups" value={draft.category ?? ""} onChange={event => update({ category: event.target.value })} placeholder="tech, board-exams, govt-exams…" maxLength={40} />
              <datalist id="mail-template-groups">{TEMPLATE_GROUPS.map(group => <option key={group.id} value={group.id}>{group.label}</option>)}</datalist></label>
          </div> : <>
            <RecipientField label="To" value={draft.to_recipients} onChange={to_recipients => update({ to_recipients, ...(to_recipients.length ? {} : { list_ids: [] }) })} onAudience={() => setPicker(true)} onLists={() => void openLists()} autoFocus={!count} />
            <div className={styles.fieldInline}>
              {!showCc && <button type="button" className={styles.linkButton} onClick={() => setShowCc(true)}>Cc / Bcc</button>}
              <div className={styles.modeSwitch} role="radiogroup" aria-label="How to send">
                <button type="button" role="radio" aria-checked={draft.send_mode === "individual"} onClick={() => update({ send_mode: "individual" })} title="One personalised email per person; nobody sees the others">Individually (bulk)</button>
                <button type="button" role="radio" aria-checked={draft.send_mode === "together"} onClick={() => update({ send_mode: "together" })} title="One email, everyone in To (max 50)">Together</button>
              </div>
              <span className={styles.muted}>{count ? `${count.toLocaleString("en-IN")} recipient${count === 1 ? "" : "s"}` : ""}{draft.audience ? ` · from ${draft.audience.kind === "both" ? "sign-ups & sign-ins" : draft.audience.kind === "signup" ? "sign-ups" : "sign-ins"} ${draft.audience.from === draft.audience.to ? draft.audience.from : `${draft.audience.from} → ${draft.audience.to}`}` : ""}</span>
            </div>
            {showCc && <>
              <RecipientField label="Cc" value={draft.cc.map(email => ({ email }))} onChange={next => update({ cc: next.map(item => item.email) })} />
              <RecipientField label="Bcc" value={draft.bcc.map(email => ({ email }))} onChange={next => update({ bcc: next.map(item => item.email) })} />
              {draft.send_mode === "individual" && (draft.cc.length > 0 || draft.bcc.length > 0) && <p className={styles.note}>Cc and Bcc apply only when sending Together.</p>}
            </>}
            <div className={styles.fieldRow}>
              <label className={styles.field}><span className={styles.fieldLabel}>From name</span><input value={draft.from_name} onChange={event => update({ from_name: event.target.value })} placeholder={config?.from?.replace(/\s*<.*$/, "") || BRAND} maxLength={120} /></label>
              <label className={styles.field}><span className={styles.fieldLabel}>Reply-to</span><input type="email" value={draft.reply_to ?? ""} onChange={event => update({ reply_to: event.target.value || null })} placeholder={config?.replyTo || "Optional"} maxLength={320} aria-invalid={!!draft.reply_to && !isEmail(draft.reply_to)} /></label>
            </div>
          </>}
          <label className={styles.field}><span className={styles.fieldLabel}>Subject</span><input className={styles.subject} value={draft.subject} onChange={event => update({ subject: event.target.value })} placeholder="Subject" maxLength={300} /></label>
          <label className={styles.field}><span className={styles.fieldLabel}>Preview text</span><input value={draft.preheader} onChange={event => update({ preheader: event.target.value })} placeholder="The line inboxes show after the subject" maxLength={300} /></label>

          {blanks.length > 0 && <p className={styles.blanksWarn}><AlertTriangle size={14} aria-hidden="true" /><span>Fill in before sending: {blanks.map(item => <code key={item}>{item}</code>)}</span></p>}
          {draft.art.filter(item => item.placement === "top").map(item => <figure key={item.id} className={styles.artInline}><img src={item.url} alt={item.spec.headline} /><button type="button" onClick={() => update({ art: draft.art.filter(art => art.id !== item.id) })} aria-label="Remove artwork"><X size={14} /></button></figure>)}
          <Editor key={editorKey} html={draft.body_html} editorRef={editorRef} onChange={body_html => update({ body_html })} />
          {draft.art.filter(item => item.placement === "bottom").map(item => <figure key={item.id} className={styles.artInline}><img src={item.url} alt={item.spec.headline} /><button type="button" onClick={() => update({ art: draft.art.filter(art => art.id !== item.id) })} aria-label="Remove artwork"><X size={14} /></button></figure>)}

          {(draft.attachments.length > 0 || draft.art.some(item => item.attach)) && <ul className={styles.attachments} aria-label="Attachments">
            {draft.attachments.map(file => <li key={file.id}><FileText size={14} aria-hidden="true" /><a href={file.url} target="_blank" rel="noreferrer">{file.name}</a><span>{fileSize(file.size)}</span>{file.generated && <span className={styles.tag}>auto</span>}<button type="button" onClick={() => update({ attachments: draft.attachments.filter(item => item.id !== file.id) })} aria-label={`Remove ${file.name}`}><X size={13} /></button></li>)}
            {draft.art.filter(item => item.attach).map(item => <li key={item.id}><ImageIcon size={14} aria-hidden="true" /><span>{item.spec.kind}-{item.spec.theme}.png</span><span className={styles.tag}>artwork</span></li>)}
          </ul>}
          {error && <p className={styles.warn} role="alert">{error}</p>}
        </div>

        <aside className={styles.composerSide} aria-label="Tools">
          <div className={styles.tabs} role="tablist">
            {([["templates", "Templates", LayoutTemplate], ["ai", "AI writer", Bot], ["design", "Artwork", ImageIcon], ["preview", "Preview", Eye]] as const).map(([id, label, Icon]) =>
              <button key={id} type="button" role="tab" aria-selected={panel === id} onClick={() => { if (id === "preview") update({ body_html: body() }); setPanel(id); }}><Icon size={14} aria-hidden="true" />{label}</button>)}
          </div>

          {panel === "templates" && <div className={styles.sidePanel}>
            <ul className={styles.templatePick}>
              {templates.map(template => <li key={template.id}><button type="button" onClick={() => void applyTemplate(template)} disabled={!!busy}>
                <span className={styles.templateSwatch} style={template.art[0] ? { backgroundImage: `url(${template.art[0].url})` } : template.artSpec ? { background: `linear-gradient(135deg, ${ART_THEMES[template.artSpec.theme].from}, ${ART_THEMES[template.artSpec.theme].to})` } : undefined} aria-hidden="true" />
                <span><b>{template.name}</b><small>{template.category}{template.builtIn ? " · starter" : ""}</small></span>
              </button></li>)}
            </ul>
            <button type="button" className={styles.ghostButton} onClick={() => void saveTemplate()} disabled={!!busy}><Save size={14} aria-hidden="true" />Save this message as a template</button>
          </div>}

          {panel === "ai" && <div className={styles.sidePanel}>
            {!config?.ai && <p className={styles.warn}>No AI provider is configured. Add ANTHROPIC_API_KEY (or another provider) to use the writer.</p>}
            <label className={styles.field}><span className={styles.fieldLabel}>What should it say?</span><textarea rows={5} value={aiBrief} onChange={event => setAiBrief(event.target.value)} placeholder={kind === "template" ? "e.g. A reusable Diwali greeting that thanks learners and invites them back" : "e.g. Wish everyone Merry Christmas, thank them for learning with us this year and invite them to try the new mock tests"} maxLength={2000} /></label>
            <label className={styles.field}><span className={styles.fieldLabel}>Tone</span><select value={aiTone} onChange={event => setAiTone(event.target.value)}>{TONES.map(tone => <option key={tone}>{tone}</option>)}</select></label>
            <label className={styles.check}><input type="checkbox" checked={aiArt} onChange={event => setAiArt(event.target.checked)} />Design matching artwork too</label>
            <button type="button" className={styles.primaryButton} disabled={!config?.ai || !!busy || aiBrief.trim().length < 3} onClick={() => void runAi(kind === "template" ? "template" : "write")}>{busy === "ai" ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} />}{kind === "template" ? "Generate template" : "Write it for me"}</button>
            <p className={styles.fieldLabel}>Rewrite what is there</p>
            <div className={styles.chips}>
              {([["improve", "Improve"], ["shorter", "Shorter"], ["friendlier", "Friendlier"], ["formal", "More formal"]] as const).map(([mode, label]) => <button key={mode} type="button" className={styles.chip} disabled={!config?.ai || !!busy} onClick={() => void runAi(mode)}><Wand2 size={13} aria-hidden="true" />{label}</button>)}
            </div>
            <p className={styles.note}>The writer fills the subject, preview text and body. Review facts such as prices and dates before sending.</p>
          </div>}

          {panel === "design" && <div className={styles.sidePanel}>
            <div className={styles.chips}>
              <button type="button" className={styles.primaryButton} disabled={!!busy} onClick={() => void withBusy("art", async () => { const art = await autoDesign(); update({ art: [art, ...draftRef.current.art] }); })}>{busy === "art" ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} />}Auto-design</button>
              <button type="button" className={styles.ghostButton} disabled={!!busy} onClick={() => void withBusy("art", async () => { const art = await drawArt(seasonalArt()); update({ art: [art, ...draftRef.current.art] }); })}><Sparkles size={14} aria-hidden="true" />Seasonal greeting</button>
              <button type="button" className={styles.ghostButton} disabled={!!busy} onClick={() => void addFlyer()}>{busy === "flyer" ? <Loader2 size={14} className="spin" /> : <FileText size={14} aria-hidden="true" />}PDF flyer</button>
            </div>
            {draft.art.length > 0 && <ul className={styles.artList}>
              {draft.art.map(item => <li key={item.id}>
                <img src={item.url} alt={item.spec.headline} />
                <div>
                  <select value={item.placement} aria-label="Position" onChange={event => update({ art: draft.art.map(art => art.id === item.id ? { ...art, placement: event.target.value as "top" | "bottom" } : art) })}><option value="top">Above message</option><option value="bottom">Below message</option></select>
                  <label className={styles.check}><input type="checkbox" checked={item.attach} onChange={event => update({ art: draft.art.map(art => art.id === item.id ? { ...art, attach: event.target.checked } : art) })} />Also attach as file</label>
                  <input type="url" placeholder="Link when clicked (optional)" value={item.link ?? ""} onChange={event => update({ art: draft.art.map(art => art.id === item.id ? { ...art, link: event.target.value || undefined } : art) })} />
                  <button type="button" className={styles.linkButton} onClick={() => update({ art: draft.art.filter(art => art.id !== item.id) })}><Trash2 size={13} aria-hidden="true" />Remove</button>
                </div>
              </li>)}
            </ul>}
            <p className={styles.fieldLabel}>Design your own</p>
            <ArtForm busy={busy === "art"} initial={draft.art[0]?.spec} onDraw={spec => void withBusy("art", async () => { const art = await drawArt(spec); update({ art: [art, ...draftRef.current.art] }); })} />
          </div>}

          {panel === "preview" && <div className={styles.sidePanel}>
            <div className={styles.chips}>
              <button type="button" className={styles.chip} aria-pressed={device === "desktop"} onClick={() => setDevice("desktop")}><Monitor size={13} aria-hidden="true" />Desktop</button>
              <button type="button" className={styles.chip} aria-pressed={device === "mobile"} onClick={() => setDevice("mobile")}><Smartphone size={13} aria-hidden="true" />Mobile</button>
              <button type="button" className={styles.chip} onClick={() => update({ body_html: body() })}>Refresh</button>
            </div>
            <p className={styles.note}>Shown as {draft.to_recipients[0]?.name || draft.to_recipients[0]?.email || "a sample learner"} will see it.</p>
            <iframe title="Email preview" className={styles.preview} data-device={device} srcDoc={preview} sandbox="" />
          </div>}
        </aside>
      </div>

      <footer className={styles.composerFoot}>
        {kind === "mail" ? <>
          <div className={styles.sendGroup}>
            <button type="button" className={styles.sendButton} disabled={!canSend} onClick={() => void submit("send")} title={!config?.configured ? "Set RESEND_API_KEY and MAIL_FROM to send" : undefined}>{busy === "send" ? <Loader2 size={16} className="spin" /> : <Send size={16} />}Send</button>
            <button type="button" className={styles.sendMore} disabled={!canSend} onClick={() => setScheduleOpen(!scheduleOpen)} aria-label="Schedule send" aria-expanded={scheduleOpen}><CalendarClock size={16} /></button>
            {scheduleOpen && <div className={styles.schedulePop} role="dialog" aria-label="Schedule send">
              <b>Schedule send</b>
              {[["Tomorrow 9:00 AM", 1, 9], ["Tomorrow 6:00 PM", 1, 18], ["Monday 9:00 AM", (8 - new Date().getDay()) % 7 || 7, 9]].map(([label, days, hour]) => <button key={label as string} type="button" onClick={() => { const t = new Date(); t.setDate(t.getDate() + Number(days)); t.setHours(Number(hour), 0, 0, 0); setScheduleAt(new Date(t.getTime() - t.getTimezoneOffset() * 60_000).toISOString().slice(0, 16)); }}>{label}</button>)}
              <label><Clock size={14} aria-hidden="true" /><input type="datetime-local" value={scheduleAt} onChange={event => setScheduleAt(event.target.value)} /></label>
              <button type="button" className={styles.primaryButton} disabled={!scheduleAt || !!busy} onClick={() => { setScheduleOpen(false); void submit("schedule"); }}>Schedule</button>
            </div>}
          </div>
          <button type="button" className={styles.ghostButton} onClick={() => void submit("draft")} disabled={!!busy}>{busy === "draft" ? <Loader2 size={14} className="spin" /> : <Save size={14} />}Save draft</button>
          <button type="button" className={styles.ghostButton} onClick={() => void submit("test")} disabled={!!busy || !config?.configured} title="Send one copy to your own address"><FlaskConical size={14} />Send test</button>
        </> : <button type="button" className={styles.sendButton} onClick={() => void saveTemplate()} disabled={!!busy || !draft.name?.trim()}>{busy === "template" ? <Loader2 size={16} className="spin" /> : <Save size={16} />}Save template</button>}
        <button type="button" className={styles.iconButton} onClick={() => fileRef.current?.click()} disabled={!!busy} aria-label="Attach files" title="Attach files (up to 10 MB each)">{busy === "upload" ? <Loader2 size={16} className="spin" /> : <Paperclip size={16} />}</button>
        <button type="button" className={styles.iconButton} onClick={() => imageRef.current?.click()} disabled={!!busy} aria-label="Insert image" title="Insert image into the message"><ImageIcon size={16} /></button>
        <input ref={fileRef} type="file" multiple hidden onChange={event => { const files = [...(event.target.files ?? [])]; event.target.value = ""; void (async () => { for (const file of files.slice(0, 10)) await upload(file, false); })(); }} />
        <input ref={imageRef} type="file" accept="image/*" hidden onChange={event => { const file = event.target.files?.[0]; event.target.value = ""; if (file) void upload(file, true); }} />
        {kind === "mail" && <label className={styles.check} title="If the message has no artwork when you send it, design a banner or greeting for it automatically"><input type="checkbox" checked={autoArt} onChange={event => setAutoArt(event.target.checked)} />Auto-add banner on send</label>}
        {kind === "mail" && <label className={styles.check} title={draft.send_mode === "together" ? "Tracking needs individual sending" : "Count opens and clicks per person (an unsubscribe link is always added)"}><input type="checkbox" checked={draft.send_mode === "individual" && draft.track !== false} disabled={draft.send_mode === "together"} onChange={event => update({ track: event.target.checked })} /><Activity size={13} aria-hidden="true" />Track opens &amp; clicks</label>}
        <span className={styles.grow} />
        {limitNote && <span className={styles.fieldError}>{limitNote}</span>}
        {kind === "mail" && !config?.configured && <span className={styles.muted}>Sending is off until email is configured</span>}
        <button type="button" className={styles.iconButton} onClick={() => { if (confirm("Discard this message? Unsaved changes are lost.")) onClose(); }} aria-label="Discard" title="Discard"><Trash2 size={16} /></button>
      </footer>
    </div>

    {listPicker && <div className={styles.pickerScrim} role="dialog" aria-modal="true" aria-label="Add a contact list" onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); setListPicker(null); } }}>
      <div className={styles.picker} style={{ width: "min(560px, 100%)" }}>
        <header className={styles.composerHead}><ListChecks size={16} aria-hidden="true" /><b>Add a contact list</b><span className={styles.grow} /><button type="button" className={styles.iconButton} onClick={() => setListPicker(null)} aria-label="Close" autoFocus><X size={16} /></button></header>
        <section>{listPicker.length ? <ul className={styles.templatePick}>{listPicker.map(list => <li key={list.id}><button type="button" disabled={!list.members || !!busy} onClick={() => void addList(list)}>
          <span className={styles.listDot} data-color={list.color} aria-hidden="true" /><span><b>{list.name}</b><small>{list.members.toLocaleString("en-IN")} contact{list.members === 1 ? "" : "s"}{list.description ? ` · ${list.description}` : ""}</small></span>
        </button></li>)}</ul> : <p className={styles.note}>No lists yet. Create them under Contact lists, or save people from Audience.</p>}</section>
      </div>
    </div>}

    {picker && <div className={styles.pickerScrim} role="dialog" aria-modal="true" aria-label="Add recipients from your audience" onKeyDown={event => { if (event.key === "Escape") { event.stopPropagation(); setPicker(false); } }}>
      <div className={styles.picker}>
        <header className={styles.composerHead}><UserPlus size={16} aria-hidden="true" /><b>Add people who signed up or signed in</b><span className={styles.grow} /><button type="button" className={styles.iconButton} onClick={() => setPicker(false)} aria-label="Close"><X size={16} /></button></header>
        <MailAudience compact onAdd={(people, query) => { update({ to_recipients: mergeRecipients(draftRef.current.to_recipients, people), audience: query }); setPicker(false); onToast(`${people.length} added`); }} />
      </div>
    </div>}
  </div>;
}
