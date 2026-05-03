-- Phase 3: HelixDesk core schema foundation.
-- This migration defines the core data model and structural constraints only.

create extension if not exists "pgcrypto";
create extension if not exists "citext";

do $$
begin
  create type public.app_role as enum ('requester', 'agent', 'admin');
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  create type public.ticket_status as enum (
    'new',
    'open',
    'pending',
    'in_progress',
    'resolved',
    'closed'
  );
exception
  when duplicate_object then null;
end
$$;

do $$
begin
  create type public.ticket_priority as enum ('low', 'medium', 'high', 'critical');
exception
  when duplicate_object then null;
end
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- Profiles store app-level identity/authorization metadata for auth.users.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email citext not null unique,
  full_name text,
  role public.app_role not null default 'requester',
  system_id text,
  is_active boolean not null default true,
  must_reset_password boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint profiles_system_id_length_chk check (
    system_id is null or char_length(system_id) >= 4
  )
);

-- Admin allowlist is an auditable source for bootstrap/admin assignment logic.
create table if not exists public.admin_allowlist (
  id bigint generated always as identity primary key,
  email citext not null unique,
  note text,
  is_active boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.sla_policies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  priority public.ticket_priority not null default 'medium',
  first_response_target_minutes integer not null,
  resolution_target_minutes integer not null,
  is_default boolean not null default false,
  is_active boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint sla_policies_name_chk check (char_length(trim(name)) > 1),
  constraint sla_first_response_positive_chk check (first_response_target_minutes > 0),
  constraint sla_resolution_positive_chk check (resolution_target_minutes > 0)
);

create table if not exists public.knowledge_base_articles (
  id uuid primary key default gen_random_uuid(),
  slug text not null,
  title text not null,
  summary text,
  content text not null,
  tags text[] not null default '{}'::text[],
  is_published boolean not null default false,
  published_at timestamptz,
  author_id uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint kb_slug_format_chk check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  constraint kb_title_length_chk check (char_length(trim(title)) > 3),
  constraint kb_publish_consistency_chk check (
    (is_published = false and published_at is null)
    or (is_published = true and published_at is not null)
  )
);

create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number bigint generated always as identity unique,
  subject text not null,
  description text not null,
  requester_id uuid not null references public.profiles (id) on delete restrict,
  assigned_agent_id uuid references public.profiles (id) on delete set null,
  status public.ticket_status not null default 'new',
  priority public.ticket_priority not null default 'medium',
  category text,
  sla_policy_id uuid references public.sla_policies (id) on delete set null,
  first_response_due_at timestamptz,
  resolution_due_at timestamptz,
  resolved_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint tickets_subject_length_chk check (char_length(trim(subject)) >= 5),
  constraint tickets_description_length_chk check (char_length(trim(description)) >= 10),
  constraint tickets_requester_not_assignee_chk check (
    assigned_agent_id is null or requester_id <> assigned_agent_id
  ),
  constraint tickets_close_after_resolve_chk check (
    closed_at is null or resolved_at is not null
  )
);

create table if not exists public.ticket_comments (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets (id) on delete cascade,
  author_id uuid not null references public.profiles (id) on delete restrict,
  body text not null,
  is_internal boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  constraint ticket_comments_body_chk check (char_length(trim(body)) > 0)
);

create table if not exists public.ticket_status_history (
  id uuid primary key default gen_random_uuid(),
  ticket_id uuid not null references public.tickets (id) on delete cascade,
  from_status public.ticket_status,
  to_status public.ticket_status not null,
  changed_by uuid references public.profiles (id) on delete set null,
  note text,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references public.profiles (id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  metadata jsonb not null default '{}'::jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz not null default timezone('utc', now()),
  constraint audit_logs_action_chk check (char_length(trim(action)) > 0),
  constraint audit_logs_entity_type_chk check (char_length(trim(entity_type)) > 0),
  constraint audit_logs_entity_id_chk check (char_length(trim(entity_id)) > 0)
);

-- Timestamp update triggers for mutable tables.
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_updated_at();

drop trigger if exists admin_allowlist_set_updated_at on public.admin_allowlist;
create trigger admin_allowlist_set_updated_at
before update on public.admin_allowlist
for each row
execute function public.set_updated_at();

drop trigger if exists sla_policies_set_updated_at on public.sla_policies;
create trigger sla_policies_set_updated_at
before update on public.sla_policies
for each row
execute function public.set_updated_at();

drop trigger if exists kb_articles_set_updated_at on public.knowledge_base_articles;
create trigger kb_articles_set_updated_at
before update on public.knowledge_base_articles
for each row
execute function public.set_updated_at();

drop trigger if exists tickets_set_updated_at on public.tickets;
create trigger tickets_set_updated_at
before update on public.tickets
for each row
execute function public.set_updated_at();

drop trigger if exists ticket_comments_set_updated_at on public.ticket_comments;
create trigger ticket_comments_set_updated_at
before update on public.ticket_comments
for each row
execute function public.set_updated_at();

-- Guard privileged profile fields from non-admin self-escalation.
create or replace function public.prevent_profile_privileged_field_updates()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;

  if not exists (
    select 1
    from public.profiles p
    where p.id = auth.uid()
      and p.role = 'admin'
      and p.is_active = true
  ) then
    if new.role is distinct from old.role
      or new.system_id is distinct from old.system_id
      or new.is_active is distinct from old.is_active
      or new.must_reset_password is distinct from old.must_reset_password then
      raise exception 'Only admins can modify privileged profile fields';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists profiles_prevent_privileged_updates on public.profiles;
create trigger profiles_prevent_privileged_updates
before update on public.profiles
for each row
execute function public.prevent_profile_privileged_field_updates();

-- Supporting indexes for common query paths.
create unique index if not exists profiles_system_id_unique_idx
  on public.profiles (system_id)
  where system_id is not null;
create index if not exists profiles_role_idx on public.profiles (role);
create index if not exists profiles_active_idx on public.profiles (is_active);

create index if not exists admin_allowlist_active_idx on public.admin_allowlist (is_active);

create unique index if not exists sla_policies_name_unique_idx on public.sla_policies (lower(name));
create unique index if not exists sla_policies_single_default_idx
  on public.sla_policies (is_default)
  where is_default = true;
create index if not exists sla_policies_active_idx on public.sla_policies (is_active);

create unique index if not exists kb_articles_slug_unique_idx on public.knowledge_base_articles (lower(slug));
create index if not exists kb_articles_published_idx on public.knowledge_base_articles (is_published, published_at);
create index if not exists kb_articles_tags_gin_idx on public.knowledge_base_articles using gin (tags);

create index if not exists tickets_requester_idx on public.tickets (requester_id, created_at desc);
create index if not exists tickets_assigned_agent_idx on public.tickets (assigned_agent_id, status, priority);
create index if not exists tickets_status_priority_idx on public.tickets (status, priority);
create index if not exists tickets_due_idx on public.tickets (first_response_due_at, resolution_due_at);

create index if not exists ticket_comments_ticket_idx on public.ticket_comments (ticket_id, created_at);
create index if not exists ticket_comments_author_idx on public.ticket_comments (author_id, created_at);

create index if not exists ticket_status_history_ticket_idx
  on public.ticket_status_history (ticket_id, created_at desc);

create index if not exists audit_logs_actor_idx on public.audit_logs (actor_id, created_at desc);
create index if not exists audit_logs_entity_idx on public.audit_logs (entity_type, entity_id, created_at desc);
-- RLS Helper Functions Bootstrap
-- These are defined early so that subsequent migrations and policies can rely on them.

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
        or (t.assigned_agent_id is null and public.is_agent_or_admin(user_id))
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
        or (t.assigned_agent_id is null and public.is_agent_or_admin(user_id))
        or public.is_admin(user_id)
      )
  );
$$;

grant execute on function public.is_admin(uuid) to authenticated;
grant execute on function public.is_agent_or_admin(uuid) to authenticated;
grant execute on function public.can_access_ticket(uuid, uuid) to authenticated;
grant execute on function public.can_manage_ticket(uuid, uuid) to authenticated;
