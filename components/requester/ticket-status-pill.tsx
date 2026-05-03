import type { TicketStatus } from "@/lib/validations/ticket";
import { cn } from "@/lib/utils";

const statusMeta: Record<TicketStatus, { label: string; className: string }> = {
  new: {
    label: "New",
    className: "border-status-open/30 bg-status-open/10 text-status-open",
  },
  open: {
    label: "Open",
    className: "border-status-open/30 bg-status-open/10 text-status-open",
  },
  pending: {
    label: "Pending",
    className: "border-status-pending/30 bg-status-pending/10 text-status-pending",
  },
  in_progress: {
    label: "In Progress",
    className: "border-status-progress/30 bg-status-progress/10 text-status-progress",
  },
  resolved: {
    label: "Resolved",
    className: "border-status-resolved/30 bg-status-resolved/10 text-status-resolved",
  },
  closed: {
    label: "Closed",
    className: "border-border bg-surface-alt text-text-secondary",
  },
};

type TicketStatusPillProps = {
  status: TicketStatus;
  className?: string;
};

export function TicketStatusPill({ status, className }: TicketStatusPillProps) {
  const meta = statusMeta[status];

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
        meta.className,
        className,
      )}
    >
      {meta.label}
    </span>
  );
}
