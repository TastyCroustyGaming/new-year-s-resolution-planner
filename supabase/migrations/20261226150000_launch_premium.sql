-- Launch offer: the first 50 accounts get Premium for free. Additive. Safe to run more than once.
begin;

-- The order number of an account that received the offer. Written by the database only.
alter table public.profiles
  add column if not exists founder_seat smallint unique check (founder_seat >= 1);

-- One row. `taken` only goes up, so deleting an account does not reopen its seat.
create table if not exists public.launch_offer (
  id                     boolean primary key default true check (id),
  seats                  smallint not null default 50 check (seats >= 0),
  taken                  smallint not null default 0 check (taken >= 0),
  -- When the team was told that enough seats are taken to finish the paid plan.
  milestone_notified_at  timestamptz
);
insert into public.launch_offer (id) values (true) on conflict (id) do nothing;
alter table public.launch_offer enable row level security;
revoke all on public.launch_offer from anon, authenticated;
grant all on public.launch_offer to service_role;

create or replace function public.grant_launch_premium(p_user uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  seat smallint;
begin
  perform 1 from public.profiles
    where id = p_user and founder_seat is null and not is_premium
    for update;
  if not found then
    return;
  end if;
  -- The row lock on the counter makes two sign-ups at once take two different seats.
  update public.launch_offer set taken = taken + 1 where id and taken < seats returning taken into seat;
  if seat is null then
    return;
  end if;
  update public.profiles set is_premium = true, founder_seat = seat where id = p_user;
end;
$$;
revoke execute on function public.grant_launch_premium(uuid) from public, anon, authenticated;

-- An account is one with a confirmed address: guests and unconfirmed sign-ups take no seat.
create or replace function public.handle_launch_premium()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  begin
    perform public.grant_launch_premium(new.id);
  exception when others then
    -- The offer must never stop someone from signing in.
    raise warning 'launch premium: %', sqlerrm;
  end;
  return new;
end;
$$;
revoke execute on function public.handle_launch_premium() from public, anon, authenticated;

-- Named to run after on_auth_user_created, which creates the profile.
drop trigger if exists on_auth_user_launch_premium on auth.users;
create trigger on_auth_user_launch_premium
  after insert on auth.users
  for each row when (new.is_anonymous is not true and new.email_confirmed_at is not null)
  execute function public.handle_launch_premium();

-- A guest who signs in, or an address confirmed after the sign-up.
drop trigger if exists on_auth_user_launch_premium_confirmed on auth.users;
create trigger on_auth_user_launch_premium_confirmed
  after update on auth.users
  for each row when (
    new.is_anonymous is not true and new.email_confirmed_at is not null
    and (old.is_anonymous is true or old.email_confirmed_at is null)
  )
  execute function public.handle_launch_premium();

-- What the app may know: whether seats are left, not how many.
create or replace function public.launch_offer_open()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select taken < seats from public.launch_offer where id), false);
$$;
revoke execute on function public.launch_offer_open() from public;
grant execute on function public.launch_offer_open() to anon, authenticated;

-- Accounts created before the offer come first, oldest first.
do $$
declare
  account record;
begin
  for account in
    select id from auth.users
    where is_anonymous is not true and email_confirmed_at is not null
    order by created_at, id
  loop
    perform public.grant_launch_premium(account.id);
  end loop;
end;
$$;

commit;
