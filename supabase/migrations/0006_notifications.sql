create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles (id) on delete cascade,
  actor_id uuid references public.profiles (id) on delete set null,
  type text not null,
  title text not null,
  body text,
  href text,
  entity_type text,
  entity_id text,
  is_read boolean not null default false,
  read_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  constraint notifications_type_chk check (char_length(trim(type)) > 0),
  constraint notifications_title_chk check (char_length(trim(title)) > 0),
  constraint notifications_href_chk check (href is null or href like '/%'),
  constraint notifications_read_consistency_chk check (
    (is_read = false and read_at is null)
    or is_read = true
  )
);

revoke all on table public.notifications from anon;
grant select, update on table public.notifications to authenticated;

alter table public.notifications enable row level security;

drop policy if exists "notifications_select_recipient" on public.notifications;
create policy "notifications_select_recipient"
on public.notifications
for select
to authenticated
using (recipient_id = auth.uid());

drop policy if exists "notifications_update_recipient" on public.notifications;
create policy "notifications_update_recipient"
on public.notifications
for update
to authenticated
using (recipient_id = auth.uid())
with check (recipient_id = auth.uid());

create index if not exists notifications_recipient_created_idx
  on public.notifications (recipient_id, created_at desc);

create index if not exists notifications_recipient_unread_idx
  on public.notifications (recipient_id, is_read, created_at desc);
