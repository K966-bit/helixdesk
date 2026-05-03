import { ShieldCheck, Download, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/guards";
import { getAuditLogs } from "@/lib/api/admin";
import { getUserPreferences } from "@/lib/auth/user-preferences-store";
import { AuditLogTable } from "@/components/admin/audit-log-table";

export default async function AdminAuditPage() {
  const profile = await requireRole("admin");
  
  const [logs, preferences] = await Promise.all([
    getAuditLogs(50),
    getUserPreferences(profile.id)
  ]);

  const hasError = logs === null;

  return (
    <div className="space-y-6">
      <section className="dashboard-frost-panel overflow-hidden p-6 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">Security Center</p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[0.01em] text-slate-900 sm:text-[2rem]">Audit Logs</h2>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-600">
              Review platform-wide system events, authentication requests, and organizational access modifications.
            </p>
          </div>

          <Button variant="outline" className="border-white/80 bg-white/84 text-slate-700 shadow-[0_12px_28px_rgba(15,23,42,0.08)] hover:bg-white">
             <Download className="size-4 mr-2" />
             Export Logs
          </Button>
        </div>
      </section>

      <section className="dashboard-panel overflow-hidden">
        <div className="px-6 py-5">
          <h3 className="text-lg font-semibold text-slate-900 tracking-tight">Event History</h3>
        </div>

        <div className="border-t border-slate-200">
          {hasError ? (
            <div className="p-12 flex flex-col items-center justify-center text-center">
              <div className="size-12 rounded-full bg-red-50 flex items-center justify-center text-red-500 mb-4">
                <AlertCircle className="size-6" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900">Unable to load audit logs</h3>
              <p className="text-sm text-slate-600 mt-1 max-w-xs">
                There was a problem connecting to the security event stream. Please refresh or contact support if the issue persists.
              </p>
            </div>
          ) : (
            <AuditLogTable 
              logs={logs} 
              preferences={preferences}
            />
          )}
        </div>
      </section>
    </div>
  );
}
