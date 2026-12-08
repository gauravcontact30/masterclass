"use client";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import Image from "@/components/responsive-image";
import Link from "@/components/site-link";
import { ArrowRight, BadgeCheck, Braces, ChevronLeft, Lock, ChevronRight, FileCode2, Gauge, Layers, Lightbulb, MousePointerClick, Pause, Play, Rocket, Search, ShieldCheck, Sparkles, type LucideIcon } from "lucide-react";
import type { ShowcaseLevel, ShowcaseSlide } from "@/lib/landing-api-showcase";
import { useVisiblePlayback } from "./use-visible-playback";
import { highlight } from "@/lib/api-studio/highlight";
import type { ExampleLevel, StudioLang } from "@/lib/api-studio/types";
import styles from "./landing-api-hero.module.css";

/*
 * The landing API Docs header (user request 2026-12-04: "more creative and professional", true to what API Docs now
 * holds). Left: the promise and what every API page carries. Right: an editor that cycles through eight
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

const LEVEL_NAME: Record<ExampleLevel, string> = { simple: "Simple", hard: "Hard", complex: "Complex" };
const SHOWCASE_NOTES: Record<ExampleLevel, string> = {
  simple: "The smallest working use",
  hard: "Options, errors and edge cases",
  complex: "A real multi-file project",
};
export type ApiHeroReason = "signin_required" | "subscription_required" | null;

export function LandingApiHero({ identifierCount, technologyCount, logoOf, showcase, member = false, reason = "signin_required" }: {
  identifierCount: number; technologyCount: number; logoOf: Record<string, string | null | undefined>;
  /** The carousel's slides as the page carries them (publicShowcase): locked ones without code. */
  showcase: ShowcaseSlide[];
  /** Members fetch the locked code; `reason` says what a non-member's lock offers (sign in, or a plan). */
  member?: boolean; reason?: ApiHeroReason;
}) {
  const count = (value: number) => value.toLocaleString("en-IN");

  // The carousel lays out both columns (user request 2026-12-08): the promise, the actions and the technology picker on
  // the left, the specimen page on the right, so the picker fills the left column and sits next to what it changes.
  return <header className={styles.heroShell}>
    <CodeCarousel logoOf={logoOf} showcase={showcase} member={member} reason={reason} intro={<>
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
    </>} />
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
function CodeCarousel({ logoOf, showcase, member, reason, intro }: { logoOf: Record<string, string | null | undefined>; showcase: ShowcaseSlide[]; member: boolean; reason: ApiHeroReason; intro: ReactNode }) {
  // A member's page fetches the locked levels' code once; until it arrives (and for everyone else) they stay locked.
  const [unlocked, setUnlocked] = useState<Record<string, Partial<Record<ExampleLevel, ShowcaseLevel>>> | null>(null);
  useEffect(() => {
    if (!member || unlocked || !showcase.some(item => item.lockedLevels?.length)) return;
    let live = true;
    fetch("/api/landing/api-showcase", { cache: "no-store", credentials: "same-origin" })
      .then(response => response.ok ? response.json() as Promise<{ levels: Record<string, Partial<Record<ExampleLevel, ShowcaseLevel>>> }> : null)
      .then(body => { if (live && body) setUnlocked(body.levels); }, () => undefined);
    return () => { live = false; };
  }, [member, unlocked, showcase]);
  const SHOWCASE = useMemo(() => showcase.map(item => item.lockedLevels?.length && unlocked?.[item.id] ? { ...item, lockedLevels: [], levels: { ...item.levels, ...unlocked[item.id] } } : item), [showcase, unlocked]);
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
  const logo = (id: string) => logoOf[id] ?? null;
  const behind = [1, 2].map(step => SHOWCASE[(index + step) % total]);

  const steps = <ol className={styles.steps} aria-label="Choose a technology">
      {SHOWCASE.map((item, i) => {
        const state = i < index ? "done" : i === index ? "current" : "next";
        const src = logo(item.logos[0]);
        return <li key={item.id} style={{ "--edge": item.accent } as CSSProperties}>
          <button type="button" data-state={state} aria-current={i === index ? "step" : undefined} aria-label={`${item.label}${i === index ? " (showing)" : ""}`} onClick={() => go(i)}>
            <span className={styles.stepTop}>
              <span className={styles.stepLogo}>{src ? <Image src={src} alt={`${item.label} logo`} aria-hidden="true" width={16} height={16} loading="lazy" unoptimized={src.endsWith(".svg")} /> : <b>{item.short[0]}</b>}</span>
              <span className={styles.stepLabel}>{item.short}</span>
              <span className={styles.stepNum} aria-hidden="true">{pad(i + 1)}</span>
            </span>
            <span className={styles.track} aria-hidden="true">{state === "current"
              ? <i key={`${index}-${level}`} className={styles.fill} data-running={running ? "" : undefined} style={{ animationDuration: `${SLIDE_MS}ms` }} />
              : <i className={styles.fill} data-static="" />}</span>
          </button>
        </li>;
      })}
    </ol>;

  return <div ref={root} className={styles.hero}
    onMouseEnter={() => setHeld(true)} onMouseLeave={() => setHeld(false)}
    onFocus={() => setHeld(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setHeld(false); }}>
    <div className={styles.copy}>
      {intro}
      <div className={styles.picker}>
        <p className={styles.pickerHead}><MousePointerClick size={14} aria-hidden="true" />Pick a technology<span>{pad(index + 1)} / {pad(total)} · {slide.label}</span></p>
        {steps}
      </div>
    </div>
    <div className={styles.stage}>
    <div className={styles.carousel} role="region" aria-roledescription="carousel" aria-label="Code examples by technology" style={{ "--tech": slide.accent } as CSSProperties}>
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
          <span className={styles.counter} aria-hidden="true"><b key={index}>{pad(index + 1)}</b><span className={styles.counterSep}>/</span>{pad(total)}</span>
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
            {slide.logos.map(id => logo(id) ? <span key={id} className={styles.apiLogo}><Image src={logo(id)!} alt={`${id} logo`} aria-hidden="true" width={20} height={20} unoptimized={logo(id)!.endsWith(".svg")} /></span> : null)}
            <code>{slide.api}</code><span className={styles.kind}>{slide.kind}</span><span className={styles.pkg}>{slide.pkg}</span>
          </p>
          <p className={styles.syntax}><code>{slide.syntax}</code></p>
          <p className={styles.returns}><b>Returns</b> {slide.returns}</p>
        </div>
        <div className={styles.levels} role="group" aria-label="Example level">
          {LEVELS.map(({ id, label, icon: Icon }) => { const shut = slide.lockedLevels?.includes(id); return <button key={id} type="button" data-level={id} data-locked={shut ? "" : undefined} aria-pressed={level === id} title={shut ? `${label}: for members` : undefined} onClick={() => setLevel(id)}>
            {shut ? <Lock size={12} aria-hidden="true" /> : <Icon size={13} aria-hidden="true" />}{label}
          </button>; })}
        </div>
        {slide.lockedLevels?.includes(level) ? <LockedCode key={`${slide.id}-${level}`} slide={slide} level={level} reason={reason} /> : <ShowcaseEditor key={level} slide={slide} level={level} />}
      </div>
      <figcaption className={styles.verified}><ShieldCheck size={14} aria-hidden="true" />Written from the official docs<BadgeCheck size={14} aria-hidden="true" />Runnable, file by file</figcaption>
    </figure>
    </div>
    </div>
    </div>
  </div>;
}

/**
 * The editor of one slide and level: a tab per file, each opening its own code (user request 2026-12-04), typed in
 * line by line as it opens. Keyed by slide and level, so a new slide or level starts on its first file.
 */
function ShowcaseEditor({ slide, level }: { slide: ShowcaseSlide; level: ExampleLevel }) {
  const files = slide.levels[level].files;
  const [open, setOpen] = useState(0);
  const file = files[Math.min(open, files.length - 1)];
  const lang = langOf(file.path, slide.lang);
  const lines = useMemo(() => highlight(file.code, lang), [file.code, lang]);
  return <div className={styles.editor}>
    <div className={styles.tabs}>
      <div className={styles.fileTabs} role="tablist" aria-label={`${slide.label} ${level} files`}>
        {files.map((item, i) => <button key={item.path} type="button" role="tab" aria-selected={i === open} title={item.path} onClick={() => setOpen(i)}>
          {item.path.split("/").at(-1)}
        </button>)}
      </div>
      <em>{SHOWCASE_NOTES[level]}</em>
    </div>
    <pre key={file.path} className={styles.code} role="tabpanel" tabIndex={0} aria-label={file.path}><code>{lines.map((line, i) => <span key={i} className={styles.line} style={{ "--i": i } as CSSProperties}>
      <span className={styles.gutter} aria-hidden="true">{i + 1}</span>
      <span>{line.length ? line.map((t, k) => t.kind === "plain" ? t.text : <span key={k} className={styles[t.kind]}>{t.text}</span>) : "​"}{i === lines.length - 1 && <i className={styles.caret} aria-hidden="true" />}</span>
    </span>)}</code></pre>
  </div>;
}

/** A file's highlighting language from its extension, else the slide's. */
function langOf(path: string, fallback: StudioLang): StudioLang {
  const ext = path.split(".").at(-1);
  return ext === "py" ? "py" : ext === "tsx" ? "tsx" : ext === "ts" ? "ts" : fallback;
}

/**
 * A locked technology's editor: its file names, then ghost lines under a lock (no code: the page never had it) and the
 * way in, a plan or, for a visitor not signed in, sign-in as well.
 */
function LockedCode({ slide, level, reason }: { slide: ShowcaseSlide; level: ExampleLevel; reason: ApiHeroReason }) {
  const files = slide.levels[level].files;
  return <div className={styles.editor} data-locked="">
    <div className={styles.tabs}>
      <div className={styles.fileTabs} aria-label={`${slide.label} ${level} files`}>
        {files.map((item, i) => <span key={item.path} data-active={i === 0 ? "" : undefined} title={item.path}><Lock size={11} aria-hidden="true" />{item.path.split("/").at(-1)}</span>)}
      </div>
      <em>{SHOWCASE_NOTES[level]}</em>
    </div>
    <div className={styles.lockedCode}>
      <div className={styles.ghost} aria-hidden="true">{[62, 84, 40, 0, 72, 90, 55, 0, 68, 46].map((w, i) => <i key={i} style={{ width: `${w}%` }} />)}</div>
      <div className={styles.lockCard}>
        <span className={styles.lockIcon} aria-hidden="true"><Lock size={18} /></span>
        <p className={styles.lockTitle}>The {LEVEL_NAME[level]} {slide.label} example is for members</p>
        <p className={styles.lockText}>Simple is free for every technology. The {LEVEL_NAME[level]} code for <code>{slide.api}</code>, file by file, opens with a subscription.</p>
        <div className={styles.lockActions}>
          <Link className={styles.lockCta} href="/subscribe"><Sparkles size={14} aria-hidden="true" />Subscribe to unlock</Link>
          {reason !== "subscription_required" && <Link className={styles.lockLink} href="/sign-in?next=%2F%23api-docs">Already a member? Sign in</Link>}
        </div>
      </div>
    </div>
  </div>;
}
