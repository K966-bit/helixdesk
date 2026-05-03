-- Phase 4: user-level dashboard preferences for profile-driven workspace personalization.

create table if not exists public.user_preferences (
  profile_id uuid primary key references public.profiles (id) on delete cascade,
  time_zone text not null default 'UTC',
  use_24_hour_time boolean not null default false,
  compact_mode boolean not null default false,
  show_search_hints boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint user_preferences_time_zone_chk check (char_length(trim(time_zone)) > 0)
);

drop trigger if exists user_preferences_set_updated_at on public.user_preferences;
create trigger user_preferences_set_updated_at
before update on public.user_preferences
for each row
execute function public.set_updated_at();

revoke all on table public.user_preferences from anon;
grant select, insert, update, delete on table public.user_preferences to authenticated;

alter table public.user_preferences enable row level security;

drop policy if exists "user_preferences_select_self_or_admin" on public.user_preferences;
create policy "user_preferences_select_self_or_admin"
on public.user_preferences
for select
to authenticated
using (profile_id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "user_preferences_insert_self_or_admin" on public.user_preferences;
create policy "user_preferences_insert_self_or_admin"
on public.user_preferences
for insert
to authenticated
with check (profile_id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "user_preferences_update_self_or_admin" on public.user_preferences;
create policy "user_preferences_update_self_or_admin"
on public.user_preferences
for update
to authenticated
using (profile_id = auth.uid() or public.is_admin(auth.uid()))
with check (profile_id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "user_preferences_delete_self_or_admin" on public.user_preferences;
create policy "user_preferences_delete_self_or_admin"
on public.user_preferences
for delete
to authenticated
using (profile_id = auth.uid() or public.is_admin(auth.uid()));
