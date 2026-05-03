import { AgentTicketSearchBar } from "@/components/agent/agent-ticket-search-bar";
import { AgentTicketTable } from "@/components/agent/agent-ticket-table";
import { requireRole } from "@/lib/auth/guards";
import { listQueueTickets } from "@/lib/agent/tickets";
import { agentTicketListFilterSchema } from "@/lib/validations/agent-ticket";

type AgentQueuePageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readParam(value: string | string[] | undefined): string | undefined {
  if (!value) {
    return undefined;
  }

  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export default async function AgentQueuePage({ searchParams }: AgentQueuePageProps) {
  const profile = await requireRole(["agent", "admin"]);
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

  const tickets = await listQueueTickets({
    actor: profile,
    filters,
  });

  return (
    <div className="space-y-6">
      <section className="surface-card p-6 sm:p-7">
        <p className="text-xs uppercase tracking-[0.18em] text-text-muted">Agent Workspace</p>
        <h2 className="mt-2 text-2xl font-semibold">Queue View</h2>
        <p className="mt-2 max-w-3xl text-sm text-text-secondary">
          {profile.role === "admin"
            ? "Unassigned tickets appear here for assignment and triage."
            : "View tickets assigned to you or available unassigned tickets in the queue."}
        </p>

        <div className="mt-5">
          <AgentTicketSearchBar filters={filters} basePath="/agent/queue" />
        </div>
      </section>

      <AgentTicketTable
        tickets={tickets}
        emptyTitle="Queue is clear"
        emptyDescription="No tickets match this queue filter right now."
      />
    </div>
  );
}
