-- Al-Bayada upgrade: renewal reminders, price editor, cost & profit, safer Undo.
-- Run once in Supabase: SQL Editor > New query > paste all of this > Run. Safe to run again.
-- Needs sql/orders-from-balance.sql to have been run before (it was).

-- 1) how long a plan lasts, read from its label: "1 month", "3 months", "1 year", "48 hours"...
--    plans without a time (UC, Diamonds, "Lifetime", "1 account") give null = no renewal
create or replace function public.ab_duration(p_label text)
returns interval
language sql immutable
as $$
  select case when m is null then null else (m[1] || ' ' || lower(m[2]))::interval end
  from (select regexp_match(coalesce(p_label,''), '(\d+)\s*(hour|day|week|month|year)s?\M', 'i') as m) x
$$;

-- 2) orders: when the subscription ends, and when you last reminded the customer
alter table public.orders add column if not exists expires_at  timestamptz;
alter table public.orders add column if not exists reminded_at timestamptz;

-- already delivered orders get their end date (from the day they were delivered)
update public.orders o
   set expires_at = coalesce(o.updated_at, o.created_at) + public.ab_duration(coalesce(c.label, o.details))
  from public.catalog c
 where o.status = 'completed' and o.expires_at is null and c.item_key = o.item_key
   and public.ab_duration(coalesce(c.label, o.details)) is not null;

-- 3) your cost for each plan and for each order. Kept in their own tables with NO public access,
--    so customers can never see what you pay. Only the admin functions below read them.
create table if not exists public.catalog_costs (
  item_key   text primary key references public.catalog(item_key) on delete cascade,
  cost_usd   numeric(10,2) not null check (cost_usd >= 0),
  updated_at timestamptz not null default now()
);
alter table public.catalog_costs enable row level security;   -- no policies on purpose
revoke all on public.catalog_costs from anon, authenticated;

create table if not exists public.order_costs (
  order_id bigint primary key references public.orders(id) on delete cascade,
  cost_usd numeric(10,2) not null
);
alter table public.order_costs enable row level security;     -- no policies on purpose
revoke all on public.order_costs from anon, authenticated;

-- 4) place an order: same as before, and it also remembers your cost at that moment
create or replace function public.place_order(p_item text, p_input text default null)
returns json
language plpgsql security definer set search_path = public
as $$
declare
  uid uuid := auth.uid();
  c   catalog%rowtype;
  bal numeric;
  v_id orders.id%type;
  v_cost numeric;
  inp text := nullif(trim(coalesce(p_input, '')), '');
begin
  if uid is null then raise exception 'login_required'; end if;
  select * into c from catalog where item_key = p_item and active;
  if not found then raise exception 'item_unavailable'; end if;
  if inp is not null and length(inp) > 300 then raise exception 'input_too_long'; end if;
  perform pg_advisory_xact_lock(hashtext('ab_order_' || uid::text));  -- one order at a time per customer
  bal := my_balance();
  if bal < c.price_usd then raise exception 'insufficient_balance'; end if;
  insert into orders (user_id, service, details, price_usd, status, item_key, customer_input, paid_from_balance)
  values (uid, c.service, c.label || coalesce(' · ' || inp, ''), c.price_usd, 'pending', c.item_key, inp, true)
  returning id into v_id;
  select cost_usd into v_cost from catalog_costs where item_key = c.item_key;
  if v_cost is not null then insert into order_costs (order_id, cost_usd) values (v_id, v_cost) on conflict do nothing; end if;
  return json_build_object('id', v_id, 'price', c.price_usd, 'balance', bal - c.price_usd);
end $$;
revoke all on function public.place_order(text, text) from public, anon;
grant execute on function public.place_order(text, text) to authenticated;

-- 5) admin: change an order's status.
--    Delivered  -> sets the end date (from now) so renewals can be tracked.
--    Undo of a cancelled order -> only if the customer still has the money (no negative balances).
create or replace function public.admin_set_order(p_id text, p_status text, p_note text default null)
returns void
language plpgsql security definer set search_path = public
as $$
declare
  o orders%rowtype;
  bal numeric;
  lbl text;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if p_status not in ('pending','processing','completed','cancelled') then raise exception 'bad status'; end if;
  select * into o from orders where id::text = p_id for update;
  if not found then raise exception 'order not found'; end if;

  if o.status = 'cancelled' and p_status <> 'cancelled' and o.paid_from_balance then
    perform pg_advisory_xact_lock(hashtext('ab_order_' || o.user_id::text));
    bal := coalesce((select sum(d.credited_usd) from deposits d where d.user_id = o.user_id and d.status = 'approved'), 0)
         - coalesce((select sum(x.price_usd) from orders x where x.user_id = o.user_id and x.paid_from_balance and x.status <> 'cancelled'), 0);
    if bal < o.price_usd then
      raise exception 'The customer only has $% left, this order needs $%. Ask them to add balance first.', round(bal,2), o.price_usd;
    end if;
  end if;

  select label into lbl from catalog where item_key = o.item_key;
  update orders set
    status = p_status,
    note = coalesce(nullif(trim(p_note), ''), note),
    updated_at = now(),
    expires_at = case
      when p_status = 'completed' and o.status <> 'completed' then now() + ab_duration(coalesce(lbl, o.details))
      when p_status = 'completed' then o.expires_at
      else null end
  where id = o.id;
end $$;
revoke all on function public.admin_set_order(text, text, text) from public, anon;
grant execute on function public.admin_set_order(text, text, text) to authenticated;

-- 6) admin: change the end date by hand, and mark "reminded"
create or replace function public.admin_set_expiry(p_id bigint, p_expires timestamptz)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  update orders set expires_at = p_expires where id = p_id;
end $$;
revoke all on function public.admin_set_expiry(bigint, timestamptz) from public, anon;
grant execute on function public.admin_set_expiry(bigint, timestamptz) to authenticated;

create or replace function public.admin_mark_reminded(p_id bigint)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  update orders set reminded_at = now() where id = p_id;
end $$;
revoke all on function public.admin_mark_reminded(bigint) from public, anon;
grant execute on function public.admin_mark_reminded(bigint) to authenticated;

-- 7) admin price list: every plan with its price, your cost and whether it's on sale
create or replace function public.admin_catalog()
returns table (item_key text, service text, label text, category text, price_usd numeric, cost_usd numeric, active boolean, updated_at timestamptz)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return query
    select c.item_key, c.service, c.label, c.category, c.price_usd, k.cost_usd, c.active, c.updated_at
      from catalog c left join catalog_costs k on k.item_key = c.item_key
     order by c.category, c.service, c.price_usd;
end $$;
revoke all on function public.admin_catalog() from public, anon;
grant execute on function public.admin_catalog() to authenticated;

-- change one plan: price (what customers pay), cost (what you pay, empty = unknown), on sale or hidden
create or replace function public.admin_set_catalog(p_key text, p_price numeric, p_cost numeric, p_active boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  if p_price is null or p_price <= 0 then raise exception 'Price must be more than 0'; end if;
  if p_cost is not null and p_cost < 0 then raise exception 'Cost can''t be negative'; end if;
  update catalog set price_usd = round(p_price, 2), active = coalesce(p_active, active), updated_at = now() where item_key = p_key;
  if not found then raise exception 'plan not found'; end if;
  if p_cost is null then delete from catalog_costs where item_key = p_key;
  else insert into catalog_costs (item_key, cost_usd) values (p_key, round(p_cost, 2))
       on conflict (item_key) do update set cost_usd = excluded.cost_usd, updated_at = now();
  end if;
end $$;
revoke all on function public.admin_set_catalog(text, numeric, numeric, boolean) from public, anon;
grant execute on function public.admin_set_catalog(text, numeric, numeric, boolean) to authenticated;

-- 8) admin: cost of every order (for profit)
create or replace function public.admin_order_costs()
returns table (order_id bigint, cost_usd numeric)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return query select oc.order_id, oc.cost_usd from order_costs oc;
end $$;
revoke all on function public.admin_order_costs() from public, anon;
grant execute on function public.admin_order_costs() to authenticated;

-- 9) customers can read the new columns of their own orders (the "read own" policy already limits rows)
grant select on public.orders to authenticated;

select 'Upgrade done' as result;
