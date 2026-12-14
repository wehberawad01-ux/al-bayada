-- Al-Bayada member numbers
-- The owner (wehberawad01@gmail.com) is No. 1. Every other member gets the next number
-- from 101 up (101, 102, 103 ...), in the order they signed up.
-- Run once in Supabase: SQL Editor > New query > paste all of this > Run. Safe to run again.

create sequence if not exists public.member_no_seq start 101;

create table if not exists public.member_numbers (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  member_no  int  not null unique,
  created_at timestamptz not null default now()
);
alter table public.member_numbers enable row level security;
-- no policies on purpose: the table is only read and written through the functions below

-- the owner is No. 1
insert into public.member_numbers (user_id, member_no)
select id, 1 from auth.users where lower(email) = 'wehberawad01@gmail.com'
on conflict (user_id) do update set member_no = 1;

-- members who already have an account, numbered in sign-up order (oldest first)
insert into public.member_numbers (user_id, member_no)
select u.id, nextval('public.member_no_seq')
from (
  select id from auth.users
  where lower(email) <> 'wehberawad01@gmail.com'
    and id not in (select user_id from public.member_numbers)
  order by created_at
) u;

-- a logged-in member asks for their own number; new members get the next free number
create or replace function public.my_member_no()
returns int
language plpgsql
security definer
set search_path = public
as $$
declare n int;
begin
  if auth.uid() is null then return null; end if;
  select member_no into n from member_numbers where user_id = auth.uid();
  if n is null then
    insert into member_numbers (user_id, member_no)
    values (auth.uid(), nextval('member_no_seq'))
    on conflict (user_id) do nothing;
    select member_no into n from member_numbers where user_id = auth.uid();
  end if;
  return n;
end $$;
revoke all on function public.my_member_no() from public, anon;
grant execute on function public.my_member_no() to authenticated;

-- admin panel: every member's number (admins only)
create or replace function public.admin_member_numbers()
returns table (user_id uuid, member_no int)
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return query select m.user_id, m.member_no from member_numbers m;
end $$;
revoke all on function public.admin_member_numbers() from public, anon;
grant execute on function public.admin_member_numbers() to authenticated;
