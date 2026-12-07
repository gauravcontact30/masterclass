import "server-only";
import { db } from "./db";
import { databaseConfigured } from "./config";
import { missingTable } from "./quiz-store";
import type { PrepProgress, PrepTallies, PrepWeekScore } from "@/lib/test-prep-progress";

/*
 * Test your preparation: a learner's answers and everyone's tallies (supabase/migrations/0061_test_prep.sql).
 * Answers are kept for signed-in learners only, one attempt per question (the first answer stands, as on an OMR
 * sheet); tallies count every learner's first pick. Until the migration runs, reads come back empty with
 * stored: false and writes do nothing, and the section keeps answers in the browser.
 */
const fail = (error: { code?: string; message: string }) => { throw new Error(error.message); };

/** The learner's answers for one week, by track and question, and their score for each of `weeks`. */
export async function prepProgress(account: string, week: number, weeks: number[]): Promise<PrepProgress> {
  const empty: PrepProgress = { signedIn: true, stored: false, answers: {}, scores: {} };
  if (!databaseConfigured()) return empty;
  const wanted = [...new Set([week, ...weeks])];
  const { data, error } = await db().from("test_prep_answers").select("week,track_id,question_id,chosen,correct")
    .eq("account_id", account).in("week", wanted).limit(5000);
  if (error) { if (missingTable(error.code)) return empty; fail(error); }
  const answers: PrepProgress["answers"] = {};
  const scores: Record<number, PrepWeekScore> = {};
  for (const row of (data ?? []) as { week: number; track_id: string; question_id: string; chosen: number; correct: boolean }[]) {
    if (row.week === week) (answers[row.track_id] ??= {})[row.question_id] = row.chosen;
    const score = scores[row.week] ??= { answered: 0, right: 0, tracks: 0 };
    score.answered++; if (row.correct) score.right++;
  }
  for (const [at, score] of Object.entries(scores)) score.tracks = new Set((data ?? []).filter(row => row.week === Number(at)).map(row => row.track_id)).size;
  return { signedIn: true, stored: true, answers, scores };
}

/**
 * Records a signed-in learner's answer. Returns false when they had already answered (their first answer stands)
 * or when the table is not there, so the caller counts a tally only for a new answer.
 */
export async function saveAnswer(account: string, week: number, track: string, question: string, chosen: number, correct: boolean): Promise<boolean> {
  if (!databaseConfigured()) return false;
  const { data, error } = await db().from("test_prep_answers")
    .upsert({ account_id: account, week, track_id: track, question_id: question, chosen, correct }, { onConflict: "account_id,week,track_id,question_id", ignoreDuplicates: true })
    .select("question_id");
  if (error) { if (missingTable(error.code)) return false; fail(error); }
  return Boolean(data?.length);
}

/** Clears a learner's answers to one week's set (Try again). Tallies keep the first picks. */
export async function clearAnswers(account: string, week: number, track: string) {
  if (!databaseConfigured()) return;
  const { error } = await db().from("test_prep_answers").delete().eq("account_id", account).eq("week", week).eq("track_id", track);
  if (error && !missingTable(error.code)) fail(error);
}

/** One more pick of an option. Never fails the answer: a missing table or a hiccup only skips the count. */
export async function tally(week: number, track: string, question: string, option: number) {
  if (!databaseConfigured()) return;
  const { error } = await db().rpc("test_prep_tally", { p_week: week, p_track: track, p_question: question, p_option: option });
  if (error && !missingTable(error.code) && error.code !== "PGRST202") console.error("test_prep_tally_failed", error.message.slice(0, 200));
}

/** Picks per option for every question of one week's set, as { questionId: [picks of A, B, C, D] }. */
export async function tallies(week: number, track: string): Promise<PrepTallies> {
  if (!databaseConfigured()) return {};
  const { data, error } = await db().from("test_prep_tallies").select("question_id,option,picks").eq("week", week).eq("track_id", track);
  if (error) { if (missingTable(error.code)) return {}; fail(error); }
  const out: PrepTallies = {};
  for (const row of (data ?? []) as { question_id: string; option: number; picks: number }[]) {
    const counts = out[row.question_id] ??= [];
    while (counts.length <= row.option) counts.push(0);
    counts[row.option] = row.picks;
  }
  return out;
}
