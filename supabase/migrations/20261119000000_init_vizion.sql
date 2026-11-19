-- Vizion — initial schema
-- Tables: profiles, resolutions, ai_chat_messages, future_notes
-- Every table is created together with its grants and RLS policies in one transaction.

begin;

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Shared: updated_at maintenance
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id                       uuid primary key references auth.users(id) on delete cascade,
  email                    text not null,
  full_name                text,
  avatar_url               text,
  is_premium               boolean not null default false,
  stripe_customer_id       text unique,
  preferred_language       text not null default 'fr'
                             check (preferred_language in ('fr', 'en', 'de')),
  custom_banner_text       text default 'Ne perdez pas de vue vos rêves'
                             check (char_length(custom_banner_text) <= 200),
  color_rules              jsonb not null
                             default '{"1": "#F9E4E4", "2": "#E1EFF7", "3": "#E3EFE8", "4": "#FAF0DC"}'::jsonb
                             check (jsonb_typeof(color_rules) = 'object'),
  email_reminders_enabled  boolean not null default true,
  created_at               timestamptz not null default now(),
  updated_at               timestamptz not null default now()
);

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

-- Rows are created by the handle_new_user trigger, never by the client.
-- Billing fields (is_premium, stripe_customer_id) and email are server-managed
-- (service_role / Stripe webhook), so they are excluded from the client UPDATE grant.
revoke all on public.profiles from anon, authenticated;
grant select, delete on public.profiles to authenticated;
grant update (full_name, avatar_url, preferred_language, custom_banner_text,
              color_rules, email_reminders_enabled)
  on public.profiles to authenticated;
grant all on public.profiles to service_role;

create policy "profiles_select_own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "profiles_delete_own" on public.profiles
  for delete to authenticated using ((select auth.uid()) = id);

-- ---------------------------------------------------------------------------
-- resolutions (levels 1-3 = resolutions, level 4 = spontaneous task)
-- ---------------------------------------------------------------------------
create table public.resolutions (
  id                  uuid primary key default gen_random_uuid(),
  user_id             uuid not null references public.profiles(id) on delete cascade,
  title               text not null check (char_length(title) between 1 and 200),
  initial_prompt      text check (char_length(initial_prompt) <= 2000),
  specific_goals      text check (char_length(specific_goals) <= 5000),
  importance          int  not null check (importance between 1 and 4),
  color               text not null default '#E3EFE8'
                        check (color ~ '^#[0-9A-Fa-f]{6}$'),
  timeframe           text check (timeframe in ('1_month', '3_months', '6_months', '1_year')),
  end_date            date,
  tracking_frequency  text not null default 'weekly'
                        check (tracking_frequency in ('weekly', 'biweekly', 'monthly')),
  last_checkin_at     timestamptz,
  canvas_x            double precision not null default 100,
  canvas_y            double precision not null default 100,
  is_completed        boolean not null default false,
  created_at          timestamptz not null default now(),
  updated_at          timestamptz not null default now(),
  -- Lets child tables enforce that a row's user owns its parent resolution.
  unique (id, user_id)
);

create index resolutions_user_id_idx on public.resolutions (user_id);
create index resolutions_end_date_idx on public.resolutions (end_date)
  where end_date is not null and is_completed = false;

create trigger resolutions_set_updated_at
  before update on public.resolutions
  for each row execute function public.set_updated_at();

alter table public.resolutions enable row level security;

-- last_checkin_at backs the anti-spam cooldown, so only the server may write it.
revoke all on public.resolutions from anon, authenticated;
grant select, delete on public.resolutions to authenticated;
grant insert (user_id, title, initial_prompt, specific_goals, importance, color,
              timeframe, end_date, tracking_frequency, canvas_x, canvas_y, is_completed)
  on public.resolutions to authenticated;
grant update (title, initial_prompt, specific_goals, importance, color, timeframe,
              end_date, tracking_frequency, canvas_x, canvas_y, is_completed)
  on public.resolutions to authenticated;
grant all on public.resolutions to service_role;

create policy "resolutions_select_own" on public.resolutions
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "resolutions_insert_own" on public.resolutions
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "resolutions_update_own" on public.resolutions
  for update to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "resolutions_delete_own" on public.resolutions
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- ai_chat_messages
-- ---------------------------------------------------------------------------
create table public.ai_chat_messages (
  id                  uuid primary key default gen_random_uuid(),
  resolution_id       uuid not null,
  user_id             uuid not null references public.profiles(id) on delete cascade,
  role                text not null check (role in ('assistant', 'user')),
  content             text not null check (char_length(content) <= 20000),
  is_blurred_preview  boolean not null default false,
  created_at          timestamptz not null default now(),
  -- Composite FK: a message can only attach to a resolution owned by the same user.
  foreign key (resolution_id, user_id)
    references public.resolutions (id, user_id) on delete cascade
);

create index ai_chat_messages_resolution_id_created_at_idx
  on public.ai_chat_messages (resolution_id, created_at);
create index ai_chat_messages_user_id_idx on public.ai_chat_messages (user_id);

alter table public.ai_chat_messages enable row level security;

-- Clients may only write their own 'user' turns. Assistant replies and the
-- paywall flag are written by the server (service_role) after generation.
revoke all on public.ai_chat_messages from anon, authenticated;
grant select, delete on public.ai_chat_messages to authenticated;
grant insert (resolution_id, user_id, role, content)
  on public.ai_chat_messages to authenticated;
grant all on public.ai_chat_messages to service_role;

create policy "ai_chat_messages_select_own" on public.ai_chat_messages
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "ai_chat_messages_insert_own" on public.ai_chat_messages
  for insert to authenticated
  with check ((select auth.uid()) = user_id and role = 'user');
create policy "ai_chat_messages_delete_own" on public.ai_chat_messages
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- future_notes (time capsule)
-- ---------------------------------------------------------------------------
create table public.future_notes (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  content      text not null check (char_length(content) <= 10000),
  unlock_date  date not null,
  is_unlocked  boolean not null default false,
  created_at   timestamptz not null default now()
);

create index future_notes_user_id_idx on public.future_notes (user_id);
create index future_notes_unlock_date_idx on public.future_notes (unlock_date)
  where is_unlocked = false;

alter table public.future_notes enable row level security;

-- is_unlocked is flipped by a scheduled server job once unlock_date passes.
revoke all on public.future_notes from anon, authenticated;
grant select, delete on public.future_notes to authenticated;
grant insert (user_id, content, unlock_date) on public.future_notes to authenticated;
grant update (content, unlock_date) on public.future_notes to authenticated;
grant all on public.future_notes to service_role;

create policy "future_notes_select_own" on public.future_notes
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "future_notes_insert_own" on public.future_notes
  for insert to authenticated
  with check ((select auth.uid()) = user_id and unlock_date > current_date);
create policy "future_notes_update_own" on public.future_notes
  for update to authenticated
  using ((select auth.uid()) = user_id and is_unlocked = false)
  with check ((select auth.uid()) = user_id and unlock_date > current_date);
create policy "future_notes_delete_own" on public.future_notes
  for delete to authenticated using ((select auth.uid()) = user_id);

-- ---------------------------------------------------------------------------
-- Auto-create profile on signup (email/password or Google OAuth)
-- ---------------------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  lang text  := meta ->> 'preferred_language';
begin
  insert into public.profiles (id, email, full_name, avatar_url, preferred_language)
  values (
    new.id,
    coalesce(new.email, ''),
    coalesce(meta ->> 'full_name', meta ->> 'name'),
    coalesce(meta ->> 'avatar_url', meta ->> 'picture'),
    case when lang in ('fr', 'en', 'de') then lang else 'fr' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Keep profiles.email in sync when the auth email changes.
create or replace function public.handle_user_email_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.profiles set email = coalesce(new.email, '') where id = new.id;
  return new;
end;
$$;

revoke execute on function public.handle_user_email_change() from public, anon, authenticated;

drop trigger if exists on_auth_user_email_changed on auth.users;
create trigger on_auth_user_email_changed
  after update of email on auth.users
  for each row when (old.email is distinct from new.email)
  execute function public.handle_user_email_change();

commit;
