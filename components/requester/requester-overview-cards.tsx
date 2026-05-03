import Link from "next/link";
import { ArrowUpRight, CheckCircle2, Clock3, Layers3, PlusCircle } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { TicketPriorityPill } from "@/components/requester/ticket-priority-pill";
import { TicketStatusPill } from "@/components/requester/ticket-status-pill";
import { Button } from "@/components/ui/button";
import type { RequesterDashboardSummary } from "@/lib/requester/tickets";

type RequesterOverviewCardsProps = {
  summary: RequesterDashboardSummary;
};

function formatRelativeDate(value: string): string {
  return new Date(value).toLocaleString();
}

export function RequesterOverviewCards({ summary }: RequesterOverviewCardsProps) {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <article className="dashboard-kpi-card border-[#24211e] bg-[linear-gradient(145deg,#2d2925_0%,#171513_100%)] text-white shadow-[0_22px_42px_rgba(28,24,21,0.22)]">
          <p className="text-xs uppercase tracking-[0.14em] text-white/60">Total Tickets</p>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-3xl font-semibold text-white">{summary.totalTickets}</p>
            <div className="flex size-10 items-center justify-center rounded-2xl border border-white/10 bg-white/10">
              <Layers3 className="size-5 text-white" aria-hidden="true" />
            </div>
          </div>
        </article>

        <article className="dashboard-kpi-card">
          <p className="text-xs uppercase tracking-[0.14em] text-text-muted">Open Work</p>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-3xl font-semibold text-foreground">{summary.openTickets}</p>
            <Clock3 className="size-5 text-foreground" aria-hidden="true" />
          </div>
        </article>

        <article className="dashboard-kpi-card">
          <p className="text-xs uppercase tracking-[0.14em] text-text-muted">Pending Updates</p>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-3xl font-semibold text-foreground">{summary.pendingTickets}</p>
            <Clock3 className="size-5 text-foreground" aria-hidden="true" />
          </div>
        </article>

        <article className="dashboard-kpi-card">
          <p className="text-xs uppercase tracking-[0.14em] text-text-muted">Resolved / Closed</p>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-3xl font-semibold text-foreground">{summary.resolvedTickets}</p>
            <CheckCircle2 className="size-5 text-status-resolved" aria-hidden="true" />
          </div>
        </article>
      </section>

      <section className="dashboard-data-table">
        <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-lg font-semibold">Recent Ticket Activity</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Track your latest requests and jump back into any conversation.
            </p>
          </div>

          <Button asChild>
            <Link href="/requester/tickets/new">
              <PlusCircle className="size-4" aria-hidden="true" />
              Create Ticket
            </Link>
          </Button>
        </div>

        {summary.recentTickets.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState
              title="No tickets yet"
              description="Create your first ticket to start tracking support updates in one timeline."
              action={
                <Button asChild size="sm">
                  <Link href="/requester/tickets/new">Open Create Ticket</Link>
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="dashboard-table-head">
                <tr>
                  <th className="px-4 py-3 sm:px-6">Ticket</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right sm:px-6">Open</th>
                </tr>
              </thead>
              <tbody>
                {summary.recentTickets.map((ticket) => (
                  <tr key={ticket.id} className="dashboard-table-row">
                    <td className="px-4 py-3 sm:px-6">
                      <p className="font-medium text-foreground">{ticket.subject}</p>
                      <p className="mt-0.5 text-xs text-text-secondary">
                        #{ticket.ticketNumber ?? "-"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <TicketStatusPill status={ticket.status} />
                    </td>
                    <td className="px-4 py-3">
                      <TicketPriorityPill priority={ticket.priority} />
                    </td>
                    <td className="px-4 py-3 text-xs text-text-secondary">
                      {formatRelativeDate(ticket.updatedAt)}
                    </td>
                    <td className="px-4 py-3 text-right sm:px-6">
                      <Button variant="ghost" size="sm" asChild>
                        <Link href={`/requester/tickets/${ticket.id}`}>
                          View
                          <ArrowUpRight className="size-4" aria-hidden="true" />
                        </Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
