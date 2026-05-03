import { Inbox, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { AdminTicketTable } from "./admin-ticket-table";
import { getAdminOverviewTickets } from "@/lib/api/admin";
import { listAssignableAgents } from "@/lib/agent/tickets";
import { requireRole } from "@/lib/auth/guards";

export async function AdminTicketOverview() {
  const profile = await requireRole("admin");
  const [tickets, agents] = await Promise.all([
    getAdminOverviewTickets(15),
    listAssignableAgents("admin"),
  ]);

  if (!tickets) return null;

  return (
    <section className="dashboard-panel overflow-hidden border border-stone-200/60 bg-white/70 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-md">
      <div className="flex items-center justify-between border-b border-stone-100 px-6 py-5">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-slate-900 shadow-lg shadow-slate-900/10">
            <Inbox className="size-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-bold tracking-tight text-slate-900">Platform Command Center</h3>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">Live Ticket Stream</p>
          </div>
        </div>
        
        <Link 
          href="/admin/tickets" 
          className="group flex items-center gap-2 rounded-full bg-slate-50 px-4 py-2 text-xs font-bold text-slate-600 transition-all hover:bg-slate-900 hover:text-white"
        >
          View Full Repository
          <ArrowUpRight className="size-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      <AdminTicketTable 
        tickets={tickets} 
        agents={agents.map(a => ({ id: a.id, fullName: a.fullName, email: a.email }))} 
      />
      
      <div className="bg-slate-50/50 border-t border-stone-100 px-6 py-4">
        <p className="text-[10px] text-slate-400 font-medium">
          Showing the last 15 system activities. Real-time updates active.
        </p>
      </div>
    </section>
  );
}
