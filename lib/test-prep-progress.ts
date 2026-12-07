/*
 * Test your preparation progress, shared by the API (app/api/test-prep/*) and the section
 * (components/landing-test-prep.tsx). Signed-in learners' answers live in Supabase (lib/server/test-prep-store.ts);
 * a guest's live in this browser (localStorage), in the same shape, so the section treats both alike.
 * Client-safe.
 */

/** chosen option per question, per track: { "agentic-ai": { "agentic-ai-o12": 1 } }. */
export type PrepAnswers = Record<string, Record<string, number>>;
export type PrepWeekScore = { answered: number; right: number; tracks: number };
export type PrepProgress = {
  signedIn: boolean;
  /** false when answers cannot be kept in the database (not signed in, or the table is not there yet). */
  stored: boolean;
  answers: PrepAnswers;
  /** Score per week, for the history's dates and the streak. */
  scores: Record<number, PrepWeekScore>;
};
/** Picks per option, per question: { "agentic-ai-o12": [4, 31, 2, 0] }. */
export type PrepTallies = Record<string, number[]>;

const KEY = "mcb:test-prep:v1";
type Saved = Record<string, { chosen: number; correct: boolean }>;
/** `${week}|${track}|${question}` → the guest's answer. */
const read = (): Saved => { try { return JSON.parse(window.localStorage.getItem(KEY) ?? "{}") as Saved; } catch { return {}; } };
const write = (saved: Saved) => { try { window.localStorage.setItem(KEY, JSON.stringify(saved)); } catch { /* storage blocked: answers last for this visit */ } };

/** A guest's progress, read from this browser. */
export function localProgress(week: number): PrepProgress {
  const answers: PrepAnswers = {}; const scores: PrepProgress["scores"] = {}; const tracks: Record<number, Set<string>> = {};
  for (const [key, value] of Object.entries(read())) {
    const [w, track, question] = key.split("|"); const at = Number(w);
    if (!track || !question || !Number.isInteger(at)) continue;
    if (at === week) (answers[track] ??= {})[question] = value.chosen;
    const score = scores[at] ??= { answered: 0, right: 0, tracks: 0 };
    score.answered++; if (value.correct) score.right++;
    (tracks[at] ??= new Set()).add(track); score.tracks = tracks[at].size;
  }
  return { signedIn: false, stored: false, answers, scores };
}
export function saveLocal(week: number, track: string, question: string, chosen: number, correct: boolean) {
  const saved = read(); const key = `${week}|${track}|${question}`;
  if (saved[key]) return;
  saved[key] = { chosen, correct }; write(saved);
}
export function clearLocal(week: number, track: string) {
  const saved = read(); const prefix = `${week}|${track}|`;
  for (const key of Object.keys(saved)) if (key.startsWith(prefix)) delete saved[key];
  write(saved);
}

/** Weeks in a row, up to `current`, in which at least one question was answered (this week may still be open). */
export function prepStreak(scores: PrepProgress["scores"], current: number) {
  let week = scores[current]?.answered ? current : current - 1; let streak = 0;
  while (scores[week]?.answered) { streak++; week--; }
  return streak;
}
