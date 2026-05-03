import Link from "next/link";

import { EmptyState } from "@/components/feedback/empty-state";
import { SlaBadge } from "@/components/agent/sla-badge";
import { TicketPriorityPill } from "@/components/requester/ticket-priority-pill";
import { TicketStatusPill } from "@/components/requester/ticket-status-pill";
import { Button } from "@/components/ui/button";
import type { AgentTicketListItem } from "@/lib/agent/tickets";

type AgentTicketTableProps = {
  tickets: AgentTicketListItem[];
  emptyTitle: string;
  emptyDescription: string;
};

function formatDate(value: string): string {
  return new Date(value).toLocaleString();
}

export function AgentTicketTable({
  tickets,
  emptyTitle,
  emptyDescription,
}: AgentTicketTableProps) {
  if (tickets.length === 0) {
    return (
      <div className="dashboard-panel p-6">
        <EmptyState title={emptyTitle} description={emptyDescription} />
      </div>
    );
  }

  return (
    <section className="dashboard-data-table">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="dashboard-table-head">
            <tr>
              <th className="px-4 py-3 sm:px-6">Ticket</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">SLA</th>
              <th className="px-4 py-3">Requester</th>
              <th className="px-4 py-3">Updated</th>
              <th className="px-4 py-3 text-right sm:px-6">Action</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((ticket) => (
              <tr key={ticket.id} className="dashboard-table-row">
                <td className="px-4 py-3 sm:px-6">
                  <p className="font-medium text-foreground text-safe-wrap">{ticket.subject}</p>
                  <p className="mt-0.5 text-xs text-text-secondary">#{ticket.ticketNumber ?? "-"}</p>
                </td>
                <td className="px-4 py-3">
                  <TicketStatusPill status={ticket.status} />
                </td>
                <td className="px-4 py-3">
                  <TicketPriorityPill priority={ticket.priority} />
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-col gap-1">
                    <SlaBadge dueAt={ticket.firstResponseDueAt} completedAt={ticket.firstResponseAt} label="FR" />
                    <SlaBadge dueAt={ticket.resolutionDueAt} completedAt={ticket.resolvedAt} label="RES" />
                  </div>
                </td>
                <td className="px-4 py-3 text-xs text-text-secondary">
                  {ticket.requesterId.slice(0, 8)}
                </td>
                <td className="px-4 py-3 text-xs text-text-secondary">{formatDate(ticket.updatedAt)}</td>
                <td className="px-4 py-3 text-right sm:px-6">
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/agent/tickets/${ticket.id}`}>Open</Link>
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
