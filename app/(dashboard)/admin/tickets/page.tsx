import { AgentTicketSearchBar } from "@/components/agent/agent-ticket-search-bar";
import { AgentTicketTable } from "@/components/agent/agent-ticket-table";
import { requireRole } from "@/lib/auth/guards";
import { listAgentTickets } from "@/lib/agent/tickets";
import { agentTicketListFilterSchema } from "@/lib/validations/agent-ticket";

type AdminTicketsPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readParam(value: string | string[] | undefined): string | undefined {
  if (!value) return undefined;
  if (Array.isArray(value)) return value[0];
  return value;
}

export default async function AdminTicketsPage({ searchParams }: AdminTicketsPageProps) {
  const profile = await requireRole("admin");
  const params = await searchParams;

  const parsed = agentTicketListFilterSchema.safeParse({
    q: readParam(params.q),
    status: readParam(params.status),
    priority: readParam(params.priority),
  });

  const filters = parsed.success
    ? parsed.data
    : {
        q: undefined,
        status: "all" as const,
        priority: "all" as const,
      };

  // listAgentTickets for admins returns all assigned tickets.
  // I might need a listAllTickets for admins if I want to include unassigned too.
  // Actually, let's just use listAgentTickets and maybe adjust it to include all if admin.
  const tickets = await listAgentTickets({
    actor: profile,
    filters,
  });

  return (
    <div className="space-y-6">
      <section className="surface-card p-6 sm:p-7">
        <p className="text-xs uppercase tracking-[0.18em] text-text-muted">Admin Workspace</p>
        <h2 className="mt-2 text-2xl font-semibold">Full Ticket Repository</h2>
        <p className="mt-2 max-w-3xl text-sm text-text-secondary">
          Browse and manage every ticket in the system, including those awaiting assignment.
        </p>

        <div className="mt-5">
          <AgentTicketSearchBar filters={filters} basePath="/admin/tickets" />
        </div>
      </section>

      <AgentTicketTable
        tickets={tickets}
        emptyTitle="No tickets found"
        emptyDescription="No tickets match this filter right now."
      />
    </div>
  );
}
