"use client";
import { useState } from "react";
import { Eye, Share2 } from "lucide-react";
import { Card } from "./ui/card";
import { AI_PLATFORMS, PLATFORM_LABEL, derivedRates, type Platform, type PlatformStats } from "@/lib/promotions";
import { CRAWL_KIND_LABEL, type CrawlKind, type CrawlPlatformStats, type CrawlReport } from "@/lib/ai-crawlers";
import { PLATFORM_COLOR, PLATFORM_ICON } from "./promotion-platforms";
import type { Data } from "./super-admin-promotions";
import styles from "./super-admin-ai-visibility.module.css";

const num = (n: number) => n.toLocaleString("en-IN");
const pct = (n: number | null) => n === null ? "—" : `${(n * 100).toFixed(n < 0.1 ? 1 : 0)}%`;
const ist = (at: string) => new Date(at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
/** The platforms whose link previews are counted: each preview is someone posting a link to the site there. */
const SHARE_PLATFORMS = ["reddit", "discord", "x"] as const;
const AI_KINDS: CrawlKind[] = ["search", "user", "training"];
const EMPTY: CrawlReport = { available: false, totals: { hits: 0, pages: 0, aiPages: 0, training: 0, search: 0, user: 0, preview: 0 }, platforms: [], topPages: [], daily: [] };

/**
 * Promotional Tracking → AI visibility and community shares (user request 2026-12-12). Per AI answer engine (ChatGPT,
 * Claude, Gemini, Perplexity): the website visits its answers sent (site_visits, attributed like every platform), how
 * often its crawlers and live fetchers read the site (ai_crawler_daily, written by proxy.ts), and the mention and
 * citation rates of the visibility checks an admin records. Then link previews from Reddit, Discord and X (shares),
 * the pages AI engines read most, and crawler requests per day. Everything comes from the Supabase-backed report.
 */
export function SuperAdminAiVisibility({ data }: Readonly<{ data: Data }>) {
  const crawls = data.aiCrawls ?? EMPTY;
  const stats = (platform: Platform) => data.platforms.find(item => item.platform === platform);
  const crawl = (platform: Platform) => crawls.platforms.find(item => item.platform === platform);
  const aiVisits = AI_PLATFORMS.reduce((sum, platform) => sum + (stats(platform)?.visits ?? 0), 0);
  const aiReads = crawls.totals.search + crawls.totals.user + crawls.totals.training;

  return <section aria-labelledby="promo-ai" className={styles.section}>
    <h2 id="promo-ai" className={styles.heading}><Eye size={17} aria-hidden="true" />AI visibility and community shares</h2>
    <p className={styles.note}>How ChatGPT, Claude, Gemini and Perplexity read, cite and send people to the site, and how often its links are shared on Reddit, Discord and X, in the selected {data.days}-day window.</p>
    {!crawls.available && <p className={styles.notice} role="status">Crawler and link-preview counting starts once migration 0068_promotions_social_ai_visibility.sql is applied. Visits from AI answers are already measured below.</p>}

    <dl className={styles.totals}>
      <div><dt>Visits from AI answers</dt><dd>{num(aiVisits)}</dd><small>Page views attributed to the four engines</small></div>
      <div><dt>AI reads of the site</dt><dd>{num(aiReads)}</dd><small>Crawler and live-fetch requests</small></div>
      <div><dt>Fetched for a user</dt><dd>{num(crawls.totals.user)}</dd><small>Someone asked an assistant about a page</small></div>
      <div><dt>Pages read by AI</dt><dd>{num(crawls.totals.aiPages)}</dd><small>Distinct pages any AI agent requested</small></div>
      <div><dt>Link shares</dt><dd>{num(crawls.totals.preview)}</dd><small>Previews fetched by Reddit, Discord and X</small></div>
    </dl>

    <div className={styles.cards}>{AI_PLATFORMS.map(platform => <AiCard key={platform} platform={platform} stats={stats(platform)} crawl={crawl(platform)} />)}</div>

    <h3 className={styles.subheading}><Share2 size={15} aria-hidden="true" />Shares on Reddit, Discord and X</h3>
    <p className={styles.note}>When a link to the site is posted, the platform fetches a preview of it: each preview below is a share, counted before anyone clicks. Clicks then arrive as website visits.</p>
    <div className={styles.shares}>{SHARE_PLATFORMS.map(platform => <ShareCard key={platform} platform={platform} stats={stats(platform)} crawl={crawl(platform)} />)}</div>

    <div className={styles.split}>
      <TopPages crawls={crawls} />
      <DailyReads crawls={crawls} />
    </div>
    <p className={styles.note}>Agents are identified by their user agent, which anyone can imitate, so these counts are a visibility signal rather than an audit. Gemini mostly reads pages through Googlebot, which cannot be told apart from Google Search, so its count covers only Google&apos;s AI-specific agents.</p>
  </section>;
}

function AiCard({ platform, stats, crawl }: Readonly<{ platform: Platform; stats?: PlatformStats; crawl?: CrawlPlatformStats }>) {
  const Icon = PLATFORM_ICON[platform];
  const [mention, citation] = derivedRates(platform, stats?.metrics ?? {}, stats?.impressions ?? 0);
  const tested = stats?.metrics.prompts_tested;
  return <Card className={styles.card} style={{ "--brand": PLATFORM_COLOR[platform] } as React.CSSProperties}>
    <header><span className={styles.icon} aria-hidden="true"><Icon size={17} /></span><b>{PLATFORM_LABEL[platform]}</b>
      <small>{crawl?.lastSeen ? `Last read ${ist(crawl.lastSeen)} IST` : "Not read yet in this window"}</small></header>
    <div className={styles.group}>
      <p>Sent to the site</p>
      <dl><div><dt>Page views</dt><dd>{num(stats?.visits ?? 0)}</dd></div><div><dt>Visitors</dt><dd>{num(stats?.visitors ?? 0)}</dd></div><div><dt>New accounts</dt><dd>{num(stats?.signups ?? 0)}</dd></div></dl>
    </div>
    <div className={styles.group}>
      <p>Read the site</p>
      <dl>{AI_KINDS.map(kind => <div key={kind}><dt>{CRAWL_KIND_LABEL[kind]}</dt><dd>{num(crawl?.byKind[kind] ?? 0)}</dd></div>)}<div><dt>Pages</dt><dd>{num(crawl?.pages ?? 0)}</dd></div></dl>
      {crawl && crawl.agents.length > 0 && <ul className={styles.agents} aria-label={`${PLATFORM_LABEL[platform]} agents`}>{crawl.agents.map(agent => <li key={agent.agent}><code>{agent.agent}</code>{num(agent.hits)}</li>)}</ul>}
    </div>
    <div className={styles.group}>
      <p>Visibility checks (manual)</p>
      {tested ? <dl><div><dt>Prompts tested</dt><dd>{num(tested)}</dd></div><div title={mention?.hint}><dt>Mention rate</dt><dd>{pct(mention?.value ?? null)}</dd></div><div title={citation?.hint}><dt>Citation rate</dt><dd>{pct(citation?.value ?? null)}</dd></div></dl>
        : <small className={styles.empty}>No check recorded. Add a {PLATFORM_LABEL[platform]} promotion (format ai_answer) with the prompts tested and the answers that mention and link to the site.</small>}
    </div>
  </Card>;
}

function ShareCard({ platform, stats, crawl }: Readonly<{ platform: Platform; stats?: PlatformStats; crawl?: CrawlPlatformStats }>) {
  const Icon = PLATFORM_ICON[platform];
  return <Card className={styles.share} style={{ "--brand": PLATFORM_COLOR[platform] } as React.CSSProperties}>
    <header><span className={styles.icon} aria-hidden="true"><Icon size={16} /></span><b>{PLATFORM_LABEL[platform]}</b></header>
    <dl><div><dt>Link shares</dt><dd>{num(crawl?.byKind.preview ?? 0)}</dd></div><div><dt>Pages shared</dt><dd>{num(crawl?.pages ?? 0)}</dd></div>
      <div><dt>Page views</dt><dd>{num(stats?.visits ?? 0)}</dd></div><div><dt>New accounts</dt><dd>{num(stats?.signups ?? 0)}</dd></div></dl>
    <small>{crawl?.lastSeen ? `Last shared ${ist(crawl.lastSeen)} IST` : "No shares seen in this window"}</small>
  </Card>;
}

function TopPages({ crawls }: Readonly<{ crawls: CrawlReport }>) {
  return <Card className={styles.panel}>
    <h3 className={styles.subheading}>Pages AI and link previews read most</h3>
    {crawls.topPages.length === 0 ? <p className={styles.empty}>No pages read in this window yet.</p> :
      <div className={styles.scroll}><table className={styles.table}>
        <thead><tr><th scope="col">Page</th><th scope="col">Reads</th><th scope="col">By</th></tr></thead>
        <tbody>{crawls.topPages.map(page => <tr key={page.path}><th scope="row"><code title={page.path}>{page.path}</code></th><td>{num(page.hits)}</td>
          <td><span className={styles.dots}>{page.platforms.map(platform => <i key={platform} title={PLATFORM_LABEL[platform]} style={{ background: PLATFORM_COLOR[platform] }} />)}</span>{page.platforms.map(platform => PLATFORM_LABEL[platform]).join(", ")}</td></tr>)}</tbody>
      </table></div>}
  </Card>;
}

/** Requests per IST day as bars, with a table view of the same numbers. */
function DailyReads({ crawls }: Readonly<{ crawls: CrawlReport }>) {
  const [asTable, setAsTable] = useState(false);
  const max = Math.max(1, ...crawls.daily.map(day => day.hits));
  return <Card className={styles.panel}>
    <header className={styles.panelHead}><h3 className={styles.subheading}>Requests per day</h3>
      {crawls.daily.length > 0 && <div className={styles.toggle} role="group" aria-label="View"><button type="button" aria-pressed={!asTable} onClick={() => setAsTable(false)}>Chart</button><button type="button" aria-pressed={asTable} onClick={() => setAsTable(true)}>Table</button></div>}
    </header>
    {crawls.daily.length === 0 ? <p className={styles.empty}>No AI or link-preview requests in this window yet.</p> : asTable
      ? <div className={styles.scroll}><table className={styles.table}><thead><tr><th scope="col">Day (IST)</th><th scope="col">Requests</th></tr></thead><tbody>{crawls.daily.map(day => <tr key={day.day}><th scope="row">{day.day}</th><td>{num(day.hits)}</td></tr>)}</tbody></table></div>
      : <div className={styles.chart} role="img" aria-label={`AI and link-preview requests per day for ${crawls.daily.length} days, peaking at ${max}. Switch to Table for the numbers.`}>
          <div className={styles.bars}>{crawls.daily.map(day => <span key={day.day} title={`${day.day}: ${day.hits}`} style={{ height: `${Math.max(2, (day.hits / max) * 100)}%` }} />)}</div>
          <div className={styles.axis} aria-hidden="true"><span>{crawls.daily[0].day}</span><span>peak {num(max)}</span><span>{crawls.daily.at(-1)!.day}</span></div>
        </div>}
  </Card>;
}
