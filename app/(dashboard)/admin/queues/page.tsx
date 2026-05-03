import Link from "next/link";
import { Activity, Clock3, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/guards";
import { AgentTicketTable } from "@/components/agent/agent-ticket-table";
import { listQueueTickets, listAgentTickets } from "@/lib/agent/tickets";

export default async function AdminQueuesPage() {
  const profile = await requireRole("admin");

  const [unassignedTickets, assignedTickets] = await Promise.all([
    listQueueTickets({ actor: profile }),
    listAgentTickets({ actor: profile }),
  ]);

  const now = new Date();
  const slaRiskTickets = assignedTickets.filter(ticket => {
    if (ticket.status === "resolved" || ticket.status === "closed") return false;
    if (!ticket.resolutionDueAt) return false;
    const due = new Date(ticket.resolutionDueAt);
    const diffHours = (due.getTime() - now.getTime()) / (1000 * 60 * 60);
    return diffHours < 4; // Risk if due in less than 4 hours or already breached
  });

  return (
    <div className="space-y-6">
      <section className="dashboard-frost-panel overflow-hidden p-6 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">Platform Queues</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[0.01em] text-slate-900 sm:text-[2rem]">Queue Health Overview</h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
              Monitor active queues, reassign stalled tickets, and intervene in critical escalations to maintain SLA targets.
            </p>
          </div>

          <Button asChild variant="outline" className="border-white/80 bg-white/84 text-slate-700 shadow-[0_12px_28px_rgba(15,23,42,0.08)] hover:bg-white">
             <Link href="/admin/tickets">
               <Filter className="size-4 mr-2" />
               All Tickets
             </Link>
          </Button>
        </div>
      </section>

      <section className="grid gap-6">
          <div className="dashboard-panel overflow-hidden">
             <div className="px-6 py-5">
               <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-900 tracking-tight">
                   <Activity className="size-5 text-foreground" />
                   Unassigned Triage ({unassignedTickets.length})
               </h3>
             </div>
    
             <div className="border-t border-slate-200">
               <AgentTicketTable 
                  tickets={unassignedTickets}
                  emptyTitle="Zero unassigned tickets"
                  emptyDescription="Fantastic work. The triage queue is completely empty. All new requests have been routed."
               />
             </div>
          </div>

          <div className="dashboard-panel relative overflow-hidden">
             <div className="absolute top-0 left-0 w-full h-1 bg-red-500 shadow-[0_1px_4px_rgba(239,68,68,0.4)]"></div>
             <div className="px-6 py-5 bg-red-50/50">
               <h3 className="text-lg font-semibold flex items-center gap-2 text-slate-900 tracking-tight">
                   <Clock3 className="size-5 text-red-500" />
                   SLA Risk / Breached ({slaRiskTickets.length})
               </h3>
             </div>
    
             <div className="border-t border-slate-200">
               <AgentTicketTable 
                  tickets={slaRiskTickets}
                  emptyTitle="No active SLA breaches"
                  emptyDescription="Ticket response and resolution targets are currently operating within acceptable boundaries."
               />
             </div>
          </div>
      </section>
    </div>
  );
}
