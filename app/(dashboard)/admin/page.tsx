import { AdminOverview } from "@/components/dashboard/admin-overview";
import { AdminTicketOverview } from "@/components/admin/admin-ticket-overview";
import { getAdminDashboardMetrics } from "@/lib/api/admin";
import { requireRole } from "@/lib/auth/guards";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";

export default async function AdminDashboardPage() {
  await requireRole("admin");
  const metrics = await getAdminDashboardMetrics();

  return (
    <div className="space-y-8 pb-12">
      <AdminOverview metrics={metrics} />
      
      <Suspense fallback={
        <div className="flex h-64 items-center justify-center rounded-2xl border border-dashed border-stone-200 bg-stone-50/50">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="size-8 animate-spin text-stone-300" />
            <p className="text-sm font-medium text-stone-400">Synchronizing system state...</p>
          </div>
        </div>
      }>
        <AdminTicketOverview />
      </Suspense>
    </div>
  );
}