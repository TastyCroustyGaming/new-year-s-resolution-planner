-- Weekly e-mail reminder. Off until the person turns it on (email_reminders_enabled).
alter table public.profiles
  add column if not exists reminder_day smallint not null default 1 check (reminder_day between 0 and 6),
  add column if not exists reminder_lang text not null default 'fr' check (reminder_lang in ('fr', 'en', 'de', 'it', 'es')),
  add column if not exists reminders_consent_at timestamptz,
  -- Written by the server only, to never send twice in the same week.
  add column if not exists last_reminder_at timestamptz;

grant update (reminder_day, reminder_lang, reminders_consent_at) on public.profiles to authenticated;

create index if not exists profiles_reminders_idx on public.profiles (last_reminder_at) where email_reminders_enabled;
