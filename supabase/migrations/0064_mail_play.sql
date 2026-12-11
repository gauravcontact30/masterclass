-- Buddy - Mail Play (super admin → Growth → Buddy - Mail Play, user request 2026-12-11): a Gmail-style mail room for
-- the super admin. Templates, messages (drafts, scheduled, sent, failed, trash), one delivery row per recipient, and a
-- report of who signed up or signed in on each day so a mailing can target them.
-- Written and read only by the service role through app/api/super-admin/mail-play/*; no browser role can touch it.
begin;

create table if not exists public.mail_templates (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 1 and 120),
  category text not null default 'general' check (category ~ '^[a-z0-9_-]{1,40}$'),
  subject text not null default '' check (length(subject) <= 300),
  preheader text not null default '' check (length(preheader) <= 300),
  body_html text not null default '' check (length(body_html) <= 200000),
  art jsonb not null default '[]'::jsonb check (jsonb_typeof(art) = 'array'),
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists mail_templates_updated on public.mail_templates(updated_at desc);

create table if not exists public.mail_messages (
  id uuid primary key default gen_random_uuid(),
  folder text not null default 'draft' check (folder in ('draft', 'scheduled', 'sending', 'sent', 'failed', 'trash')),
  -- Where a message in the trash came from, so Restore puts it back.
  previous_folder text check (previous_folder is null or previous_folder in ('draft', 'scheduled', 'sending', 'sent', 'failed')),
  subject text not null default '' check (length(subject) <= 300),
  preheader text not null default '' check (length(preheader) <= 300),
  body_html text not null default '' check (length(body_html) <= 200000),
  from_name text not null default '' check (length(from_name) <= 120),
  reply_to text check (reply_to is null or length(reply_to) <= 320),
  to_recipients jsonb not null default '[]'::jsonb check (jsonb_typeof(to_recipients) = 'array'),
  -- The recipients as text, so the mailbox search can match an address (PostgREST filters cannot cast jsonb).
  recipients_text text generated always as (to_recipients::text) stored,
  cc text[] not null default '{}',
  bcc text[] not null default '{}',
  art jsonb not null default '[]'::jsonb check (jsonb_typeof(art) = 'array'),
  attachments jsonb not null default '[]'::jsonb check (jsonb_typeof(attachments) = 'array'),
  labels text[] not null default '{}',
  audience jsonb,
  -- individual: one personalised email per recipient (bulk mail, nobody sees the others' addresses);
  -- together: one email with everyone in To, plus Cc and Bcc, like a normal Gmail message.
  send_mode text not null default 'individual' check (send_mode in ('individual', 'together')),
  starred boolean not null default false,
  important boolean not null default false,
  template_id uuid references public.mail_templates(id) on delete set null,
  scheduled_at timestamptz,
  sent_at timestamptz,
  recipient_count integer not null default 0,
  sent_count integer not null default 0,
  failed_count integer not null default 0,
  last_error text,
  created_by uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists mail_messages_folder_time on public.mail_messages(folder, updated_at desc);
create index if not exists mail_messages_due on public.mail_messages(scheduled_at) where folder = 'scheduled';
create index if not exists mail_messages_starred on public.mail_messages(updated_at desc) where starred;

create table if not exists public.mail_deliveries (
  id bigint generated always as identity primary key,
  message_id uuid not null references public.mail_messages(id) on delete cascade,
  email text not null check (length(email) <= 320),
  name text,
  status text not null check (status in ('sent', 'failed')),
  provider_id text,
  error text,
  created_at timestamptz not null default now()
);
create index if not exists mail_deliveries_message on public.mail_deliveries(message_id, created_at);

alter table public.mail_templates enable row level security;
alter table public.mail_messages enable row level security;
alter table public.mail_deliveries enable row level security;
revoke all on public.mail_templates, public.mail_messages, public.mail_deliveries from anon, authenticated;

-- Sign-ins between two instants from the Auth audit log: one row per account and India day, with how many times it
-- signed in. auth.users.last_sign_in_at only keeps the latest sign-in, so earlier days need this log.
create or replace function public.admin_mail_signins(p_since timestamptz, p_until timestamptz)
returns table(user_id uuid, day date, signins bigint)
language sql stable security definer set search_path = public, auth as $$
  select (payload->>'actor_id')::uuid, (created_at at time zone 'Asia/Kolkata')::date, count(*)
  from auth.audit_log_entries
  where created_at >= p_since and created_at < p_until
    and payload->>'action' = 'login'
    and coalesce(payload->>'actor_id', '') ~ '^[0-9a-f-]{36}$'
  group by 1, 2;
$$;
revoke all on function public.admin_mail_signins(timestamptz, timestamptz) from public, anon, authenticated;
grant execute on function public.admin_mail_signins(timestamptz, timestamptz) to service_role;

commit;
