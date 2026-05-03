-- Phase 3 Consistency Fix: Ensure RLS helper functions are defined before policies use them.

-- 1. Helper: is_admin
-- Checks if a user has the 'admin' role and is active.
create or replace function public.is_admin(user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = user_id
      and p.role = 'admin'
      and p.is_active = true
  );
$$;

-- 2. Helper: is_agent_or_admin
-- Checks if a user has either 'agent' or 'admin' role and is active.
create or replace function public.is_agent_or_admin(user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles p
    where p.id = user_id
      and p.role in ('agent', 'admin')
      and p.is_active = true
  );
$$;

-- 3. Helper: can_access_ticket
-- Defines read access: requester (own), agent (assigned or unassigned queue), admin (all).
create or replace function public.can_access_ticket(ticket_id uuid, user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.tickets t
    where t.id = ticket_id
      and (
        t.requester_id = user_id
        or t.assigned_agent_id = user_id
        or (t.assigned_agent_id is null and public.is_agent_or_admin(user_id))
        or public.is_admin(user_id)
      )
  );
$$;

-- 4. Helper: can_manage_ticket
-- Defines write access: agent (assigned or claiming unassigned), admin (all).
create or replace function public.can_manage_ticket(ticket_id uuid, user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.tickets t
    where t.id = ticket_id
      and (
        t.assigned_agent_id = user_id
        or (t.assigned_agent_id is null and public.is_agent_or_admin(user_id))
        or public.is_admin(user_id)
      )
  );
$$;

-- Grant execution permissions to authenticated users for all helpers.
grant execute on function public.is_admin(uuid) to authenticated;
grant execute on function public.is_agent_or_admin(uuid) to authenticated;
grant execute on function public.can_access_ticket(uuid, uuid) to authenticated;
grant execute on function public.can_manage_ticket(uuid, uuid) to authenticated;

-- Refresh policies that depend on these functions to ensure they are valid.

-- Profiles
drop policy if exists "profiles_select_self_or_admin" on public.profiles;
create policy "profiles_select_self_or_admin"
on public.profiles
for select
to authenticated
using (id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "profiles_update_self_or_admin" on public.profiles;
create policy "profiles_update_self_or_admin"
on public.profiles
for update
to authenticated
using (id = auth.uid() or public.is_admin(auth.uid()))
with check (id = auth.uid() or public.is_admin(auth.uid()));

-- Tickets
drop policy if exists "tickets_select_accessible" on public.tickets;
create policy "tickets_select_accessible"
on public.tickets
for select
to authenticated
using (public.can_access_ticket(id, auth.uid()));

drop policy if exists "tickets_update_assigned_or_admin" on public.tickets;
create policy "tickets_update_assigned_or_admin"
on public.tickets
for update
to authenticated
using (public.can_manage_ticket(id, auth.uid()))
with check (public.can_manage_ticket(id, auth.uid()));

-- Ticket Comments
drop policy if exists "ticket_comments_select_accessible" on public.ticket_comments;
create policy "ticket_comments_select_accessible"
on public.ticket_comments
for select
to authenticated
using (
  public.can_access_ticket(ticket_id, auth.uid())
  and (
    is_internal = false
    or public.is_agent_or_admin(auth.uid())
  )
);

-- Ticket Status History
drop policy if exists "ticket_status_history_select_accessible" on public.ticket_status_history;
create policy "ticket_status_history_select_accessible"
on public.ticket_status_history
for select
to authenticated
using (public.can_access_ticket(ticket_id, auth.uid()));

-- Knowledge Base
drop policy if exists "kb_select_published_or_staff" on public.knowledge_base_articles;
create policy "kb_select_published_or_staff"
on public.knowledge_base_articles
for select
to authenticated
using (is_published = true or public.is_agent_or_admin(auth.uid()));
