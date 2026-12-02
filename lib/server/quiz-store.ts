import "server-only";
import { headers } from "next/headers";
import { db } from "./db";
import { PORTAL_HEADER, isScopedPortal } from "@/lib/portal";
import { HISTORY_PAGE, type AttemptDetail, type AttemptInput, type AttemptSummary, type CoachState, type HistoryPage, type QuizDashboardId, type QuizMode, type QuizSession, type Standing } from "@/lib/quiz-progress";

/*
 * Quiz progress in Supabase (supabase/migrations/0059_quiz_progress.sql): submitted attempts, the test in progress and
 * the IELTS coach's state, per portal account. The account comes from userId/readerId (lib/server/http.ts), which
 * reads the x-portal header the pages send (lib/client.ts); the same header names the portal stored with each row.
 * Until the migration is applied, reads come back empty with stored: false and writes report stored: false.
 */
export type Portal = "tech" | "boards" | "competitive" | "ielts";
export async function requestPortal(): Promise<Portal> {
  const portal = (await headers()).get(PORTAL_HEADER);
  return isScopedPortal(portal) ? portal : "tech";
}
/** PostgREST / Postgres codes for a table that does not exist yet. */
export const missingTable = (code?: string) => code === "PGRST205" || code === "42P01";
const fail = (error: { code?: string; message: string }) => { throw new Error(error.message); };

type Row = { id: string; dashboard: QuizDashboardId; source_id: string; source_name: string; question_count: number; score: number | string; max_score: number | string; percent: number;
  correct: number; wrong: number; skipped: number; seconds: number; timed_out: boolean; submitted_at: string; settings: Record<string, unknown> };
const SUMMARY = "id, dashboard, source_id, source_name, question_count, score, max_score, percent, correct, wrong, skipped, seconds, timed_out, submitted_at, settings";
const summary = (row: Row): AttemptSummary => ({ id: row.id, dashboard: row.dashboard, sourceId: row.source_id, sourceName: row.source_name, count: row.question_count,
  score: Number(row.score), max: Number(row.max_score), percent: row.percent, correct: row.correct, wrong: row.wrong, skipped: row.skipped, seconds: row.seconds,
  timedOut: row.timed_out, submittedAt: row.submitted_at, settings: row.settings ?? {} });

/** One page of the account's attempts on a quiz, newest first, with its best and average over all attempts. */
export async function listAttempts(owner: string, portal: Portal, dashboard: QuizDashboardId, page: number): Promise<HistoryPage> {
  const empty: HistoryPage = { attempts: [], total: 0, page: 0, pages: 1, stats: { attempts: 0, best: null, average: null, lastAt: null }, stored: false };
  const from = Math.max(0, page) * HISTORY_PAGE;
  const [rows, all] = await Promise.all([
    db().from("quiz_attempts").select(SUMMARY, { count: "exact" }).eq("account_id", owner).eq("portal", portal).eq("dashboard", dashboard)
      .order("submitted_at", { ascending: false }).range(from, from + HISTORY_PAGE - 1),
    db().from("quiz_attempts").select("percent, submitted_at").eq("account_id", owner).eq("portal", portal).eq("dashboard", dashboard).order("submitted_at", { ascending: false }).limit(1000),
  ]);
  if (rows.error) { if (missingTable(rows.error.code)) return empty; fail(rows.error); }
  if (all.error) fail(all.error);
  const total = rows.count ?? 0; const percents = (all.data ?? []).map(r => r.percent as number);
  return { attempts: (rows.data as Row[]).map(summary), total, page: Math.max(0, page), pages: Math.max(1, Math.ceil(total / HISTORY_PAGE)), stored: true,
    stats: { attempts: total, best: percents.length ? Math.max(...percents) : null, average: percents.length ? Math.round(percents.reduce((n, p) => n + p, 0) / percents.length) : null, lastAt: (all.data?.[0]?.submitted_at as string) ?? null } };
}

export async function getAttempt(owner: string, portal: Portal, id: string): Promise<AttemptDetail | null> {
  const { data, error } = await db().from("quiz_attempts").select(`${SUMMARY}, subjects, answers, started_at`).eq("account_id", owner).eq("portal", portal).eq("id", id).maybeSingle();
  if (error) { if (missingTable(error.code)) return null; fail(error); }
  if (!data) return null;
  const row = data as Row & { subjects: AttemptDetail["subjects"]; answers: AttemptDetail["answers"]; started_at: string };
  return { ...summary(row), subjects: row.subjects, answers: row.answers, startedAt: row.started_at };
}

export async function saveAttempt(owner: string, portal: Portal, input: AttemptInput): Promise<{ id: string | null; stored: boolean }> {
  const { data, error } = await db().from("quiz_attempts").insert({
    account_id: owner, portal, dashboard: input.dashboard, source_id: input.sourceId, source_name: input.sourceName, settings: input.settings,
    question_count: input.answers.length, score: input.score, max_score: input.max, percent: input.percent, correct: input.correct, wrong: input.wrong, skipped: input.skipped,
    seconds: input.seconds, timed_out: input.timedOut, subjects: input.subjects, answers: input.answers, started_at: input.startedAt,
  }).select("id").single();
  if (error) { if (missingTable(error.code)) return { id: null, stored: false }; fail(error); }
  return { id: (data as { id: string }).id, stored: true };
}

/** Deletes one attempt, or every attempt of the quiz when no id is given. */
export async function deleteAttempts(owner: string, portal: Portal, dashboard: QuizDashboardId, id?: string) {
  let query = db().from("quiz_attempts").delete().eq("account_id", owner).eq("portal", portal).eq("dashboard", dashboard);
  if (id) query = query.eq("id", id);
  const { error } = await query;
  if (error && !missingTable(error.code)) fail(error);
}

/** Question ids answered wrong (or skipped) in the latest attempts and not answered right since, newest first. */
export async function missedItems(owner: string, portal: Portal, dashboard: QuizDashboardId, limit = 60): Promise<string[]> {
  const { data, error } = await db().from("quiz_attempts").select("answers").eq("account_id", owner).eq("portal", portal).eq("dashboard", dashboard).order("submitted_at", { ascending: false }).limit(20);
  if (error) { if (missingTable(error.code)) return []; fail(error); }
  const settled = new Set<string>(); const missed: string[] = [];
  for (const row of (data ?? []) as { answers: { id: string; status: string }[] }[]) for (const answer of row.answers) {
    if (settled.has(answer.id)) continue;
    settled.add(answer.id);
    if (answer.status !== "correct") missed.push(answer.id);
  }
  return missed.slice(0, limit);
}

/**
 * Where a score stands among every account's best on the same test and mode (supabase/migrations/0060_quiz_standing.sql).
 * Null until that migration runs.
 */
export async function standing(owner: string, portal: Portal, dashboard: QuizDashboardId, source: string, mode: QuizMode, percent: number): Promise<Standing | null> {
  const { data, error } = await db().rpc("quiz_standing", { p_portal: portal, p_dashboard: dashboard, p_source: source, p_mode: mode, p_account: owner, p_percent: percent });
  if (error) { if (missingTable(error.code) || error.code === "PGRST202" || error.code === "42883") return null; fail(error); }
  const row = data as Partial<Standing> | null;
  if (!row || !row.candidates) return null;
  return { candidates: Number(row.candidates), rank: Number(row.rank), percentile: Number(row.percentile), topper: Number(row.topper), average: Number(row.average), attempts: Number(row.attempts),
    buckets: Array.isArray(row.buckets) ? row.buckets.map(Number) : [] };
}

/* ---------- The test in progress */
export async function getSession(owner: string, portal: Portal, dashboard: QuizDashboardId): Promise<{ session: QuizSession | null; stored: boolean }> {
  const { data, error } = await db().from("quiz_sessions").select("state").eq("account_id", owner).eq("portal", portal).eq("dashboard", dashboard).maybeSingle();
  if (error) { if (missingTable(error.code)) return { session: null, stored: false }; fail(error); }
  return { session: (data?.state as QuizSession) ?? null, stored: true };
}
export async function putSession(owner: string, portal: Portal, dashboard: QuizDashboardId, state: QuizSession) {
  const { error } = await db().from("quiz_sessions").upsert({ account_id: owner, portal, dashboard, state, updated_at: new Date().toISOString() }, { onConflict: "account_id,portal,dashboard" });
  if (error) { if (missingTable(error.code)) return false; fail(error); }
  return true;
}
export async function deleteSession(owner: string, portal: Portal, dashboard: QuizDashboardId) {
  const { error } = await db().from("quiz_sessions").delete().eq("account_id", owner).eq("portal", portal).eq("dashboard", dashboard);
  if (error && !missingTable(error.code)) fail(error);
}

/* ---------- The IELTS English coach */
export async function getCoachState(owner: string): Promise<{ state: CoachState | null; stored: boolean }> {
  const { data, error } = await db().from("english_coach_state").select("profile, weak_spots, messages").eq("account_id", owner).maybeSingle();
  if (error) { if (missingTable(error.code)) return { state: null, stored: false }; fail(error); }
  return { state: data ? { profile: data.profile ?? {}, weakSpots: data.weak_spots ?? [], messages: data.messages ?? [] } : null, stored: true };
}
export async function putCoachState(owner: string, state: CoachState) {
  const { error } = await db().from("english_coach_state").upsert({ account_id: owner, profile: state.profile, weak_spots: state.weakSpots, messages: state.messages, updated_at: new Date().toISOString() }, { onConflict: "account_id" });
  if (error) { if (missingTable(error.code)) return false; fail(error); }
  return true;
}
