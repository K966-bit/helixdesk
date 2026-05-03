import Link from "next/link";
import { ExternalLink, MessageSquare } from "lucide-react";
import { TicketPriorityPill } from "@/components/requester/ticket-priority-pill";
import { TicketStatusPill } from "@/components/requester/ticket-status-pill";
import { Button } from "@/components/ui/button";
import { TicketAssignmentControl } from "./ticket-assignment-control";
import type { AdminDashboardTicket } from "@/lib/api/admin";

type AdminTicketTableProps = {
  tickets: AdminDashboardTicket[];
  agents: { id: string; fullName: string | null; email: string }[];
};

function formatDate(value: string): string {
  const date = new Date(value);
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

export function AdminTicketTable({ tickets, agents }: AdminTicketTableProps) {
  if (tickets.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center">
        <p className="text-sm font-medium text-text-secondary">No tickets available</p>
        <p className="mt-1 text-xs text-text-muted">New requests will appear here as they arrive.</p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-sm">
        <thead className="dashboard-table-head">
          <tr>
            <th className="px-4 py-3 sm:px-6">Subject</th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3">Priority</th>
            <th className="px-4 py-3 min-w-[220px]">Assignment</th>
            <th className="px-4 py-3">Created</th>
            <th className="px-4 py-3 text-right sm:px-6">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-stone-100">
          {tickets.map((ticket) => (
            <tr key={ticket.id} className="dashboard-table-row group transition-colors hover:bg-stone-50/50">
              <td className="px-4 py-4 sm:px-6">
                <div className="flex flex-col">
                  <span className="font-semibold text-slate-900 tracking-tight leading-none truncate max-w-[280px]">
                    {ticket.subject}
                  </span>
                  <span className="mt-1.5 text-[10px] font-bold tracking-widest text-slate-400 uppercase">
                    HD-{ticket.ticket_number}
                  </span>
                </div>
              </td>
              <td className="px-4 py-4">
                <TicketStatusPill status={ticket.status as any} />
              </td>
              <td className="px-4 py-4">
                <TicketPriorityPill priority={ticket.priority as any} />
              </td>
              <td className="px-4 py-4">
                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <TicketAssignmentControl
                      ticketId={ticket.id}
                      currentAgentId={ticket.assigned_agent_id}
                      agents={agents}
                    />
                  </div>
                  {ticket.assigned_agent_id && (
                    <Button size="sm" variant="ghost" className="h-9 w-9 p-0 text-slate-400 hover:text-slate-600 hover:bg-white shadow-none" asChild>
                      <Link href={`/admin/tickets/${ticket.id}#comments`} title="Message Agent">
                        <MessageSquare className="size-4" />
                      </Link>
                    </Button>
                  )}
                </div>
              </td>
              <td className="px-4 py-4 text-[11px] font-medium text-slate-500 whitespace-nowrap">
                {formatDate(ticket.created_at)}
              </td>
              <td className="px-4 py-4 text-right sm:px-6">
                <div className="flex items-center justify-end gap-2">
                  <Button size="sm" variant="ghost" className="h-8 w-8 p-0 hover:bg-white hover:shadow-sm transition-all" asChild>
                    <Link href={`/admin/tickets/${ticket.id}`} title="View Details">
                      <ExternalLink className="size-4 text-slate-400 group-hover:text-slate-600" />
                    </Link>
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
