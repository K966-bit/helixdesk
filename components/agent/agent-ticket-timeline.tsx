import { Clock3, MessageSquareMore, Shield } from "lucide-react";

import type { AgentTicketTimelineItem } from "@/lib/agent/tickets";

type AgentTicketTimelineProps = {
  items: AgentTicketTimelineItem[];
};

function formatDate(value: string): string {
  return new Date(value).toLocaleString();
}

export function AgentTicketTimeline({ items }: AgentTicketTimelineProps) {
  return (
    <ol className="space-y-3">
      {items.map((item) => {
        const icon =
          item.kind === "status"
            ? Clock3
            : item.kind === "internal_note"
              ? Shield
              : MessageSquareMore;

        const Icon = icon;

        const toneClass =
          item.kind === "internal_note"
            ? "border-status-pending/30 bg-status-pending/8"
            : item.kind === "public_reply"
              ? "border-status-open/20 bg-status-open/6"
              : "border-border bg-surface-alt";

        return (
          <li key={item.id} className={`rounded-xl border px-4 py-3 ${toneClass}`}>
            <div className="flex items-start gap-3">
              <div className="mt-0.5 rounded-full bg-surface p-1.5 text-primary">
                <Icon className="size-4" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-foreground">{item.title}</p>
                <p className="mt-1 text-sm text-text-secondary">{item.description}</p>
                <p className="mt-2 text-xs text-text-muted">{formatDate(item.createdAt)}</p>
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
