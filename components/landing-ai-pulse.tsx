"use client";
import { ContentImage } from "./content-image";
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { BookOpen, Bot, Boxes, Braces, ChevronLeft, ChevronRight, Cloud, Code2, Database, FlaskConical, GitBranch, Layers, Network, Pause, Play, Puzzle, Server, Sparkles, Workflow, Zap, type LucideIcon } from "lucide-react";
import { problemPoints } from "@/lib/problem-points";
import type { LockedTeaser, PulseCard } from "@/lib/landing-daily-types";
import { DashboardMore } from "./dashboard-more";
import { LockedCard } from "./landing-locked-card";
import { useLanguage } from "./language-provider";
import { usePagedCarousel } from "./use-paged-carousel";
import { useCarouselHeight } from "./use-carousel-height";
import { DashboardLessons } from "./dashboard-lessons";
import { Editable, useContentItem, useVisibleContent } from "./content-editing";
import { contentKey } from "@/lib/content-overrides";
import home from "./landing-home.module.css";
import styles from "./landing-ai-pulse.module.css";
import { ListenButton } from "./listen-button";

/** How long a screen of three cards stays before the carousel turns the page. */
export const AUTOPLAY_MS = 2 * 60 * 1000;
/** An icon per technology tag, for the tag chip and for a card whose picture is not painted yet. */
const TAG_ICON: Record<string, LucideIcon> = {
  "Agentic AI": Bot, LangChain: Network, LangGraph: GitBranch, LangSmith: FlaskConical, LangFlow: Workflow, "Next.js 16+": Code2, "React 19+": Code2,
  AWS: Cloud, "Automation · n8n": Workflow, Python: Code2, Playwright: FlaskConical, Cypress: FlaskConical, "GitHub Actions": GitBranch,
  "System Design": Boxes, Redis: Database, Inngest: Zap, "Agentic AI terms": BookOpen, Git: GitBranch, JavaScript: Braces, "JavaScript puzzles": Puzzle,
  TypeScript: Braces, NestJS: Server, Jest: FlaskConical, "React Testing Library": FlaskConical, TanStack: Layers, Zustand: Layers, Redux: Layers,
  "Redux Toolkit": Layers, Vitest: FlaskConical, GraphQL: Network, "Node.js": Server, Express: Server, "Key TanStack libraries": Layers,
};
export const dayLabel = (day: string, hi: boolean) => new Intl.DateTimeFormat(hi ? "hi-IN" : "en-IN", { day: "numeric", month: "long", timeZone: "UTC" }).format(new Date(`${day}T00:00:00Z`));

/**
 * Today's learning pulse: twelve cards, three a screen, chosen afresh each day on the server
 * (lib/server/landing-daily.ts), each in its own light tone. Every card has the same blocks, cards in a row
 * are the same height, and the industry panels hug their text.
 */
/** Cards a landing-page preview shows; the rest of each learning section lives on /learning. */
export const PREVIEW_COUNT = 3;
const pulseKey = (card: PulseCard) => contentKey("pulse", card.id);

/**
 * `preview` (the landing page) shows the first three cards and a link to the full set on /learning, where the
 * same section renders every card of the day, the locked bonus card included.
 */
export function LandingAiPulse({ cards: all, total = all.length, day, locked: lockedCard, preview = false, expanded = false }: { expanded?: boolean; cards: PulseCard[]; total?: number; day: string; locked?: LockedTeaser | null; preview?: boolean }) {
  const { language } = useLanguage(); const hi = language === "hi"; const text = (en: string, hindi: string) => hi ? hindi : en;
  const shown = useVisibleContent(all, pulseKey);
  const cards = preview ? shown.slice(0, PREVIEW_COUNT) : shown;
  const section = useContentItem("section:ai-pulse", "section");
  const locked = preview ? null : lockedCard;
  const { track, page, pages, playing, setPlaying, running, goTo, holdProps } = usePagedCarousel<HTMLUListElement>(cards.length + (locked ? 1 : 0), preview ? 3 : 2, AUTOPLAY_MS);
  useCarouselHeight(track);
  if (section.hidden) return null;

  return <section id="ai-pulse" className={styles.pulse} aria-labelledby="ai-pulse-title" {...section.props}>{section.toolbar}<div className={home.inner}>
    {preview && <DashboardMore href="/learning" title={text(`See all ${total + (lockedCard ? 1 : 0)} cards`, `सभी ${total + (lockedCard ? 1 : 0)} कार्ड देखें`)} detail={text("Every technology, every week: the full pulse lives in your dashboard.", "हर तकनीक, हर हफ़्ते: पूरा पल्स आपके डैशबोर्ड में है।")} />}
    <div className={styles.head} data-learning-header>
      <div className={styles.headCopy} data-learning-copy>
        <p className={styles.kicker}><Sparkles size={14} aria-hidden="true" />{text("AI & agentic pulse", "AI और एजेंटिक हलचल")}<span className={styles.today}>{text("New this week", "इस हफ़्ते नया")} · {dayLabel(day, hi)}</span></p>
        <h2 id="ai-pulse-title"><Editable k="section:ai-pulse" f={`heading.${language}`}>{text("This week's learning across ", "इस हफ़्ते की पढ़ाई: ")}</Editable><em><Editable k="section:ai-pulse" f={`emphasis.${language}`}>{text("AI, agents & the modern stack", "AI, एजेंट और आधुनिक स्टैक")}</Editable></em></h2>
        <p className={styles.lede} data-learning-intro><Editable k="section:ai-pulse" f={`lede.${language}`} multiline>{text("A fresh set every week across 33 technologies: agentic AI and its terms, LangChain, LangGraph, LangSmith, LangFlow, Next.js, React, JavaScript, TypeScript, Node.js, Express, NestJS, GraphQL, the TanStack libraries, Redux, Zustand, testing with Jest, Vitest, RTL, Playwright and Cypress, AWS, Git, GitHub Actions, system design, Redis and more, each card linked to its official source.", "हर हफ़्ते एक नया सेट: एजेंटिक AI, LangChain, LangGraph, LangSmith, LangFlow, Next.js, React, AWS, n8n, Python, Playwright, Cypress, GitHub Actions, सिस्टम डिज़ाइन, Redis और Inngest, हर कार्ड अपने आधिकारिक स्रोत से जुड़ा।")}</Editable></p>
      </div>
      <Controls text={text} playing={playing} onPlay={() => setPlaying(p => !p)} page={page} pages={pages} goTo={goTo} previous={text("Previous cards", "पिछले कार्ड")} next={text("Next cards", "अगले कार्ड")} />
    </div>
    <ul ref={track} className={preview ? styles.track : `${styles.track} ${styles.twoUp}`} aria-roledescription="carousel" aria-label={text("This week's learning cards", "इस हफ़्ते के अध्ययन कार्ड")} {...holdProps}>
      {cards.map((card, i) => <PulseCardItem key={card.id} card={card} index={i} total={cards.length + (locked ? 1 : 0)} hi={hi} text={text} compact={preview} />)}
      {locked && <LockedCard teaser={locked} index={cards.length} total={cards.length + 1} text={text} render={full => <PulseCardItem card={full as PulseCard} index={cards.length} total={cards.length + 1} hi={hi} text={text} />} />}
    </ul>
    <Dots pages={pages} page={page} running={running} goTo={goTo} label={n => text(`Show cards page ${n}`, `कार्ड पृष्ठ ${n} दिखाएँ`)} />
    {expanded && <DashboardLessons section="pulse" />}
  </div></section>;
}

/** One topic card: picture, definition, key points (or the two sides of a comparison), use cases, industry problems and its source. */
/**
 * `compact` (the landing preview) keeps the essentials, the definition and the top key points, and leaves the use
 * cases and industry problems to members and trial users in the dashboard.
 */
export function PulseCardItem({ card, index, total, hi, text, compact = false }: { card: PulseCard; index: number; total: number; hi: boolean; text: (en: string, hindi: string) => string; compact?: boolean }) {
  const Icon = TAG_ICON[card.tag] ?? Sparkles;
  const k = pulseKey(card);
  const item = useContentItem(k);
  const definition = hi && card.hiDefinition ? "hiDefinition" : "definition";
  return <li className={styles.card} data-tone={card.tone} data-compare={!!card.compare} aria-roledescription="slide" aria-label={`${index + 1} / ${total}: ${card.title}`} {...item.props}>{item.toolbar}
        <PulsePicture src={card.image} alt={`Illustration of how ${card.title} works`} icon={<Icon size={44} strokeWidth={1.4} aria-hidden="true" />}>
          <span className={styles.kind}><Icon size={12} aria-hidden="true" />{card.tag}</span>
          <span className={styles.index} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
        </PulsePicture>
        <div className={styles.body}>
          <p className={styles.category}><Editable k={k} f="category">{card.category}</Editable></p>
          <div className={styles.cardTitle}>{card.compare ? <>{card.compare[0].heading} <span className={styles.vs}>vs.</span> {card.compare[1].heading}</> : <Editable k={k} f="title">{card.title}</Editable>}</div>
          <ListenButton id={`pulse:${card.title}`} title={card.title} text={() => card.compare
            ? [card.title, ...card.compare.map(side => `${side.heading}. ${side.title}. ${side.summary} Use when ${side.useWhen}`)].join(". ")
            : [card.title, hi && card.hiDefinition ? card.hiDefinition : card.definition, ...card.points, ...card.useCases].join(". ")} />
          <div className={styles.block}><span className={styles.label}>{text("Definition", "परिभाषा")}</span><p className={styles.definition}><Editable k={k} f={definition} multiline>{(hi && card.hiDefinition ? card.hiDefinition : card.definition)}</Editable></p></div>
          {card.compare
            ? <div className={styles.block}><span className={styles.label}>{text("Each one, explained", "हर एक, अलग से")}</span>
              <div className={styles.compare}>{card.compare.map((side, n) => <section key={side.heading} className={styles.side} aria-label={side.heading}>
                <header><span className={styles.sideMark} aria-hidden="true">{n ? "B" : "A"}</span><div><h4>{side.heading}</h4><p className={styles.sideTitle}>{side.title}</p></div></header>
                <p className={styles.sideSummary}>{side.summary}</p>
                <p className={styles.useWhen}><b>{text("Use when", "कब चुनें")}</b> {side.useWhen}</p>
              </section>)}</div></div>
            : <>
              {card.points.length > 0 && <div className={styles.block}><span className={styles.label}>{text("Core features & key points", "मुख्य विशेषताएँ और बिंदु")}</span><ul className={styles.points}>{card.points.slice(0, compact ? 2 : 3).map((point, n) => <li key={point}><Editable k={k} f={`points.${n}`} multiline>{point}</Editable></li>)}</ul></div>}
              {!compact && card.useCases.length > 0 && <div className={styles.block}><span className={styles.label}>{text("Real use cases", "वास्तविक उपयोग")}</span><ul className={styles.uses}>{card.useCases.slice(0, 2).map((use, n) => <li key={use}><Editable k={k} f={`useCases.${n}`} multiline>{use}</Editable></li>)}</ul></div>}
            </>}
          {compact && <CardFill items={cardExtras(card, compact, text)} label={text("More to know", "और जानें")} />}
          {compact ? <p className={styles.more}>{cardNote(card, text)}</p> : card.industries.length > 0 && <div className={styles.block}><span className={styles.label}>{text("Real problems it solves, by industry", "उद्योग के अनुसार हल की गई समस्याएँ")}</span>
            <dl className={styles.industries}>{card.industries.slice(0, 2).map(entry => <div key={entry.industry}><dt>{entry.industry}</dt><dd><ul>{problemPoints(entry.problem).map(point => <li key={point}>{point}</li>)}</ul></dd></div>)}</dl></div>}
          {!compact && <CardFill items={cardExtras(card, compact, text)} label={text("More to know", "और जानें")} />}
          <p className={styles.source}><span>{text("Source:", "स्रोत:")} {card.source.label}</span></p>
        </div>
      </li>;
}

/**
 * The closing note of a landing preview card, written from that card's own content so no two cards end on the same
 * line (user request 2026-12-01): what its full card adds, by name, or where to go next for this topic.
 */
export function cardNote(card: PulseCard, text: (en: string, hindi: string) => string): string {
  const industries = card.industries.map(entry => entry.industry);
  const named = industries.length > 2 ? `${industries.slice(0, 2).join(", ")} and ${industries.length - 2} more` : industries.join(" and ");
  const uses = card.useCases.length;
  if (card.compare) return text(`Your dashboard compares ${card.compare[0].heading} and ${card.compare[1].heading} side by side${named ? `, with the problems each solves in ${named}` : ""}.`,
    `डैशबोर्ड पर ${card.compare[0].heading} और ${card.compare[1].heading} की आमने-सामने तुलना${named ? `, ${named} में हल की गई समस्याओं के साथ` : ""}।`);
  if (uses && named) return text(`The full ${card.title} card adds ${uses} real use ${uses === 1 ? "case" : "cases"} and how it solves problems in ${named}.`,
    `पूरे ${card.title} कार्ड में ${uses} वास्तविक उपयोग और ${named} में यह समस्याएँ कैसे हल करता है।`);
  if (named) return text(`See how ${card.title} solves real problems in ${named} on your dashboard.`, `डैशबोर्ड पर देखें कि ${card.title} ${named} में असली समस्याएँ कैसे हल करता है।`);
  if (uses) return text(`The full ${card.title} card adds ${uses} real use ${uses === 1 ? "case" : "cases"}, each with a worked scenario.`, `पूरे ${card.title} कार्ड में ${uses} वास्तविक उपयोग।`);
  return text(`Practise ${card.title} with interview questions and lessons on your dashboard.`, `डैशबोर्ड पर इंटरव्यू प्रश्नों और पाठों से ${card.title} का अभ्यास करें।`);
}

type FillItem = { kind: string; text: string };
/** What a card holds beyond what it already shows: its further key points, use cases and industry problems, in that order. */
export function cardExtras(card: PulseCard, compact: boolean, text: (en: string, hindi: string) => string): FillItem[] {
  const pointsShown = card.compare ? 0 : compact ? 2 : 3;
  const usesShown = compact || card.compare ? 0 : 2;
  const industriesShown = compact ? 0 : 2;
  return [
    ...card.points.slice(pointsShown).map(line => ({ kind: text("Key point", "मुख्य बिंदु"), text: line })),
    ...card.useCases.slice(usesShown).map(line => ({ kind: text("Use case", "उपयोग"), text: line })),
    ...card.industries.slice(industriesShown).map(entry => ({ kind: entry.industry, text: entry.problem })),
  ];
}

/**
 * Fills the space a card has left (the cards in view share the tallest one's height) with its own further content:
 * as many whole items as fit, never one cut in half. Its content is laid out out of flow, so it never makes a card
 * taller: the cards' heights still come from their main content alone.
 */
function CardFill({ items, label }: Readonly<{ items: FillItem[]; label: string }>) {
  const box = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(0);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => {
      const room = el.clientHeight;
      let count = 0;
      for (const item of Array.from(el.querySelectorAll<HTMLElement>("li"))) {
        if (item.offsetTop + item.offsetHeight > room) break;
        count++;
      }
      setFit(count);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [items.length]);
  if (!items.length) return null;
  return <div ref={box} className={styles.fill} data-empty={fit === 0 || undefined} aria-hidden={fit === 0 || undefined}>
    <div className={styles.fillInner}>
      <span className={styles.label}>{label}</span>
      <ul className={styles.fillList}>{items.map((item, i) => <li key={`${item.kind}:${item.text}`} data-cut={i >= fit || undefined}><b>{item.kind}</b><span>{item.text}</span></li>)}</ul>
    </div>
  </div>;
}

/** Play/pause, previous, the page counter and next; shared with the Word power carousel. */
export function Controls({ text, playing, onPlay, page, pages, goTo, previous, next }: { text: (en: string, hindi: string) => string; playing: boolean; onPlay: () => void; page: number; pages: number; goTo: (page: number) => void; previous: string; next: string }) {
  return <div data-learning-pagination className={styles.controls}>
    <button type="button" disabled={pages <= 1} onClick={onPlay} aria-label={playing ? text("Pause autoplay", "ऑटोप्ले रोकें") : text("Start autoplay", "ऑटोप्ले चलाएँ")}>{playing ? <Pause size={16} /> : <Play size={16} />}</button>
    <button type="button" disabled={pages <= 1} onClick={() => goTo(page - 1)} aria-label={previous}><ChevronLeft size={18} /></button>
    <span className={styles.count} aria-live="polite">{String(page + 1).padStart(2, "0")}<i>/</i>{String(pages).padStart(2, "0")}</span>
    <button type="button" disabled={pages <= 1} onClick={() => goTo(page + 1)} aria-label={next}><ChevronRight size={18} /></button>
  </div>;
}

/** One dot per screen; the current one fills over the autoplay wait. */
export function Dots({ pages, page, running, goTo, label }: { pages: number; page: number; running: boolean; goTo: (page: number) => void; label: (n: number) => string }) {
  return <div className={styles.dots}>{Array.from({ length: pages }, (_, i) => <button key={i} type="button" aria-label={label(i + 1)} aria-current={i === page} onClick={() => goTo(i)}>{i === page && running && <span key={page} className={styles.timer} style={{ animationDuration: `${AUTOPLAY_MS}ms` }} />}</button>)}</div>;
}

/** The card's picture, with the tag and number laid over it; a missing one becomes a patterned panel with the tag's icon. */
function PulsePicture({ src, alt, icon, children }: { src: string | null; alt: string; icon: ReactNode; children: ReactNode }) {
  const [failed, setFailed] = useState(false);
  const empty = !src || failed;
  return <div className={styles.picture} data-empty={empty}>
    {empty ? <span className={styles.placeholder}>{icon}</span> :
      <ContentImage src={src} alt={alt} style={{ objectFit: "cover" }} loading="lazy" decoding="async" onError={() => setFailed(true)} />}
    {children}
  </div>;
}
