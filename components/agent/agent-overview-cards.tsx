import Link from "next/link";
import { AlertTriangle, ChartLine, Clock3, Ticket, Timer } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { SlaBadge } from "@/components/agent/sla-badge";
import { TicketPriorityPill } from "@/components/requester/ticket-priority-pill";
import { TicketStatusPill } from "@/components/requester/ticket-status-pill";
import { Button } from "@/components/ui/button";
import type { AgentDashboardSummary } from "@/lib/agent/tickets";

type AgentOverviewCardsProps = {
  summary: AgentDashboardSummary;
};

function formatDate(value: string): string {
  return new Date(value).toLocaleString();
}

export function AgentOverviewCards({ summary }: AgentOverviewCardsProps) {
  return (
    <div className="space-y-6">
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <article className="dashboard-kpi-card border-[#24211e] bg-[linear-gradient(145deg,#2d2925_0%,#171513_100%)] text-white shadow-[0_22px_42px_rgba(28,24,21,0.22)]">
          <p className="text-xs uppercase tracking-[0.14em] text-white/60">Assigned</p>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-3xl font-semibold text-white">{summary.totalAssigned}</p>
            <div className="flex size-10 items-center justify-center rounded-2xl border border-white/10 bg-white/10">
              <Ticket className="size-5 text-white" aria-hidden="true" />
            </div>
          </div>
        </article>

        <article className="dashboard-kpi-card">
          <p className="text-xs uppercase tracking-[0.14em] text-text-muted">In Progress</p>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-3xl font-semibold text-foreground">{summary.inProgress}</p>
            <Timer className="size-5 text-foreground" aria-hidden="true" />
          </div>
        </article>

        <article className="dashboard-kpi-card">
          <p className="text-xs uppercase tracking-[0.14em] text-text-muted">Pending</p>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-3xl font-semibold text-foreground">{summary.pending}</p>
            <Clock3 className="size-5 text-foreground" aria-hidden="true" />
          </div>
        </article>

        <article className="dashboard-kpi-card">
          <p className="text-xs uppercase tracking-[0.14em] text-text-muted">Breached SLA</p>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-3xl font-semibold text-foreground">{summary.breached}</p>
            <AlertTriangle className="size-5 text-status-critical" aria-hidden="true" />
          </div>
        </article>

        <article className="dashboard-kpi-card">
          <p className="text-xs uppercase tracking-[0.14em] text-text-muted">Due Soon</p>
          <div className="mt-3 flex items-center justify-between">
            <p className="text-3xl font-semibold text-foreground">{summary.dueSoon}</p>
            <ChartLine className="size-5 text-foreground" aria-hidden="true" />
          </div>
        </article>
      </section>

      <section className="dashboard-data-table">
        <div className="flex flex-col gap-3 border-b border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="text-lg font-semibold">Recently Updated</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Keep active threads moving and focus on SLA-sensitive tickets first.
            </p>
          </div>

          <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link href="/agent/queue">Open Queue</Link>
            </Button>
            <Button asChild>
              <Link href="/agent/tickets">View Assigned</Link>
            </Button>
          </div>
        </div>

        {summary.recentlyUpdated.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState
              title="No active assignments"
              description="Your personal workload is clear. Check the global queue to claim unassigned tickets."
              icon={Ticket}
              action={
                <Button asChild size="sm" variant="outline">
                  <Link href="/agent/queue">Check Global Queue</Link>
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
                  <th className="px-4 py-3">SLA</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right sm:px-6">Open</th>
                </tr>
              </thead>
              <tbody>
                {summary.recentlyUpdated.map((ticket) => (
                  <tr key={ticket.id} className="dashboard-table-row">
                    <td className="px-4 py-3 sm:px-6">
                      <p className="font-medium text-foreground">{ticket.subject}</p>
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
                        <SlaBadge label="FR" dueAt={ticket.firstResponseDueAt} />
                        <SlaBadge label="RES" dueAt={ticket.resolutionDueAt} />
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs text-text-secondary">{formatDate(ticket.updatedAt)}</td>
                    <td className="px-4 py-3 text-right sm:px-6">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/agent/tickets/${ticket.id}`}>Open</Link>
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
