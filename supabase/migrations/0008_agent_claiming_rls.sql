-- Phase 3: Update RLS to allow agents to see and claim unassigned tickets.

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

drop policy if exists "tickets_select_accessible" on public.tickets;
create policy "tickets_select_accessible"
on public.tickets
for select
to authenticated
using (
  requester_id = auth.uid()
  or assigned_agent_id = auth.uid()
  or (assigned_agent_id is null and public.is_agent_or_admin(auth.uid()))
  or public.is_admin(auth.uid())
);
