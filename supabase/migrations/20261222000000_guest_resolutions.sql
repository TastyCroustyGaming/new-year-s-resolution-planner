-- Columns and permissions the app already relies on. Safe to run more than once.
alter table public.resolutions add column if not exists has_custom_color boolean not null default false;
alter table public.resolutions add column if not exists is_debriefed boolean not null default false;

grant insert (id, has_custom_color, is_debriefed) on public.resolutions to authenticated;
grant update (has_custom_color, is_debriefed) on public.resolutions to authenticated;
grant insert (id) on public.future_notes to authenticated;
