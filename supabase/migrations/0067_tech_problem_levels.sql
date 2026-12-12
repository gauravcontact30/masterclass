-- Tech - Problem Statements, round two (user request 2026-12-12): every problem has a level of its own (Simple, Hard,
-- Complex) besides its three solution tiers, so the landing section can filter problems by how hard they are.
-- Safe to run more than once.
begin;

alter table public.tech_problems add column if not exists level text not null default 'hard';
alter table public.tech_problems drop constraint if exists tech_problems_level_check;
alter table public.tech_problems add constraint tech_problems_level_check check (level in ('simple', 'hard', 'complex'));
create index if not exists tech_problems_level on public.tech_problems (level) where published;

commit;
