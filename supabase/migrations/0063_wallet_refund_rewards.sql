-- MCB Wallet, paid back to the payment method (user request 2026-12-08). Replaces the RazorpayX withdrawals of 0062.
--  * First sign-in: a sealed welcome reward of ₹25 to ₹100, picked at random, is created for the account. Its amount
--    is kept here and shown only when the learner scratches the card (revealed_at).
--  * First subscription payment: the reward is returned to the same UPI ID, card or bank account that payment came
--    from, as a partial refund on that payment through Razorpay (lib/server/wallet.ts). Razorpay takes a refund out of
--    the settlement of that payment, so the reward is cut before the money is settled.
--  * Razorpay reports the refund through /api/webhooks/razorpay: processed → paid; failed → pending again, retried.
-- Status: pending (waiting for a payment, or for a retry) → sending (refund issued) → paid. cancelled stays for rewards
-- cancelled under 0062; withdrawn stays for rewards already paid out by RazorpayX under 0062.
begin;

alter table public.wallet_rewards drop constraint if exists wallet_rewards_status_check;
alter table public.wallet_rewards
  add column if not exists revealed_at timestamptz,
  add column if not exists payment_id text,
  add column if not exists refund_id text,
  add column if not exists refund_ref text,
  add column if not exists paid_to text check (paid_to is null or length(paid_to) <= 80),
  add column if not exists attempted_at timestamptz,
  add column if not exists attempts integer not null default 0,
  add column if not exists failure_reason text check (failure_reason is null or length(failure_reason) <= 300),
  add column if not exists paid_at timestamptz;
alter table public.wallet_rewards alter column source_ref drop not null;
alter table public.wallet_rewards alter column available_at drop not null;
alter table public.wallet_rewards alter column status set default 'pending';
-- A reward credited under 0062 and not yet withdrawn is now returned to its payment method instead; its amount was
-- already shown to the learner, so it counts as revealed.
update public.wallet_rewards set status = 'pending', revealed_at = coalesce(revealed_at, created_at) where status = 'held';
alter table public.wallet_rewards add constraint wallet_rewards_status_check check (status in ('pending', 'sending', 'paid', 'withdrawn', 'cancelled'));
create unique index if not exists wallet_rewards_refund on public.wallet_rewards(refund_id) where refund_id is not null;
-- A sealed reward's amount must not be readable before the scratch: only the server (service role) reads this table.
drop policy if exists own_wallet_rewards on public.wallet_rewards;

-- The welcome reward, once per account: created at first sign-in, sealed; a repeat call returns the existing row.
drop function if exists public.wallet_grant_welcome(text, text, integer, interval);
create or replace function public.wallet_grant_welcome(p_user text, p_amount integer)
returns public.wallet_rewards language plpgsql security definer set search_path = public as $$
declare rec public.wallet_rewards;
begin
  if p_amount < 2500 or p_amount > 10000 then raise exception 'invalid_amount'; end if;
  insert into wallet_rewards(user_id, kind, amount_paise, status) values (p_user, 'welcome', p_amount, 'pending')
    on conflict (user_id, kind) do nothing
    returning * into rec;
  if rec.id is null then select * into rec from wallet_rewards where user_id = p_user and kind = 'welcome'; end if;
  return rec;
end $$;

-- Takes the reward for one refund attempt, atomically, so two webhooks can never refund it twice. A pending reward is
-- taken at once; one stuck in sending (an answer from Razorpay that never came) is taken again after 15 minutes, and
-- the caller then looks for that earlier refund before issuing a new one.
create or replace function public.wallet_claim_refund(p_user text, p_payment text, p_ref text)
returns public.wallet_rewards language plpgsql security definer set search_path = public as $$
declare rec public.wallet_rewards;
begin
  update wallet_rewards set status = 'sending', payment_id = p_payment, source_ref = coalesce(p_ref, source_ref),
      attempted_at = now(), attempts = attempts + 1, failure_reason = null
    where user_id = p_user and kind = 'welcome'
      and (status = 'pending' or (status = 'sending' and refund_id is null and attempted_at < now() - interval '15 minutes'))
    returning * into rec;
  return rec;
end $$;

-- Withdrawals under 0062 that RazorpayX later fails or reverses put their rewards back as pending (no longer 'held').
create or replace function public.wallet_settle(p_payout uuid, p_status text, p_provider_ref text default null, p_fund_account text default null, p_reason text default null, p_utr text default null)
returns public.wallet_payouts language plpgsql security definer set search_path = public as $$
declare payout public.wallet_payouts;
begin
  select * into payout from wallet_payouts where id = p_payout for update;
  if payout.id is null then raise exception 'not_found'; end if;
  if payout.status in ('reversed', 'failed', 'cancelled', 'rejected') or (payout.status = 'processed' and p_status <> 'reversed') then return payout; end if;
  update wallet_payouts set status = p_status, provider_ref = coalesce(p_provider_ref, provider_ref), fund_account_id = coalesce(p_fund_account, fund_account_id),
    failure_reason = coalesce(left(p_reason, 300), failure_reason), utr = coalesce(p_utr, utr), updated_at = now()
    where id = p_payout returning * into payout;
  if p_status in ('reversed', 'failed', 'cancelled', 'rejected') then
    update wallet_rewards set status = 'pending', payout_id = null where payout_id = p_payout;
  end if;
  return payout;
end $$;

-- No new withdrawals: the reward now goes back to the payment method on its own.
drop function if exists public.wallet_reserve(text, text, text);
drop function if exists public.wallet_cancel_source(text, text);

revoke all on function public.wallet_grant_welcome(text, integer) from public, anon, authenticated;
revoke all on function public.wallet_claim_refund(text, text, text) from public, anon, authenticated;
revoke all on function public.wallet_settle(uuid, text, text, text, text, text) from public, anon, authenticated;

commit;
