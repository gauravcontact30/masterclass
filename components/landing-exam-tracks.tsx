"use client";
import { useId, useState, type CSSProperties } from "react";
import Link from "@/components/site-link";
import { ArrowRight, BriefcaseBusiness, Clock, Cog, HeartPulse, Landmark, ListVideo, Play, Shield, type LucideIcon } from "lucide-react";
import { useIndiaAccess } from "./audience-provider";
import { useLanguage } from "./language-provider";
import { McbCover } from "./streams-cover";
import { TECH_ICON } from "./streams-icons";
import { clockTime, courseTime, playlist, playlistQuality, QUALITY_NAME, streamTotals, techsIn, visibleGroups, type StreamTech } from "@/lib/streams";
import styles from "./landing-exam-tracks.module.css";

/*
 * Exam and career tracks (landing page, right after "Plan your route"; user request 2026-12-06): the most-sought exams
 * and skills, grouped into tracks, each a link to its MCB Streams playlist. A track is a tab; its panel features one
 * playlist (outline, facts and a "start the free first step" link straight to that step) and lists the rest.
 * Exam tracks follow the site's audience rule (visibleGroups): visitors without exam access see the tech track only.
 * A playlist with no verified steps yet is left out, so no link ever opens an empty course.
 */
type Track = { id: string; en: string; hi: string; icon: LucideIcon; blurb: [string, string]; ids: StreamTech[] };
const TRACKS: Track[] = [
  { id: "engineering", en: "Engineering entrance", hi: "इंजीनियरिंग प्रवेश", icon: Cog, ids: ["jee", "upcet", "gate"],
    blurb: ["IIT JEE Main and Advanced, UPCET (formerly UPTU) for AKTU, and GATE for M.Tech.", "IIT JEE मेन और एडवांस्ड, AKTU के लिए UPCET (पहले UPTU), और M.Tech के लिए GATE।"] },
  { id: "medical", en: "Medical entrance", hi: "मेडिकल प्रवेश", icon: HeartPulse, ids: ["neet", "medical"],
    blurb: ["NEET UG, CPMT and the other medical, nursing and paramedical entrance routes.", "NEET UG, CPMT और अन्य मेडिकल, नर्सिंग व पैरामेडिकल प्रवेश।"] },
  { id: "civil", en: "Civil services", hi: "सिविल सेवा", icon: Landmark, ids: ["upsc", "ias", "pcs"],
    blurb: ["UPSC Prelims and Mains, the IAS stages and State PCS exams.", "UPSC प्रीलिम्स और मेन्स, IAS के चरण और राज्य PCS परीक्षाएँ।"] },
  { id: "defence", en: "Defence", hi: "रक्षा", icon: Shield, ids: ["nda", "defence"],
    blurb: ["NDA with the SSB interview, CDS, AFCAT, Agniveer and CAPF.", "SSB इंटरव्यू सहित NDA, CDS, AFCAT, अग्निवीर और CAPF।"] },
  { id: "tech", en: "Tech careers", hi: "टेक करियर", icon: BriefcaseBusiness, ids: ["dsa-cpp", "sysdesign", "rag", "aws-services", "tanstack", "zustand", "dsa", "aws"],
    blurb: ["DSA with C++, system design, RAG, MCP and vector databases, every AWS service, TanStack and Zustand.", "C++ के साथ DSA, सिस्टम डिज़ाइन, RAG, MCP और वेक्टर डेटाबेस, AWS की हर सेवा, TanStack और Zustand।"] },
];
const SHOWN = 5;

export function LandingExamTracks() {
  const india = useIndiaAccess(); const { language } = useLanguage(); const hi = language === "hi";
  const visible = techsIn(visibleGroups(india));
  const tracks = TRACKS.map(t => ({ ...t, ids: t.ids.filter(id => visible.includes(id)).slice(0, SHOWN) })).filter(t => t.ids.length > 0);
  const [active, setActive] = useState(0); const base = useId();
  if (!tracks.length) return null;
  const current = tracks[Math.min(active, tracks.length - 1)];
  const [lead, ...rest] = current.ids;
  const move = (i: number) => { const n = (i + tracks.length) % tracks.length; setActive(n); document.getElementById(`${base}-tab-${n}`)?.focus(); };

  return <section id="exam-tracks" className={styles.section} aria-labelledby={`${base}-title`}>
    <div className={styles.inner}>
      <header className={styles.head}>
        <div>
          <h2 id={`${base}-title`}>{hi ? "अपनी परीक्षा चुनिए। पहला पाठ मुफ़्त देखिए।" : "Pick your exam. Watch the first lesson free."}</h2>
          <p>{hi ? "हर ट्रैक MCB Streams की वीडियो प्लेलिस्ट तक ले जाता है: अध्याय दर अध्याय, Full HD और 4K में, साथ में अध्ययन नोट्स।" : "Every track opens a step-by-step MCB Streams playlist: chapter by chapter, in Full HD and 4K, with study notes beside each video."}</p>
        </div>
        <Link className={styles.all} href="/streams">{hi ? "सभी प्लेलिस्ट देखें" : "See every playlist"}<ArrowRight size={16} aria-hidden="true" /></Link>
      </header>

      {tracks.length > 1 && <div className={styles.tabs} role="tablist" aria-label={hi ? "ट्रैक" : "Tracks"}>
        {tracks.map((t, i) => { const Icon = t.icon; const selected = t.id === current.id;
          return <button key={t.id} id={`${base}-tab-${i}`} type="button" role="tab" aria-selected={selected} aria-controls={`${base}-panel`} tabIndex={selected ? 0 : -1}
            onClick={() => setActive(i)} onKeyDown={e => { if (e.key === "ArrowRight") { e.preventDefault(); move(i + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); move(i - 1); } }}>
            <span className={styles.tabIcon}><Icon size={18} aria-hidden="true" /></span>
            <span className={styles.tabText}><b>{hi ? t.hi : t.en}</b><small>{t.ids.length} {hi ? "प्लेलिस्ट" : t.ids.length === 1 ? "playlist" : "playlists"} · {courseTime(streamTotals(t.ids).seconds).replace(/ \d+ min$/, "")}</small></span>
          </button>; })}
      </div>}

      <div id={`${base}-panel`} className={styles.panel} role={tracks.length > 1 ? "tabpanel" : undefined} aria-labelledby={tracks.length > 1 ? `${base}-tab-${tracks.indexOf(current)}` : undefined}>
        <div className={styles.panelHead}>
          <p className={styles.blurb}>{current.blurb[hi ? 1 : 0]}</p>
          <TrackTotals ids={current.ids} hi={hi} />
        </div>
        <Featured tech={lead} hi={hi} />
        {rest.length > 0 && <>
          <p className={styles.alsoHead}>{hi ? "इस ट्रैक में और" : "Also in this track"}</p>
          <ul className={styles.list}>
            {rest.map(id => <li key={id}><Row tech={id} hi={hi} /></li>)}
          </ul>
        </>}
      </div>
    </div>
  </section>;
}

/** The track's totals: playlists, steps and hours, so a visitor sees how much the track holds. */
function TrackTotals({ ids, hi }: { ids: StreamTech[]; hi: boolean }) {
  const t = streamTotals(ids);
  return <dl className={styles.totals}>
    <div><dt>{hi ? "प्लेलिस्ट" : "Playlists"}</dt><dd>{t.playlists}</dd></div>
    <div><dt>{hi ? "स्टेप" : "Steps"}</dt><dd>{t.lessons}</dd></div>
    <div><dt>{hi ? "घंटे" : "Hours"}</dt><dd>{Math.max(1, Math.round(t.seconds / 3600))}</dd></div>
  </dl>;
}

/** The track's lead playlist across the panel: cover, what it is with the free first step, and its chapters as a route. */
function Featured({ tech, hi }: { tech: StreamTech; hi: boolean }) {
  const p = playlist(tech); const first = p.steps[0]; const Icon = TECH_ICON[tech];
  return <article className={styles.featured} style={{ "--accent": p.info.color } as CSSProperties}>
    <Link className={styles.featuredCover} href={`/streams?playlist=${tech}`} tabIndex={-1} aria-hidden="true"><McbCover tech={tech} /></Link>
    <div className={styles.featuredBody}>
      <p className={styles.featuredTech}><Icon size={14} aria-hidden="true" />{p.info.name}</p>
      <h3><Link href={`/streams?playlist=${tech}`}>{p.info.playlist}</Link></h3>
      <p className={styles.tagline}>{p.info.tagline}</p>
      <p className={styles.facts}>
        <span><ListVideo size={14} aria-hidden="true" />{p.steps.length} {hi ? "स्टेप" : "steps"}</span>
        <span><Clock size={14} aria-hidden="true" />{courseTime(p.seconds)}</span>
        <span className={styles.quality} data-q={playlistQuality(tech)}>{QUALITY_NAME[playlistQuality(tech)]}</span>
      </p>
      <Link className={styles.play} href={`/streams?playlist=${tech}&step=${first.id}`}>
        <span className={styles.playIcon}><Play size={15} fill="currentColor" aria-hidden="true" /></span>
        <span className={styles.playText}><small>{hi ? "पहला स्टेप मुफ़्त" : "Free first step"}</small><b>{first.title}</b></span>
        <time>{clockTime(first.seconds)}</time>
      </Link>
    </div>
    <div className={styles.route}>
      <p>{hi ? "कोर्स का रास्ता" : "Course route"}</p>
      <ol aria-label={hi ? "अध्याय" : "Chapters"}>
        {p.chapters.slice(0, 5).map((c, i) => <li key={c.id}><i>{i + 1}</i><span><b>{c.title}</b><small>{c.lessons.length} {hi ? "स्टेप" : c.lessons.length === 1 ? "step" : "steps"} · {c.level}</small></span></li>)}
        {p.chapters.length > 5 && <li className={styles.more}>+ {p.chapters.length - 5} {hi ? "और अध्याय" : "more chapters"}</li>}
      </ol>
    </div>
  </article>;
}

/** One more playlist in the track: a small cover, its name and facts, the whole row a link. */
function Row({ tech, hi }: { tech: StreamTech; hi: boolean }) {
  const p = playlist(tech);
  return <Link className={styles.row} href={`/streams?playlist=${tech}`} style={{ "--accent": p.info.color } as CSSProperties}>
    <span className={styles.rowCover}><McbCover tech={tech} size="sm" /></span>
    <span className={styles.rowText}>
      <b>{p.info.name}</b>
      <span>{p.info.playlist.split(": ")[1] ?? p.info.playlist}</span>
      <small>{p.steps.length} {hi ? "स्टेप" : "steps"} · {courseTime(p.seconds)} · {QUALITY_NAME[playlistQuality(tech)]}</small>
    </span>
    <ArrowRight className={styles.rowArrow} size={18} aria-hidden="true" />
  </Link>;
}
