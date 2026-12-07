-- Test your preparation (2026-12-07): the landing page's weekly objective sets (components/landing-test-prep.tsx).
--  * test_prep_sets     every week's set for every track as it was generated, written by the Monday 00:00 IST job
--                       (app/api/cron/landing-daily) or by the first request of the week, so the history is a record
--                       that never changes when a question bank is edited later.
--  * test_prep_answers  a signed-in learner's answers, one attempt per question (the first answer stands), so a set
--                       resumes on any device and the history shows each week's score. account_id is the portal's own
--                       account (lib/server/portal.ts), as in quiz_attempts.
--  * test_prep_tallies  how many learners picked each option of each question, signed in or not, for the
--                       "how others answered" bars. Counts only: no account or visitor is stored with them.
-- Written and read only by /api/test-prep/* and lib/server/test-prep*.ts through the service role. Until this runs,
-- the sets are built from the banks on every request, answers stay in the browser and no tallies are shown.
begin;

create table if not exists public.test_prep_sets (
  week integer not null check (week > 0),
  track_id text not null check (length(track_id) between 1 and 40),
  category text not null check (category in ('tech', 'board', 'govt')),
  questions jsonb not null check (jsonb_typeof(questions) = 'array'),
  pool integer not null default 0 check (pool >= 0),
  generated_at timestamptz not null default now(),
  primary key (week, track_id)
);
create index if not exists test_prep_sets_category on public.test_prep_sets(week, category);

create table if not exists public.test_prep_answers (
  account_id text not null references public.profiles(id) on delete cascade,
  week integer not null check (week > 0),
  track_id text not null check (length(track_id) between 1 and 40),
  question_id text not null check (length(question_id) between 1 and 80),
  chosen smallint not null check (chosen between 0 and 9),
  correct boolean not null,
  answered_at timestamptz not null default now(),
  primary key (account_id, week, track_id, question_id)
);
create index if not exists test_prep_answers_owner on public.test_prep_answers(account_id, week desc);

create table if not exists public.test_prep_tallies (
  week integer not null check (week > 0),
  track_id text not null check (length(track_id) between 1 and 40),
  question_id text not null check (length(question_id) between 1 and 80),
  option smallint not null check (option between 0 and 9),
  picks integer not null default 0 check (picks >= 0),
  primary key (week, track_id, question_id, option)
);

-- One more pick of an option, atomically.
create or replace function public.test_prep_tally(p_week integer, p_track text, p_question text, p_option smallint)
returns void language sql security definer set search_path = public as $$
  insert into public.test_prep_tallies (week, track_id, question_id, option, picks) values (p_week, p_track, p_question, p_option, 1)
  on conflict (week, track_id, question_id, option) do update set picks = public.test_prep_tallies.picks + 1;
$$;
revoke all on function public.test_prep_tally(integer, text, text, smallint) from public, anon, authenticated;
grant execute on function public.test_prep_tally(integer, text, text, smallint) to service_role;

alter table public.test_prep_sets enable row level security;
alter table public.test_prep_answers enable row level security;
alter table public.test_prep_tallies enable row level security;
revoke all on public.test_prep_sets, public.test_prep_answers, public.test_prep_tallies from anon, authenticated;

comment on table public.test_prep_sets is 'Test your preparation: each week''s generated set per track, as published; service role only.';
comment on table public.test_prep_answers is 'Test your preparation: a portal account''s answers, first answer per question; service role only.';
comment on table public.test_prep_tallies is 'Test your preparation: picks per option per question, anonymous counts; service role only.';

commit;
