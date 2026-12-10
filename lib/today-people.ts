/** Today's people on the super admin dashboard: the shapes /api/super-admin/today-people sends, and their labels. */
export type TodayPage = { path: string; title: string; area: string; views: number; seconds: number; lastAt: string };
export type TodayPerson = {
  /** The user id, or `visitor:<id>` for someone who never signed in. */
  id: string; kind: "user" | "visitor";
  name: string | null; email: string | null; phone: string | null;
  /** new account · existing account · new visitor · returning visitor */
  status: string; signedInToday: boolean; accountCreatedAt: string | null; plan: string | null;
  firstSeen: string; lastSeen: string; engagedSeconds: number; views: number; sessions: number; lastPath: string | null;
  country: string | null; city: string | null; device: string | null; browser: string | null; os: string | null;
  referrer: string | null; campaign: string | null; /** Browsers (visitor ids) seen for this person today. */ browsers: number;
  /** The pages they spent most time on (up to 12) and how many distinct pages in all. */
  pages: TodayPage[]; pageCount: number;
  /** Time by part of the site (Learning, API Docs, Tech Buzz...), largest first. */
  areas: { area: string; seconds: number }[];
};
export type TodayPeople = { since: string; generatedAt: string; capped: boolean; users: TodayPerson[]; visitors: TodayPerson[] };

const AREAS: [RegExp, string][] = [
  [/^\/$/, "Home"],
  [/^\/learning\/api-docs/, "API Docs"],
  [/^\/learning\/(notes|tech-notes)/, "Notes"],
  [/^\/learning\/workflow/, "Workflows"],
  [/^\/learning\/(quiz|practice|test-prep)/, "Practice"],
  [/^\/learning/, "Learning"],
  [/^\/tech-buzz/, "Tech Buzz"],
  [/^\/ielts/, "IELTS"],
  [/^\/(exams|board|competitive|tet)/, "Exams"],
  [/^\/streams/, "Streams"],
  [/^\/(subscribe|pricing)/, "Pricing"],
  [/^\/(sign-in|sign-up|auth)/, "Sign in"],
  [/^\/(super-admin|portal)/, "Admin"],
];

/** The part of the site a path belongs to, for "where their time went". */
export function contentArea(path: string): string {
  const hit = AREAS.find(([pattern]) => pattern.test(path));
  if (hit) return hit[1];
  const first = path.split("/").filter(Boolean)[0] ?? "";
  return first ? first.replace(/[-_]+/g, " ").replace(/^\w/, c => c.toUpperCase()) : "Home";
}

/** A page's title without the site name ("useState · Master Class Buddy" → "useState"), else a readable path. */
export function contentTitle(title: string | null, path: string): string {
  const clean = (title ?? "").split(/\s+[|·–—-]\s+(?=[^|·–—-]*(master ?class|mcb)\b)/i)[0].trim();
  if (clean && !/^master ?class/i.test(clean)) return clean;
  const last = decodeURIComponent(path.split("?")[0].split("/").filter(Boolean).pop() ?? "");
  return last ? last.replace(/[-_]+/g, " ") : "Home page";
}

/** 0 → "0s", 75 → "1m 15s", 3900 → "1h 5m". */
export function duration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return `${s}s`;
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return h ? `${h}h ${m}m` : r ? `${m}m ${r}s` : `${m}m`;
}

/** How engaged someone was today, from their time on screen: the dashboard's own "engaged" line is one minute. */
export function engagementLevel(seconds: number): { label: string; tone: "deep" | "engaged" | "light" | "bounce" } {
  if (seconds >= 15 * 60) return { label: "Deep study", tone: "deep" };
  if (seconds >= 60) return { label: "Engaged", tone: "engaged" };
  if (seconds >= 10) return { label: "Browsing", tone: "light" };
  return { label: "Bounced", tone: "bounce" };
}
