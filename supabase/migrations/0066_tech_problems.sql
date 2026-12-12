-- Tech - Problem Statements (user request 2026-12-12): hard, real-world problems from banking, airlines, universities,
-- careers, business, e-commerce, healthcare and the tech industry, each explained step by step and solved three ways
-- (Simple, Hard, Complex) with a complete multi-file codebase per tier.
--
-- tech_problems holds the content. Published rows are readable by anyone (the landing page is public); only the
-- service role writes (scripts/seed-tech-problems.ts, lib/server/tech-problems.ts).
-- tech_problem_reactions holds each signed-in reader's "Helpful", "Faced this" and "Saved" marks, one row per
-- (problem, reader, kind). Service role only, like Tech Buzz claps (migration 0042).
-- Safe to run more than once.
begin;

create table if not exists public.tech_problems (
  slug text primary key check (slug ~ '^[a-z0-9][a-z0-9-]{1,80}$'),
  title text not null check (char_length(title) between 3 and 200),
  industry_id text not null check (industry_id ~ '^[a-z][a-z-]{1,40}$'),
  industry text not null check (char_length(industry) between 2 and 60),
  headline text not null check (char_length(headline) between 3 and 300),
  summary text not null check (char_length(summary) between 3 and 2000),
  -- [{ value, label }]: the problem's scale in numbers.
  impact jsonb not null default '[]'::jsonb check (jsonb_typeof(impact) = 'array'),
  -- [{ title, detail }]: the problem explained step by step.
  steps jsonb not null default '[]'::jsonb check (jsonb_typeof(steps) = 'array'),
  -- [text]: what any solution must respect.
  constraints jsonb not null default '[]'::jsonb check (jsonb_typeof(constraints) = 'array'),
  technologies text[] not null default '{}',
  -- { simple, hard, complex }: each { title, summary, stack, approach, flow, tradeoffs, run, files: [{ path, code }] }.
  solutions jsonb not null check (jsonb_typeof(solutions) = 'object' and solutions ?& array['simple', 'hard', 'complex']),
  sort_order integer not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists tech_problems_listing on public.tech_problems (published, sort_order, slug);
create index if not exists tech_problems_industry on public.tech_problems (industry_id) where published;

alter table public.tech_problems enable row level security;
drop policy if exists tech_problems_public_read on public.tech_problems;
create policy tech_problems_public_read on public.tech_problems for select to anon, authenticated using (published);
revoke insert, update, delete on table public.tech_problems from public, anon, authenticated;
grant select on table public.tech_problems to anon, authenticated;

create table if not exists public.tech_problem_reactions (
  problem_slug text not null references public.tech_problems (slug) on delete cascade on update cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  kind text not null check (kind in ('helpful', 'faced', 'saved')),
  created_at timestamptz not null default now(),
  primary key (problem_slug, user_id, kind)
);
create index if not exists tech_problem_reactions_user on public.tech_problem_reactions (user_id);

alter table public.tech_problem_reactions enable row level security;
-- No policies: only the service role (which bypasses RLS) reads or writes reactions.

-- Sets (p_on = true) or clears one reader's mark on a problem; returns the problem's totals and the reader's marks.
create or replace function public.tech_problem_react(p_slug text, p_user uuid, p_kind text, p_on boolean)
returns table (helpful bigint, faced bigint, saved bigint, mine text[])
language plpgsql
security definer
set search_path = public
as $$
begin
  if p_kind not in ('helpful', 'faced', 'saved') then
    raise exception 'invalid reaction' using errcode = '22023';
  end if;
  if p_on then
    insert into public.tech_problem_reactions (problem_slug, user_id, kind) values (p_slug, p_user, p_kind)
    on conflict do nothing;
  else
    delete from public.tech_problem_reactions r where r.problem_slug = p_slug and r.user_id = p_user and r.kind = p_kind;
  end if;
  return query
  select
    count(*) filter (where r.kind = 'helpful'),
    count(*) filter (where r.kind = 'faced'),
    count(*) filter (where r.kind = 'saved'),
    coalesce(array_agg(r.kind order by r.kind) filter (where r.user_id = p_user), '{}')
  from public.tech_problem_reactions r
  where r.problem_slug = p_slug;
end;
$$;

-- Totals for many problems at once (the landing list), plus one reader's own marks when p_user is given.
create or replace function public.tech_problem_reaction_totals(p_slugs text[], p_user uuid default null)
returns table (problem_slug text, helpful bigint, faced bigint, saved bigint, mine text[])
language sql
stable
security definer
set search_path = public
as $$
  select r.problem_slug,
    count(*) filter (where r.kind = 'helpful'),
    count(*) filter (where r.kind = 'faced'),
    count(*) filter (where r.kind = 'saved'),
    coalesce(array_agg(r.kind order by r.kind) filter (where r.user_id = p_user), '{}')
  from public.tech_problem_reactions r
  where r.problem_slug = any (p_slugs)
  group by r.problem_slug;
$$;

revoke all on table public.tech_problem_reactions from public, anon, authenticated;
revoke all on function public.tech_problem_react(text, uuid, text, boolean) from public, anon, authenticated;
revoke all on function public.tech_problem_reaction_totals(text[], uuid) from public, anon, authenticated;

commit;
