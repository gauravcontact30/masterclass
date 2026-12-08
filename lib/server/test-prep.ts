import "server-only";
import { cacheLife } from "next/cache";
import { databaseConfigured } from "@/lib/server/config";
import { db } from "@/lib/server/db";
import { istWeek } from "@/lib/ist-week";
import { loadPack } from "@/lib/board-exams/bank";
import { forBoard, type BoardId, type ClassId, type SubjectId } from "@/lib/board-exams/types";
import type { ExamId } from "@/lib/competitive-exams/exams";
import { loadExam } from "@/lib/competitive-exams/bank";
import { INTERVIEW_TECHS, loadInterviewBank } from "@/lib/interview-bank";
import { arrangeOptions } from "@/lib/interview-questions";
import { FLUTTER_DART } from "@/lib/test-prep/flutter-dart";
import { boardSubjectOf, PREP_FREE, PREP_PER_WEEK, PREP_TRACKS, prepDate, type PrepCategory, type PrepQuestion, type PrepTrack, type PrepWeek } from "@/lib/test-prep";

/*
 * The weekly "Test your preparation" sets (lib/test-prep.ts explains the feature). Each track's pool is its banks'
 * objective questions; the pool is put in a fixed shuffled order (by a hash of the track and question ids, so it does
 * not depend on the order the banks list them in) and week w takes the seven questions after week w-1's, wrapping round
 * when the bank runs out. A week's set is therefore the same every time it is built: the current week on the landing
 * page and every past week in the history.
 *
 * Published sets are kept in Supabase (supabase/migrations/0061_test_prep.sql, test_prep_sets): the Monday 00:00 IST
 * job writes the new week (publishTestPrepWeek), and a week read before it was written is written then. A stored set
 * is served as it was published, so the history stays a record even when a bank is edited later. Without the table
 * (or the database), every set is built from the banks as above.
 */

/** FNV-1a: a small, stable string hash for the shuffle. */
function hash(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) { h ^= text.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}

async function interview(banks: string[]): Promise<PrepQuestion[]> {
  return (await Promise.all(banks.map(async bank => {
    const set = await loadInterviewBank(bank);
    const topic = INTERVIEW_TECHS.find(tech => tech.id === bank)?.title;
    return set.objective.map((o, i) => {
      const { options, answer } = arrangeOptions(o);
      return { id: `${bank}-o${i + 1}`, q: o.question, code: o.code, options, correct: answer, why: o.why, topic };
    });
  }))).flat();
}

/** One board's questions for one class (user request 2026-12-07: a set per board, class and subject). */
async function board(subject: SubjectId, boardId: BoardId, cls: ClassId): Promise<PrepQuestion[]> {
  return forBoard((await loadPack(cls, subject)).mcqs, boardId).map(m =>
    ({ id: m.id, q: m.q, options: m.options, correct: m.correct, why: m.why, topic: `Class ${cls} · ${m.ch}` }));
}

async function exams(ids: ExamId[]): Promise<PrepQuestion[]> {
  return (await Promise.all(ids.map(async id => (await loadExam(id)).objective.map(o =>
    ({ id: o.id, q: o.q, options: o.options, correct: o.correct, why: o.why, topic: o.subject, asked: o.asked }))))).flat();
}

async function ca(): Promise<PrepQuestion[]> {
  const packs = (await import("@/lib/commerce/content-ca")).default;
  const { COURSE_SUBJECTS } = await import("@/lib/commerce/catalog");
  return COURSE_SUBJECTS.filter(subject => subject.course === "ca").flatMap(subject => (packs[subject.id]?.mcq ?? []).map((q, i) =>
    ({ id: `${subject.id}-o${i + 1}`, q: q.q, options: q.options, correct: q.correct, why: q.why, topic: subject.name, asked: "ICAI pattern practice question" })));
}

/** Board exams: a pool per board, class and subject (board-up-10-math …), from lib/test-prep.ts's catalogue. */
const BOARD_POOLS: Record<string, () => Promise<PrepQuestion[]>> = Object.fromEntries(PREP_TRACKS.filter(track => track.board).map(track =>
  [track.id, () => board(boardSubjectOf(track.id) as SubjectId, track.board as BoardId, track.cls as ClassId)]));

const POOLS: Record<string, () => Promise<PrepQuestion[]>> = {
  ...BOARD_POOLS,
  "agentic-ai": () => interview(["agentic-ai"]),
  aws: () => interview(["aws"]),
  nextjs: () => interview(["nextjs"]),
  "flutter-dart": async () => FLUTTER_DART.map((item, i) => ({ id: `flutter-dart-o${i + 1}`, q: item.q, code: item.code, options: item.options, correct: item.correct, why: item.why, topic: item.topic })),
  "ts-js": () => interview(["typescript", "javascript"]),
  react: () => interview(["react"]),
  python: () => interview(["python"]),
  nodejs: () => interview(["nodejs"]),
  langchain: () => interview(["langchain", "langgraph"]),
  "system-design": () => interview(["system-design"]),
  nda: () => exams(["nda"]),
  "bank-po": () => exams(["banks"]),
  ca,
  "ias-pcs": () => exams(["upsc", "state-psc"]),
  railways: () => exams(["railways"]),
  tet: () => exams(["tet"]),
  "income-tax": () => exams(["income-tax"]),
  mba: () => exams(["cat"]),
  ssc: () => exams(["ssc"]),
  jee: () => exams(["jee"]),
  neet: () => exams(["neet"]),
  gate: () => exams(["gate"]),
  "ugc-net": () => exams(["ugc-net"]),
  police: () => exams(["police"]),
};

/** A track's questions in their fixed order: well-formed objective questions only, each question text once. */
async function ordered(track: string): Promise<PrepQuestion[]> {
  const seen = new Set<string>();
  const pool = (await POOLS[track]()).filter(item => {
    const key = item.q.trim().toLowerCase().replace(/\s+/g, " ");
    if (seen.has(key) || item.options.length < 2 || !(item.correct >= 0 && item.correct < item.options.length)) return false;
    seen.add(key);
    return true;
  });
  return pool.sort((a, b) => hash(`${track}:${a.id}`) - hash(`${track}:${b.id}`) || a.id.localeCompare(b.id));
}

/** Week `week`'s seven questions from an ordered pool. */
function take(pool: PrepQuestion[], week: number): PrepQuestion[] {
  if (!pool.length) return [];
  const count = Math.min(PREP_PER_WEEK, pool.length);
  const start = ((week * PREP_PER_WEEK) % pool.length + pool.length) % pool.length;
  return Array.from({ length: count }, (_, i) => pool[(start + i) % pool.length]);
}

/** A week's sets built from the banks. */
async function buildTracks(week: number, category?: PrepCategory): Promise<PrepTrack[]> {
  const tracks = await Promise.all(PREP_TRACKS.filter(track => !category || track.category === category).map(async (track): Promise<PrepTrack> => {
    const pool = await ordered(track.id);
    return { ...track, questions: take(pool, week), pool: pool.length };
  }));
  return tracks.filter(track => track.questions.length);
}

type SetRow = { track_id: string; questions: PrepQuestion[]; pool: number };
/** The published sets of a week, or null when the table (or the database) is not there. */
async function storedTracks(week: number, category?: PrepCategory): Promise<Map<string, SetRow> | null> {
  if (!databaseConfigured()) return null;
  try {
    let query = db().from("test_prep_sets").select("track_id,questions,pool").eq("week", week);
    if (category) query = query.eq("category", category);
    const { data, error } = await query;
    if (error) return null;
    return new Map((data as SetRow[]).map(row => [row.track_id, row]));
  } catch { return null; }
}

/** Saves sets as published; a set already stored is kept (the first publication stands). */
async function storeTracks(week: number, tracks: PrepTrack[]) {
  if (!tracks.length || !databaseConfigured()) return;
  try {
    await db().from("test_prep_sets").upsert(tracks.map(track => ({ week, track_id: track.id, category: track.category, questions: track.questions, pool: track.pool })),
      { onConflict: "week,track_id", ignoreDuplicates: true });
  } catch { /* the page still has the set; it is stored on a later request */ }
}

/** One week's sets, for one category or all of them: the published ones, and any missing built and published now. */
export async function testPrepWeek(week: number, category?: PrepCategory): Promise<PrepWeek> {
  "use cache";
  cacheLife("hours");
  // The banks (local files) and the published sets (database) load side by side.
  const [built, stored] = await Promise.all([buildTracks(week, category), storedTracks(week, category)]);
  // Only weeks that have opened are published: a future week is never written ahead of its Monday.
  if (stored && week <= istWeek()) await storeTracks(week, built.filter(track => !stored.has(track.id)));
  const tracks = built.map(track => { const row = stored?.get(track.id); return row?.questions?.length ? { ...track, questions: row.questions, pool: row.pool || track.pool } : track; });
  return { week, date: prepDate(week), tracks };
}

/** The Monday job: publishes the coming week's sets for every category. Returns how many sets it wrote. */
export async function publishTestPrepWeek(week: number): Promise<number> {
  const stored = await storedTracks(week);
  if (!stored) return 0;
  const missing = (await buildTracks(week)).filter(track => !stored.has(track.id));
  await storeTracks(week, missing);
  return missing.length;
}

/** One question of a published set and its place in the set (the first PREP_FREE are free), to check an answer on the server. */
export async function prepQuestion(week: number, trackId: string, questionId: string): Promise<{ item: PrepQuestion; index: number } | null> {
  const track = PREP_TRACKS.find(item => item.id === trackId);
  if (!track) return null;
  const set = await testPrepWeek(week, track.category);
  const questions = set.tracks.find(item => item.id === trackId)?.questions ?? [];
  const index = questions.findIndex(item => item.id === questionId);
  return index < 0 ? null : { item: questions[index], index };
}
/** The ids of a set's free questions, the only ones whose tallies a non-member may see. */
export async function freePrepIds(week: number, trackId: string): Promise<Set<string>> {
  const track = PREP_TRACKS.find(item => item.id === trackId);
  if (!track) return new Set();
  const set = await testPrepWeek(week, track.category);
  return new Set((set.tracks.find(item => item.id === trackId)?.questions ?? []).slice(0, PREP_FREE).map(item => item.id));
}
