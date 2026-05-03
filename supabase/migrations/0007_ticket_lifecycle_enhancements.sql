alter table public.tickets
  add column if not exists first_response_at timestamptz;

create table if not exists public.ticket_attachments (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets (id) on delete cascade,
  uploaded_by uuid references public.profiles (id) on delete set null,
  file_name text not null,
  storage_path text not null unique,
  content_type text,
  file_size bigint not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  constraint ticket_attachments_file_name_chk check (char_length(trim(file_name)) > 0),
  constraint ticket_attachments_file_size_chk check (file_size >= 0)
);

revoke all on table public.ticket_attachments from anon;
grant select, insert, delete on table public.ticket_attachments to authenticated;

alter table public.ticket_attachments enable row level security;

drop policy if exists "ticket_attachments_select_accessible" on public.ticket_attachments;
create policy "ticket_attachments_select_accessible"
on public.ticket_attachments
for select
to authenticated
using (public.can_access_ticket(ticket_id, auth.uid()));

drop policy if exists "ticket_attachments_insert_accessible" on public.ticket_attachments;
create policy "ticket_attachments_insert_accessible"
on public.ticket_attachments
for insert
to authenticated
with check (
  uploaded_by = auth.uid()
  and public.can_access_ticket(ticket_id, auth.uid())
);

drop policy if exists "ticket_attachments_delete_admin" on public.ticket_attachments;
create policy "ticket_attachments_delete_admin"
on public.ticket_attachments
for delete
to authenticated
using (public.is_admin(auth.uid()));

create index if not exists ticket_attachments_ticket_idx
  on public.ticket_attachments (ticket_id, created_at desc);

insert into storage.buckets (id, name, public)
values ('ticket-attachments', 'ticket-attachments', false)
on conflict (id) do nothing;
