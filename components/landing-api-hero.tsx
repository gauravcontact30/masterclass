"use client";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import Image from "@/components/responsive-image";
import Link from "@/components/site-link";
import { ArrowRight, BadgeCheck, Braces, ChevronLeft, ChevronRight, FileCode2, Gauge, Layers, Lightbulb, Pause, Play, Rocket, Search, ShieldCheck, Sparkles, type LucideIcon } from "lucide-react";
import { SHOWCASE, SHOWCASE_NOTES } from "@/lib/landing-api-showcase";
import { useVisiblePlayback } from "./use-visible-playback";
import { highlight } from "@/lib/api-studio/highlight";
import type { ExampleLevel } from "@/lib/api-studio/types";
import styles from "./landing-api-hero.module.css";

/*
 * The landing API Docs header (user request 2026-12-04: "more creative and professional", true to what API Docs now
 * holds). Left: the promise, what every API page carries, and the numbers. Right: an editor that cycles through eight
 * technologies, each with the same Simple / Hard / Complex switch as the real pages (lib/landing-api-showcase.ts).
 */

/** The sections of every API page, in the order the page shows them (components/api-studio.tsx). */
const ANATOMY: { icon: LucideIcon; label: string; tone: string }[] = [
  { icon: Sparkles, label: "Core features", tone: "sky" },
  { icon: Braces, label: "Complete syntax", tone: "violet" },
  { icon: Layers, label: "Parameters & return type", tone: "mint" },
  { icon: Rocket, label: "Simple · Hard · Complex", tone: "amber" },
  { icon: Lightbulb, label: "Use cases & gotchas", tone: "rose" },
];

const LEVELS: { id: ExampleLevel; label: string; icon: LucideIcon }[] = [
  { id: "simple", label: "Simple", icon: Sparkles },
  { id: "hard", label: "Hard", icon: Gauge },
  { id: "complex", label: "Complex", icon: Rocket },
];

export type ApiHeroFact = { label: string; value: number; hint: string };

export function LandingApiHero({ identifierCount, technologyCount, facts, logoOf }: {
  identifierCount: number; technologyCount: number; facts: ApiHeroFact[]; logoOf: Record<string, string | null | undefined>;
}) {
  const count = (value: number) => value.toLocaleString("en-IN");

  return <header className={styles.hero}>
    <div className={styles.copy}>
      <p className={styles.kicker}><FileCode2 size={14} aria-hidden="true" />API Docs<span>{count(identifierCount)} APIs · {count(technologyCount)} technologies</span></p>
      <h3 data-h2="" id="landing-api-title">The APIs that matter, <em>explained like a senior engineer would.</em></h3>
      <p className={styles.lede}>A field guide to the tools you build with, written from each project&apos;s official documentation. Every API page reads in the same order, from what it does to code you can run.</p>
      <ol className={styles.anatomy} aria-label="What every API page carries">
        {ANATOMY.map(({ icon: Icon, label, tone }, i) => <li key={label} data-tone={tone}>
          <span className={styles.step} aria-hidden="true">{String(i + 1).padStart(2, "0")}</span><Icon className={styles.anatomyIcon} size={15} aria-hidden="true" /><span>{label}</span>
        </li>)}
      </ol>
      <div className={styles.actions}>
        <a className={styles.primary} href="#api-docs-search"><span className={styles.btnIcon} aria-hidden="true"><Search size={15} /></span><span className={styles.btnText}>Search every API</span></a>
        <a className={styles.tinted} data-tone="violet" href="#api-docs-tabs"><span className={styles.btnIcon} aria-hidden="true"><Layers size={15} /></span><span className={styles.btnText}>Browse by category</span></a>
        <Link className={styles.tinted} data-tone="sky" href="/learning/api-docs"><span className={styles.btnText}>Open API Docs</span><span className={styles.btnIcon} data-arrow="" aria-hidden="true"><ArrowRight size={15} /></span></Link>
      </div>
    </div>

    <div className={styles.stage}><CodeCarousel logoOf={logoOf} /></div>

    <dl className={styles.facts}>
      {facts.map(fact => <div key={fact.label}><dt>{fact.label}</dt><dd>{count(fact.value)}</dd><p>{fact.hint}</p></div>)}
    </dl>
  </header>;
}

const SLIDE_MS = 10000;
const MOTION = "(prefers-reduced-motion: reduce)";
const subscribeMotion = (onChange: () => void) => {
  const query = window.matchMedia(MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The right-hand editor: one slide per technology, advancing every ten seconds (user request 2026-12-04). Each change
 * swings the card in from the side it came from, sweeps a shine across it and types the code in line by line; the
 * next two technologies wait as a deck behind it, and a ring round the pause button counts down. It pauses while
 * hovered or focused, off screen, or when the visitor pauses it, and starts paused under reduced motion (where the
 * motion is off too). The chosen level (Simple, Hard, Complex) stays as slides change.
 */
function CodeCarousel({ logoOf }: { logoOf: Record<string, string | null | undefined> }) {
  const root = useRef<HTMLDivElement>(null);
  const visible = useVisiblePlayback(root);
  const [{ index, dir }, setSlide] = useState({ index: 0, dir: 1 });
  const [level, setLevel] = useState<ExampleLevel>("simple");
  // null until the visitor chooses: then it plays unless they prefer reduced motion.
  const [choice, setChoice] = useState<boolean | null>(null);
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(MOTION).matches, () => false);
  const playing = choice ?? !reduced;
  const [held, setHeld] = useState(false);
  const running = playing && !held && visible;
  const total = SHOWCASE.length;
  useEffect(() => {
    if (!running) return;
    const timer = setTimeout(() => setSlide(({ index: i }) => ({ index: (i + 1) % total, dir: 1 })), SLIDE_MS);
    return () => clearTimeout(timer);
  }, [running, index, level, total]);
  const go = (next: number, direction = next >= index ? 1 : -1) => setSlide({ index: (next + total) % total, dir: direction });
  const slide = SHOWCASE[index];
  const example = slide.levels[level];
  const lines = useMemo(() => highlight(example.code, slide.lang), [example.code, slide.lang]);
  const logo = (id: string) => logoOf[id] ?? null;
  const behind = [1, 2].map(step => SHOWCASE[(index + step) % total]);

  return <div ref={root} className={styles.carousel} role="region" aria-roledescription="carousel" aria-label="Code examples by technology"
    style={{ "--tech": slide.accent } as CSSProperties}
    onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}
    onFocus={() => setHeld(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeld(false); }}>
    <div className={styles.glow} aria-hidden="true" />
    <div className={styles.stack}>
    <div className={styles.deck} aria-hidden="true">
      {behind.map((item, i) => <span key={`${item.id}-${i}`} data-depth={i + 1} style={{ "--edge": item.accent } as CSSProperties} />)}
    </div>
    <figure className={styles.specimen} role="group" aria-roledescription="slide" aria-label={`${index + 1} of ${total}: ${slide.label}`}>
      <div className={styles.chrome}>
        <span className={styles.lights} aria-hidden="true"><i /><i /><i /></span>
        <span className={styles.path}>api-docs / <b>{slide.id}</b> / {slide.api}</span>
        <nav className={styles.nav} aria-label="Slideshow">
          <span className={styles.counter} aria-hidden="true"><b key={index}>{pad(index + 1)}</b><i>/</i>{pad(total)}</span>
          <button type="button" className={styles.navStep} aria-label="Previous technology" onClick={() => go(index - 1, -1)}><ChevronLeft size={16} aria-hidden="true" /></button>
          <button type="button" className={styles.playButton} aria-label={playing ? "Pause slideshow" : "Play slideshow"} onClick={() => setChoice(!playing)}>
            <svg className={styles.ringSvg} viewBox="0 0 36 36" aria-hidden="true"><circle className={styles.ringTrack} cx="18" cy="18" r="16" /><circle key={`${index}-${level}`} className={styles.ring} data-running={running ? "" : undefined} cx="18" cy="18" r="16" pathLength={100} style={{ animationDuration: `${SLIDE_MS}ms` }} /></svg>
            {playing ? <Pause size={13} fill="currentColor" aria-hidden="true" /> : <Play size={13} fill="currentColor" aria-hidden="true" />}
          </button>
          <button type="button" className={styles.navStep} aria-label="Next technology" onClick={() => go(index + 1, 1)}><ChevronRight size={16} aria-hidden="true" /></button>
        </nav>
      </div>
      <div key={slide.id} className={styles.slide} data-dir={dir > 0 ? "next" : "prev"} aria-live={running ? "off" : "polite"}>
        <div className={styles.specimenHead}>
          <p className={styles.apiName}>
            {slide.logos.map(id => logo(id) ? <span key={id} className={styles.apiLogo}><Image src={logo(id)!} alt="" width={20} height={20} unoptimized={logo(id)!.endsWith(".svg")} /></span> : null)}
            <code>{slide.api}</code><span className={styles.kind}>{slide.kind}</span><span className={styles.pkg}>{slide.pkg}</span>
          </p>
          <p className={styles.syntax}><code>{slide.syntax}</code></p>
          <p className={styles.returns}><b>Returns</b> {slide.returns}</p>
        </div>
        <div className={styles.levels} role="group" aria-label="Example level">
          {LEVELS.map(({ id, label, icon: Icon }) => <button key={id} type="button" data-level={id} aria-pressed={level === id} onClick={() => setLevel(id)}>
            <Icon size={13} aria-hidden="true" />{label}
          </button>)}
        </div>
        <div className={styles.editor}>
          <div className={styles.tabs} aria-label="Files">{example.files.map((file, i) => <span key={file} data-active={i === 0 ? "" : undefined}>{file}</span>)}<em>{SHOWCASE_NOTES[level]}</em></div>
          <pre key={level} className={styles.code} tabIndex={0} aria-label={`${slide.label} ${level} example`}><code>{lines.map((line, i) => <span key={i} className={styles.line} style={{ "--i": i } as CSSProperties}>
            <span className={styles.gutter} aria-hidden="true">{i + 1}</span>
            <span>{line.length ? line.map((t, k) => t.kind === "plain" ? t.text : <span key={k} className={styles[t.kind]}>{t.text}</span>) : "​"}{i === lines.length - 1 && <i className={styles.caret} aria-hidden="true" />}</span>
          </span>)}</code></pre>
        </div>
      </div>
      <figcaption className={styles.verified}><ShieldCheck size={14} aria-hidden="true" />Written from the official docs<BadgeCheck size={14} aria-hidden="true" />Runnable, file by file</figcaption>
    </figure>
    </div>
    <ol className={styles.steps} aria-label="Choose a technology">
      {SHOWCASE.map((item, i) => {
        const state = i < index ? "done" : i === index ? "current" : "next";
        const src = logo(item.logos[0]);
        return <li key={item.id} style={{ "--edge": item.accent } as CSSProperties}>
          <button type="button" data-state={state} aria-current={i === index ? "step" : undefined} aria-label={`${item.label}${i === index ? " (showing)" : ""}`} onClick={() => go(i)}>
            <span className={styles.stepTop}>
              <span className={styles.stepLogo}>{src ? <Image src={src} alt="" width={16} height={16} loading="lazy" unoptimized={src.endsWith(".svg")} /> : <b>{item.short[0]}</b>}</span>
              <span className={styles.stepLabel}>{item.short}</span>
              <span className={styles.stepNum} aria-hidden="true">{pad(i + 1)}</span>
            </span>
            <span className={styles.track} aria-hidden="true">{state === "current"
              ? <i key={`${index}-${level}`} className={styles.fill} data-running={running ? "" : undefined} style={{ animationDuration: `${SLIDE_MS}ms` }} />
              : <i className={styles.fill} data-static="" />}</span>
          </button>
        </li>;
      })}
    </ol>
  </div>;
}
