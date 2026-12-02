"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { requestJson } from "./client";
import { HISTORY_PAGE, type AttemptDetail, type AttemptInput, type HistoryPage, type QuizDashboardId, type QuizMode, type QuizSession, type Standing } from "./quiz-progress";

/*
 * Quiz progress for the pages (user request 2026-12-01): submitted attempts, the test in progress, both kept in
 * Supabase through /api/quiz/* (lib/server/quiz-store.ts) for the portal account the page belongs to (requestJson sends
 * the x-portal header). When the database is not ready yet (stored: false) or the request fails, the same data is kept
 * in this browser instead, so a quiz never loses an attempt.
 */
const LOCAL_LIMIT = 30;
const localKey = (dashboard: QuizDashboardId) => `mc-quiz:${dashboard}`;
const sessionKey = (dashboard: QuizDashboardId) => `mc-quiz-session:${dashboard}`;
const readLocal = (dashboard: QuizDashboardId): AttemptDetail[] => { try { const rows = JSON.parse(localStorage.getItem(localKey(dashboard)) ?? "[]"); return Array.isArray(rows) ? rows : []; } catch { return []; } };
const writeLocal = (dashboard: QuizDashboardId, rows: AttemptDetail[]) => { try { localStorage.setItem(localKey(dashboard), JSON.stringify(rows.slice(0, LOCAL_LIMIT))); } catch {} };

function localPage(dashboard: QuizDashboardId, page: number): HistoryPage {
  const rows = readLocal(dashboard); const percents = rows.map(r => r.percent);
  const pages = Math.max(1, Math.ceil(rows.length / HISTORY_PAGE)); const safe = Math.min(Math.max(0, page), pages - 1);
  return { attempts: rows.slice(safe * HISTORY_PAGE, (safe + 1) * HISTORY_PAGE).map(({ answers: _a, subjects: _s, startedAt: _t, ...summary }) => summary), total: rows.length, page: safe, pages, stored: false,
    stats: { attempts: rows.length, best: percents.length ? Math.max(...percents) : null, average: percents.length ? Math.round(percents.reduce((n, p) => n + p, 0) / percents.length) : null, lastAt: rows[0]?.submittedAt ?? null } };
}
const detailOf = (input: AttemptInput, id: string): AttemptDetail => ({ id, dashboard: input.dashboard, sourceId: input.sourceId, sourceName: input.sourceName, count: input.answers.length,
  score: input.score, max: input.max, percent: input.percent, correct: input.correct, wrong: input.wrong, skipped: input.skipped, seconds: input.seconds, timedOut: input.timedOut,
  submittedAt: new Date().toISOString(), settings: input.settings, subjects: input.subjects, answers: input.answers, startedAt: input.startedAt });

/** The quiz's history: one page at a time from the database (or this browser), with best, average and count. */
export function useQuizHistory(dashboard: QuizDashboardId) {
  const [history, setHistory] = useState<HistoryPage | null>(null);
  const [page, setPage] = useState(0);
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let live = true;
    requestJson<HistoryPage>(`/api/quiz/attempts?dashboard=${dashboard}&page=${page}`)
      .then(data => data.stored ? data : localPage(dashboard, page), () => localPage(dashboard, page))
      .then(data => { if (live) setHistory(data); });
    return () => { live = false; };
  }, [dashboard, page, version]);
  const refresh = useCallback(() => setVersion(v => v + 1), []);

  /** Saves a submitted attempt; returns its id (a local id when kept in this browser). */
  const save = useCallback(async (input: AttemptInput): Promise<AttemptDetail> => {
    let id: string | null = null;
    try { const result = await requestJson<{ id: string | null; stored: boolean }>("/api/quiz/attempts", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) }); id = result.stored ? result.id : null; } catch { id = null; }
    const detail = detailOf(input, id ?? `local-${Date.now()}`);
    if (!id) writeLocal(dashboard, [detail, ...readLocal(dashboard)]);
    setPage(0); refresh();
    return detail;
  }, [dashboard, refresh]);

  const open = useCallback(async (id: string): Promise<AttemptDetail | null> => {
    if (id.startsWith("local-")) return readLocal(dashboard).find(a => a.id === id) ?? null;
    try { return (await requestJson<{ attempt: AttemptDetail }>(`/api/quiz/attempts?dashboard=${dashboard}&id=${encodeURIComponent(id)}`)).attempt; } catch { return null; }
  }, [dashboard]);

  const remove = useCallback(async (id?: string) => {
    if (!id || id.startsWith("local-")) writeLocal(dashboard, id ? readLocal(dashboard).filter(a => a.id !== id) : []);
    if (!id || !id.startsWith("local-")) await requestJson("/api/quiz/attempts", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify(id ? { dashboard, id } : { dashboard }) }).catch(() => {});
    refresh();
  }, [dashboard, refresh]);

  /** Question ids answered wrong or skipped lately and not answered right since. */
  const missed = useCallback(async (): Promise<string[]> => {
    try { const { items } = await requestJson<{ items: string[] }>(`/api/quiz/attempts?dashboard=${dashboard}&missed=1`); if (items.length) return items; } catch {}
    const settled = new Set<string>(); const out: string[] = [];
    for (const attempt of readLocal(dashboard)) for (const a of attempt.answers) { if (settled.has(a.id)) continue; settled.add(a.id); if (a.status !== "correct") out.push(a.id); }
    return out;
  }, [dashboard]);

  // Stable while nothing changes, so callers can list it (or its functions) as an effect dependency.
  return useMemo(() => ({ history, page, setPage, refresh, save, open, remove, missed }), [history, page, refresh, save, open, remove, missed]);
}

/** The test in progress: read once, saved (debounced) as the learner answers, cleared on submit. */
export function useQuizSession(dashboard: QuizDashboardId) {
  const [saved, setSaved] = useState<QuizSession | null | undefined>(undefined);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    let live = true;
    const local = () => { try { const raw = localStorage.getItem(sessionKey(dashboard)); return raw ? JSON.parse(raw) as QuizSession : null; } catch { return null; } };
    requestJson<{ session: QuizSession | null; stored: boolean }>(`/api/quiz/session?dashboard=${dashboard}`)
      .then(data => data.stored ? data.session ?? local() : local(), local)
      .then(session => { if (live) setSaved(session); });
    return () => { live = false; };
  }, [dashboard]);
  const put = useCallback((session: QuizSession, now = false) => {
    try { localStorage.setItem(sessionKey(dashboard), JSON.stringify(session)); } catch {}
    if (timer.current) clearTimeout(timer.current);
    const send = () => { void requestJson("/api/quiz/session", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dashboard, session }) }).catch(() => {}); };
    if (now) send(); else timer.current = setTimeout(send, 1200);
  }, [dashboard]);
  const clear = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    try { localStorage.removeItem(sessionKey(dashboard)); } catch {}
    setSaved(null);
    void requestJson("/api/quiz/session", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ dashboard }) }).catch(() => {});
  }, [dashboard]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  return useMemo(() => ({ saved, put, clear }), [saved, put, clear]);
}

/** An attempt as the result screen shows it, before (id "pending") or after it is saved. */
export const attemptDetail = (input: AttemptInput, id: string): AttemptDetail => detailOf(input, id);

/**
 * Where a saved score stands among every student on the same test and mode (/api/quiz/standing): undefined while
 * loading, null when there is nothing to compare yet (not saved to the account, or the database is not ready).
 */
export function useQuizStanding(dashboard: QuizDashboardId, source: string, mode: QuizMode, percent: number, enabled: boolean): Standing | null | undefined {
  const [state, setState] = useState<{ key: string; standing: Standing | null } | null>(null);
  const key = `${dashboard}|${source}|${mode}|${percent}|${enabled}`;
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    const query = new URLSearchParams({ dashboard, source, mode, percent: String(percent) });
    requestJson<{ standing: Standing | null }>(`/api/quiz/standing?${query}`)
      .then(data => data.standing, () => null)
      .then(standing => { if (live) setState({ key, standing }); });
    return () => { live = false; };
  }, [dashboard, source, mode, percent, enabled, key]);
  if (!enabled) return null;
  return state?.key === key ? state.standing : undefined;
}
