-- MCB Wallet (user request 2026-12-07): a welcome reward of ₹25 to ₹100, picked at random, is credited to a new
-- subscriber's wallet when their first subscription payment is captured. It can be withdrawn to a bank account or UPI
-- ID five days later, paid out instantly through RazorpayX Payouts (lib/server/wallet.ts). A refunded first payment
-- cancels a reward that has not been withdrawn yet. One welcome reward per account.
--  * wallet_payouts   every withdrawal: amount, where it goes (masked), the RazorpayX payout and its status.
--  * wallet_rewards   every credit: amount, when it unlocks, and the payout that took it (if any).
-- The balance is never stored: it is the sum of the rewards that are held (unlocked or not) and not yet withdrawn.
-- Written only through the functions below by the service role; learners can read their own rows.
begin;

create table if not exists public.wallet_payouts (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.profiles(id) on delete cascade,
  amount_paise integer not null check (amount_paise between 100 and 10000000),
  method text not null check (method in ('bank', 'upi')),
  destination text not null check (length(destination) between 3 and 80),
  fund_account_id text,
  provider_ref text unique,
  status text not null default 'requested' check (status in ('requested', 'queued', 'pending', 'scheduled', 'processing', 'processed', 'reversed', 'failed', 'cancelled', 'rejected')),
  failure_reason text check (failure_reason is null or length(failure_reason) <= 300),
  utr text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists wallet_payouts_owner on public.wallet_payouts(user_id, created_at desc);
-- At most one withdrawal in flight per account, so two clicks cannot pay twice.
create unique index if not exists wallet_payouts_one_open on public.wallet_payouts(user_id)
  where status in ('requested', 'queued', 'pending', 'scheduled', 'processing');

create table if not exists public.wallet_rewards (
  id uuid primary key default gen_random_uuid(),
  user_id text not null references public.profiles(id) on delete cascade,
  kind text not null default 'welcome' check (kind in ('welcome')),
  amount_paise integer not null check (amount_paise between 100 and 1000000),
  source_ref text not null,
  status text not null default 'held' check (status in ('held', 'withdrawn', 'cancelled')),
  available_at timestamptz not null,
  payout_id uuid references public.wallet_payouts(id) on delete set null,
  cancelled_reason text,
  created_at timestamptz not null default now(),
  unique (user_id, kind)
);
create index if not exists wallet_rewards_source on public.wallet_rewards(source_ref);

alter table public.wallet_payouts enable row level security;
alter table public.wallet_rewards enable row level security;
drop policy if exists own_wallet_payouts on public.wallet_payouts;
create policy own_wallet_payouts on public.wallet_payouts for select to authenticated using (user_id = auth.jwt()->>'sub');
drop policy if exists own_wallet_rewards on public.wallet_rewards;
create policy own_wallet_rewards on public.wallet_rewards for select to authenticated using (user_id = auth.jwt()->>'sub');

-- The welcome reward, once per account: a repeat call (webhook retries, renewals) returns the existing row.
create or replace function public.wallet_grant_welcome(p_user text, p_ref text, p_amount integer, p_hold interval default interval '5 days')
returns public.wallet_rewards language plpgsql security definer set search_path = public as $$
declare rec public.wallet_rewards;
begin
  if p_amount < 2500 or p_amount > 10000 then raise exception 'invalid_amount'; end if;
  insert into wallet_rewards(user_id, kind, amount_paise, source_ref, available_at)
    values (p_user, 'welcome', p_amount, p_ref, now() + p_hold)
    on conflict (user_id, kind) do nothing
    returning * into rec;
  if rec.id is null then select * into rec from wallet_rewards where user_id = p_user and kind = 'welcome'; end if;
  return rec;
end $$;

-- A refunded subscription payment cancels its rewards that have not been withdrawn.
create or replace function public.wallet_cancel_source(p_ref text, p_reason text)
returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  update wallet_rewards set status = 'cancelled', cancelled_reason = left(p_reason, 200)
    where source_ref = p_ref and status = 'held';
  get diagnostics n = row_count;
  return n;
end $$;

-- Takes every unlocked reward into one new withdrawal, atomically; fails when nothing is unlocked or one is in flight.
create or replace function public.wallet_reserve(p_user text, p_method text, p_destination text)
returns public.wallet_payouts language plpgsql security definer set search_path = public as $$
declare total integer; payout public.wallet_payouts;
begin
  perform 1 from wallet_rewards where user_id = p_user and status = 'held' and available_at <= now() for update;
  select coalesce(sum(amount_paise), 0) into total from wallet_rewards where user_id = p_user and status = 'held' and available_at <= now();
  if total < 100 then raise exception 'nothing_to_withdraw'; end if;
  if exists (select 1 from wallet_payouts where user_id = p_user and status in ('requested', 'queued', 'pending', 'scheduled', 'processing')) then
    raise exception 'withdrawal_in_progress';
  end if;
  insert into wallet_payouts(user_id, amount_paise, method, destination) values (p_user, total, p_method, p_destination) returning * into payout;
  update wallet_rewards set status = 'withdrawn', payout_id = payout.id where user_id = p_user and status = 'held' and available_at <= now();
  return payout;
end $$;

-- Records a payout's status from RazorpayX; a failed, reversed, rejected or cancelled payout returns its rewards to the wallet.
create or replace function public.wallet_settle(p_payout uuid, p_status text, p_provider_ref text default null, p_fund_account text default null, p_reason text default null, p_utr text default null)
returns public.wallet_payouts language plpgsql security definer set search_path = public as $$
declare payout public.wallet_payouts;
begin
  select * into payout from wallet_payouts where id = p_payout for update;
  if payout.id is null then raise exception 'not_found'; end if;
  -- A settled payout stays settled, except a processed one that the bank later reverses.
  if payout.status in ('reversed', 'failed', 'cancelled', 'rejected') or (payout.status = 'processed' and p_status <> 'reversed') then return payout; end if;
  update wallet_payouts set status = p_status, provider_ref = coalesce(p_provider_ref, provider_ref), fund_account_id = coalesce(p_fund_account, fund_account_id),
    failure_reason = coalesce(left(p_reason, 300), failure_reason), utr = coalesce(p_utr, utr), updated_at = now()
    where id = p_payout returning * into payout;
  if p_status in ('reversed', 'failed', 'cancelled', 'rejected') then
    update wallet_rewards set status = 'held', payout_id = null where payout_id = p_payout;
  end if;
  return payout;
end $$;

revoke all on function public.wallet_grant_welcome(text, text, integer, interval) from public, anon, authenticated;
revoke all on function public.wallet_cancel_source(text, text) from public, anon, authenticated;
revoke all on function public.wallet_reserve(text, text, text) from public, anon, authenticated;
revoke all on function public.wallet_settle(uuid, text, text, text, text, text) from public, anon, authenticated;

commit;
