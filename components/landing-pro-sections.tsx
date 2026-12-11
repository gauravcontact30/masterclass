"use client";

import { useEffect, useId, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent } from "react";
import dynamic from "next/dynamic";
import Image from "@/components/responsive-image";
import Link from "@/components/site-link";
import { ArrowRight, ArrowUpRight, Braces, Check, ChevronDown, ChevronLeft, ChevronRight, Code2, Copy, FileCode2, Layers, Lightbulb, Lock, PanelLeftClose, PanelLeftOpen, Pause, Play, Puzzle, Search, ShieldCheck, Sparkles, Star, Tags, Terminal, TriangleAlert, Waypoints, X, type LucideIcon } from "lucide-react";
import type { ApiKindCount, LandingApiGuide, LandingApiGuideEntry, LandingApiTech, LandingProPreview } from "@/lib/landing-pro-preview";
import { ExpandedText } from "./expanded-text";
import { useLanguage } from "./language-provider";
import { useVisiblePlayback } from "./use-visible-playback";
import { codeCased } from "@/lib/api-code-case";
import { PillPager } from "./pill-pager";
import { PagedCards, SignatureBlock, StarterBlock } from "./api-signature-block";
import { useStudyBuddyAccess } from "@/lib/study-buddy-access";
import { CodeFiles } from "./code-files";
import { ApiStudio } from "./api-studio";
import { API_KIND_ICON, API_TAB_LOOK } from "./api-tab-look";
import { LandingApiSearch } from "./landing-api-search";
import { LandingApiHero } from "./landing-api-hero";
import home from "./landing-home.module.css";
import frame from "./landing-section.module.css";
import styles from "./landing-pro-sections.module.css";
import { SmartSearch } from "./smart-search";

/** Short pill label and logo (public/images/tech) per Techy topic id. */
const TECH_PILLS: Record<string, { label: string; icon: string }> = {
  aws: { label: "AWS", icon: "aws" }, "agentic-ai": { label: "Agentic AI", icon: "claude" }, nextjs: { label: "Next.js", icon: "nextjs" },
  tanstack: { label: "TanStack", icon: "tanstack" }, zustand: { label: "Zustand", icon: "zustand" }, vitest: { label: "Vitest", icon: "vitest" },
  playwright: { label: "Playwright", icon: "playwright" }, react: { label: "React", icon: "react" }, typescript: { label: "TypeScript", icon: "typescript" },
  docker: { label: "Docker", icon: "docker" }, python: { label: "Python", icon: "python" }, javascript: { label: "JS Puzzles", icon: "javascript" },
  "aws-ai": { label: "AWS AI", icon: "aws" }, "aws-all": { label: "AWS Atlas", icon: "aws" }, "aws-devops": { label: "AWS DevOps", icon: "aws" },
};
/** The Coffee & Code page's cover tones, so Techy's cards read as the same family. */
const TONES = ["mint", "sky", "butter", "rose", "lavender", "peach", "sage", "sand"] as const;
const CARDS_PER_PAGE = 6;
const AUTOPLAY_MS = 9000;
const LANGUAGE_MS = 4500;
const API_TABS_PER_PAGE = 4;

/** The technology rail's collapsed state, kept across visits and shared by every category tab (user request 2026-12-10).
 *  Read through useSyncExternalStore so the server render (expanded) and the stored choice never mismatch. */
const RAIL_KEY = "masterclass:api-guide-rail";
const railListeners = new Set<() => void>();
function subscribeRail(listener: () => void) {
  railListeners.add(listener);
  window.addEventListener("storage", listener);
  return () => { railListeners.delete(listener); window.removeEventListener("storage", listener); };
}
function readRail() {
  try { return localStorage.getItem(RAIL_KEY) === "1"; } catch { return false; }
}
function writeRail(collapsed: boolean) {
  try { localStorage.setItem(RAIL_KEY, collapsed ? "1" : "0"); } catch {}
  railListeners.forEach(listener => listener());
}

function useText() {
  const { language } = useLanguage();
  return { locale: language === "hi" ? "hi-IN" : "en-IN", text: (en: string, hindi: string) => language === "hi" ? hindi : en };
}


/**
 * Techy, laid out like the dashboard's Coffee & Code page: search and topic chips over a grid of tone-covered topic
 * cards that turn a page every nine seconds (held while hovered or focused). Picking a card opens its interview question
 * of the week. Beside it, the week's "predict the output" puzzles and one everyday task written in five languages,
 * which cycle on their own until the visitor picks one. Fresh Tech Buzz stories on the same technologies close it.
 */
export function LandingTechy({ data }: Readonly<{ data: LandingProPreview["techy"] }>) {
  const { text, locale } = useText();
  const count = (value: number) => value.toLocaleString(locale);
  const section = useRef<HTMLElement>(null); const visible = useVisiblePlayback(section);
  const [query, setQuery] = useState(""); const [category, setCategory] = useState("All");
  const [page, setPage] = useState(0); const [playing, setPlaying] = useState(true); const [held, setHeld] = useState(false);
  const [topicId, setTopicId] = useState(data.topics[0]?.id); const [revealed, setRevealed] = useState(false);
  const [puzzle, setPuzzle] = useState(0); const [solved, setSolved] = useState(false);
  const [lang, setLang] = useState(0); const [langPinned, setLangPinned] = useState(false);
  const categories = useMemo(() => ["All", ...new Set(data.topics.map(topic => topic.category))], [data.topics]);
  const shown = useMemo(() => {
    const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return data.topics.filter(topic => (category === "All" || topic.category === category) && words.every(word => `${topic.title} ${topic.summary} ${topic.category}`.toLowerCase().includes(word)));
  }, [data.topics, query, category]);
  const pages = Math.max(1, Math.ceil(shown.length / CARDS_PER_PAGE));
  const current = Math.min(page, pages - 1);
  const running = playing && !held && visible && pages > 1;
  useEffect(() => { if (!running) return; const timer = setTimeout(() => setPage(value => (Math.min(value, pages - 1) + 1) % pages), AUTOPLAY_MS); return () => clearTimeout(timer); }, [running, current, pages]);
  const polyglot = data.polyglot;
  useEffect(() => { if (langPinned || !visible || !polyglot) return; const timer = setTimeout(() => setLang(value => (value + 1) % polyglot.snippets.length), LANGUAGE_MS); return () => clearTimeout(timer); }, [lang, langPinned, visible, polyglot]);
  const topic = data.topics.find(item => item.id === topicId) ?? data.topics[0];
  // A cached preview from before the puzzles existed has none; the section then simply shows no puzzle.
  const puzzles = data.puzzles ?? [];
  const quiz = puzzles[puzzle];
  const goPuzzle = (index: number) => { setPuzzle(Math.max(0, Math.min(puzzles.length - 1, index))); setSolved(false); };
  const snippet = polyglot?.snippets[lang];
  if (!topic) return null;
  const filter = (next: () => void) => { next(); setPage(0); };
  return <section ref={section} id="techy" className={frame.section} data-ground="wash" aria-labelledby="landing-techy-title"><div className={home.inner}>
    <header className={frame.head}>
      <div>
        <p className={frame.kicker}><Code2 size={14} aria-hidden="true" />Techy<span>{text(`${count(data.topics.length)} topics · new questions every week`, `${count(data.topics.length)} विषय`)}</span></p>
        <h3 data-h2="" id="landing-techy-title">{text("One topic, real code, ", "एक विषय, असली कोड, ")}<em>{text("read over a coffee.", "एक कप कॉफ़ी के साथ।")}</em></h3>
      </div>
      <div>
        <p className={frame.lede}><ExpandedText text={text("The frameworks, cloud services and testing tools teams hire for, each explained, questioned and coded. Browse the topics like articles, open one for this week's interview question, then try a code puzzle and see one idea written in five languages.", "वे फ़्रेमवर्क, क्लाउड सेवाएँ और टेस्टिंग टूल जिनके लिए टीमें भर्ती करती हैं, हर एक समझाया, पूछा और कोड किया गया।")} /></p>
        <dl className={frame.facts}>
          <div><dt>{text("Practice questions", "अभ्यास प्रश्न")}</dt><dd>{count(data.questionCount)}</dd></div>
          <div><dt>{text("Code puzzles", "कोड पहेलियाँ")}</dt><dd>{count(data.puzzleCount)}</dd></div>
          <div><dt>{text("Workplace words", "कार्यस्थल शब्द")}</dt><dd>{count(data.vocabularyCount)}</dd></div>
        </dl>
      </div>
    </header>

    <div className={styles.toolbar}>
      <label className={styles.find}><Search size={16} aria-hidden="true" /><SmartSearch clearable={false} value={query} onChange={event => filter(() => setQuery(event.target.value))} placeholder={text("Search topics, e.g. Docker or hooks", "विषय खोजें")} aria-label={text("Search Techy topics", "Techy विषय खोजें")} />{query && <button type="button" onClick={() => filter(() => setQuery(""))} aria-label={text("Clear search", "खोज साफ़ करें")}><X size={14} /></button>}</label>
      <div className={styles.chips} role="group" aria-label={text("Topic category", "विषय श्रेणी")}>{categories.map(name => <button type="button" key={name} aria-pressed={category === name} onClick={() => filter(() => setCategory(name))}>{name}</button>)}</div>
    </div>

    <div className={styles.cards} onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)} onFocus={() => setHeld(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setHeld(false); }}>
      {shown.length ? <ul key={`${current}-${category}-${query}`} className={styles.cardGrid}>
        {shown.slice(current * CARDS_PER_PAGE, (current + 1) * CARDS_PER_PAGE).map((item, i) => { const pill = TECH_PILLS[item.id]; return <li key={item.id} style={{ "--i": i } as CSSProperties}>
          <button type="button" className={styles.topicCard} data-tone={TONES[data.topics.indexOf(item) % TONES.length]} aria-pressed={item.id === topic.id} onClick={() => { setTopicId(item.id); setRevealed(false); document.getElementById("landing-techy-question")?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }}>
            <span className={styles.cover}>{pill ? <Image src={`/images/tech/${pill.icon}.png`} alt={`${pill.label} logo`} aria-hidden="true" width={28} height={28} /> : <Code2 size={22} aria-hidden="true" />}<small>{item.category}</small></span>
            <strong>{item.title}</strong>
            <span className={styles.cardSummary}>{item.summary}</span>
            <span className={styles.cardMeta}>{text(`${count(item.questionCount)} questions`, `${count(item.questionCount)} प्रश्न`)}<span aria-hidden="true">·</span>{item.id === topic.id ? text("Open below", "नीचे खुला") : text("Open question", "प्रश्न खोलें")}</span>
          </button>
        </li>; })}
      </ul> : <p className={styles.noMatch} role="status">{text("No topic matches that search.", "इस खोज से कोई विषय नहीं मिला।")}</p>}
      {pages > 1 && <nav className={styles.pager} aria-label={text("Topic pages", "विषय पृष्ठ")}>
        <button type="button" onClick={() => setPage((current - 1 + pages) % pages)} aria-label={text("Previous topics", "पिछले विषय")}><ChevronLeft size={16} /></button>
        {Array.from({ length: pages }, (_, index) => <button type="button" key={index} className={styles.dot} aria-label={text(`Topics page ${index + 1}`, `पृष्ठ ${index + 1}`)} aria-current={current === index ? "page" : undefined} onClick={() => setPage(index)}>{current === index && running && <i key={current} style={{ animationDuration: `${AUTOPLAY_MS}ms` }} aria-hidden="true" />}</button>)}
        <button type="button" onClick={() => setPage((current + 1) % pages)} aria-label={text("Next topics", "अगले विषय")}><ChevronRight size={16} /></button>
        <button type="button" onClick={() => setPlaying(value => !value)} aria-label={playing ? text("Pause topic pages", "रोकें") : text("Play topic pages", "चलाएँ")}>{playing ? <Pause size={14} /> : <Play size={14} />}</button>
        <span role="status">{text(`Page ${current + 1} of ${pages}`, `पृष्ठ ${current + 1} / ${pages}`)}</span>
      </nav>}
    </div>

    <div className={styles.labGrid}>
      <article id="landing-techy-question" className={styles.questionCard} aria-label={text("Interview question of the week", "इस सप्ताह का इंटरव्यू प्रश्न")}>
        <p className={styles.labKicker}><Sparkles size={14} aria-hidden="true" />{text("Interview question of the week", "इस सप्ताह का इंटरव्यू प्रश्न")} · {TECH_PILLS[topic.id]?.label ?? topic.title}</p>
        <div className={styles.questionTitle}>{topic.title}</div>
        {topic.feature && <p className={styles.feature}><Check size={15} aria-hidden="true" /><ExpandedText text={topic.feature} /></p>}
        <p className={styles.qLabel}>{text(`Question ${count(topic.questionNumber)} of ${count(topic.questionCount)}`, `प्रश्न ${count(topic.questionNumber)} / ${count(topic.questionCount)}`)}</p>
        <div className={styles.questionText}><ExpandedText text={topic.question} /></div>
        <button type="button" className={styles.reveal} aria-expanded={revealed} aria-controls="landing-techy-answer" onClick={() => setRevealed(value => !value)}>{revealed ? text("Hide answer", "उत्तर छिपाएँ") : text("Answer it yourself, then reveal", "आदर्श उत्तर देखें")}</button>
        <p id="landing-techy-answer" className={styles.answer} hidden={!revealed}><ExpandedText text={topic.answer} /></p>
      </article>

      {quiz && <article className={styles.puzzleCard} aria-label={text("Predict the output", "आउटपुट का अनुमान")}>
        <p className={styles.labKicker}><Puzzle size={14} aria-hidden="true" />{text("Predict the output", "आउटपुट का अनुमान")}</p>
        <div className={styles.puzzleTitle}>{quiz.title}</div>
        <CodeFiles key={quiz.title} files={[{ path: "puzzle.js", code: quiz.code, note: quiz.title }]} label={quiz.title} skin="apple" annotate={false} explainFormatting={false} className={styles.editor} />
        <button type="button" className={styles.reveal} aria-expanded={solved} aria-controls="landing-techy-output" onClick={() => setSolved(value => !value)}>{solved ? text("Hide output", "आउटपुट छिपाएँ") : text("I have a guess: show the output", "आउटपुट दिखाएँ")}</button>
        <div id="landing-techy-output" className={styles.output} hidden={!solved}><code>{quiz.output}</code><p>{quiz.explanation}</p></div>
        {puzzles.length > 1 && <nav className={styles.puzzlePager} aria-label={text("This week's puzzles", "इस सप्ताह की पहेलियाँ")}>
          <button type="button" className={styles.step} onClick={() => goPuzzle(puzzle - 1)} disabled={puzzle === 0} aria-label={text("Previous puzzle", "पिछली पहेली")}><ChevronLeft size={16} /></button>
          <div className={styles.puzzleTabs}>{puzzles.map((item, i) => <button type="button" key={item.title} aria-pressed={puzzle === i} aria-label={`${text("Puzzle", "पहेली")} ${i + 1}: ${item.title}`} title={item.title} onClick={() => goPuzzle(i)}>{i + 1}</button>)}</div>
          <button type="button" className={styles.step} onClick={() => goPuzzle(puzzle + 1)} disabled={puzzle === puzzles.length - 1} aria-label={text("Next puzzle", "अगली पहेली")}><ChevronRight size={16} /></button>
          <span role="status">{text(`Puzzle ${puzzle + 1} of ${puzzles.length}`, `पहेली ${puzzle + 1} / ${puzzles.length}`)}</span>
        </nav>}
      </article>}
    </div>

    {polyglot && snippet && <article className={styles.polyglot} aria-label={text("Same idea, five languages", "एक विचार, पाँच भाषाएँ")}>
      <div className={styles.polyHead}>
        <div><p className={styles.labKicker}><Braces size={14} aria-hidden="true" />{text("Same idea, five languages · this week", "एक विचार, पाँच भाषाएँ")}</p><div className={styles.polyTitle}>{polyglot.title}</div><p>{polyglot.idea}</p></div>
        {/* Picks the file the editor opens on; it steps through the languages on its own until the visitor takes over. */}
        <div className={styles.langTabs} role="group" aria-label={text("Open a language", "भाषा खोलें")}>{polyglot.snippets.map((item, i) => <button type="button" key={item.language} aria-pressed={lang === i} onClick={() => { setLang(i); setLangPinned(true); }}>
          <Image src={`/images/tech/${item.logo}.png`} alt={`${item.language} logo`} aria-hidden="true" width={16} height={16} />{item.language}
          {lang === i && !langPinned && visible && <i key={lang} style={{ animationDuration: `${LANGUAGE_MS}ms` }} aria-hidden="true" />}
        </button>)}</div>
      </div>
      <div className={styles.polyBody} onPointerDownCapture={() => setLangPinned(true)} onFocusCapture={() => setLangPinned(true)}>
        <CodeFiles key={snippet.path} files={polyglot.files} initialPath={snippet.path} label={`${polyglot.title} · 5 languages`} skin="apple" annotate={false} explainFormatting={false} />
        <p className={styles.polyNote}><Lightbulb size={15} aria-hidden="true" /><b>{snippet.language}:</b> {snippet.note}</p>
      </div>
    </article>}

    <div className={frame.actions}><Link className={frame.cta} href="/learning/techy">{text("Open Techy", "Techy खोलें")}<ArrowRight size={16} aria-hidden="true" /></Link><small>{text("Included with your account. Sign in to start practising.", "आपके खाते में शामिल। अभ्यास के लिए साइन इन करें।")}</small></div>
  </div></section>;
}

type ApiType = { k: string; label: string; c: string };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-11-03" as "3 Nov 2026", formatted by hand so the server's and the browser's text match at hydration. */
const checkedOn = (iso: string) => { const [y, m, d] = iso.split("-").map(Number); return y && m && d ? `${d} ${MONTHS[m - 1]} ${y}` : iso; };

/** Copies a command or signature; the icon turns into a tick for a moment. */
function CopyCode({ text, label }: Readonly<{ text: string; label: string }>) {
  const [done, setDone] = useState(false);
  useEffect(() => { if (!done) return; const timer = setTimeout(() => setDone(false), 1600); return () => clearTimeout(timer); }, [done]);
  return <button type="button" className={styles.copy} data-done={done || undefined} onClick={() => { void navigator.clipboard?.writeText(text).then(() => setDone(true), () => {}); }}
    aria-label={done ? "Copied" : label} title={done ? "Copied" : label}>
    {done ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
  </button>;
}

/** A technology's APIs by kind: one stacked bar and its key, so the shape of the library reads at a glance. */
/** What each kind of API is and how it is used, one line each, for the anatomy's study rows. */
const KIND_MEANING: Record<string, string> = {
  Class: "A blueprint you create with new; its instances carry state and methods.",
  Component: "A UI building block you render in markup and configure with props.",
  Function: "Called with arguments; returns a value or a promise.",
  Hook: "Called at the top of a component to keep state or run effects.",
  Interface: "Describes the shape of an object; used for typing, never called.",
  "Type Alias": "A named type you annotate values and parameters with.",
  Const: "A fixed value or object exported for reuse.",
  Enum: "A closed set of named values to choose from.",
  Decorator: "Placed with @ above a class or member to add behaviour.",
  Module: "A package or import path that groups related APIs.",
  Directive: "A marker in a file or template that changes how code is treated.",
  Pipe: "Transforms a value inside a template expression.",
  Command: "Typed in a terminal, with its flags and arguments.",
  Service: "A managed capability you configure and call over its API.",
  Method: "Called on an object you already hold.",
  Concept: "An idea to understand before using the APIs built on it.",
  Option: "A setting you pass to change behaviour.",
  "Environment Variable": "Set in the environment to configure behaviour without code.",
  Matcher: "Used inside an assertion to check a value.",
  Error: "Thrown or returned when something fails; catch and handle it.",
  Provider: "Wraps an app or configures a backend to supply a capability.",
  Tool: "A capability an agent or model can call.",
  Resource: "Something you create and manage, such as a bucket or a table.",
  Macro: "Expanded at compile time into code.",
  Trait: "Shared behaviour a type implements.",
  Node: "A step you add to a workflow and connect to others.",
  Expression: "Written inline to compute a value.",
  Other: "Smaller groups of APIs, learnt as you meet them.",
};

/**
 * API anatomy (made more informative, user request 2026-12-10): what the technology is made of. The bar shows the
 * share of each kind; each numbered row says what that kind is, how much of the library it covers, and names real APIs
 * of that kind, with a study tip to start from the largest group.
 */
function ApiAnatomy({ name, kinds, total, typeOf }: Readonly<{ name: string; kinds: ApiKindCount[]; total: number; typeOf: (k: string) => ApiType | undefined }>) {
  const look = (k: string) => k === "+" ? { label: "Other", c: "#a8a69c" } : { label: typeOf(k)?.label ?? k, c: typeOf(k)?.c ?? "#87867f" };
  const sum = kinds.reduce((value, item) => value + item.n, 0) || 1;
  const share = (n: number) => Math.max(1, Math.round((n / sum) * 100));
  const top = kinds[0];
  return <div className={styles.anatomy}>
    <p className={styles.anatomyHead}><Layers size={14} aria-hidden="true" />API anatomy: what {name} is made of<span>{total.toLocaleString("en-IN")} APIs · {kinds.length} {kinds.length === 1 ? "kind" : "kinds"}</span></p>
    <div className={styles.anatomyBar} role="img" aria-label={kinds.map(item => `${look(item.k).label}: ${item.n}`).join(", ")}>
      {kinds.map(item => <i key={item.k} style={{ "--w": `${(item.n / sum) * 100}%`, "--c": look(item.k).c } as CSSProperties} />)}
    </div>
    <ol className={styles.anatomyRows}>
      {kinds.map((item, index) => { const { label, c } = look(item.k); return <li key={item.k} style={{ "--c": c } as CSSProperties}>
        <span className={styles.anatomyNo} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        <div>
          <p className={styles.anatomyKind}><b>{label}</b><span>{item.n.toLocaleString("en-IN")} · {share(item.n)}%</span></p>
          <p className={styles.anatomyMeaning}>{KIND_MEANING[label] ?? `APIs of the ${label.toLowerCase()} kind.`}</p>
          {item.ex?.length ? <p className={styles.anatomyEx}>{item.ex.map(ex => <code key={ex}>{ex}</code>)}</p> : null}
        </div>
      </li>; })}
    </ol>
    {top && <p className={styles.anatomyTip}><Lightbulb size={14} aria-hidden="true" />Start with the {look(top.k).label.toLowerCase()} {top.n === 1 ? "API" : "APIs"}: {share(top.n)}% of {name} is {look(top.k).label.toLowerCase()}{top.n === 1 ? "" : "s"}, so learning them first covers the most ground.</p>}
  </div>;
}

/** The DSA topics in C++, Java and Python, fetched only when the DSA guide's tab for them opens. */
const LandingDsaTopics = dynamic(() => import("./landing-dsa-topics").then(m => m.LandingDsaTopics), {
  loading: () => <p className={styles.guideWait}>Loading the DSA topics…</p>,
});
const DSA_TOPIC_COUNT = 16;

/**
 * One free API as a card (user requests 2026-12-09: long text overflowed the cards; "no horizontal scrollbar and
 * code/syntax must be display completely"): its name and kind, the module it unlocks, what it does, and its complete
 * signature, wrapping inside the card (components/api-signature-block.tsx), with a copy button. Redesigned (user request
 * 2026-12-11: "different light color, corporate, creative and professional"): a white card with a strip and tint in the
 * kind's colour, a two-digit index, the module as a breadcrumb under the name, and the kind as a dotted pill.
 */
function FreeApiCard({ item, index, type }: Readonly<{ item: LandingApiGuide["free"][number]; index: number; type?: ApiType }>) {
  const label = codeCased(item.name, item.signature);
  return <li className={styles.freeCard} style={{ "--badge": type?.c ?? "#87867f" } as CSSProperties}>
    <header className={styles.freeHead}>
      <span className={styles.freeNo} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
      <div className={styles.freeTitle}>
        <code className={styles.freeName} title={label}>{label}</code>
        <p className={`${styles.guideModule} ${styles.freeCrumb}`} title={item.module}><Layers size={12} aria-hidden="true" /><span>{item.module ?? "Core"}</span></p>
      </div>
      {type && <small className={styles.freeKind}><i aria-hidden="true" />{type.label}</small>}
    </header>
    {item.summary ? <p className={styles.freeWhat} title={item.summary}>{item.summary}</p> : <p className={styles.freeWhat} data-empty="">Its page is being written.</p>}
    {item.signature
      ? <SignatureBlock signature={item.signature} docParams={item.docParams} action={<CopyCode text={item.signature} label={`Copy the ${item.name} signature`} />} />
      : item.example && <StarterBlock name={label} example={item.example} />}
  </li>;
}


type GuideTabId = "dsa" | "start" | "how" | "watch" | "topics";
/** One line under the tab bar saying what the open tab teaches (user request 2026-12-09: "structured learning contents"). */
const TAB_LEAD: Record<GuideTabId, (guide: LandingApiGuide) => string> = {
  dsa: () => "The core data structures and algorithms, each with a program in C++, Java and Python.",
  start: guide => `One free API in each module: its usage with every parameter explained, or a short worked example with what you can adjust. ${guide.free.length > 6 ? "Six to a page." : ""}`.trim(),
  how: guide => `The idea behind ${guide.name} and the mental model to use it well, in ${guide.mentalModel?.length ?? 0} steps.`,
  watch: guide => `What goes wrong with ${guide.name}: the rule to follow, what happens otherwise, and warnings API by API.`,
  topics: guide => `What ${guide.name} covers and how its ${guide.count.toLocaleString("en-IN")} APIs are organised into modules.`,
};
/** A name to set in code type: dotted, slashed, snake or lower-case identifiers, not plain phrases. */
const isCodeName = (text: string) => !/ /.test(text.replace(/ \(.*\)$/, "")) && (/[.:/@_<>()]|^[a-z]/.test(text) || /^[A-Z][a-z]+[A-Z]/.test(text));
/** "It only orchestrates. Prompts stay yours." → a short headline and the rest; a single sentence stays whole. */
function splitPoint(line: string): [string, string] {
  const match = /^(.{8,70}?(?<![./]|\be\.g|\bi\.e|\betc|\bvs)(?:[.:;]|\s[—–-]))\s+(.+)$/.exec(line);
  return match ? [match[1], match[2]] : [line, ""];
}
/** How a consequence begins ("…, or they run again"); anything else after "or" is an alternative, not what goes wrong. */
const CONSEQUENCE = /^(they|it|its|the|a|an|any|your|you|this|that|these|those|calls|connections|clients|orphaned|requests|data|tests?|users|nothing|every|each|some)\b/i;
/** "Put side effects in a task, or they run again on resume." → the rule and what happens otherwise. */
function splitRule(line: string): [string, string] {
  const match = /^(.+?)(?:,|;|\s[—–-])\s+(?:or else|or|otherwise)\s+(.+)$/i.exec(line);
  if (match && match[1].length >= 12 && match[2].length >= 8 && CONSEQUENCE.test(match[2])) return [`${match[1]}.`.replace(/\.\.$/, "."), match[2].charAt(0).toUpperCase() + match[2].slice(1)];
  return [line, ""];
}
/**
 * The free part of a technology, in four tabs: the free API of each module accordion (user request 2026-12-09), how to think about it, the mistakes its
 * own documentation warns about (with each free API's official gotcha), and what its API library covers with its module map. Tabs without content are left out. DSA has a fifth,
 * opened first: its core topics with programs in C++, Java and Python.
 */
function GuideTabs({ guide, typeOf, hrefOf }: Readonly<{ guide: LandingApiGuide; typeOf: (k: string) => ApiType | undefined; hrefOf: (name: string) => string }>) {
  const base = useId();
  const isDsa = guide.id === "dsa";
  const tabs = ([
    { id: "dsa", label: "C++ · Java · Python", icon: Code2, n: isDsa ? DSA_TOPIC_COUNT : 0 },
    { id: "start", label: "Start here", icon: Sparkles, n: guide.free.length },
    { id: "how", label: "How it works", icon: Waypoints, n: guide.mentalModel?.length ?? 0 },
    { id: "watch", label: "Watch out", icon: TriangleAlert, n: (guide.pitfalls?.length ?? 0) + (guide.watch?.length ?? 0) },
    { id: "topics", label: "Topics", icon: Tags, n: guide.topics?.length ?? guide.modules?.length ?? 0 },
  ] as { id: GuideTabId; label: string; icon: LucideIcon; n: number }[]).filter(item => item.id === "start" || item.n > 0);
  const [tab, setTab] = useState<GuideTabId>(isDsa ? "dsa" : "start");
  const refs = useRef<Record<string, HTMLButtonElement | null>>({});
  const move = (event: KeyboardEvent) => {
    const at = tabs.findIndex(item => item.id === tab);
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
    const next = event.key === "Home" ? tabs[0] : event.key === "End" ? tabs.at(-1) : step ? tabs[(at + step + tabs.length) % tabs.length] : undefined;
    if (!next) return;
    event.preventDefault(); setTab(next.id); refs.current[next.id]?.focus();
  };
  const panel = `${base}-${tab}-panel`;
  return <div className={styles.guideTabsWrap}>
    <div className={styles.guideTabs} role="tablist" aria-label={`${guide.name} guide`} onKeyDown={move}>
      {tabs.map(({ id, label, icon: Icon, n }) => <button key={id} ref={node => { refs.current[id] = node; }} type="button" role="tab" id={`${base}-${id}`} data-tab={id}
        aria-selected={id === tab} aria-controls={id === tab ? panel : undefined} tabIndex={id === tab ? 0 : -1} onClick={() => setTab(id)}>
        <Icon size={15} aria-hidden="true" /><span>{label}</span>{n > 0 && <small>{n}</small>}
      </button>)}
    </div>
    <p className={styles.tabLead} data-tab={tab}>{TAB_LEAD[tab](guide)}</p>
    <div key={tab} id={panel} role="tabpanel" aria-labelledby={`${base}-${tab}`} className={styles.guidePanel} tabIndex={0}>
      {tab === "dsa" && <LandingDsaTopics />}
      {tab === "start" &&(guide.free.length > 0
        ? <><p className={styles.guideLabel}><Sparkles size={14} aria-hidden="true" />Free to read: one API in each of the {guide.free.length} {guide.name} {guide.free.length === 1 ? "module" : "modules"}</p>
          <PagedCards className={styles.guideFree} perPage={6} label={`${guide.name} free APIs`} noun="free APIs">{guide.free.map((item, index) => <FreeApiCard key={item.name} item={item} index={index} type={typeOf(item.kind)} />)}</PagedCards></>
        : <p className={styles.guideWait}>Short descriptions for {guide.name} are being written.</p>)}
      {tab === "how" && <div className={styles.howPanel}>
        {guide.idea && <blockquote className={styles.howIdea}>
          <span className={styles.howIdeaIcon} aria-hidden="true"><Lightbulb size={18} /></span>
          <div><small>The idea in one line</small><p>{guide.idea}</p></div>
        </blockquote>}
        <h4 className={styles.tabHeading}><Waypoints size={15} aria-hidden="true" />How to think about {guide.name}<span>{guide.mentalModel?.length ?? 0} steps</span></h4>
        <ol className={styles.howSteps}>{guide.mentalModel?.map((line, index) => { const [title, body] = splitPoint(line); return <li key={line} style={{ "--i": index } as CSSProperties}>
          <span className={styles.howNode} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <div>{body ? <><b>{title}</b>{" "}<p>{body}</p></> : <p data-solo="">{title}</p>}</div>
        </li>; })}</ol>
      </div>}
      {tab === "watch" && <div className={styles.watchPanel}>
        {guide.pitfalls && guide.pitfalls.length > 0 && <>
          <h4 className={styles.tabHeading}><TriangleAlert size={15} aria-hidden="true" />Common {guide.name} mistakes<span>{guide.pitfalls.length}</span></h4>
          <ol className={styles.watchRules}>{guide.pitfalls.map((line, index) => { const [rule, why] = splitRule(line); return <li key={line} style={{ "--i": index } as CSSProperties}>
            <span className={styles.watchNo} aria-hidden="true">{index + 1}</span>
            <div>
              <p className={styles.watchDo}><Check size={14} aria-hidden="true" /><span><b>{why ? "Do this" : "Remember"}</b> {rule}</span></p>
              {why && <p className={styles.watchWhy}><X size={14} aria-hidden="true" /><span><b>Otherwise</b> {why}</span></p>}
            </div>
          </li>; })}</ol>
        </>}
        {/* Per API, from the verified official cards (user request 2026-12-09), naming the API each warning is about. */}
        {guide.watch && guide.watch.length > 0 && <>
          <h4 className={styles.tabHeading}><ShieldCheck size={15} aria-hidden="true" />API by API<span>{guide.watch.length}</span></h4>
          <ul className={styles.watchApis}>{guide.watch.map(item => <li key={item.api}>
            <Link href={hrefOf(item.api)} className={styles.watchApi}><code>{item.api}</code><ArrowUpRight size={13} aria-hidden="true" /></Link>
            <p>{item.text}</p>
          </li>)}</ul>
        </>}
      </div>}
      {tab === "topics" && <div className={styles.topicsPanel}>
        <h4 className={styles.tabHeading}><Tags size={15} aria-hidden="true" />What the {guide.name} API library covers<span>{guide.topics?.length ?? 0} topics</span></h4>
        <ol className={styles.topicTiles}>{guide.topics?.map((topic, index) => <li key={topic} style={{ "--i": index } as CSSProperties}><span aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>{isCodeName(topic) ? <code>{topic}</code> : <b>{topic}</b>}</li>)}</ol>
        {/* The reference's own map (user request 2026-12-09): each package/module accordion and how many APIs it holds, twelve to a page. */}
        {guide.modules && guide.modules.length > 0 && <>
          <h4 className={styles.tabHeading}><Layers size={15} aria-hidden="true" />How the {guide.count.toLocaleString("en-IN")} APIs are organised<span>{guide.modules.length} {guide.modules.length === 1 ? "module" : "modules"} · one free API in each</span></h4>
          <PagedCards className={styles.moduleMap} perPage={12} label={`${guide.name} modules`} noun="modules">{guide.modules.map(item => <li key={item.name} style={{ "--w": `${Math.max(4, (item.count / Math.max(...guide.modules!.map(m => m.count))) * 100)}%` } as CSSProperties}>
            <span className={styles.moduleName}>{isCodeName(item.name) ? <code>{item.name}</code> : item.name}</span>
            <span className={styles.moduleBar} aria-hidden="true"><i /></span>
            <small>{item.count.toLocaleString("en-IN")} {item.count === 1 ? "API" : "APIs"}</small>
          </li>)}</PagedCards>
        </>}
      </div>}
    </div>
  </div>;
}

/** The API picked in search, over its technology's sheet: its kind, its free summary when it is its accordion's free API, and the way to its full page. */
function FoundApi({ found, guide, type, member, href, onClose }: Readonly<{ found: { name: string; kind: string }; guide: LandingApiGuide; type?: ApiType; member: boolean; href: string; onClose: () => void }>) {
  const Icon = API_KIND_ICON[found.kind] ?? FileCode2;
  const free = guide.free.find(item => item.name === found.name);
  const label = codeCased(found.name, free?.signature);
  return <div className={styles.found} role="status" style={{ "--kind": type?.c ?? "#87867f" } as CSSProperties}>
    <span className={styles.foundIcon}><Icon size={18} aria-hidden="true" /></span>
    <div className={styles.foundBody}>
      <p className={styles.foundHead}><Search size={13} aria-hidden="true" />Found in {guide.name}{type && <small>{type.label}</small>}</p>
      <code className={styles.foundName}>{label}</code>
      {free ? <p>{free.summary}</p> : <p>{member ? "Open its page for the syntax, parameters, return value and worked examples." : "Its syntax, parameters, return value and worked examples open with a subscription."}</p>}
      {free?.signature && <div className={styles.guideSignatureRow}><code className={styles.guideSignature}>{free.signature}</code><CopyCode text={free.signature} label={`Copy ${free.name} usage`} /></div>}
    </div>
    <div className={styles.foundActions}>
      {member || free ? <Link href={member ? href : "/subscribe"}>{member ? "Open full page" : "Go deeper"}<ArrowUpRight size={14} aria-hidden="true" /></Link>
        : <Link href="/subscribe"><Lock size={13} aria-hidden="true" />Subscribe to read<ArrowRight size={14} aria-hidden="true" /></Link>}
      <button type="button" onClick={onClose} aria-label={`Close ${found.name}`}><X size={15} aria-hidden="true" /></button>
    </div>
  </div>;
}

/**
 * API Docs as a field guide: choose any technology and read the free API of each module. The page is cached for everyone, so a member's rows open after the access check; the full
 * pages are gated on the server either way, and no in-depth content is in this section's data.
 */
/** `member`: the page already knows (the Learning Dashboard's /learning/api-docs reads it on the server), so the
 *  section skips its own access check; the landing page leaves it out and asks once the section is in view. */
export function LandingApiDocs({ data, member: known }: Readonly<{ data: LandingProPreview["api"]; member?: boolean }>) {
  const section = useRef<HTMLElement>(null); const visible = useVisiblePlayback(section);
  const [seen, setSeen] = useState(false);
  if (visible && !seen) setSeen(true);
  const access = useStudyBuddyAccess(seen && known === undefined);
  const member = known ?? access === "member";
  const [category, setCategory] = useState("popular");
  const [tabPage, setTabPage] = useState(0);
  const tabs = useMemo(() => [{ id: "popular", label: "Most popular" }, ...data.categories], [data.categories]);
  const tabPages = Math.max(1, Math.ceil(tabs.length / API_TABS_PER_PAGE));
  // The server puts this week's technology first (landingProPreview rotates them).
  const [guideId, setGuideId] = useState(data.guides[0]?.id);
  // The API picked in search, spotlighted over its technology's sheet.
  const [found, setFound] = useState<{ tech: string; name: string; kind: string } | null>(null);
  const sheet = useRef<HTMLElement>(null);
  // Every technology but this week's pick (the other field guides in full, the rest as short previews) arrives in one
  // prerendered response: fetched as soon as a visitor reaches for the rail or the tabs, so a click rarely waits.
  const [extra, setExtra] = useState<Record<string, LandingApiGuideEntry> | null>(null);
  const [failed, setFailed] = useState(false);
  const loading = useRef(false);
  const sent = useMemo(() => new Set(data.guides.map(item => item.id)), [data.guides]);
  // "Most popular" is the core field guides; the AWS services have a field guide too but are listed under their AWS tab.
  const popular = useMemo(() => data.featured.filter(id => !id.startsWith("aws-")), [data.featured]);
  const rail = useMemo(() => category === "popular"
    ? popular.map(id => data.technologies.find(tech => tech.id === id)).filter((tech): tech is LandingApiTech => Boolean(tech))
    : data.technologies.filter(tech => tech.category === category), [category, popular, data.technologies]);
  // The rail lists its technologies under their category (Frontend, Backend, ...), in the tabs' order.
  const railGroups = useMemo(() => data.categories
    .map(cat => ({ ...cat, items: rail.filter(tech => tech.category === cat.id) }))
    .filter(group => group.items.length > 0), [data.categories, rail]);
  // An accordion: one category open at a time, the first by default (null); "" means the visitor closed them all.
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const shownGroup = openGroup === "" ? null : railGroups.some(group => group.id === openGroup) ? openGroup : railGroups[0]?.id;
  const tech = data.technologies.find(item => item.id === guideId);
  const more = guideId ? extra?.[guideId] : undefined;
  const guide: LandingApiGuide | undefined = data.guides.find(item => item.id === guideId) ?? (more && (tech || more.id) ? { id: guideId!, name: tech?.name ?? more.name ?? guideId!, logo: tech?.logo ?? "", ...more } : undefined);
  const warm = () => {
    if (extra || loading.current) return;
    loading.current = true;
    setFailed(false);
    fetch(`/api/landing/api-guides?v=${data.guidesVersion}`).then(response => response.ok ? response.json() : Promise.reject(new Error("api guides"))).then(setExtra, () => setFailed(true)).finally(() => { loading.current = false; });
  };
  const choose = (id: string) => {
    setGuideId(id);
    if (!sent.has(id)) warm();
  };
  const chooseCategory = (id: string) => {
    setCategory(id);
    setOpenGroup(null);
    // "Most popular" opens on the first technology of its first category group, as listed in the rail.
    const first = id === "popular" ? data.categories.flatMap(cat => popular.filter(tech => data.technologies.find(item => item.id === tech)?.category === cat.id))[0] ?? popular[0] : data.technologies.find(item => item.category === id)?.id;
    if (first) choose(first);
  };
  /** Search picks: open the technology's category tab (and its page of tabs), choose it, and bring the sheet into view. */
  const openTech = (id: string) => {
    const tech = data.technologies.find(item => item.id === id);
    if (!tech) return;
    const inPopular = category === "popular" && popular.includes(id);
    // Open the found technology's group, so its row shows.
    setOpenGroup(tech.category);
    if (!inPopular) {
      setCategory(tech.category);
      const at = tabs.findIndex(item => item.id === tech.category);
      if (at >= 0) setTabPage(Math.floor(at / API_TABS_PER_PAGE));
    }
    choose(id);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() => sheet.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" }));
  };
  const suggestions = data.starters;
  const typeOf = (k: string) => data.types.find(type => type.k === k);
  const entryHref = (name: string) => `/learning/api-docs/${encodeURIComponent(guideId ?? "")}/${encodeURIComponent(name)}`;
  const count = (value: number) => value.toLocaleString("en-IN");
  const railCollapsed = useSyncExternalStore(subscribeRail, readRail, () => false);
  const heroLogos = useMemo(() => Object.fromEntries(data.technologies.map(item => [item.id, item.logo])), [data.technologies]);
  return <section ref={section} id="api-docs" className={frame.section} data-ground="paper" aria-labelledby="landing-api-title"><div className={home.inner}>
    <LandingApiHero showcase={data.showcase} member={member} reason={access === "subscription_required" ? "subscription_required" : "signin_required"} identifierCount={data.identifierCount} technologyCount={data.technologyCount} logoOf={heroLogos} />
    <div id="api-docs-search" className={styles.searchAnchor}>
    <LandingApiSearch technologies={data.technologies} categories={data.categories} types={data.types} total={data.identifierCount} suggestions={suggestions}
      onPickTech={id => { setFound(null); openTech(id); }} onPickApi={(tech, name, kind) => { setFound({ tech, name, kind }); openTech(tech); }} />
    </div>
    <div className={styles.guideDock} onPointerEnter={warm} onFocus={warm}>
      <div id="api-docs-tabs" key={tabPage} className={styles.guideCats} role="group" aria-label="Technology categories">
        {tabs.slice(tabPage * API_TABS_PER_PAGE, (tabPage + 1) * API_TABS_PER_PAGE).map(item => {
          const look = API_TAB_LOOK[item.id];
          const Icon = look?.icon ?? FileCode2;
          const techCount = item.id === "popular" ? popular.length : data.technologies.filter(tech => tech.category === item.id).length;
          return <button type="button" key={item.id} data-tone={look?.tone} title={item.label} aria-pressed={item.id === category} onClick={() => chooseCategory(item.id)}>
            <span className={styles.guideCatIcon} aria-hidden="true"><Icon size={16} /></span>
            <span className={styles.guideCatLabel}>{look?.short ?? item.label}</span>
            <small aria-label={`${techCount} technologies`}>{techCount}</small>
          </button>;
        })}
      </div>
      <PillPager className={styles.guideCatPager} page={tabPage} pages={tabPages} total={tabs.length} perPage={API_TABS_PER_PAGE} onPage={setTabPage} label="Technology categories" noun="categories" controls="api-docs-tabs" />
    </div>
    <article ref={sheet} className={styles.guide} data-rail={railCollapsed || undefined} aria-label="API Docs preview">
      <div id="api-docs-rail" className={styles.guideRail} role="group" aria-label="Technologies" onPointerEnter={warm} onFocus={warm}>
        <div className={styles.guideRailTop}>
          {!railCollapsed && <span>Technologies</span>}
          <button type="button" className={styles.guideRailToggle} aria-expanded={!railCollapsed} aria-controls="api-docs-rail"
            aria-label={railCollapsed ? "Expand technology list" : "Collapse technology list"} data-tip={railCollapsed ? "Expand list" : "Collapse list"}
            onClick={() => writeRail(!railCollapsed)}>
            {railCollapsed ? <PanelLeftOpen size={16} aria-hidden="true" /> : <PanelLeftClose size={16} aria-hidden="true" />}
          </button>
        </div>
        {railGroups.map(group => {
          const look = API_TAB_LOOK[group.id];
          const Icon = look?.icon ?? FileCode2;
          const accordion = category === "popular";
          const open = !accordion || group.id === shownGroup;
          const head = `api-rail-${group.id}`; const panel = `api-rail-${group.id}-list`;
          const rows = group.items.map(item => <button type="button" key={item.id} aria-pressed={item.id === guideId} onClick={() => choose(item.id)}
            aria-label={railCollapsed ? `${item.name}, ${count(item.count)} APIs` : undefined} data-tip={railCollapsed ? `${item.name} · ${count(item.count)} APIs` : undefined}>
            {item.logo ? <Image src={item.logo} alt={`${item.name} logo`} aria-hidden="true" width={22} height={22} loading="lazy" unoptimized={item.logo.endsWith(".svg")} /> : <em aria-hidden="true">{item.icon}</em>}<span>{item.name}</span><small>{count(item.count)}</small>
          </button>);
          if (!accordion) return <div key={group.id} className={styles.guideRailGroup} role="group" aria-label={group.label}>{rows}</div>;
          return <div key={group.id} className={styles.guideRailGroup} data-accordion="" data-tone={look?.tone} data-open={open || undefined}>
            <button type="button" id={head} className={styles.guideRailHead} data-tone={look?.tone} aria-expanded={open} aria-controls={panel} title={railCollapsed ? undefined : group.label}
              aria-label={railCollapsed ? `${group.label}, ${group.items.length} technologies` : undefined} data-tip={railCollapsed ? `${group.label} · ${group.items.length} technologies` : undefined}
              onClick={() => setOpenGroup(open ? "" : group.id)}>
              <Icon size={14} aria-hidden="true" /><span>{look?.short ?? group.label}</span><small aria-label={`${group.items.length} technologies`}>{group.items.length}</small><ChevronDown className={styles.guideRailChevron} size={15} aria-hidden="true" />
            </button>
            <div id={panel} className={styles.guideRailPanel} role="group" aria-labelledby={head} hidden={!open}>{rows}</div>
          </div>;
        })}
      </div>
      <div className={styles.guideSheet}>
        {!guide && <p className={styles.guideWait} role="status">{failed ? "This technology could not load. Choose it again to retry." : `Opening ${tech?.name ?? "this technology"}…`}</p>}
        {guide && <>
          {/* Order (user request 2026-12-08, most engaging first): the technology and its install line, the free "Start here"
              APIs, the explorer to try any API, and last the library's shape. The members' library panel is gone from the
              landing page (user request 2026-12-10); on /learning/api-docs a member still gets the list of every API. */}
          <div className={styles.guideTop} data-solo="" key={`top-${guide.id}`}>
            <div className={styles.guideHead}>
              <div className={styles.guideTitle}>
                {guide.logo && <span className={styles.guideLogo}><Image src={guide.logo} alt={`${guide.name} logo`} width={34} height={34} loading="lazy" unoptimized={guide.logo.endsWith(".svg")} /></span>}
                <div className={styles.guideName}>{guide.name}{guide.version && <small>{guide.version}</small>}</div>
                {guide.id === data.guides[0]?.id && <span className={styles.guidePick}><Star size={12} aria-hidden="true" />This week&apos;s pick</span>}
              </div>
              <p>{guide.tagline}</p>
              {guide.install && <div className={styles.guideInstall}><Terminal size={14} aria-hidden="true" /><code>{guide.install}</code><CopyCode text={guide.install} label="Copy install command" /></div>}
              <p className={styles.guideSource}><ShieldCheck size={13} aria-hidden="true" />Written and checked by MCB – Master Class Buddy{guide.checked && <> · checked {checkedOn(guide.checked)}</>}</p>
            </div>
          </div>
          {found?.tech === guide.id && <FoundApi key={`found-${found.name}`} found={found} guide={guide} type={typeOf(found.kind)} member={member} href={entryHref(found.name)} onClose={() => setFound(null)} />}
          <GuideTabs key={`tabs-${guide.id}`} guide={guide} typeOf={typeOf} hrefOf={entryHref} />
          {/* In the first HTML (its heading and frame, for crawlers); it loads its APIs once the section has been seen. */}
          <ApiStudio key={`studio-${guide.id}`} id={guide.id} name={guide.name} kinds={data.types} count={guide.count} active={seen} />
          {guide.kinds && guide.kinds.length > 0 && <ApiAnatomy name={guide.name} kinds={guide.kinds} total={guide.count} typeOf={typeOf} />}
          {known !== undefined && member && <>
              <p className={styles.guideLabel}><Sparkles size={14} aria-hidden="true" />All {count(guide.count)} {guide.name} APIs are open to you</p>
              <ul className={styles.guideLocked}>{guide.locked.map(item => <li key={item.name}><Link href={entryHref(item.name)}><code>{item.name}</code><ArrowUpRight size={14} aria-hidden="true" /></Link></li>)}</ul>
              <Link className={frame.cta} href={`/learning/api-docs/${guide.id}`}>Open {guide.name} in API Docs<ArrowRight size={16} aria-hidden="true" /></Link>
            </>}
        </>}
      </div>
    </article>
  </div></section>;
}
