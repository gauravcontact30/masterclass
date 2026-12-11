-- Buddy - Mail Play, round two (user request 2026-12-11): contact lists, an unsubscribe/suppression list, open and click
-- tracking, and the reports behind the Insights view. Service role only, like migration 0064.
begin;

-- Saved contact lists ("Board exam aspirants", "Webinar attendees"…), filled from the audience, a paste or a CSV.
create table if not exists public.mail_lists (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 80),
  description text not null default '' check (length(description) <= 300),
  color text not null default 'clay' check (color ~ '^[a-z]{2,16}$'),
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.mail_list_members (
  list_id uuid not null references public.mail_lists(id) on delete cascade,
  email text not null check (length(email) <= 320 and email = lower(email)),
  name text check (name is null or length(name) <= 160),
  added_at timestamptz not null default now(),
  primary key (list_id, email)
);
create index if not exists mail_list_members_email on public.mail_list_members(email);

-- Addresses that must never be mailed again: unsubscribed by the recipient, bounced, or added by an admin.
create table if not exists public.mail_suppressions (
  email text primary key check (length(email) <= 320 and email = lower(email)),
  reason text not null check (reason in ('unsubscribed', 'bounced', 'complained', 'manual')),
  message_id uuid references public.mail_messages(id) on delete set null,
  note text check (note is null or length(note) <= 300),
  created_at timestamptz not null default now()
);

-- Opens (tracking pixel), clicks (signed redirect) and unsubscribes, one row each.
create table if not exists public.mail_events (
  id bigint generated always as identity primary key,
  message_id uuid not null references public.mail_messages(id) on delete cascade,
  email text not null check (length(email) <= 320),
  kind text not null check (kind in ('open', 'click', 'unsubscribe')),
  url text check (url is null or length(url) <= 2000),
  created_at timestamptz not null default now()
);
create index if not exists mail_events_message on public.mail_events(message_id, kind, created_at desc);
create index if not exists mail_events_time on public.mail_events(created_at desc);

-- Tracking is on by default; a message can turn it off.
alter table public.mail_messages add column if not exists track boolean not null default true;
alter table public.mail_messages add column if not exists list_ids uuid[] not null default '{}';
-- A suppressed address is recorded as skipped, not sent or failed.
alter table public.mail_deliveries drop constraint if exists mail_deliveries_status_check;
alter table public.mail_deliveries add constraint mail_deliveries_status_check check (status in ('sent', 'failed', 'suppressed'));

alter table public.mail_lists enable row level security;
alter table public.mail_list_members enable row level security;
alter table public.mail_suppressions enable row level security;
alter table public.mail_events enable row level security;
revoke all on public.mail_lists, public.mail_list_members, public.mail_suppressions, public.mail_events from anon, authenticated;

-- Unique openers, clickers and unsubscribes per message, for the mailbox list and the reading pane.
create or replace function public.admin_mail_engagement(p_ids uuid[])
returns table(message_id uuid, opens bigint, clicks bigint, unsubscribes bigint)
language sql stable security definer set search_path = public as $$
  select e.message_id,
    count(distinct e.email) filter (where e.kind = 'open'),
    count(distinct e.email) filter (where e.kind = 'click'),
    count(distinct e.email) filter (where e.kind = 'unsubscribe')
  from mail_events e where e.message_id = any(p_ids)
  group by e.message_id;
$$;

-- The Insights view: totals since a date, one row per India day, and the best campaigns by open rate.
create or replace function public.admin_mail_insights(p_since timestamptz)
returns jsonb language sql stable security definer set search_path = public as $$
  with sent as (
    select id, subject, sent_at, recipient_count, sent_count, failed_count from mail_messages
    where sent_at >= p_since and folder in ('sent', 'trash') and sent_at is not null
  ), engagement as (
    select e.message_id, count(distinct e.email) filter (where e.kind = 'open') as opens,
      count(distinct e.email) filter (where e.kind = 'click') as clicks,
      count(distinct e.email) filter (where e.kind = 'unsubscribe') as unsubscribes
    from mail_events e join sent s on s.id = e.message_id group by e.message_id
  )
  select jsonb_build_object(
    'campaigns', (select count(*) from sent),
    'recipients', coalesce((select sum(recipient_count) from sent), 0),
    'delivered', coalesce((select sum(sent_count) from sent), 0),
    'failed', coalesce((select sum(failed_count) from sent), 0),
    'opens', coalesce((select sum(opens) from engagement), 0),
    'clicks', coalesce((select sum(clicks) from engagement), 0),
    'unsubscribes', coalesce((select sum(unsubscribes) from engagement), 0),
    'suppressed', (select count(*) from mail_suppressions),
    'lists', (select count(*) from mail_lists),
    'contacts', (select count(distinct email) from mail_list_members),
    'days', coalesce((select jsonb_agg(d order by d.day) from (
      select (sent_at at time zone 'Asia/Kolkata')::date as day, count(*) as campaigns, sum(sent_count) as delivered
      from sent group by 1) d), '[]'::jsonb),
    'top', coalesce((select jsonb_agg(t) from (
      select s.id, s.subject, s.sent_at, s.sent_count, coalesce(g.opens, 0) as opens, coalesce(g.clicks, 0) as clicks
      from sent s left join engagement g on g.message_id = s.id
      where s.sent_count > 0 order by coalesce(g.opens, 0)::float / s.sent_count desc, s.sent_at desc limit 5) t), '[]'::jsonb),
    'recent', coalesce((select jsonb_agg(r) from (
      select e.kind, e.email, e.url, e.created_at, m.subject from mail_events e join mail_messages m on m.id = e.message_id
      where e.created_at >= p_since order by e.created_at desc limit 25) r), '[]'::jsonb)
  );
$$;

revoke all on function public.admin_mail_engagement(uuid[]) from public, anon, authenticated;
revoke all on function public.admin_mail_insights(timestamptz) from public, anon, authenticated;
grant execute on function public.admin_mail_engagement(uuid[]) to service_role;
grant execute on function public.admin_mail_insights(timestamptz) to service_role;

commit;
