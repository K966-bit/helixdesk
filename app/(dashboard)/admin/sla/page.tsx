import { ShieldCheck } from "lucide-react";

import { CreateSlaPolicyModal } from "@/components/admin/create-sla-policy-modal";
import { SlaStatusToggle } from "@/components/admin/sla-status-toggle";
import { requireRole } from "@/lib/auth/guards";
import { getUserPreferences } from "@/lib/auth/user-preferences-store";
import { formatDateTimeForUser } from "@/lib/auth/user-preferences";
import { formatSlaTargetLabel } from "@/lib/admin/sla-policy-display";
import { listSlaPolicies } from "@/lib/admin/sla-policies";
import { EmptyState } from "@/components/feedback/empty-state";
import { cn } from "@/lib/utils";

const priorityClasses = {
  low: "border-slate-200 bg-slate-100 text-slate-600",
  medium: "border-amber-200 bg-amber-50 text-amber-700",
  high: "border-orange-200 bg-orange-50 text-orange-700",
  critical: "border-red-200 bg-red-50 text-red-700",
} as const;

export default async function AdminSLAPage() {
  const profile = await requireRole("admin");
  const preferences = await getUserPreferences(profile.id);
  const policies = await listSlaPolicies();
  const activePolicies = policies.filter((policy) => policy.isActive).length;
  const coveredPriorities = new Set(policies.map((policy) => policy.priority)).size;

  return (
    <div className="space-y-6">
      <section className="surface-card p-6 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="max-w-3xl">
            <p className="text-xs uppercase tracking-[0.18em] text-text-muted">Admin Control</p>
            <h2 className="mt-2 text-2xl font-semibold">SLA Policies</h2>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-text-secondary text-safe-wrap">
              Configure target resolution and first-response times based on ticket priority to maintain service quality and measure agent performance.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="dashboard-panel-muted px-4 py-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted">
                  Total Policies
                </p>
                <p className="mt-2 text-2xl font-semibold text-foreground">{policies.length}</p>
              </div>
              <div className="dashboard-panel-muted px-4 py-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted">
                  Active
                </p>
                <p className="mt-2 text-2xl font-semibold text-foreground">{activePolicies}</p>
              </div>
              <div className="dashboard-panel-muted px-4 py-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted">
                  Priorities Covered
                </p>
                <p className="mt-2 text-2xl font-semibold text-foreground">{coveredPriorities}</p>
              </div>
            </div>
          </div>

          <CreateSlaPolicyModal />
        </div>
      </section>

      <section className="surface-card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-border px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold">Policy Registry</h3>
            <p className="mt-1 text-sm text-text-secondary text-safe-wrap">
              Review currently saved policies, their target windows, and whether they are active in the platform.
            </p>
          </div>

          <span className="dashboard-pill px-3 py-1.5 text-[11px] font-medium">
            {activePolicies} active
          </span>
        </div>

        {policies.length === 0 ? (
          <EmptyState 
             title="No custom policies configured"
             description="The platform is currently operating on default SLA targets. Create specialized policies for high-priority routing."
             icon={ShieldCheck}
             action={<CreateSlaPolicyModal />}
          />
        ) : (
          <div className="dashboard-data-table rounded-none border-0 shadow-none">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="dashboard-table-head">
                  <tr>
                    <th className="px-5 py-4">Policy</th>
                    <th className="px-5 py-4">Priority</th>
                    <th className="px-5 py-4">First Response</th>
                    <th className="px-5 py-4">Resolution</th>
                    <th className="px-5 py-4">Status</th>
                    <th className="px-5 py-4">Updated</th>
                  </tr>
                </thead>
                <tbody>
                  {policies.map((policy) => (
                    <tr key={policy.id} className="dashboard-table-row">
                      <td className="px-5 py-4">
                        <div className="min-w-0">
                          <p className="font-semibold text-foreground text-safe-wrap">{policy.name}</p>
                          <p className="mt-1 text-[12px] leading-5 text-text-secondary text-safe-wrap">
                            {policy.description || "No internal notes captured for this policy yet."}
                          </p>
                        </div>
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={cn(
                            "inline-flex rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]",
                            priorityClasses[policy.priority],
                          )}
                        >
                          {policy.priority}
                        </span>
                      </td>
                      <td className="px-5 py-4 font-medium text-foreground">
                        {formatSlaTargetLabel(policy.firstResponseTargetMinutes)}
                      </td>
                      <td className="px-5 py-4 font-medium text-foreground">
                        {formatSlaTargetLabel(policy.resolutionTargetMinutes)}
                      </td>
                      <td className="px-5 py-4">
                        <SlaStatusToggle policyId={policy.id} initialActive={policy.isActive} />
                      </td>
                      <td className="px-5 py-4 text-[12px] text-text-secondary">
                        {formatDateTimeForUser(policy.updatedAt, preferences)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
