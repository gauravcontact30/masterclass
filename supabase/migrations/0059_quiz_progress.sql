-- Quiz progress in the database (2026-12-01): the Test Quiz of every dashboard (Tech Learning, Board Exams, Government
-- Exams, IELTS) and the IELTS vocabulary quiz keep each submitted attempt, the test a learner is in the middle of, and
-- the IELTS English coach keeps its profile, weak spots and chat, so all of it follows the learner across devices.
-- account_id is the portal's own account (lib/server/portal.ts), so portals never share progress. Written and read only
-- by /api/quiz/* and /api/english/coach/state through the service role. Until this runs, those routes answer
-- "stored: false" and the pages keep working from the browser's own storage.
begin;

-- One row per submitted test.
--   dashboard   which quiz: tech, boards, exams, ielts (Test Quiz) or ielts-vocab (Improve English vocabulary quiz)
--   source_id   the question bank (exam:banks, board:up-10-math, ielts:Reading, vocab:medium, ...)
--   settings    what the learner chose: seed, question ids in order, timer, rating, subjects, question types
--   subjects    the score by subject or question type: [{ subject, total, correct, wrong, skipped, score, max, percent }]
--   answers     every question: [{ id, subject, chosen, correct, status, earned, marks }]
create table if not exists public.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  account_id text not null references public.profiles(id) on delete cascade,
  portal text not null check (portal in ('tech', 'boards', 'competitive', 'ielts')),
  dashboard text not null check (dashboard in ('tech', 'boards', 'exams', 'ielts', 'ielts-vocab')),
  source_id text not null check (length(source_id) between 1 and 80),
  source_name text not null check (length(source_name) between 1 and 160),
  settings jsonb not null default '{}',
  question_count smallint not null check (question_count between 1 and 500),
  score numeric(9, 2) not null,
  max_score numeric(9, 2) not null check (max_score >= 0),
  percent smallint not null check (percent between 0 and 100),
  correct smallint not null check (correct >= 0),
  wrong smallint not null check (wrong >= 0),
  skipped smallint not null check (skipped >= 0),
  seconds integer not null check (seconds between 0 and 86400),
  timed_out boolean not null default false,
  subjects jsonb not null default '[]',
  answers jsonb not null default '[]',
  started_at timestamptz not null,
  submitted_at timestamptz not null default now()
);
create index if not exists quiz_attempts_owner on public.quiz_attempts(account_id, portal, dashboard, submitted_at desc);
create index if not exists quiz_attempts_recent on public.quiz_attempts(portal, submitted_at desc);

-- The test in progress, one per account and quiz, saved as the learner answers so a reload or another device resumes it.
create table if not exists public.quiz_sessions (
  account_id text not null references public.profiles(id) on delete cascade,
  portal text not null check (portal in ('tech', 'boards', 'competitive', 'ielts')),
  dashboard text not null check (dashboard in ('tech', 'boards', 'exams', 'ielts', 'ielts-vocab')),
  state jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (account_id, portal, dashboard)
);

-- The IELTS English coach: the learner's profile, recurring weak spots and the latest chat.
create table if not exists public.english_coach_state (
  account_id text primary key references public.profiles(id) on delete cascade,
  profile jsonb not null default '{}',
  weak_spots jsonb not null default '[]',
  messages jsonb not null default '[]',
  updated_at timestamptz not null default now()
);

alter table public.quiz_attempts enable row level security;
alter table public.quiz_sessions enable row level security;
alter table public.english_coach_state enable row level security;
revoke all on public.quiz_attempts, public.quiz_sessions, public.english_coach_state from anon, authenticated;

comment on table public.quiz_attempts is 'Submitted Test Quiz and IELTS vocabulary quiz attempts per portal account; service role only.';
comment on table public.quiz_sessions is 'The quiz a portal account is in the middle of, for resuming; service role only.';
comment on table public.english_coach_state is 'IELTS English coach profile, weak spots and chat per account; service role only.';

commit;
