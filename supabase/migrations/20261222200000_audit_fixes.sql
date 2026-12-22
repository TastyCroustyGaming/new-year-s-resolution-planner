-- Audit fixes. Additive: the previous version of the app keeps working. Safe to run more than once.
begin;

-- Follow-up, notes and presets survive a reload.
alter table public.resolutions
  add column if not exists check_ins int not null default 0 check (check_ins >= 0),
  add column if not exists notes text check (char_length(notes) <= 5000),
  add column if not exists started_at timestamptz,
  add column if not exists preset_id text check (char_length(preset_id) <= 60);
grant insert (check_ins, notes, started_at, preset_id, last_checkin_at) on public.resolutions to authenticated;
grant update (check_ins, notes, started_at, preset_id, last_checkin_at) on public.resolutions to authenticated;

-- Reminders are off unless someone asks for them (none has ever been sent).
alter table public.profiles alter column email_reminders_enabled set default false;
update public.profiles set email_reminders_enabled = false where email_reminders_enabled;

-- Proof of the AI consent, and who asked to be told when Premium opens.
alter table public.profiles
  add column if not exists ai_consent_at timestamptz,
  add column if not exists premium_interest_at timestamptz;
grant update (ai_consent_at, premium_interest_at) on public.profiles to authenticated;

-- Letters saved with the old default ("next 1 January") now open one year after they were written.
update public.future_notes
  set unlock_date = (created_at::date + interval '1 year')::date
  where unlock_date = make_date(extract(year from created_at)::int + 1, 1, 1);

-- AI usage, counted by the database so the browser cannot reset it.
create table if not exists public.ai_usage (
  user_id uuid not null references auth.users(id) on delete cascade,
  kind    text not null check (kind in ('message', 'debrief', 'intro', 'ideas')),
  period  date not null,
  count   int  not null default 0,
  primary key (user_id, kind, period)
);
alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;
grant select on public.ai_usage to authenticated;
grant all on public.ai_usage to service_role;
drop policy if exists "ai_usage_select_own" on public.ai_usage;
create policy "ai_usage_select_own" on public.ai_usage
  for select to authenticated using ((select auth.uid()) = user_id);

-- Counts one request. Returns how many are left afterwards, or -1 when none was left.
create or replace function public.consume_ai_quota(p_kind text)
returns int
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid       uuid := auth.uid();
  guest     boolean := coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false);
  premium   boolean;
  allowance int;
  bucket    date;
  used      int;
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  select p.is_premium into premium from public.profiles p where p.id = uid;
  premium := coalesce(premium, false);
  allowance := case p_kind
    when 'message' then case when premium then 300 when guest then 6 else 30 end
    when 'debrief' then case when premium then 30 when guest then 0 else 1 end
    when 'intro'   then case when premium then 200 when guest then 10 else 40 end
    when 'ideas'   then case when premium then 100 when guest then 5 else 20 end
  end;
  if allowance is null then
    raise exception 'unknown kind';
  end if;
  if allowance = 0 then
    return -1;
  end if;
  -- Guests and the free debrief are counted once and for all, the rest per month.
  bucket := case
    when guest or (p_kind = 'debrief' and not premium) then date '1970-01-01'
    else date_trunc('month', now())::date
  end;
  insert into public.ai_usage as u (user_id, kind, period, count)
  values (uid, p_kind, bucket, 1)
  on conflict (user_id, kind, period) do update set count = u.count + 1 where u.count < allowance
  returning u.count into used;
  if used is null then
    return -1;
  end if;
  return allowance - used;
end;
$$;
revoke execute on function public.consume_ai_quota(text) from public, anon;
grant execute on function public.consume_ai_quota(text) to authenticated;

-- "Delete my account": removes the signed-in user; every table cascades from auth.users.
create or replace function public.delete_own_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;
revoke execute on function public.delete_own_account() from public, anon;
grant execute on function public.delete_own_account() to authenticated;

commit;
