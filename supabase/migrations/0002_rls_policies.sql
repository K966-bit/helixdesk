-- Phase 3: RLS and authorization boundaries.
-- Policies are data-layer enforced and do not rely on UI behavior.

-- Helper functions keep policies readable and consistent.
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
        or public.is_admin(user_id)
      )
  );
$$;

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
        or public.is_admin(user_id)
      )
  );
$$;

grant execute on function public.is_admin(uuid) to authenticated;
grant execute on function public.is_agent_or_admin(uuid) to authenticated;
grant execute on function public.can_access_ticket(uuid, uuid) to authenticated;
grant execute on function public.can_manage_ticket(uuid, uuid) to authenticated;

-- Table grants (RLS still applies after grants).
revoke all on table public.profiles from anon;
revoke all on table public.admin_allowlist from anon;
revoke all on table public.sla_policies from anon;
revoke all on table public.knowledge_base_articles from anon;
revoke all on table public.tickets from anon;
revoke all on table public.ticket_comments from anon;
revoke all on table public.ticket_status_history from anon;
revoke all on table public.audit_logs from anon;

grant select, insert, update, delete on table public.profiles to authenticated;
grant select, insert, update, delete on table public.admin_allowlist to authenticated;
grant select, insert, update, delete on table public.sla_policies to authenticated;
grant select, insert, update, delete on table public.knowledge_base_articles to authenticated;
grant select, insert, update, delete on table public.tickets to authenticated;
grant select, insert, update, delete on table public.ticket_comments to authenticated;
grant select, insert, delete on table public.ticket_status_history to authenticated;
grant select, insert on table public.audit_logs to authenticated;

grant usage, select on sequence public.admin_allowlist_id_seq to authenticated;
grant usage, select on sequence public.tickets_ticket_number_seq to authenticated;
grant usage, select on sequence public.audit_logs_id_seq to authenticated;

alter table public.profiles enable row level security;
alter table public.admin_allowlist enable row level security;
alter table public.sla_policies enable row level security;
alter table public.knowledge_base_articles enable row level security;
alter table public.tickets enable row level security;
alter table public.ticket_comments enable row level security;
alter table public.ticket_status_history enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles
-- Requesters/agents/admins can read themselves; admins can read/manage all.
drop policy if exists "profiles_select_self_or_admin" on public.profiles;
create policy "profiles_select_self_or_admin"
on public.profiles
for select
to authenticated
using (id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "profiles_insert_self_requester" on public.profiles;
create policy "profiles_insert_self_requester"
on public.profiles
for insert
to authenticated
with check (
  id = auth.uid()
  and role = 'requester'
  and system_id is null
  and is_active = true
  and must_reset_password = false
);

drop policy if exists "profiles_insert_admin" on public.profiles;
create policy "profiles_insert_admin"
on public.profiles
for insert
to authenticated
with check (public.is_admin(auth.uid()));

drop policy if exists "profiles_update_self_or_admin" on public.profiles;
create policy "profiles_update_self_or_admin"
on public.profiles
for update
to authenticated
using (id = auth.uid() or public.is_admin(auth.uid()))
with check (id = auth.uid() or public.is_admin(auth.uid()));

drop policy if exists "profiles_delete_admin" on public.profiles;
create policy "profiles_delete_admin"
on public.profiles
for delete
to authenticated
using (public.is_admin(auth.uid()));

-- Admin allowlist (admin-only management)
drop policy if exists "admin_allowlist_select_admin" on public.admin_allowlist;
create policy "admin_allowlist_select_admin"
on public.admin_allowlist
for select
to authenticated
using (public.is_admin(auth.uid()));

drop policy if exists "admin_allowlist_insert_admin" on public.admin_allowlist;
create policy "admin_allowlist_insert_admin"
on public.admin_allowlist
for insert
to authenticated
with check (public.is_admin(auth.uid()));

drop policy if exists "admin_allowlist_update_admin" on public.admin_allowlist;
create policy "admin_allowlist_update_admin"
on public.admin_allowlist
for update
to authenticated
using (public.is_admin(auth.uid()))
with check (public.is_admin(auth.uid()));

drop policy if exists "admin_allowlist_delete_admin" on public.admin_allowlist;
create policy "admin_allowlist_delete_admin"
on public.admin_allowlist
for delete
to authenticated
using (public.is_admin(auth.uid()));

-- SLA policies
-- Authenticated users can read active SLA definitions; admins manage lifecycle.
drop policy if exists "sla_policies_select_authenticated" on public.sla_policies;
create policy "sla_policies_select_authenticated"
on public.sla_policies
for select
to authenticated
using (true);

drop policy if exists "sla_policies_insert_admin" on public.sla_policies;
create policy "sla_policies_insert_admin"
on public.sla_policies
for insert
to authenticated
with check (public.is_admin(auth.uid()));

drop policy if exists "sla_policies_update_admin" on public.sla_policies;
create policy "sla_policies_update_admin"
on public.sla_policies
for update
to authenticated
using (public.is_admin(auth.uid()))
with check (public.is_admin(auth.uid()));

drop policy if exists "sla_policies_delete_admin" on public.sla_policies;
create policy "sla_policies_delete_admin"
on public.sla_policies
for delete
to authenticated
using (public.is_admin(auth.uid()));

-- Knowledge base articles
-- Requesters see published content; agents/admins can also view draft content.
drop policy if exists "kb_select_published_or_staff" on public.knowledge_base_articles;
create policy "kb_select_published_or_staff"
on public.knowledge_base_articles
for select
to authenticated
using (is_published = true or public.is_agent_or_admin(auth.uid()));

drop policy if exists "kb_insert_admin" on public.knowledge_base_articles;
create policy "kb_insert_admin"
on public.knowledge_base_articles
for insert
to authenticated
with check (public.is_admin(auth.uid()));

drop policy if exists "kb_update_admin" on public.knowledge_base_articles;
create policy "kb_update_admin"
on public.knowledge_base_articles
for update
to authenticated
using (public.is_admin(auth.uid()))
with check (public.is_admin(auth.uid()));

drop policy if exists "kb_delete_admin" on public.knowledge_base_articles;
create policy "kb_delete_admin"
on public.knowledge_base_articles
for delete
to authenticated
using (public.is_admin(auth.uid()));

-- Tickets
-- Requesters: own tickets. Agents: assigned tickets only. Admins: all tickets.
drop policy if exists "tickets_select_accessible" on public.tickets;
create policy "tickets_select_accessible"
on public.tickets
for select
to authenticated
using (
  requester_id = auth.uid()
  or assigned_agent_id = auth.uid()
  or public.is_admin(auth.uid())
);

drop policy if exists "tickets_insert_requester_or_admin" on public.tickets;
create policy "tickets_insert_requester_or_admin"
on public.tickets
for insert
to authenticated
with check (
  (
    requester_id = auth.uid()
    and exists (
      select 1
      from public.profiles p
      where p.id = auth.uid()
        and p.role = 'requester'
        and p.is_active = true
    )
  )
  or public.is_admin(auth.uid())
);

drop policy if exists "tickets_update_assigned_or_admin" on public.tickets;
create policy "tickets_update_assigned_or_admin"
on public.tickets
for update
to authenticated
using (public.can_manage_ticket(id, auth.uid()))
with check (public.can_manage_ticket(id, auth.uid()));

drop policy if exists "tickets_delete_admin" on public.tickets;
create policy "tickets_delete_admin"
on public.tickets
for delete
to authenticated
using (public.is_admin(auth.uid()));

-- Ticket comments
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

drop policy if exists "ticket_comments_insert_accessible" on public.ticket_comments;
create policy "ticket_comments_insert_accessible"
on public.ticket_comments
for insert
to authenticated
with check (
  author_id = auth.uid()
  and public.can_access_ticket(ticket_id, auth.uid())
  and (
    is_internal = false
    or public.is_agent_or_admin(auth.uid())
  )
);

drop policy if exists "ticket_comments_update_admin" on public.ticket_comments;
create policy "ticket_comments_update_admin"
on public.ticket_comments
for update
to authenticated
using (public.is_admin(auth.uid()))
with check (public.is_admin(auth.uid()));

drop policy if exists "ticket_comments_delete_admin" on public.ticket_comments;
create policy "ticket_comments_delete_admin"
on public.ticket_comments
for delete
to authenticated
using (public.is_admin(auth.uid()));

-- Ticket status history
drop policy if exists "ticket_status_history_select_accessible" on public.ticket_status_history;
create policy "ticket_status_history_select_accessible"
on public.ticket_status_history
for select
to authenticated
using (public.can_access_ticket(ticket_id, auth.uid()));

drop policy if exists "ticket_status_history_insert_manageable" on public.ticket_status_history;
create policy "ticket_status_history_insert_manageable"
on public.ticket_status_history
for insert
to authenticated
with check (
  public.can_manage_ticket(ticket_id, auth.uid())
  and (
    changed_by is null
    or changed_by = auth.uid()
    or public.is_admin(auth.uid())
  )
);

drop policy if exists "ticket_status_history_delete_admin" on public.ticket_status_history;
create policy "ticket_status_history_delete_admin"
on public.ticket_status_history
for delete
to authenticated
using (public.is_admin(auth.uid()));

-- Audit logs
-- Admins read all audit logs. Staff may append logs; admins can append on behalf of others.
drop policy if exists "audit_logs_select_admin" on public.audit_logs;
create policy "audit_logs_select_admin"
on public.audit_logs
for select
to authenticated
using (public.is_admin(auth.uid()));

drop policy if exists "audit_logs_insert_staff" on public.audit_logs;
create policy "audit_logs_insert_staff"
on public.audit_logs
for insert
to authenticated
with check (
  public.is_admin(auth.uid())
  or (
    public.is_agent_or_admin(auth.uid())
    and (
      actor_id is null
      or actor_id = auth.uid()
    )
  )
);