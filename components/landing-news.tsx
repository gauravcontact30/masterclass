"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import { useNearViewport } from "./use-near-viewport";
import { useVisiblePlayback } from "./use-visible-playback";
import { ArrowUpRight, Bot, Building2, CalendarDays, CircleHelp, Hammer, GraduationCap, Lightbulb, ListChecks, Boxes, BrainCircuit, ChevronLeft, ChevronRight, Cloud, Code2, MessagesSquare, Newspaper, Pause, Play, Rocket, ShoppingCart, Sparkles, Star, TrendingUp, type LucideIcon } from "lucide-react";
import { NEWS_BASICS, NEWS_PER_SLIDE, NEWS_PRACTICE, NEWS_REFRESH_DAYS, NEWS_SLIDES, QUESTIONS_PER_SLIDE, newsEdition, type InterviewAsk, type LandingNews as LandingNewsData, type NewsLogo, type NewsSlideData, type NewsSlideId, type NewsSlideMeta, type NewsStory } from "@/lib/landing-news";
import { DEFAULT_LANDING_NEWS } from "@/lib/landing-news-fallback";
import { NEWS_MORE_BASICS, NEWS_QUICK_CHECKS } from "@/lib/landing-news-study";
import Image from "@/components/responsive-image";
import Link from "@/components/site-link";
import { ListenButton } from "./listen-button";
import { useLanguage } from "./language-provider";
import styles from "./landing-news.module.css";
import { PointList } from "@/components/point-list";

/** How long each slide stays before the carousel moves on. */
export const NEWS_AUTOPLAY_MS = 25 * 1000;
/** A slide still being searched is asked for again this often, a few times, until every slide has its stories. */
const REFILL_MS = 30 * 1000, REFILLS = 4;
const NEWS_URL = "/api/landing/news";
const ICONS: Record<NewsSlideId, LucideIcon> = {
  "ai-labs": Sparkles, agentic: Bot, "system-design": Boxes, frontend: Code2, aws: Cloud, musk: Rocket,
  "amazon-ai": ShoppingCart, "questions-tech": MessagesSquare, "questions-agentic": BrainCircuit, trending: TrendingUp,
};
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// Formatted by hand rather than with Intl, so the server's and the browser's text always match at hydration.
const shortDate = (day: string) => { const [, m, d] = day.split("-").map(Number); return `${d} ${MONTHS[m - 1]}`; };
function istTime(iso: string) {
  const at = new Date(Date.parse(iso) + 5.5 * 3600_000);
  const h = at.getUTCHours(), m = String(at.getUTCMinutes()).padStart(2, "0");
  return `${at.getUTCDate()} ${MONTHS[at.getUTCMonth()]}, ${h % 12 || 12}:${m} ${h < 12 ? "am" : "pm"} IST`;
}
const two = (n: number) => String(n).padStart(2, "0");
/** "1 Dec" from a moment, read on the IST calendar like every date in this section. */
const istDay = (at: number) => { const day = new Date(at + 5.5 * 3600_000); return `${day.getUTCDate()} ${MONTHS[day.getUTCMonth()]}`; };
/** Light tints, one per slide for the cover and one per story or question card, in turn (components/landing-news.module.css). */
const TONES = ["peach", "sage", "sky", "lavender", "butter"] as const;
/** The cards inside a slide start one tint after its cover, so no card matches the cover beside it. */
const cardTone = (slide: number, card: number) => TONES[(slide + 1 + card) % TONES.length];

/**
 * "Fresh in tech", published as an edition every NEWS_REFRESH_DAYS days: ten slides under the hero, one subject each (AI labs, agentic AI, system design, Next.js and
 * React, AWS, Musk's ventures, Amazon's AI, two sets of most-asked interview questions, and what is trending).
 * Stories are searched through the AI Gateway on the server (lib/server/landing-news.ts) and each names its source;
 * every edition also brings new AI-painted covers, shown small in the picture strip. Both columns of a
 * slide end level: each closes with study material (<Fit>) that shows as many items as the other column leaves room for. The carousel
 * moves on every 25 seconds, and previous / next move by hand; it waits while the pointer is over it or focus is inside it, and the pause control
 * stops it.
 */
export function LandingNews() {
  const sectionRef = useRef<HTMLElement>(null);
  const nearViewport = useNearViewport(sectionRef);
  const visible = useVisiblePlayback(sectionRef);
  const [news, setNews] = useState<LandingNewsData | null>(null);
  // When the stories arrived: the masthead's countdown to the next edition is read from it, never during render.
  const [clock, setClock] = useState<number | null>(null);
  useEffect(() => {
    // Keep offscreen news requests and JSON parsing out of the hero critical path.
    if (!nearViewport) return;
    const controller = new AbortController();
    let timer = 0, tries = 0;
    // Later tries add a query so neither the browser nor the CDN hands back the same still-empty answer.
    const load = () => fetch(tries ? `${NEWS_URL}?refill=${tries}` : NEWS_URL, { signal: controller.signal })
      .then(response => response.ok ? response.json() as Promise<LandingNewsData> : null)
      // Anything that is not a set of slides (an error page, a proxy's JSON) counts as no answer.
      .then(body => Array.isArray(body?.slides) ? body : null)
      .then(data => {
        setClock(Date.now());
        // A later answer only replaces slides it actually filled, so nothing on screen goes blank.
        setNews(held => !data ? held ?? { updatedAt: null, slides: [] } : !held ? data : {
          updatedAt: data.updatedAt ?? held.updatedAt,
          slides: data.slides.map(slide => slide.fresh ? slide : held.slides.find(old => old.id === slide.id) ?? slide),
        });
        // Ask again while any slide is still empty (its search timed out or the cache was cold).
        if ((!data || data.slides.some(slide => !slide.fresh)) && ++tries <= REFILLS) timer = window.setTimeout(load, REFILL_MS);
      })
      .catch(error => { if ((error as Error).name !== "AbortError") setNews(held => held ?? { updatedAt: null, slides: [] }); });
    void load();
    return () => { window.clearTimeout(timer); controller.abort(); };
  }, [nearViewport]);
  const { language } = useLanguage();
  const hi = language === "hi";
  const text = (en: string, hindi: string) => hi ? hindi : en;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const rotating = nearViewport && visible && playing && !hovered && !focused;
  const total = NEWS_SLIDES.length;

  useEffect(() => {
    if (!rotating) return;
    const timer = window.setTimeout(() => setIndex(i => (i + 1) % total), NEWS_AUTOPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [rotating, index, total]);

  const go = (to: number) => setIndex((to + total) % total);
  function leaveFocus(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
  }

  return (
    <section ref={sectionRef} id="fresh-in-tech" data-own-heading className={styles.news} aria-labelledby="fresh-title" aria-roledescription="carousel"
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)} onFocus={() => setFocused(true)} onBlur={leaveFocus}>
      <div className={styles.inner}>
        <header className={styles.head}>
          <div className={styles.headText}>
            <p className={styles.eyebrow}><span className={styles.live} aria-hidden="true" /><Newspaper size={14} aria-hidden="true" />{text("Fresh in tech", "टेक में नया")}
              {news?.updatedAt && <span>{text("Updated", "अपडेट")} {istTime(news.updatedAt)}</span>}</p>
            <h2 id="fresh-title">{hi ? <>इन दो हफ़्तों में टेक, <em>आसान भाषा में</em></> : <>The fortnight in tech, <em>explained</em></>}</h2>
            <p className={styles.lede}>{text(`The latest AI and technology news, found and summarised through Vercel AI Gateway and explained for learners, with the interview questions being asked right now. A new edition with new covers every ${NEWS_REFRESH_DAYS} days.`, `सबसे नई AI और टेक खबरें, Vercel AI Gateway से खोजी और सारांशित, सीखने वालों के लिए समझाई गईं, साथ में अभी पूछे जा रहे इंटरव्यू प्रश्न। हर ${NEWS_REFRESH_DAYS} दिन नए कवर के साथ नया संस्करण।`)}</p>
          </div>
          <Edition clock={clock} hi={hi} />
        </header>
        <div className={styles.bar}>
          {(() => {
            const current = NEWS_SLIDES[index], Icon = ICONS[current.id];
            return <div className={styles.now}>
              <span className={styles.nowIcon} aria-hidden="true"><Icon size={18} /></span>
              <div>
                <p className={styles.nowLabel}>{text("Now reading", "अभी पढ़ रहे हैं")}<span className={styles.count} aria-hidden="true"><b>{two(index + 1)}</b> / {two(total)}</span></p>
                <p className={styles.current}>{hi ? current.hiTitle : current.title}</p>
              </div>
            </div>;
          })()}
          <div className={styles.controls}>
            <button type="button" onClick={() => go(index - 1)} aria-label={text("Previous slide", "पिछली स्लाइड")}><ChevronLeft size={18} aria-hidden="true" /></button>
            <button type="button" onClick={() => { if (!playing) setFocused(false); setPlaying(!playing); }} aria-label={playing ? text("Pause slideshow", "स्लाइड शो रोकें") : text("Play slideshow", "स्लाइड शो चलाएँ")}>
              {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label={text("Next slide", "अगली स्लाइड")}><ChevronRight size={18} aria-hidden="true" /></button>
          </div>
        </div>
        <Strip news={news} index={index} show={nearViewport} running={rotating} hi={hi} onPick={go} />
        <div className={styles.slides} aria-live={rotating ? "off" : "polite"}>
          {NEWS_SLIDES.map((meta, i) => {
            const fallbackSlide = DEFAULT_LANDING_NEWS.slides.find(s => s.id === meta.id);
            const data = news?.slides.find(slide => slide.id === meta.id) ?? fallbackSlide;
            return <article key={meta.id} className={styles.slide} data-tone={TONES[i % TONES.length]} hidden={i !== index} aria-roledescription="slide" aria-label={`${i + 1} / ${total}: ${hi ? meta.hiTitle : meta.title}`}>
              {/* Only the slide on show is built: the hidden ones were ~3,000 nodes to hydrate on every visit. */}
              {i === index && <><Cover meta={meta} hi={hi} eager={false} data={data} />
              <div className={styles.body}>
                {data?.kind === "news" && data.stories.length > 0 && <Stories stories={data.stories.slice(0, NEWS_PER_SLIDE)} hi={hi} slide={i} />}
                {data?.kind === "questions" && data.questions.length > 0 && <Questions questions={data.questions.slice(0, QUESTIONS_PER_SLIDE)} hi={hi} slide={i} />}
                {data?.kind === "news" && data.stories.length > NEWS_PER_SLIDE && <Headlines stories={data.stories.slice(NEWS_PER_SLIDE)} hi={hi} />}
                {data?.kind === "questions" && data.questions.length > QUESTIONS_PER_SLIDE && <AlsoAsked questions={data.questions.slice(QUESTIONS_PER_SLIDE)} hi={hi} />}
                <Practice id={meta.id} hi={hi} />
                <QuickCheck id={meta.id} hi={hi} />
                {!news && <div className={styles.loading} role="status">{hi ? "ताज़ा खबरें लोड हो रही हैं…" : "Loading this edition's stories…"}<span /><span /><span /></div>}
                {news && !(data?.kind === "news" ? data.stories.length : data?.kind === "questions" ? data.questions.length : 0) && <Newsrooms meta={meta} hi={hi} />}
              </div></>}
            </article>;
          })}
        </div>
      </div>
    </section>
  );
}

/**
 * The edition card beside the heading: which edition is on, the days it covers, a ring filling over its
 * NEWS_REFRESH_DAYS days and when the next one arrives. A quiet placeholder until the stories (and the time) arrive.
 */
function Edition({ clock, hi }: { clock: number | null; hi: boolean }) {
  if (clock === null) return <div className={styles.edition} data-waiting aria-hidden="true" />;
  const edition = newsEdition(clock);
  const day = Math.min(NEWS_REFRESH_DAYS, Math.floor((clock - edition.start) / 86_400_000) + 1);
  const left = NEWS_REFRESH_DAYS - day + 1;
  const ring = 2 * Math.PI * 26;
  return <div className={styles.edition}>
    <svg className={styles.ring} viewBox="0 0 64 64" role="img" aria-label={hi ? `${NEWS_REFRESH_DAYS} में से दिन ${day}` : `Day ${day} of ${NEWS_REFRESH_DAYS}`}>
      <circle cx="32" cy="32" r="26" />
      <circle cx="32" cy="32" r="26" data-fill style={{ strokeDasharray: ring, strokeDashoffset: ring * (1 - day / NEWS_REFRESH_DAYS) }} />
      <text x="32" y="30" textAnchor="middle">{two(day)}</text>
      <text x="32" y="43" textAnchor="middle" data-small>/ {NEWS_REFRESH_DAYS}</text>
    </svg>
    <div className={styles.editionText}>
      <p className={styles.editionName}>{hi ? "संस्करण" : "Edition"} <b>{two(Math.max(1, edition.number))}</b></p>
      <p className={styles.editionDates}><CalendarDays size={13} aria-hidden="true" />{istDay(edition.start)} – {istDay(edition.end)}</p>
      <p className={styles.editionNext}><Sparkles size={13} aria-hidden="true" />{hi ? `अगला संस्करण ${istDay(edition.next)} को${left > 1 ? ` · ${left} दिन बाकी` : " · कल"}` : `Next edition ${istDay(edition.next)}${left > 1 ? ` · in ${left} days` : " · tomorrow"}`}</p>
    </div>
  </div>;
}

/**
 * The edition at a glance: one picture per slide, this edition's AI-painted thumbnail (the standing cover until it is
 * painted), its number and name laid over the picture, and under it the slideshow's progress: full behind, filling
 * on the slide on show, empty ahead. Picks a slide; scrolls sideways on narrow screens. Pictures load once the
 * section is near the viewport.
 */
function Strip({ news, index, show, running, hi, onPick }: { news: LandingNewsData | null; index: number; show: boolean; running: boolean; hi: boolean; onPick: (to: number) => void }) {
  const list = useRef<HTMLOListElement>(null);
  // Keep the slide on show in view inside the strip (never scrolling the page itself).
  useEffect(() => {
    const strip = list.current, item = strip?.children[index] as HTMLElement | undefined;
    if (!strip || !item || strip.scrollWidth <= strip.clientWidth) return;
    strip.scrollTo({ left: item.offsetLeft - (strip.clientWidth - item.clientWidth) / 2, behavior: "smooth" });
  }, [index]);
  return <ol ref={list} className={styles.strip} aria-label={hi ? "इस संस्करण की स्लाइड" : "Slides in this edition"}>
    {NEWS_SLIDES.map((meta, at) => {
      const thumb = news?.slides.find(slide => slide.id === meta.id)?.thumb;
      const Icon = ICONS[meta.id];
      return <li key={meta.id}>
        <button type="button" aria-current={at === index || undefined} onClick={() => onPick(at)} data-state={at < index ? "done" : at === index ? "now" : undefined}>
          <span className={styles.stripPicture}>
            {show && <Image src={thumb ?? `/images/news/${meta.id}.webp`} unoptimized={Boolean(thumb)} alt={meta.title} fill sizes="(max-width: 1199px) 160px, 140px" loading="lazy" style={{ objectFit: "cover" }} />}
            <span className={styles.stripNumber} aria-hidden="true">{two(at + 1)}</span>
            <span className={styles.stripName}><Icon size={13} aria-hidden="true" /><span>{meta.short}</span></span>
          </span>
          <span className={styles.stripProgress} aria-hidden="true">{at === index && <i key={index} data-running={running || undefined} style={{ animationDuration: `${NEWS_AUTOPLAY_MS}ms` }} />}</span>
        </button>
      </li>;
    })}
  </ol>;
}

function Cover({ meta, hi, eager, data }: { meta: NewsSlideMeta; hi: boolean; eager: boolean; data?: NewsSlideData }) {
  // Under the picture: the slide's figures at a glance, the basics (as many as fit beside the stories) and where to
  // go deeper on MasterClass Buddy.
  const items: { source: string | null; date: string | null }[] = data?.kind === "news"
    ? data.stories.slice(0, NEWS_PER_SLIDE).map(story => ({ source: story.source, date: story.date }))
    : data?.kind === "questions" ? data.questions.slice(0, QUESTIONS_PER_SLIDE).map(ask => ({ source: ask.source, date: null })) : [];
  const sources = [...new Set(items.flatMap(item => item.source ? [item.source] : []))];
  const dates = items.flatMap(item => item.date ? [item.date] : []).sort();
  const companies = data?.kind === "questions" ? [...new Set(data.questions.flatMap(ask => ask.companies.map(company => company.name)))] : [];
  const facts = data?.kind === "news" ? data.stories.slice(0, NEWS_PER_SLIDE).reduce((sum, story) => sum + story.points.length, 0) : 0;
  // Up to two names, then how many more: "Anthropic News, OpenAI News +2".
  const named = (names: string[]) => names.length > 2 ? `${names.slice(0, 2).join(", ")} +${names.length - 2}` : names.join(", ");
  const glance: { icon: LucideIcon; label: string; value: string; note: string }[] = !items.length ? [] : data?.kind === "questions" ? [
    { icon: MessagesSquare, label: hi ? "प्रश्न" : "Questions", value: String(items.length), note: hi ? "हर एक का उत्तर" : "Each with an answer" },
    { icon: Building2, label: hi ? "कंपनियाँ" : "Companies", value: String(companies.length || "—"), note: named(companies) || (hi ? "नाम उपलब्ध नहीं" : "None named") },
    { icon: Star, label: hi ? "कितना पूछा गया" : "How often asked", value: `${(data.questions.reduce((sum, ask) => sum + ask.rating, 0) / data.questions.length).toFixed(1)} / 5`, note: hi ? `${data.questions.filter(ask => ask.rating === 5).length} बहुत बार` : `${data.questions.filter(ask => ask.rating === 5).length} asked very often` },
  ] : [
    { icon: Newspaper, label: hi ? "खबरें" : "Stories", value: String(items.length), note: hi ? `${facts} मुख्य बातें` : `${facts} key ${facts === 1 ? "fact" : "facts"}` },
    { icon: Building2, label: hi ? "स्रोत" : "Sources", value: String(sources.length), note: named(sources) },
    { icon: CalendarDays, label: hi ? "ताज़ा खबर" : "Latest story", value: dates.length ? shortDate(dates.at(-1)!) : "—", note: !dates.length ? "" : dates[0] === dates.at(-1) ? (hi ? "सब इसी दिन की" : "All from this day") : (hi ? `${shortDate(dates[0])} से` : `Going back to ${shortDate(dates[0])}`) },
  ];
  const Icon = ICONS[meta.id];
  const [failed, setFailed] = useState(false);
  return <div className={styles.cover}>
    {/* Painted through the AI Gateway: this edition's own cover when it has one, else the standing cover (scripts/generate-news-covers.ts). */}
    <div className={styles.picture} data-empty={failed}>
      {!failed && <Image style={{ objectFit: "cover" }} src={data?.cover ?? `/images/news/${meta.id}.webp`} unoptimized={Boolean(data?.cover)} alt={meta.kind === "questions" ? (hi ? "इस संस्करण के इंटरव्यू प्रश्नों का कवर चित्र" : "Cover illustration for this edition's interview questions") : (hi ? "इस संस्करण की टेक खबरों का कवर चित्र" : "Cover illustration for this edition's tech news")} fill sizes="(max-width: 899px) calc(100vw - 60px), 480px" preload={eager} loading={eager ? undefined : "lazy"} onError={() => setFailed(true)} />}
      <Icon className={styles.pictureIcon} size={56} strokeWidth={1.2} aria-hidden="true" />
      <span className={styles.kicker}><Icon size={12} aria-hidden="true" />{meta.kind === "questions" ? (hi ? "इंटरव्यू" : "Interviews") : (hi ? "खबरें" : "News")}</span>
    </div>
    {/* h4 under this h3: the slide's sub-sections were h5, a skipped level SEO checkers flag. */}
    <h3>{hi ? meta.hiTitle : meta.title}</h3>
    <p>{hi ? meta.hiBlurb : meta.blurb}</p>
    <ul className={styles.topics}>{meta.topics.map(topic => <li key={topic}>{topic}</li>)}</ul>
    {items.length > 0 && <dl className={styles.glance} aria-label={hi ? "एक नज़र में" : "At a glance"}>{glance.map(({ icon: TileIcon, label, value, note }) => <div key={label}><dt><TileIcon size={13} aria-hidden="true" />{label}</dt><dd>{value}</dd>{note && <dd className={styles.glanceNote}>{note}</dd>}</div>)}</dl>}
    <Fit className={`${styles.extra} ${styles.basics}`} as="dl" keep={4} watch={hi}
      heading={<div className={styles.subhead}><Sparkles size={14} aria-hidden="true" />{hi ? "बुनियादी बातें समझें" : "Learn the basics"}</div>}>
      {[...NEWS_BASICS[meta.id], ...NEWS_MORE_BASICS[meta.id]].map(basic => <div key={basic.term}><dt>{basic.term}</dt><dd>{hi ? basic.hiExplain : basic.explain}</dd></div>)}
    </Fit>
    <div className={`${styles.extra} ${styles.deeper}`}>
      <div className={styles.subhead}><GraduationCap size={14} aria-hidden="true" />{hi ? "MasterClass Buddy पर आगे सीखें" : "Keep learning on MasterClass Buddy"}</div>
      <ul>{meta.learn.map(link => <li key={link.href}><Link href={link.href}>{hi ? link.hiLabel : link.label}<ArrowUpRight size={13} aria-hidden="true" /></Link></li>)}</ul>
    </div>
  </div>;
}

export function Logo({ logo }: { logo: NewsLogo }) {
  return <span className={styles.logo} title={logo.name} style={logo.path ? undefined : { background: `#${logo.hex}` }}>
    {logo.path
      ? <svg viewBox="0 0 24 24" aria-hidden="true" fill={`#${logo.hex}`}><path d={logo.path} /></svg>
      : <b aria-hidden="true">{logo.name.replace(/[^A-Za-z0-9 ]/g, "").split(" ").filter(Boolean).map(word => word[0]).join("").slice(0, 2).toUpperCase() || "•"}</b>}
  </span>;
}

function Concept({ concept, hi }: { concept: NonNullable<NewsStory["concept"]>; hi: boolean }) {
  return <p className={styles.concept}><GraduationCap size={14} aria-hidden="true" /><span><b>{hi ? "सीखें" : "Learn"}: {concept.term}</b> — {concept.explain}</span></p>;
}

function Stories({ stories, hi, slide }: { stories: NewsStory[]; hi: boolean; slide: number }) {
  const [lead, ...rest] = stories;
  const byline = (story: NewsStory) => <span className={styles.byline}>{story.logo && <Logo logo={story.logo} />}<span className={styles.source}>{story.source}</span><time dateTime={story.date}>{shortDate(story.date)}</time></span>;
  return <>
    <div className={styles.lead} data-tone={cardTone(slide, 0)}>
      <div className={styles.leadHead}>{byline(lead)}<ListenButton id={`news:${lead.url}`} title={lead.title} compact
        text={() => [lead.title, lead.summary, ...lead.points, lead.why ? `${hi ? "क्यों ज़रूरी है" : "Why it matters"}: ${lead.why}` : "", lead.concept ? `${lead.concept.term}: ${lead.concept.explain}` : ""].filter(Boolean).join(". ")} /></div>
      <h4>{lead.title}</h4>
      <p>{lead.summary}</p>
      {lead.points.length > 0 && <div className={styles.facts}>
        <div className={styles.subhead}><ListChecks size={14} aria-hidden="true" />{hi ? "मुख्य बातें" : "Key facts"}</div>
        <PointList points={lead.points} variant="checks" accent="var(--cover-ink, var(--nw-clay))" className={styles.factList} />
      </div>}
      {(lead.why || lead.concept) && <div className={styles.takeaways}>
        {lead.why && <p className={styles.why}><Lightbulb size={14} aria-hidden="true" /><span><b>{hi ? "क्यों ज़रूरी है" : "Why it matters"}:</b> {lead.why}</span></p>}
        {lead.concept && <Concept concept={lead.concept} hi={hi} />}
      </div>}
    </div>
    {rest.length > 0 && <ol className={styles.more}>{rest.map((story, k) => <li key={story.url} data-tone={cardTone(slide, k + 1)}>
      <span className={styles.moreNumber} aria-hidden="true">{two(k + 2)}</span>
      <div>
        {byline(story)}
        <b className={styles.storyTitle}>{story.title}</b>
        <p>{story.summary}</p>
        {story.concept && <Concept concept={story.concept} hi={hi} />}
      </div>
    </li>)}</ol>}
  </>;
}

/** Stories beyond the slide's first four: a compact two-column list, each naming its source, with its concept. */
function Headlines({ stories, hi }: { stories: NewsStory[]; hi: boolean }) {
  return <section className={styles.headlines} aria-label={hi ? "और सुर्ख़ियाँ" : "More headlines"}>
    <div className={styles.subhead}><Newspaper size={14} aria-hidden="true" />{hi ? "और सुर्ख़ियाँ" : "More headlines"}</div>
    <ol>{stories.map(story => <li key={story.url}>
      <small>{story.logo && <Logo logo={story.logo} />}{story.source} · <time dateTime={story.date}>{shortDate(story.date)}</time></small>
      <span>{story.title}</span>
      <p>{story.summary}</p>
      {story.concept && <p className={styles.headlineConcept}><GraduationCap size={13} aria-hidden="true" /><span><b>{story.concept.term}</b>: {story.concept.explain}</span></p>}
    </li>)}</ol>
  </section>;
}

/** Eight short questions with answers on the slide's subject, closing the stories column (as many as fit). */
function QuickCheck({ id, hi }: { id: NewsSlideId; hi: boolean }) {
  return <Fit className={styles.quick} as="ol" keep={2} watch={hi}
    heading={<div className={styles.subhead}><CircleHelp size={14} aria-hidden="true" />{hi ? "त्वरित जाँच" : "Quick check"}</div>}>
    {NEWS_QUICK_CHECKS[id].map(check => <li key={check.q}><b>{hi ? check.hiQ : check.q}</b><p>{hi ? check.hiA : check.a}</p></li>)}
  </Fit>;
}

const NARROW = "(max-width: 899px)";
/**
 * Study material that fills what is left of a slide column. On the two-column layout it takes the height the
 * other column sets and shows only the items that fit whole (always at least `keep`, which also set its minimum
 * height), stretching them slightly so the column ends level; on one column it shows `keep + 1`.
 * Item heights are measured once per width (or language), then the count follows the space available.
 */
function Fit({ as: List, keep, watch, heading, className, children }: { as: "dl" | "ol"; keep: number; watch: unknown; heading: ReactNode; className?: string; children: ReactNode[] }) {
  const box = useRef<HTMLDivElement>(null), list = useRef<HTMLElement>(null);
  const sizes = useRef<{ heights: number[]; gap: number; head: number; pad: number; width: number }>({ heights: [], gap: 0, head: 0, pad: 0, width: -1 });
  const [count, setCount] = useState<number | null>(null);
  const [minHeight, setMinHeight] = useState<number | undefined>(undefined);
  const total = children.length;

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => {
      if (window.matchMedia(NARROW).matches) { setMinHeight(undefined); setCount(Math.min(total, keep + 1)); return; }
      const { heights, gap, head, pad } = sizes.current;
      const room = el.clientHeight - head - pad;
      let used = 0, n = 0;
      for (const h of heights) { const next = used + (n ? gap : 0) + h; if (next > room) break; used = next; n++; }
      setCount(Math.max(Math.min(keep, total), n));
    };
    const measure = () => {
      const items = list.current ? [...list.current.children] as HTMLElement[] : [];
      const style = list.current ? getComputedStyle(list.current) : null;
      const gap = style ? parseFloat(style.rowGap) || 0 : 0;
      const heights = items.map(item => item.getBoundingClientRect().height);
      const head = el.clientHeight && list.current ? list.current.getBoundingClientRect().top - el.getBoundingClientRect().top : 0;
      const pad = parseFloat(getComputedStyle(el).paddingBottom) || 0;
      sizes.current = { heights, gap, head, pad, width: el.clientWidth };
      const kept = heights.slice(0, keep);
      setMinHeight(window.matchMedia(NARROW).matches || !kept.length ? undefined : Math.ceil(head + pad + kept.reduce((sum, h) => sum + h, 0) + gap * (kept.length - 1)));
      fit();
    };
    if (count === null) { measure(); return; }
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      // A new width rewraps every item, so they are measured again; a new height only changes how many fit.
      if (el.clientWidth !== sizes.current.width) setCount(null); else fit();
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [count, keep, total]);
  // A language switch changes every item's text: measure again (state adjusted while rendering, as React advises).
  const [measuredFor, setMeasuredFor] = useState(watch);
  if (measuredFor !== watch) { setMeasuredFor(watch); setCount(null); }

  const shown = count === null ? children : children.slice(0, count);
  return <div ref={box} className={`${styles.fit} ${className ?? ""}`} data-measuring={count === null || undefined} style={{ minHeight }}>
    {heading}
    <List ref={list as never}>{shown}</List>
  </div>;
}

/** Three hands-on tasks for the slide's subject, so the week's news ends in something to practise. */
function Practice({ id, hi }: { id: NewsSlideId; hi: boolean }) {
  return <section className={styles.practice} aria-label={hi ? "इस हफ़्ते आज़माएँ" : "Try this week"}>
    <div className={styles.subhead}><Hammer size={14} aria-hidden="true" />{hi ? "इस हफ़्ते आज़माएँ" : "Try this week"}</div>
    <ol>{NEWS_PRACTICE[id].map((item, at) => <li key={item.title}>
      <span className={styles.practiceNumber} aria-hidden="true">{at + 1}</span>
      <div><b>{item.title}</b><p>{hi ? item.hiTask : item.task}</p></div>
    </li>)}</ol>
  </section>;
}

/** Interview questions beyond the slide's five cards, with their short answers. */
function AlsoAsked({ questions, hi }: { questions: InterviewAsk[]; hi: boolean }) {
  return <section className={styles.headlines} aria-label={hi ? "ये भी पूछे गए" : "Also asked"}>
    <div className={styles.subhead}><MessagesSquare size={14} aria-hidden="true" />{hi ? "ये भी पूछे गए" : "Also asked"}</div>
    <ol>{questions.map(ask => <li key={ask.question}>
      {ask.url && <small>{ask.companies[0] && <Logo logo={ask.companies[0]} />}{ask.source}</small>}
      <span>{ask.question}</span>
      <p>{ask.answer}</p>
    </li>)}</ol>
  </section>;
}

function Stars({ rating, hi }: { rating: number; hi: boolean }) {
  return <span className={styles.stars} role="img" aria-label={hi ? `${rating} में से 5 — कितनी बार पूछा जाता है` : `Asked often: ${rating} of 5`}>
    {Array.from({ length: 5 }, (_, i) => <Star key={i} size={13} aria-hidden="true" data-on={i < rating} />)}
  </span>;
}

function Questions({ questions, hi, slide }: { questions: InterviewAsk[]; hi: boolean; slide: number }) {
  return <ol className={styles.questions}>{questions.map((ask, i) => <li key={ask.question} data-tone={cardTone(slide, i)}>
    <span className={styles.qNumber} aria-hidden="true">{two(i + 1)}</span>
    <div>
      <h4>{ask.question}</h4>
      <p>{ask.answer}</p>
      <div className={styles.qMeta}>
        <Stars rating={ask.rating} hi={hi} />
        <ListenButton id={`news-ask:${ask.question}`} title={ask.question} text={() => `${ask.question} ${ask.answer}`} compact className={styles.askListen} />
        {ask.companies.length > 0 && <span className={styles.companies}><span>{hi ? "पूछा गया:" : "Asked at"}</span>{ask.companies.map(company => <span key={company.name} className={styles.company}><Logo logo={company} />{company.name}</span>)}</span>}
        {ask.url && <span>{ask.source}</span>}
      </div>
    </div>
  </li>)}</ol>;
}

function Newsrooms({ meta, hi }: { meta: NewsSlideMeta; hi: boolean }) {
  const inPage = meta.newsrooms.filter(room => room.href.startsWith("#"));
  return <div className={styles.empty}>
    <p>{hi ? "ताज़ा खबरें अभी लोड हो रही हैं। थोड़ी देर में फिर देखें।" : "Fresh stories are being refreshed. Check back in a moment."}</p>
    {inPage.length > 0 && <ul>{inPage.map(room => <li key={room.href}><a href={room.href}>{room.label}<ArrowUpRight size={13} aria-hidden="true" /></a></li>)}</ul>}
  </div>;
}
