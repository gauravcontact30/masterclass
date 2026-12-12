-- Promotional Tracking: Reddit, Discord, DEV (dev.to) and AI visibility for ChatGPT, Claude, Gemini and Perplexity
-- (user request 2026-12-12; lib/promotions.ts, lib/ai-crawlers.ts, components/super-admin-promotions.tsx).
--
-- 1. promotions: the seven platforms join the platform check, with three formats: thread (Reddit), server (Discord)
--    and ai_answer (an AI answer-engine visibility check). Their manual figures live in promotions.platform_metrics:
--      reddit: views, upvotes, comments, shares, crossposts        discord: members_gained, messages, reactions, invite_uses
--      devto: views, reactions, comments, reading_list_saves       chatgpt, claude, gemini, perplexity: prompts_tested, mentions, citations
--    Website visits from all of them are attributed from site_visits (UTM tags and referrers), as for every platform.
-- 2. ai_crawler_daily: requests from AI crawlers and fetchers (GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot,
--    Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google's AI agents) and link-preview bots
--    (Discordbot, redditbot, Twitterbot), counted per IST day, platform, agent and page. One row per combination keeps
--    the table small however busy the crawlers are. proxy.ts writes it through record_ai_crawl; service role only.
-- Safe to run more than once.
begin;

alter table public.promotions drop constraint if exists promotions_platform_check;
alter table public.promotions add constraint promotions_platform_check check (platform in
  ('instagram','facebook','linkedin','telegram','medium','pinterest','coursera','trustmrr','reddit','discord','devto','x',
   'chatgpt','claude','gemini','perplexity','youtube','whatsapp','google_search','other'));
alter table public.promotions drop constraint if exists promotions_format_check;
alter table public.promotions add constraint promotions_format_check
  check (format in ('post','reel','story','video','ad','article','pin','idea_pin','board','course','lecture','group','channel','live','listing','thread','server','ai_answer'));

create table if not exists public.ai_crawler_daily (
  day date not null,
  platform text not null check (platform in ('chatgpt','claude','gemini','perplexity','discord','reddit','x')),
  agent text not null check (char_length(agent) between 2 and 60),
  kind text not null check (kind in ('training','search','user','preview')),
  path text not null check (char_length(path) between 1 and 300 and left(path, 1) = '/'),
  hits bigint not null default 0 check (hits >= 0),
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  primary key (day, platform, agent, path)
);
create index if not exists ai_crawler_daily_day on public.ai_crawler_daily (day desc);

alter table public.ai_crawler_daily enable row level security;
-- No policies: only the service role (which bypasses RLS) reads or writes the counters.
revoke all on table public.ai_crawler_daily from public, anon, authenticated;

-- Counts one request: adds a hit to today's (IST) row for the agent and page, creating it on the first hit.
create or replace function public.record_ai_crawl(p_platform text, p_agent text, p_kind text, p_path text)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.ai_crawler_daily as d (day, platform, agent, kind, path, hits)
  values ((now() at time zone 'Asia/Kolkata')::date, p_platform, p_agent, p_kind, left(p_path, 300), 1)
  on conflict (day, platform, agent, path) do update set hits = d.hits + 1, last_seen = now(), kind = excluded.kind;
$$;
revoke all on function public.record_ai_crawl(text, text, text, text) from public, anon, authenticated;
grant execute on function public.record_ai_crawl(text, text, text, text) to service_role;

commit;
