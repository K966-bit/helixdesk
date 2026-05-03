alter table public.profiles
  add column if not exists welcome_email_sent_at timestamptz,
  add column if not exists last_credential_delivery_status text,
  add column if not exists last_credential_delivery_error text,
  add column if not exists last_credential_delivery_at timestamptz;
