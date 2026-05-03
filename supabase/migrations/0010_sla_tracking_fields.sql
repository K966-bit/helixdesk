-- Phase 4: SLA field enhancements.
-- Add first_response_at to track when the first public response occurred.

alter table public.tickets 
add column if not exists first_response_at timestamptz;

-- Add index for performance on SLA metrics.
create index if not exists tickets_first_response_at_idx 
on public.tickets (first_response_at);

-- Add audit log action for SLA breach detection if needed later.
-- This migration is small but critical for Phase 4 logic.
