-- Quiz standing (2026-12-02): where a learner's score stands among every learner who took the same test, like an
-- exam's rank and percentile. Each account counts once, with its best score on that test and mode (a full-length mock
-- is only compared with mocks, practice with practice). Read only by /api/quiz/standing through the service role.
begin;

create index if not exists quiz_attempts_standing on public.quiz_attempts(portal, dashboard, source_id, percent desc);

-- Returns { candidates, rank, percentile, topper, average, attempts, buckets[10] } for a score of p_percent by
-- p_account: the other candidates count with their best, the learner with this score. Rank is 1 + the candidates whose
-- best is higher; percentile follows the NTA formula (the share of candidates scoring at or below this score, the
-- learner included); buckets count scores per 10% band (100% falls in the top band).
create or replace function public.quiz_standing(p_portal text, p_dashboard text, p_source text, p_mode text, p_account text, p_percent integer)
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  with scoped as (
    select account_id, percent from public.quiz_attempts
    where portal = p_portal and dashboard = p_dashboard and source_id = p_source and coalesce(settings->>'mode', 'practice') = p_mode
  ),
  others as (
    select account_id, max(percent) as best from scoped where account_id <> p_account group by account_id
  ),
  everyone as (
    -- The learner counts once, with the score being placed (this attempt), not their best.
    select best from others union all select p_percent
  )
  select jsonb_build_object(
    'candidates', (select count(*) from everyone),
    'rank', 1 + (select count(*) from others where best > p_percent),
    'percentile', round(100.0 * (1 + (select count(*) from others where best <= p_percent)) / (select count(*) from everyone), 2),
    'topper', (select max(best) from everyone),
    'average', (select round(avg(best)) from everyone),
    'attempts', (select count(*) from scoped),
    'buckets', (select jsonb_agg(coalesce(n, 0) order by band) from generate_series(0, 9) as band
                left join (select least(9, best / 10) as b, count(*) as n from everyone group by 1) counted on counted.b = band)
  );
$$;

revoke all on function public.quiz_standing(text, text, text, text, text, integer) from public, anon, authenticated;
grant execute on function public.quiz_standing(text, text, text, text, text, integer) to service_role;

comment on function public.quiz_standing is 'Rank, NTA-style percentile and score bands of a Test Quiz score among every account''s best on the same test; service role only.';

commit;
