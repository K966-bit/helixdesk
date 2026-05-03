import type { TicketPriority } from "@/lib/validations/ticket";
import { cn } from "@/lib/utils";

const priorityMeta: Record<TicketPriority, { label: string; className: string }> = {
  low: {
    label: "Low",
    className: "border-border bg-surface-alt text-text-secondary",
  },
  medium: {
    label: "Medium",
    className: "border-status-open/25 bg-status-open/10 text-status-open",
  },
  high: {
    label: "High",
    className: "border-status-pending/30 bg-status-pending/10 text-status-pending",
  },
  critical: {
    label: "Critical",
    className: "border-status-critical/30 bg-status-critical/10 text-status-critical",
  },
};

type TicketPriorityPillProps = {
  priority: TicketPriority;
  className?: string;
};

export function TicketPriorityPill({ priority, className }: TicketPriorityPillProps) {
  const meta = priorityMeta[priority];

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
