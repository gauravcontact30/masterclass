import { z } from "zod";

/*
 * Quiz progress kept in Supabase (supabase/migrations/0059_quiz_progress.sql, user request 2026-12-01): submitted
 * attempts, the test in progress and the IELTS coach's state. These shapes are shared by the pages (lib/use-quiz-progress.ts)
 * and the routes (/api/quiz/attempts, /api/quiz/session, /api/english/coach/state), which validate them.
 */
export const QUIZ_DASHBOARDS = ["tech", "boards", "exams", "ielts", "ielts-vocab"] as const;
export type QuizDashboardId = (typeof QUIZ_DASHBOARDS)[number];
export const dashboardSchema = z.enum(QUIZ_DASHBOARDS);
/** Past attempts per page in every history list. */
export const HISTORY_PAGE = 10;

const id = z.string().regex(/^[A-Za-z0-9:_./\- ’'“”]{1,160}$/u).or(z.string().min(1).max(160));
const scored = { total: z.number().int().min(0).max(500), correct: z.number().int().min(0).max(500), wrong: z.number().int().min(0).max(500), skipped: z.number().int().min(0).max(500),
  score: z.number().min(-2000).max(5000), max: z.number().min(0).max(5000), percent: z.number().int().min(0).max(100) };
export const answerRowSchema = z.object({
  id, subject: z.string().max(160), chosen: z.number().int().min(0).max(9).nullable(), correct: z.number().int().min(0).max(9),
  status: z.enum(["correct", "wrong", "skipped"]), earned: z.number().min(-50).max(50), marks: z.number().min(0).max(50),
  /** Seconds spent on the question while testing (user request 2026-12-02). */
  seconds: z.number().int().min(0).max(86400).optional(),
}).strict();
export type AnswerRow = z.infer<typeof answerRowSchema>;

export const attemptSchema = z.object({
  dashboard: dashboardSchema,
  sourceId: z.string().min(1).max(80), sourceName: z.string().min(1).max(160),
  settings: z.record(z.string(), z.unknown()).default({}),
  score: z.number().min(-5000).max(5000), max: z.number().min(0).max(5000), percent: z.number().int().min(0).max(100),
  correct: z.number().int().min(0).max(500), wrong: z.number().int().min(0).max(500), skipped: z.number().int().min(0).max(500),
  seconds: z.number().int().min(0).max(86400), timedOut: z.boolean().default(false),
  subjects: z.array(z.object({ subject: z.string().max(160), ...scored }).strict()).max(200),
  answers: z.array(answerRowSchema).min(1).max(500),
  startedAt: z.string().datetime(),
}).strict().refine(a => a.correct + a.wrong + a.skipped === a.answers.length, { message: "counts do not match the answers" });
export type AttemptInput = z.infer<typeof attemptSchema>;

/** An attempt as the history lists it (without its answers), and in full for review. */
export type AttemptSummary = { id: string; dashboard: QuizDashboardId; sourceId: string; sourceName: string; count: number; score: number; max: number; percent: number;
  correct: number; wrong: number; skipped: number; seconds: number; timedOut: boolean; submittedAt: string; settings: Record<string, unknown> };
export type AttemptDetail = AttemptSummary & { subjects: z.infer<typeof attemptSchema>["subjects"]; answers: AnswerRow[]; startedAt: string };
export type HistoryPage = { attempts: AttemptSummary[]; total: number; page: number; pages: number; stats: { attempts: number; best: number | null; average: number | null; lastAt: string | null }; stored: boolean };

/** A test in progress: enough to rebuild it (the bank, the question ids in order) and the learner's place in it. */
export const sessionSchema = z.object({
  sourceId: z.string().min(1).max(80),
  questionIds: z.array(id).min(1).max(500),
  answers: z.record(z.string().max(160), z.number().int().min(0).max(9)),
  marked: z.array(z.string().max(160)).max(500).default([]),
  index: z.number().int().min(0).max(500).default(0),
  startedAt: z.number().int(), deadline: z.number().int().nullable(),
  settings: z.record(z.string(), z.unknown()).default({}),
}).strict();
export type QuizSession = z.infer<typeof sessionSchema>;

/**
 * Where a score stands among every learner who took the same test (supabase/migrations/0060_quiz_standing.sql): rank,
 * NTA-style percentile, the topper's and the average score, and scores per 10% band. `mode` keeps full-length mocks
 * and practice tests apart.
 */
export const QUIZ_MODES = ["practice", "mock"] as const;
export type QuizMode = (typeof QUIZ_MODES)[number];
export const standingQuerySchema = z.object({ dashboard: dashboardSchema, source: z.string().min(1).max(80), mode: z.enum(QUIZ_MODES).default("practice"), percent: z.coerce.number().int().min(0).max(100) }).strict();
export type Standing = { candidates: number; rank: number; percentile: number; topper: number; average: number; attempts: number; buckets: number[] };

export const coachStateSchema = z.object({
  profile: z.object({ level: z.string().max(40), role: z.string().max(160), goals: z.string().max(600), minutes: z.string().max(40) }).partial().default({}),
  weakSpots: z.array(z.string().max(80)).max(12).default([]),
  messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(12000) }).strict()).max(60).default([]),
}).strict();
export type CoachState = z.infer<typeof coachStateSchema>;
