import { CalendarPlus2, CircleCheckBig, MessageCircleMore } from "lucide-react";

import type { RequesterTicketTimelineItem } from "@/lib/requester/tickets";

type TicketActivityTimelineProps = {
  items: RequesterTicketTimelineItem[];
};

function formatDate(value: string): string {
  return new Date(value).toLocaleString();
}

export function TicketActivityTimeline({ items }: TicketActivityTimelineProps) {
  return (
    <ol className="space-y-3">
      {items.map((item) => {
        const Icon =
          item.kind === "created"
            ? CalendarPlus2
            : item.kind === "status"
              ? CircleCheckBig
              : MessageCircleMore;

        return (
          <li key={item.id} className="rounded-xl border border-border bg-surface-alt px-4 py-3">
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
