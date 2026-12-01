"use client";
import { useEffect, useRef, useState } from "react";
import { BotMessageSquare, Briefcase, Ear, Eye, EyeOff, Loader2, Mail, Mic, MicOff, Play, Presentation, RotateCcw, Send, Square, Stethoscope, Target, Trash2, UserRound, Users, Volume2, X } from "lucide-react";
import { ProMarkdown } from "./pro-markdown";
import { speak, type Tr } from "./english-speech";
import { requestJson } from "@/lib/client";
import type { CoachState } from "@/lib/quiz-progress";
import styles from "./improve-english.module.css";

/*
 * The Executive & Professional English Coach (user request 2026-12-01), the last tab of "Improve English" in the IELTS
 * dashboard. The learner's profile (level, role and industry, goals, time per session) and the chat are kept in this
 * browser; every message goes to /api/english/coach (lib/server/english-coach.ts) with the profile and the weak spots
 * found so far, which the coach reports on a hidden "WEAK_SPOTS:" line after each feedback turn. Listening scripts
 * (between [LISTEN] and [/LISTEN]) are read aloud and their text stays hidden until the learner chooses to see it; the
 * microphone (where the browser supports speech recognition) turns spoken answers into text for speaking practice.
 */
type Message = { role: "user" | "assistant"; content: string };
type Profile = { level: string; role: string; goals: string; minutes: string };
const KEY = { profile: "mc-english-coach:profile", chat: "mc-english-coach:chat", weak: "mc-english-coach:weak" };
const read = <T,>(key: string, fallback: T): T => { try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) as T : fallback; } catch { return fallback; } };
const save = (key: string, value: unknown) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} };
const LEVELS = ["A2 · Elementary", "B1 · Intermediate", "B2 · Upper intermediate", "C1 · Advanced", "C2 · Proficient"];
const START = "Begin now by running the Quick Diagnostic in Step 1.";
const SCENARIOS: { icon: typeof Users; en: string; hi: string; prompt: string }[] = [
  { icon: Users, en: "Meeting role-play", hi: "मीटिंग रोल-प्ले", prompt: "Let's practise a meeting. Set a realistic scenario for my role and play my manager; ask me for a status update, then push back on one point." },
  { icon: Ear, en: "Listening practice", hi: "लिसनिंग अभ्यास", prompt: "Give me a listening practice: a short workplace voicemail or meeting clip at my level with comprehension and detail questions. Keep the script hidden until I answer." },
  { icon: Mail, en: "Fix my email", hi: "मेरा ईमेल सुधारें", prompt: "I want to improve a work email. Ask me to paste my rough draft, then rewrite it in a clear, professional tone while keeping my voice." },
  { icon: Target, en: "Tense drill", hi: "टेंस ड्रिल", prompt: "Give me a quick tense drill using real workplace sentences: present perfect vs past simple, and future forms for commitments. One sentence at a time." },
  { icon: Briefcase, en: "Interview practice", hi: "इंटरव्यू अभ्यास", prompt: "Run a job interview for my role. Ask one question at a time and give targeted feedback on each answer." },
  { icon: Presentation, en: "Elevator pitch", hi: "एलिवेटर पिच", prompt: "Help me practise a 30-second elevator pitch about my work. Ask me to try first, then coach me." },
  { icon: Stethoscope, en: "Negotiation", hi: "नेगोशिएशन", prompt: "Simulate a negotiation with a client who wants a lower price and a faster deadline. Stay in character and coach me after each turn." },
];

/** The coach's reply without its hidden weak-spot line, and the spots on it. */
function split(content: string): { text: string; spots: string[] } {
  const match = /\n?\s*WEAK_SPOTS:\s*(.*)\s*$/i.exec(content);
  const text = (match ? content.slice(0, match.index) : content.replace(/\n?\s*WEAK_SPOTS:?[^\n]*$/i, "")).trimEnd();
  return { text, spots: match ? match[1].split(";").map(s => s.trim()).filter(s => s.length > 2 && s.length <= 80) : [] };
}

export function EnglishCoach({ tr }: { tr: Tr }) {
  const [profile, setProfile] = useState<Profile>({ level: "", role: "", goals: "", minutes: "" });
  const [messages, setMessages] = useState<Message[]>([]);
  const [weak, setWeak] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);
  const abort = useRef<AbortController | null>(null);
  const end = useRef<HTMLDivElement>(null);
  // The profile, chat and weak spots are kept in this browser, read after hydration.
  useEffect(() => {
    const saved = read<Profile | null>(KEY.profile, null);
    setProfile(saved ?? { level: "", role: "", goals: "", minutes: "" }); setEditing(!saved); // eslint-disable-line react-hooks/set-state-in-effect -- browser storage is only readable after hydration.
    setMessages(read<Message[]>(KEY.chat, [])); setWeak(read<string[]>(KEY.weak, []));
  }, []);
  useEffect(() => { end.current?.scrollIntoView({ behavior: "smooth", block: "end" }); }, [messages.length]);
  // The account's copy in Supabase (/api/english/coach/state) wins over this browser's, so the coach follows the
  // learner across devices; every change is saved back a moment later (not while typing the profile or streaming).
  const [synced, setSynced] = useState(false);
  useEffect(() => {
    let live = true;
    requestJson<{ state: CoachState | null; stored: boolean }>("/api/english/coach/state").then(({ state }) => {
      if (!live || !state) return;
      const remote = { level: "", role: "", goals: "", minutes: "", ...state.profile };
      if (Object.values(state.profile).some(Boolean)) { setProfile(remote); save(KEY.profile, remote); setEditing(false); }
      if (state.weakSpots.length) { setWeak(state.weakSpots); save(KEY.weak, state.weakSpots); }
      if (state.messages.length) { setMessages(state.messages); save(KEY.chat, state.messages); }
    }).catch(() => {}).finally(() => { if (live) setSynced(true); });
    return () => { live = false; };
  }, []);
  useEffect(() => {
    if (!synced || busy || editing) return;
    const timer = setTimeout(() => {
      void requestJson("/api/english/coach/state", { method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, weakSpots: weak, messages: messages.slice(-60).map(m => ({ role: m.role, content: m.content.slice(0, 12000) })) }) }).catch(() => {});
    }, 1500);
    return () => clearTimeout(timer);
  }, [synced, busy, editing, profile, weak, messages]);

  const send = async (text: string) => {
    const content = text.trim(); if (!content || busy) return;
    const history: Message[] = [...messages, { role: "user", content }];
    setMessages([...history, { role: "assistant", content: "" }]); setDraft(""); setBusy(true); setError(null);
    const controller = new AbortController(); abort.current = controller;
    let reply = "";
    try {
      const response = await fetch("/api/english/coach", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", signal: controller.signal,
        body: JSON.stringify({ messages: history.slice(-30), profile, weakSpots: weak }) });
      if (!response.ok || !response.body) { const body = await response.json().catch(() => ({})); throw new Error(body.error ?? "service_error"); }
      const reader = response.body.getReader(); const decoder = new TextDecoder();
      for (;;) {
        const { value, done } = await reader.read(); if (done) break;
        reply += decoder.decode(value, { stream: true });
        setMessages([...history, { role: "assistant", content: reply }]);
      }
      const { spots } = split(reply);
      if (spots.length) setWeak(current => { const next = [...new Set([...spots, ...current].map(s => s.toLowerCase()))].slice(0, 12); save(KEY.weak, next); return next; });
      const finished = [...history, { role: "assistant" as const, content: reply }];
      setMessages(finished); save(KEY.chat, finished.slice(-60));
    } catch (failure) {
      if (controller.signal.aborted) { const kept = reply ? [...history, { role: "assistant" as const, content: reply }] : history; setMessages(kept); save(KEY.chat, kept.slice(-60)); }
      else { setMessages(history); save(KEY.chat, history.slice(-60)); setError(failure instanceof Error ? failure.message : "service_error"); }
    } finally { setBusy(false); abort.current = null; }
  };
  const saveProfile = () => { save(KEY.profile, profile); setEditing(false); };
  const reset = () => { abort.current?.abort(); setMessages([]); save(KEY.chat, []); setError(null); };

  return <div className={styles.coach}>
    <aside className={styles.coachSide}>
      <section className={styles.profile}>
        <h3><UserRound size={16} aria-hidden="true" />{tr("My profile", "मेरी प्रोफ़ाइल")}</h3>
        {editing ? <form onSubmit={e => { e.preventDefault(); saveProfile(); }}>
          <label>{tr("Current English level", "वर्तमान अंग्रेज़ी स्तर")}<select value={profile.level} onChange={e => setProfile(p => ({ ...p, level: e.target.value }))}>
            <option value="">{tr("Not sure: the diagnostic will tell", "पता नहीं: डायग्नोस्टिक बताएगा")}</option>{LEVELS.map(l => <option key={l} value={l}>{l}</option>)}</select></label>
          <label>{tr("My role & industry", "मेरी भूमिका व उद्योग")}<input value={profile.role} maxLength={160} onChange={e => setProfile(p => ({ ...p, role: e.target.value }))} placeholder="e.g. Product Manager in SaaS" /></label>
          <label>{tr("Primary goals", "मुख्य लक्ष्य")}<textarea value={profile.goals} maxLength={600} rows={3} onChange={e => setProfile(p => ({ ...p, goals: e.target.value }))} placeholder="e.g. sound more confident in client calls, write sharper emails, stop mixing up tenses" /></label>
          <label>{tr("Time per session", "प्रति सत्र समय")}<select value={profile.minutes} onChange={e => setProfile(p => ({ ...p, minutes: e.target.value }))}>
            <option value="">{tr("Choose", "चुनें")}</option>{["10–15 minutes", "20–30 minutes", "30–45 minutes", "45–60 minutes"].map(m => <option key={m} value={m}>{m}</option>)}</select></label>
          <button type="submit" className={styles.primary}>{tr("Save profile", "प्रोफ़ाइल सहेजें")}</button>
        </form> : <>
          <dl>
            <div><dt>{tr("Level", "स्तर")}</dt><dd>{profile.level || tr("From the diagnostic", "डायग्नोस्टिक से")}</dd></div>
            <div><dt>{tr("Role", "भूमिका")}</dt><dd>{profile.role || "–"}</dd></div>
            <div><dt>{tr("Goals", "लक्ष्य")}</dt><dd>{profile.goals || "–"}</dd></div>
            <div><dt>{tr("Session", "सत्र")}</dt><dd>{profile.minutes || "–"}</dd></div>
          </dl>
          <button type="button" className={styles.ghost} onClick={() => setEditing(true)}>{tr("Edit profile", "प्रोफ़ाइल बदलें")}</button>
        </>}
      </section>
      <section className={styles.weak}>
        <h3><Target size={16} aria-hidden="true" />{tr("My weak spots", "मेरी कमज़ोरियाँ")}</h3>
        {weak.length ? <ul>{weak.map(spot => <li key={spot}>{spot}<button type="button" aria-label={tr(`Remove ${spot}`, `${spot} हटाएँ`)} onClick={() => setWeak(w => { const next = w.filter(s => s !== spot); save(KEY.weak, next); return next; })}><X size={12} aria-hidden="true" /></button></li>)}</ul>
          : <p>{tr("The coach notes your recurring mistakes here and brings them back for review in later sessions.", "कोच आपकी बार-बार होने वाली गलतियाँ यहाँ लिखता है और अगले सत्रों में उन्हें दोहराता है।")}</p>}
        {weak.length > 0 && <button type="button" className={styles.ghost} disabled={busy} onClick={() => send(`Give me a spaced-review drill on my weak spots: ${weak.join("; ")}. One item at a time.`)}><RotateCcw size={14} aria-hidden="true" />{tr("Review my weak spots", "कमज़ोरियाँ दोहराएँ")}</button>}
      </section>
    </aside>

    <section className={styles.chat} aria-label={tr("Coach chat", "कोच चैट")}>
      <header className={styles.chatHead}>
        <span className={styles.coachMark} aria-hidden="true"><BotMessageSquare size={20} /></span>
        <div><b>{tr("Executive & Professional English Coach", "एक्ज़िक्यूटिव व प्रोफ़ेशनल इंग्लिश कोच")}</b><small>{tr("Speaking, listening, reading, vocabulary, tenses, meetings, interviews and negotiations", "बोलना, सुनना, पढ़ना, शब्दावली, काल, मीटिंग, इंटरव्यू और नेगोशिएशन")}</small></div>
        {messages.length > 0 && <button type="button" className={styles.ghost} onClick={reset}><Trash2 size={14} aria-hidden="true" />{tr("New session", "नया सत्र")}</button>}
      </header>
      <div className={styles.log} aria-live="polite">
        {!messages.length && <div className={styles.welcome}>
          <p>{tr("Your coach starts with a quick diagnostic: 4–5 questions about your work and a short mini-test on tenses, tone and phrasing. Then every round is a scenario, your answer, targeted feedback and one takeaway for tomorrow.",
            "आपका कोच एक छोटे डायग्नोस्टिक से शुरू करता है: आपके काम पर 4–5 प्रश्न और काल, लहजे व वाक्य-रचना पर छोटा टेस्ट। फिर हर राउंड में एक स्थिति, आपका उत्तर, सटीक फ़ीडबैक और कल के लिए एक सीख।")}</p>
          <button type="button" className={styles.startCoach} onClick={() => send(START)}><Play size={16} aria-hidden="true" />{tr("Start my Quick Diagnostic", "मेरा क्विक डायग्नोस्टिक शुरू करें")}</button>
        </div>}
        {messages.map((m, i) => <Bubble key={i} message={m} tr={tr} streaming={busy && i === messages.length - 1} />)}
        <div ref={end} />
      </div>
      {error && <p className={styles.problem} role="alert">{error === "rate_limited" ? tr("You are sending messages quickly. Wait a minute and try again.", "आप बहुत जल्दी संदेश भेज रहे हैं। एक मिनट रुककर फिर कोशिश करें।")
        : error === "subscription_required" ? tr("The coach is part of the IELTS Achievers membership.", "कोच IELTS Achievers सदस्यता का हिस्सा है।")
        : error === "signin_required" ? tr("Sign in to your IELTS account to talk to the coach.", "कोच से बात करने के लिए IELTS खाते में साइन इन करें।")
        : tr("The coach is unavailable right now. Try again in a moment.", "कोच अभी उपलब्ध नहीं है। थोड़ी देर में फिर कोशिश करें।")}</p>}
      <div className={styles.scenarios} role="group" aria-label={tr("Practice scenarios", "अभ्यास की स्थितियाँ")}>
        {SCENARIOS.map(s => <button key={s.en} type="button" disabled={busy} onClick={() => send(s.prompt)}><s.icon size={14} aria-hidden="true" />{tr(s.en, s.hi)}</button>)}
      </div>
      <Composer draft={draft} setDraft={setDraft} busy={busy} onSend={() => send(draft)} onStop={() => abort.current?.abort()} tr={tr} />
    </section>
  </div>;
}

/** A message; a coach reply shows its Markdown, listening clips to play, and a button to hear it read aloud. */
function Bubble({ message, tr, streaming }: { message: Message; tr: Tr; streaming: boolean }) {
  if (message.role === "user") return <div className={styles.bubble} data-role="user"><p>{message.content === START ? tr("Start my Quick Diagnostic.", "मेरा क्विक डायग्नोस्टिक शुरू करें।") : message.content}</p></div>;
  const { text } = split(message.content);
  const parts = text.split(/\[LISTEN\]([\s\S]*?)(?:\[\/LISTEN\]|$)/);
  return <div className={styles.bubble} data-role="coach">
    {!text && streaming ? <p className={styles.typing}><Loader2 size={14} className={styles.spin} aria-hidden="true" />{tr("Coach is writing…", "कोच लिख रहा है…")}</p>
      : parts.map((part, i) => i % 2 ? <Listen key={i} script={part.trim()} tr={tr} done={!streaming} /> : part.trim() ? <ProMarkdown key={i} text={part.trim()} /> : null)}
    {!streaming && text && <button type="button" className={styles.speakSmall} onClick={() => speak(parts.filter((_, i) => i % 2 === 0).join(" ").replace(/[*#_`>-]/g, " "))} aria-label={tr("Read this reply aloud", "यह उत्तर सुनें")}><Volume2 size={13} aria-hidden="true" />{tr("Read aloud", "सुनें")}</button>}
  </div>;
}
function Listen({ script, tr, done }: { script: string; tr: Tr; done: boolean }) {
  const [show, setShow] = useState(false);
  return <div className={styles.listen}>
    <b><Ear size={15} aria-hidden="true" />{tr("Listening clip", "लिसनिंग क्लिप")}</b>
    <button type="button" className={styles.primary} disabled={!done} onClick={() => speak(script, 0.95)}><Play size={14} aria-hidden="true" />{tr("Play", "चलाएँ")}</button>
    <button type="button" className={styles.ghost} onClick={() => window.speechSynthesis?.cancel()}><Square size={13} aria-hidden="true" />{tr("Stop", "रोकें")}</button>
    <button type="button" className={styles.ghost} aria-expanded={show} onClick={() => setShow(s => !s)}>{show ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}{show ? tr("Hide transcript", "ट्रांसक्रिप्ट छिपाएँ") : tr("Show transcript (after you answer)", "ट्रांसक्रिप्ट देखें (उत्तर के बाद)")}</button>
    {show && <p className={styles.transcript}>{script}</p>}
  </div>;
}

type Recognition = { lang: string; interimResults: boolean; continuous: boolean; start: () => void; stop: () => void; onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null; onend: (() => void) | null };
/** The message box: type, or speak (where the browser can turn speech into text). Enter sends, Shift+Enter is a new line. */
function Composer({ draft, setDraft, busy, onSend, onStop, tr }: { draft: string; setDraft: (value: string) => void; busy: boolean; onSend: () => void; onStop: () => void; tr: Tr }) {
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const recognition = useRef<Recognition | null>(null);
  useEffect(() => { setSupported(Boolean((window as unknown as Record<string, unknown>).SpeechRecognition ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition)); }, []); // eslint-disable-line react-hooks/set-state-in-effect -- browser support is only known in the browser.
  const toggleMic = () => {
    if (listening) { recognition.current?.stop(); return; }
    const Engine = ((window as unknown as Record<string, unknown>).SpeechRecognition ?? (window as unknown as Record<string, unknown>).webkitSpeechRecognition) as (new () => Recognition) | undefined;
    if (!Engine) return;
    const engine = new Engine(); engine.lang = "en-IN"; engine.interimResults = true; engine.continuous = true;
    const base = draft ? `${draft.trimEnd()} ` : "";
    engine.onresult = event => { setDraft(base + Array.from(event.results).map(r => r[0].transcript).join(" ").replace(/\s+/g, " ")); };
    engine.onend = () => setListening(false);
    recognition.current = engine; engine.start(); setListening(true);
  };
  return <form className={styles.composer} onSubmit={e => { e.preventDefault(); recognition.current?.stop(); onSend(); }}>
    <textarea value={draft} onChange={e => setDraft(e.target.value)} rows={2} maxLength={6000} placeholder={tr("Type or speak your answer…", "अपना उत्तर लिखें या बोलें…")} aria-label={tr("Your message", "आपका संदेश")}
      onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); recognition.current?.stop(); onSend(); } }} />
    {supported && <button type="button" className={styles.mic} data-on={listening || undefined} onClick={toggleMic} aria-pressed={listening} aria-label={listening ? tr("Stop speaking", "बोलना बंद करें") : tr("Speak your answer", "अपना उत्तर बोलें")} title={tr("Speaking practice: answer aloud", "बोलने का अभ्यास: उत्तर बोलकर दें")}>
      {listening ? <MicOff size={17} aria-hidden="true" /> : <Mic size={17} aria-hidden="true" />}</button>}
    {busy ? <button type="button" className={styles.ghost} onClick={onStop}><Square size={14} aria-hidden="true" />{tr("Stop", "रोकें")}</button>
      : <button type="submit" className={styles.primary} disabled={!draft.trim()}><Send size={15} aria-hidden="true" />{tr("Send", "भेजें")}</button>}
  </form>;
}
