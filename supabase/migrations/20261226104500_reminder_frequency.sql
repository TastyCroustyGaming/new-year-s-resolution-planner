-- How often the reminder goes out, in weeks.
alter table public.profiles
  add column if not exists reminder_every smallint not null default 1 check (reminder_every in (1, 2, 4));

grant update (reminder_every) on public.profiles to authenticated;
