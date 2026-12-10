import { engagedTime, isQualifiedVisitor } from "./engaged-audience";
import { cleanOption, isNavigationClick, sectionName } from "./track-sections";
import { getCleanTitle, sourceName, type JourneyStage, type JourneyStep, type StreamVisitor } from "./live-visits";

/*
 * The engaged-visitor leaderboard at the top of the Super Admin Overview (user request 2026-12-06): one card per visitor
 * with more than a minute on screen (lib/engaged-audience.ts), ranked by time engaged (longest first) and scored with
 * points earned in the period from what they actually did. Each card lists the learning pages they read with the time they arrived on and left each one.
 *
 * Every figure comes from the Live visitor stream's own measured times (lib/live-visits.ts): visible time only, so a
 * hidden tab earns nothing. Pure, so the scoring can be tested to the point.
 */

/** Pages that are not learning content: the visitor was arriving, paying, signing in or reading the small print. */
const NOT_LEARNING = new Set(["Landing page", "Plans & checkout", "Account access", "About & contact", "Legal", "General"]);
export const isLearningCategory = (category: string) => !NOT_LEARNING.has(category);

/** How points are earned. Shown on the page under "How points are counted", so keep the wording in step. */
export const POINT_RULES = {
  perMinute: 10,
  /** A learning page read for at least READ_MS. */
  perPageRead: 15,
  /** A learning page opened but left sooner. */
  perPageGlance: 5,
  perTopic: 10,
  /** Focus (visible time over time on the site), in percent, halved: up to 50. */
  focusMax: 50,
  perClick: 2, clicksMax: 30,
  perReturnVisit: 20, returnVisitsMax: 60,
  signedIn: 25,
} as const;
export const READ_MS = 30_000;

export type LeaderLevel = "Champion" | "Scholar" | "Learner" | "Explorer";
const level = (points: number): LeaderLevel => points >= 400 ? "Champion" : points >= 200 ? "Scholar" : points >= 80 ? "Learner" : "Explorer";

export type LearningRead = {
  path: string; title: string; category: string;
  /** When the page was opened. */
  arrivedAt: number;
  /** When the visitor moved on: the next page's opening, else the visit's last signal; null while it is still open. */
  leftAt: number | null;
  /** Visible time on the page; null when nothing was recorded (closed within seconds). */
  ms: number | null;
  open: boolean;
  clicks: number;
  /** Learning content (counts for points), or another page of the site (home, plans, sign-in, about, legal). */
  learning: boolean;
  /** A plain name for the page: its own title, or "Home page" and the like where the title is the site's. */
  name: string;
  /** Where the page sits, from its real address: "Lessons › React › Use State". */
  trail: string[];
  /** What the visitor did on the page, from its recorded clicks, section by section, busiest first. */
  sections: PageSection[];
  /** Pages the visitor went on to from this one, by link. */
  nextPages: { path: string; name: string }[];
};
/** One section of a page as the visitor used it: what they chose, and how often they only paged or closed something. */
export type PageSection = { name: string; chosen: string[]; moves: number; clicks: number };
export type PointLine = { id: string; label: string; detail: string; points: number };
export type LeaderEntry = {
  key: string; rank: number; points: number; level: LeaderLevel; breakdown: PointLine[];
  who: string; email: string | null; signedIn: boolean; live: boolean; isNew: boolean; stage: JourneyStage; intensity: StreamVisitor["intensityTier"];
  /** The first page opened in the period, and the end of the last visit in it (null while on the site). */
  arrivedAt: number; leftAt: number | null;
  /** Visible time in the period, and arrival-to-departure time of its visits. */
  onScreenMs: number; stayMs: number; focus: number;
  /** Their on-screen time over every visit on record: what qualifies them (more than a minute). */
  totalMs: number;
  visits: number; pagesViewed: number; clicks: number;
  learning: LearningRead[]; otherPages: number;
  /** Every page the visitor spent time on in the period, learning or not, in the order they opened them (full titles). */
  content: LearningRead[];
  /** The pages in the order they went through them (repeats in a row merged). */
  journey: string[];
  /** The page that held them longest, and its share of their time on screen. */
  topPage: { name: string; ms: number; share: number } | null;
  /** Clicks per minute on screen. */
  pace: number;
  topTopic: { name: string; ms: number } | null; topics: number;
  place: { city: string | null; region: string | null; country: string | null };
  device: string | null; browser: string | null; os: string | null;
  source: string; campaign: string | null;
};

export const visitorName = (v: Pick<StreamVisitor, "email" | "key">) => v.email ?? `Visitor ${v.key.replace(/^(visitor|device):/, "").slice(0, 8)}`;

/** Words in addresses that read better spelled their own way. */
const NAMES: Record<string, string> = {
  streams: "MCB Streams", "tech-buzz": "Tech Buzz", "interview-questions": "Interview questions", "api-reference": "API reference", "site-map": "Site map",
  nextjs: "Next.js", "next.js": "Next.js", reactjs: "React", nodejs: "Node.js", js: "JS", ts: "TS", javascript: "JavaScript", typescript: "TypeScript",
  ai: "AI", api: "API", "api-docs": "API docs", aws: "AWS", css: "CSS", html: "HTML", sql: "SQL", dsa: "DSA", n8n: "n8n", mcp: "MCP", rag: "RAG",
  llm: "LLM", ui: "UI", devops: "DevOps", github: "GitHub", graphql: "GraphQL", langchain: "LangChain", langgraph: "LangGraph", langsmith: "LangSmith",
  ielts: "IELTS", cbse: "CBSE", icse: "ICSE", isc: "ISC", tet: "TET", ctet: "CTET", uptet: "UPTET", ssc: "SSC", upsc: "UPSC", nda: "NDA", jee: "JEE",
  neet: "NEET", ca: "CA", bcom: "B.Com", mcom: "M.Com", "official-docs": "Docs Explained", "test-quiz": "Test quiz", "step-by-step": "Step by step",
};
/** A malformed %-escape in a recorded address must not break the whole board. */
const decoded = (part: string) => { try { return decodeURIComponent(part); } catch { return part; } };
const word = (part: string) => NAMES[part.toLowerCase()] ?? NAMES[decoded(part).toLowerCase()]
  ?? decoded(part).replace(/[-_]+/g, " ").replace(/\b\w/g, c => c.toUpperCase()).split(" ").map(w => NAMES[w.toLowerCase()] ?? w).join(" ");

const trailOf = (path: string) => {
  const parts = path.split(/[?#]/)[0].split("/").filter(Boolean);
  // "/learning" is the dashboard itself: name what is inside it.
  const trail = (parts[0] === "learning" && parts.length > 1 ? parts.slice(1) : parts).map(word);
  return trail.length ? trail : ["Home"];
};
/** The page's own title, unless it is the site's name and slogan (the home page's title), which says nothing about the page. */
const nameOf = (path: string, title: string | null | undefined) =>
  path.split(/[?#]/)[0] === "/" ? "Home page" : title && !/^MasterClass( Buddy)?/i.test(title) ? title : trailOf(path).join(" › ");

/** A page's place on the site and what the visitor did there, from its address and its recorded clicks. */
function pageDetails(step: JourneyStep): Pick<LearningRead, "name" | "trail" | "sections" | "nextPages"> {
  const sections = new Map<string, PageSection>();
  const next = new Map<string, string>();
  for (const click of step.clicks) {
    const name = sectionName(click.topic);
    const section = sections.get(name) ?? { name, chosen: [], moves: 0, clicks: 0 };
    section.clicks++;
    const option = cleanOption(click.option ?? "");
    if (!option || isNavigationClick(option)) section.moves++;
    else if (!section.chosen.includes(option)) section.chosen.push(option);
    sections.set(name, section);
    const target = click.target_path?.split("#")[0];
    if (target && target !== step.path) next.set(target, nameOf(target, null));
  }
  return {
    // No title recorded: the stream fills in the address's last part ("Use State"), which the full trail says better.
    name: nameOf(step.path, step.title === getCleanTitle(null, step.path) ? null : step.title), trail: trailOf(step.path),
    sections: [...sections.values()].sort((a, b) => b.clicks - a.clicks),
    nextPages: [...next].map(([path, name]) => ({ path, name })),
  };
}

/** Ranking key: whole seconds on screen, so a few milliseconds never split two visitors. */
const engagedSeconds = (entry: Pick<LeaderEntry, "onScreenMs">) => Math.floor(entry.onScreenMs / 1000);

/** One entry per engaged visitor active in [from, to), longest engaged first. */
export function engagedLeaderboard(visitors: StreamVisitor[], from: number, to = Infinity, ownHosts: string[] = []): LeaderEntry[] {
  const inPeriod = (ms: number) => ms >= from && ms < to;
  const entries = visitors.filter(isQualifiedVisitor).flatMap(v => {
    const visits = v.visits.filter(visit => visit.steps.some(step => inPeriod(step.at)));
    if (!visits.length) return [];

    let onScreenMs = 0, stayMs = 0, clicks = 0, pagesViewed = 0;
    const learning: LearningRead[] = [], content: LearningRead[] = [];
    let otherPages = 0;
    for (const visit of visits) {
      const steps = visit.steps.filter(step => inPeriod(step.at));
      // A visit that began before the period counts only its pages opened in it; the merged reading time caps the sum
      // so two windows open side by side never count twice.
      onScreenMs += visit.steps.length === steps.length ? visit.readingMs : Math.min(visit.readingMs, steps.reduce((sum, step) => sum + (step.ms ?? 0), 0));
      stayMs += visit.stayMs;
      pagesViewed += steps.length;
      steps.forEach(step => {
        clicks += step.clicks.length;
        const isLearning = isLearningCategory(step.category);
        const next = visit.steps[visit.steps.indexOf(step) + 1];
        const leftAt = step.open ? null : next ? next.at : visit.open ? step.at + (step.ms ?? 0) : visit.end;
        const read: LearningRead = { path: step.path, title: step.title, category: step.category, arrivedAt: step.at, leftAt, ms: step.ms, open: step.open, clicks: step.clicks.length, learning: isLearning, ...pageDetails(step) };
        // A page counts as engaged with when the visitor spent at least a second on it or is on it now.
        if (step.open || (step.ms ?? 0) >= 1000) content.push(read);
        if (!isLearning) { otherPages++; return; }
        learning.push(read);
      });
    }

    // Who is on the board is exactly who the Overview's engaged-audience banner counts (lib/engaged-audience.ts): more
    // than a minute on screen over their visits on record, and active in the period. A today-only minute (tried on
    // 2026-12-06) left people the banner counted off the board. The ranking still uses the period's own time.

    const topicMs = new Map<string, number>();
    for (const read of learning) topicMs.set(read.category, (topicMs.get(read.category) ?? 0) + (read.ms ?? 0));
    const topTopic = [...topicMs].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0];
    // Each learning page counts once, by its longest read.
    const longest = new Map<string, number>();
    for (const read of learning) longest.set(read.path, Math.max(longest.get(read.path) ?? 0, read.ms ?? 0));
    const read = [...longest.values()].filter(ms => ms >= READ_MS).length, glanced = longest.size - read;
    const focus = stayMs > 0 ? Math.min(100, Math.round((onScreenMs / stayMs) * 100)) : 0;
    const minutes = Math.floor(onScreenMs / 60_000);

    const R = POINT_RULES;
    const breakdown: PointLine[] = [
      { id: "time", label: "Time on screen", detail: `${minutes} min × ${R.perMinute}`, points: minutes * R.perMinute },
      { id: "reads", label: "Learning pages read", detail: `${read} read 30 s+ × ${R.perPageRead}${glanced ? ` · ${glanced} opened × ${R.perPageGlance}` : ""}`, points: read * R.perPageRead + glanced * R.perPageGlance },
      { id: "topics", label: "Topics explored", detail: `${topicMs.size} × ${R.perTopic}`, points: topicMs.size * R.perTopic },
      { id: "focus", label: "Focus", detail: `${focus}% of the visit on screen`, points: Math.round(Math.min(R.focusMax, focus / 2)) },
      { id: "clicks", label: "Interactions", detail: `${clicks} ${clicks === 1 ? "click" : "clicks"} × ${R.perClick}`, points: Math.min(R.clicksMax, clicks * R.perClick) },
      { id: "returns", label: "Return visits", detail: `${visits.length - 1} more ${visits.length === 2 ? "visit" : "visits"} × ${R.perReturnVisit}`, points: Math.min(R.returnVisitsMax, (visits.length - 1) * R.perReturnVisit) },
      { id: "account", label: "Signed in", detail: v.signedIn ? "learning on an account" : "not signed in", points: v.signedIn ? R.signedIn : 0 },
    ];
    const points = breakdown.reduce((sum, line) => sum + line.points, 0);
    const journey = content.map(page => page.name).filter((name, i, all) => name !== all[i - 1]);
    const longestPage = content.reduce<LearningRead | null>((best, page) => (page.ms ?? 0) > (best?.ms ?? 0) ? page : best, null);
    const topPage = longestPage?.ms ? { name: longestPage.name, ms: longestPage.ms, share: Math.round((longestPage.ms / Math.max(1, onScreenMs)) * 100) } : null;
    const pace = onScreenMs ? Math.round((clicks / (onScreenMs / 60_000)) * 10) / 10 : 0;
    const first = visits[0], last = visits.at(-1)!;
    const firstStep = first.steps.find(step => inPeriod(step.at))!;
    const where = v.current.city || v.current.country ? v.current : v.first;

    return [{
      key: v.key, rank: 0, points, level: level(points), breakdown,
      who: visitorName(v), email: v.email, signedIn: v.signedIn, live: v.live,
      isNew: !v.signedIn && Boolean(v.first.new_visitor) && inPeriod(Date.parse(v.first.created_at)),
      stage: v.stage, intensity: v.intensityTier,
      arrivedAt: Math.min(firstStep.at, first.steps.length === first.steps.filter(step => inPeriod(step.at)).length ? first.start : firstStep.at),
      leftAt: v.live || last.open ? null : last.end,
      onScreenMs, stayMs, focus, totalMs: engagedTime(v), visits: visits.length, pagesViewed, clicks,
      learning, otherPages, content, journey, topPage, pace,
      topTopic: topTopic ? { name: topTopic[0], ms: topTopic[1] } : null, topics: topicMs.size,
      place: { city: where.city ?? null, region: where.region ?? null, country: where.country ?? null },
      device: v.current.device ?? null, browser: v.current.browser ?? null, os: v.current.os ?? null,
      source: sourceName(first.source, ownHosts), campaign: first.campaign,
    } satisfies LeaderEntry];
  });
  // Longest engaged first (user rule 2026-12-06: whoever stayed and engaged longest is on top, then down in descending
  // order); points break ties, then the earlier arrival.
  entries.sort((a, b) => engagedSeconds(b) - engagedSeconds(a) || b.points - a.points || a.arrivedAt - b.arrivedAt || a.key.localeCompare(b.key));
  // Equal engagement time and points share a rank (1, 2, 2, 4).
  entries.forEach((entry, i) => { const prev = entries[i - 1]; entry.rank = prev && engagedSeconds(entry) === engagedSeconds(prev) && entry.points === prev.points ? prev.rank : i + 1; });
  return entries;
}
