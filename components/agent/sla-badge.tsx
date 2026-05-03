import { AlertTriangle, Clock3 } from "lucide-react";

import { cn } from "@/lib/utils";

type SlaBadgeProps = {
  dueAt: string | null;
  completedAt?: string | null;
  label: string;
  className?: string;
};

function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}m`;
  }

  const hours = Math.floor(minutes / 60);
  const rem = minutes % 60;

  if (rem === 0) {
    return `${hours}h`;
  }

  return `${hours}h ${rem}m`;
}

function getSlaMeta(dueAt: string | null, completedAt?: string | null): {
  state: "none" | "healthy" | "warning" | "breached" | "met";
  text: string;
} {
  if (!dueAt) {
    return {
      state: "none",
      text: "Not set",
    };
  }

  const dueMs = new Date(dueAt).getTime();
  if (Number.isNaN(dueMs)) {
    return {
      state: "none",
      text: "Invalid SLA",
    };
  }

  // If already completed, check if it was met or breached
  if (completedAt) {
    const completedMs = new Date(completedAt).getTime();
    const diffMinutes = Math.floor((dueMs - completedMs) / 60000);

    if (diffMinutes >= 0) {
      return {
        state: "met",
        text: `Met ${formatDuration(diffMinutes)} early`,
      };
    } else {
      return {
        state: "breached",
        text: `Breached by ${formatDuration(Math.abs(diffMinutes))}`,
      };
    }
  }

  const now = Date.now();
  const diffMinutes = Math.floor((dueMs - now) / 60000);

  if (diffMinutes < 0) {
    return {
      state: "breached",
      text: `Breached ${formatDuration(Math.abs(diffMinutes))} ago`,
    };
  }

  if (diffMinutes <= 60) {
    return {
      state: "warning",
      text: `Due in ${formatDuration(diffMinutes)}`,
    };
  }

  return {
    state: "healthy",
    text: `Due in ${formatDuration(diffMinutes)}`,
  };
}

export function SlaBadge({ dueAt, completedAt, label, className }: SlaBadgeProps) {
  const meta = getSlaMeta(dueAt, completedAt);

  const toneClass =
    meta.state === "breached"
      ? "border-status-critical/35 bg-status-critical/10 text-status-critical"
      : meta.state === "warning"
        ? "border-status-pending/35 bg-status-pending/10 text-status-pending"
        : meta.state === "met"
          ? "border-status-resolved/35 bg-status-resolved/10 text-status-resolved"
          : meta.state === "healthy"
            ? "border-status-open/30 bg-status-open/10 text-status-open"
            : "border-border bg-surface-alt text-text-secondary";

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
        toneClass,
        className,
      )}
      title={dueAt ? new Date(dueAt).toLocaleString() : "SLA not set"}
    >
      {meta.state === "breached" ? (
        <AlertTriangle className="size-3.5" aria-hidden="true" />
      ) : (
        <Clock3 className="size-3.5" aria-hidden="true" />
      )}
      {label}: {meta.text}
    </span>
  );
}
