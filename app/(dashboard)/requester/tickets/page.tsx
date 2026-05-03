import Link from "next/link";
import { Filter, PlusCircle, Search } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { TicketPriorityPill } from "@/components/requester/ticket-priority-pill";
import { TicketStatusPill } from "@/components/requester/ticket-status-pill";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/guards";
import { listRequesterTickets } from "@/lib/requester/tickets";
import { requesterTicketFilterSchema } from "@/lib/validations/ticket";
import { cn } from "@/lib/utils";

type RequesterTicketsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

const filterOptions = [
  { label: "All", value: "all" },
  { label: "New", value: "new" },
  { label: "Open", value: "open" },
  { label: "Pending", value: "pending" },
  { label: "In Progress", value: "in_progress" },
  { label: "Resolved", value: "resolved" },
  { label: "Closed", value: "closed" },
] as const;

function toSingleValue(value: string | string[] | undefined): string | undefined {
  if (!value) {
    return undefined;
  }

  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

function formatDate(value: string): string {
  return new Date(value).toLocaleString();
}

function statusFilterHref(status: string): string {
  if (status === "all") {
    return "/requester/tickets";
  }

  return `/requester/tickets?status=${status}`;
}

export default async function RequesterTicketsPage({ searchParams }: RequesterTicketsPageProps) {
  const profile = await requireRole("requester");
  const params = await searchParams;

  const parsedFilters = requesterTicketFilterSchema.safeParse({
    status: toSingleValue(params.status),
  });

  const statusFilter = parsedFilters.success ? parsedFilters.data.status : "all";
  const tickets = await listRequesterTickets(profile.id, {
    status: statusFilter,
  });

  return (
    <div className="space-y-6">
      <section className="surface-card p-6 sm:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-text-muted">Requester Workspace</p>
            <h2 className="mt-2 text-2xl font-semibold">My Tickets</h2>
            <p className="mt-2 max-w-3xl text-sm text-text-secondary">
              Browse your requests, monitor response status, and open each ticket thread for updates.
            </p>
          </div>

          <Button asChild>
            <Link href="/requester/tickets/new">
              <PlusCircle className="size-4" aria-hidden="true" />
              Create Ticket
            </Link>
          </Button>
        </div>

        <div className="dashboard-filter-bar mt-5 p-3.5">
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-text-muted">
            <Filter className="size-3.5" aria-hidden="true" />
            Status Filter
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {filterOptions.map((option) => {
              const isActive = statusFilter === option.value;

              return (
                <Link
                  key={option.value}
                  href={statusFilterHref(option.value)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                    isActive
                      ? "border-primary/35 bg-primary/10 text-primary shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]"
                      : "border-white/80 bg-white/82 text-text-secondary hover:border-primary/30 hover:text-primary",
                  )}
                >
                  {option.label}
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="dashboard-data-table">
        {tickets.length === 0 ? (
          <div className="p-5 sm:p-6">
            <EmptyState
              title="No tickets found"
              description={
                statusFilter === "all"
                  ? "Create your first support request to begin tracking updates."
                  : "No tickets match this status filter right now."
              }
              icon={Search}
              action={
                <Button asChild size="sm">
                  <Link href="/requester/tickets/new">Create Ticket</Link>
                </Button>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="dashboard-table-head">
                <tr>
                  <th className="px-4 py-3 sm:px-6">Subject</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Updated</th>
                  <th className="px-4 py-3 text-right sm:px-6">Details</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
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
                    <td className="px-4 py-3 text-xs text-text-secondary">
                      {ticket.category ?? "-"}
                    </td>
                    <td className="px-4 py-3 text-xs text-text-secondary">
                      {formatDate(ticket.updatedAt)}
                    </td>
                    <td className="px-4 py-3 text-right sm:px-6">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/requester/tickets/${ticket.id}`}>Open</Link>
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
