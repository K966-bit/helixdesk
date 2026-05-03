-- Phase 3 seed: bootstrap admin allowlist.
-- Keep this list short and controlled; add further admins through secured admin workflows.

insert into public.admin_allowlist (email, note, is_active)
values (
  'korircare@gmail.com',
  'Bootstrap admin account seeded from migration',
  true
)
on conflict (email)
do update
set
  is_active = true,
  note = excluded.note,
  updated_at = timezone('utc', now());

-- Promote existing profile rows that match active allowlisted emails.
-- This aligns profile role state with admin bootstrap policy.
update public.profiles p
set
  role = 'admin',
  is_active = true,
  must_reset_password = false,
  updated_at = timezone('utc', now())
from public.admin_allowlist a
where a.is_active = true
  and p.email = a.email
  and (
    p.role <> 'admin'
    or p.is_active = false
    or p.must_reset_password = true
  );