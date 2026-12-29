-- Al-Bayada: a deposit can only be approved by the admin, after confirming in Whish
-- that the DATE and the AMOUNT match. Whether the SENDER matched is saved too.
-- Safe to run again.

alter table public.deposits
  add column if not exists saw_date   boolean,
  add column if not exists saw_amount boolean,
  add column if not exists saw_sender boolean;

-- the old version could approve without the checks, so it is replaced
drop function if exists public.review_deposit(bigint, boolean, numeric, text);

create or replace function public.review_deposit(
  p_id bigint, p_approve boolean, p_credit numeric, p_note text,
  p_saw_date boolean default false, p_saw_amount boolean default false, p_saw_sender boolean default false)
returns public.deposits
language plpgsql
security definer
set search_path = public
as $$
declare d deposits;
begin
  if not is_admin() then raise exception 'Not allowed.'; end if;
  select * into d from deposits where id = p_id for update;
  if not found then raise exception 'Deposit not found.'; end if;
  if d.status <> 'pending' then raise exception 'This deposit was already %.', d.status; end if;
  if p_approve is null then raise exception 'Choose approve or reject.'; end if;
  if p_approve and not (coalesce(p_saw_date, false) and coalesce(p_saw_amount, false)) then
    raise exception 'Confirm the date and the amount in Whish before approving.';
  end if;
  if p_approve and (p_credit is null or p_credit <= 0) then raise exception 'Enter the amount to credit.'; end if;
  update deposits set
    status = case when p_approve then 'approved' else 'rejected' end,
    credited_usd = case when p_approve then round(p_credit, 2) end,
    saw_date   = case when p_approve then p_saw_date end,
    saw_amount = case when p_approve then p_saw_amount end,
    saw_sender = case when p_approve then coalesce(p_saw_sender, false) end,
    admin_note = nullif(trim(p_note), ''), reviewed_at = now(), reviewed_by = auth.jwt() ->> 'email'
  where id = p_id returning * into d;
  return d;
end $$;

revoke all on function public.review_deposit(bigint, boolean, numeric, text, boolean, boolean, boolean) from public, anon;
grant execute on function public.review_deposit(bigint, boolean, numeric, text, boolean, boolean, boolean) to authenticated;
