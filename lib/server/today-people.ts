import "server-only";
import type { User } from "@supabase/supabase-js";
import { db } from "./db";
import { adminRpc } from "./admin-rpc";
import { allAuthUsers } from "./admin-users";
import { trackedUsers, untrackedIds } from "./tracking-exclusions";
import { contentArea, contentTitle, type TodayPage, type TodayPeople, type TodayPerson } from "@/lib/today-people";

/**
 * Today's people for the super admin (user request 2026-12-10): everyone seen since 00:00 IST, split into signed-in
 * users and anonymous visitors, each with who they are, how long they engaged and what they read.
 *
 * Who counts comes from admin_user_activity_since, the same report as the Overview, so bots and automated sessions
 * are already gone and a visitor who has ever signed in is filed under their account. Their pages come from today's
 * site_visits rows; names, emails and mobile numbers from Supabase Auth. Anonymous visitors never gave an email or a
 * number, so the page says so rather than guessing.
 */

type ReportPerson = {
  person: string; user_id: string | null; email: string | null; status: string; first_seen: string; last_seen: string;
  views: number; sessions: number; engaged_seconds: number; last_path: string | null;
  country: string | null; city: string | null; device: string | null; browser: string | null; os: string | null;
};
type VisitRow = {
  created_at: string; event: "page_view" | "page_leave"; visitor_id: string; session_id: string; user_id: string | null;
  path: string; title: string | null; duration_ms: number | null; referrer_host: string | null; utm_source: string | null; utm_campaign: string | null;
};

const PAGE = 1000, MAX_PAGES = 30;

/** 00:00 today in India, as an ISO instant: the dashboard's "today" everywhere. */
export function istMidnight(now = Date.now()) {
  return new Date(`${new Date(now + 5.5 * 3600_000).toISOString().slice(0, 10)}T00:00:00+05:30`).toISOString();
}

async function todaysVisits(since: string): Promise<{ rows: VisitRow[]; capped: boolean }> {
  const rows: VisitRow[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const { data, error } = await db().from("site_visits")
      .select("created_at,event,visitor_id,session_id,user_id,path,title,duration_ms,referrer_host,utm_source,utm_campaign")
      .gte("created_at", since).eq("is_bot", false).order("created_at", { ascending: true }).range(page * PAGE, page * PAGE + PAGE - 1);
    if (error) throw new Error(error.message);
    rows.push(...(data as VisitRow[]));
    if ((data?.length ?? 0) < PAGE) return { rows, capped: false };
  }
  return { rows, capped: true };
}

/** Visitors seen today who signed in on an earlier day: the report files them under that account, and so do we. */
async function earlierLinks(visitorIds: string[]): Promise<Map<string, string>> {
  const links = new Map<string, string>();
  for (let i = 0; i < visitorIds.length; i += 100) {
    const { data, error } = await db().from("site_visits").select("visitor_id,user_id")
      .in("visitor_id", visitorIds.slice(i, i + 100)).not("user_id", "is", null).order("created_at", { ascending: false }).limit(1000);
    if (error) throw new Error(error.message);
    for (const row of data ?? []) if (row.user_id && !links.has(String(row.visitor_id))) links.set(String(row.visitor_id), String(row.user_id));
  }
  return links;
}

const nameOf = (user?: User) => String(user?.user_metadata?.full_name ?? user?.user_metadata?.name ?? "").trim() || null;
const phoneOf = (user?: User) => {
  const value = user?.phone || user?.user_metadata?.phone || user?.user_metadata?.mobile || user?.user_metadata?.phone_number;
  return value ? String(value).replace(/^(?=\d{10,}$)/, "+") : null;
};

export async function todayPeople(now = Date.now()): Promise<TodayPeople> {
  const since = istMidnight(now);
  const [report, visits, users] = await Promise.all([
    adminRpc<{ people?: ReportPerson[] }>("admin_user_activity_since", { p_since: since }),
    todaysVisits(since),
    allAuthUsers(),
  ]);
  // The super admin's own account (and TRACKING_EXCLUDED_EMAILS) is never part of today's people (2026-12-11).
  const untracked = untrackedIds(users);
  const people = (report.people ?? []).filter(person => !untracked.has(person.person) && !(person.user_id && untracked.has(person.user_id)));
  visits.rows = visits.rows.filter(row => !(row.user_id && untracked.has(row.user_id)));
  const known = new Set(people.map(person => person.person));
  const userById = new Map(users.map(user => [user.id, user]));

  // Which person each visit row belongs to: its own user, a user the same browser signed in as today, else the visitor.
  const todayLinks = new Map<string, string>();
  for (const row of visits.rows) if (row.user_id) todayLinks.set(row.visitor_id, row.user_id);
  const unmatched = [...new Set(visits.rows.filter(row => !row.user_id && !todayLinks.has(row.visitor_id) && !known.has(`visitor:${row.visitor_id}`)).map(row => row.visitor_id))];
  const pastLinks = unmatched.length ? await earlierLinks(unmatched) : new Map<string, string>();
  const personOf = (row: VisitRow) => {
    const own = row.user_id ?? todayLinks.get(row.visitor_id);
    if (own) return own;
    // The report's own grouping wins: a visitor it lists by visitor id stays that visitor.
    const anonymous = `visitor:${row.visitor_id}`;
    return known.has(anonymous) ? anonymous : pastLinks.get(row.visitor_id) ?? anonymous;
  };

  type Trail = { pages: Map<string, TodayPage>; firstReferrer: string | null; campaign: string | null; visitorIds: Set<string> };
  const trails = new Map<string, Trail>();
  for (const row of visits.rows) {
    const person = personOf(row);
    if (!known.has(person)) continue;   // a bot or an automated session the report left out
    const trail = trails.get(person) ?? { pages: new Map(), firstReferrer: null, campaign: null, visitorIds: new Set() };
    trails.set(person, trail);
    trail.visitorIds.add(row.visitor_id);
    const page = trail.pages.get(row.path) ?? { path: row.path, title: contentTitle(row.title, row.path), area: contentArea(row.path), views: 0, seconds: 0, lastAt: row.created_at };
    if (row.title) page.title = contentTitle(row.title, row.path);
    page.lastAt = row.created_at;
    if (row.event === "page_view") {
      page.views++;
      if (trail.firstReferrer === null && row.referrer_host) trail.firstReferrer = row.referrer_host;
      if (!trail.campaign && row.utm_source) trail.campaign = [row.utm_source, row.utm_campaign].filter(Boolean).join(" · ");
    } else page.seconds += Math.round((row.duration_ms ?? 0) / 1000);
    trail.pages.set(row.path, page);
  }

  // Plans for the signed-in, so a paying member stands out.
  const ids = people.map(person => person.user_id).filter((id): id is string => Boolean(id));
  const plans = new Map<string, string>();
  if (ids.length) {
    const { data } = await db().from("subscriptions").select("user_id,tier,status").in("user_id", ids);
    for (const row of data ?? []) if (["active", "authenticated", "pending"].includes(String(row.status))) plans.set(String(row.user_id), String(row.tier));
  }

  const toPerson = (row: ReportPerson): TodayPerson => {
    const user = row.user_id ? userById.get(row.user_id) : undefined;
    const trail = trails.get(row.person);
    const pages = [...(trail?.pages.values() ?? [])].filter(page => page.views > 0 || page.seconds > 0)
      .sort((a, b) => b.seconds - a.seconds || b.views - a.views);
    const areas = new Map<string, number>();
    for (const page of pages) areas.set(page.area, (areas.get(page.area) ?? 0) + page.seconds);
    return {
      id: row.person, kind: row.user_id ? "user" : "visitor",
      name: nameOf(user), email: row.email ?? user?.email ?? null, phone: phoneOf(user),
      status: row.status, signedInToday: Boolean(user?.last_sign_in_at && user.last_sign_in_at >= since),
      accountCreatedAt: user?.created_at ?? null, plan: row.user_id ? plans.get(row.user_id) ?? null : null,
      firstSeen: row.first_seen, lastSeen: row.last_seen, engagedSeconds: Number(row.engaged_seconds) || 0,
      views: Number(row.views) || 0, sessions: Number(row.sessions) || 0, lastPath: row.last_path,
      country: row.country, city: row.city, device: row.device, browser: row.browser, os: row.os,
      referrer: trail?.firstReferrer ?? null, campaign: trail?.campaign ?? null, browsers: trail?.visitorIds.size ?? 1,
      pages: pages.slice(0, 12), pageCount: pages.length,
      areas: [...areas].map(([area, seconds]) => ({ area, seconds })).sort((a, b) => b.seconds - a.seconds),
    };
  };

  const list = people.map(toPerson);
  // Accounts that signed in today but opened no tracked page (a sign-in from another tab, the app or an API client).
  const seen = new Set(ids);
  const quiet: TodayPerson[] = trackedUsers(users).filter(user => user.last_sign_in_at && user.last_sign_in_at >= since && !seen.has(user.id)).map(user => ({
    id: user.id, kind: "user", name: nameOf(user), email: user.email ?? null, phone: phoneOf(user),
    status: user.created_at >= since ? "new account" : "existing account", signedInToday: true, accountCreatedAt: user.created_at,
    plan: null, firstSeen: user.last_sign_in_at!, lastSeen: user.last_sign_in_at!, engagedSeconds: 0, views: 0, sessions: 0, lastPath: null,
    country: null, city: null, device: null, browser: null, os: null, referrer: null, campaign: null, browsers: 0, pages: [], pageCount: 0, areas: [],
  }));

  const byEngagement = (a: TodayPerson, b: TodayPerson) => b.engagedSeconds - a.engagedSeconds || b.lastSeen.localeCompare(a.lastSeen);
  return {
    since, generatedAt: new Date(now).toISOString(), capped: visits.capped || people.length >= 400,
    users: [...list.filter(person => person.kind === "user"), ...quiet].sort(byEngagement),
    visitors: list.filter(person => person.kind === "visitor").sort(byEngagement),
  };
}
