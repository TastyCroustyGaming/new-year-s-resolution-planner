-- Guide messages: 10 a month with a free account (was 30), 150 with Premium (was 300). 3 without an account (was 6).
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
    when 'message' then case when premium then 150 when guest then 3 else 10 end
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
