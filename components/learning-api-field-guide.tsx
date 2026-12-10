import { getImageProps } from "next/image";
import { ArrowDown, BookOpen, Code2, Layers } from "lucide-react";
import type { LandingProPreview } from "@/lib/landing-pro-preview";
import { STUDIO_API_COUNT } from "@/lib/api-studio";
import { localImage, losslessImageLoader } from "@/lib/responsive-image-loader";
import { LandingApiDocs } from "./landing-pro-sections";
import home from "./landing-home.module.css";
import styles from "./learning-api-field-guide.module.css";

const WIDE = "/images/learning/api-docs-banner.webp";
const NARROW = "/images/learning/api-docs-banner-mobile.webp";
const PHONE = "(max-width: 640px)";

/** Each prebuilt width once, at its real width, the original last (scripts/prepare-responsive-images.mjs). */
function srcSetOf(src: string) {
  const entry = localImage(src);
  if (!entry) return undefined;
  return [...new Set([...entry.sizes, entry.width])].map(width => `${losslessImageLoader({ src, width })} ${width}w`).join(", ");
}

/**
 * The page's HD banner (user request 2026-12-03: "full width image in HD format"): a 2400×960 painting across the whole
 * content column, and its 4:3 crop on phones, served as responsive WebP up to the original's width so it stays sharp
 * on high-density screens. It is the page's largest paint, so it loads first.
 */
function Banner({ data }: { data: LandingProPreview["api"] }) {
  const common = { alt: "", sizes: "(max-width: 640px) 100vw, (max-width: 1600px) calc(100vw - 280px), 1320px", unoptimized: true, fetchPriority: "high", loading: "eager" } as const;
  const { props: wide } = getImageProps({ ...common, src: WIDE, width: 2400, height: 960 });
  const count = (value: number) => value.toLocaleString("en-IN");
  return <section className={styles.banner} aria-labelledby="api-banner-title">
    <picture className={styles.bannerArt}>
      <source media={PHONE} srcSet={srcSetOf(NARROW) ?? NARROW} sizes="100vw" width={1440} height={1080} />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- decorative; getImageProps supplies src, size and alt="". */}
      <img {...wide} srcSet={srcSetOf(WIDE)} sizes={common.sizes} />
    </picture>
    <div className={styles.bannerCopy}>
      <p className={styles.bannerKicker}><Code2 size={14} aria-hidden="true" />API Docs · Learning Dashboard</p>
      <h2 id="api-banner-title">Every API you build with, <em>explained file by file.</em></h2>
      <p className={styles.bannerLede}>Core features grouped by topic, complete syntax, imports, every required and optional parameter with its type, and Simple, Hard and Complex code you can read in an editor, with the output of each file. Every free API has a usage line or a worked example you can copy.</p>
      <ul className={styles.bannerStats}>
        <li><Layers size={14} aria-hidden="true" /><b>{count(data.technologyCount)}</b> technologies</li>
        <li><BookOpen size={14} aria-hidden="true" /><b>{count(data.identifierCount)}</b> APIs</li>
        <li><Code2 size={14} aria-hidden="true" /><b>{count(STUDIO_API_COUNT)}</b> deep dives</li>
      </ul>
      <div className={styles.bannerActions}>
        <a href="#api-docs">Explore the field guide<ArrowDown size={15} aria-hidden="true" /></a>
        <a href="#api-index" data-ghost="">Complete index</a>
      </div>
    </div>
  </section>;
}

/**
 * The landing page's API Docs section inside the Learning Dashboard (/learning/api-docs, user request 2026-12-03):
 * the same search, category tabs, technology rail, field-guide sheet, found-API spotlight, examples and studio, with
 * every API opening its page in the dashboard. `home` carries the landing palette (--nb-*) the section is drawn with;
 * the wrapper fits it to the workspace column instead of the landing page's full-bleed band.
 */
export function LearningApiFieldGuide({ data, member }: { data: LandingProPreview["api"]; member: boolean }) {
  return <div className={`${home.home} ${styles.wrap}`}>
    <Banner data={data} />
    <LandingApiDocs data={data} member={member} />
  </div>;
}
