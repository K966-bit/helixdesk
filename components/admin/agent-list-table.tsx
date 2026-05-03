"use client";

import { ShieldCheck, UserRoundX } from "lucide-react";

import { setAgentActiveAction } from "@/app/(dashboard)/admin/users/actions";
import { ReissueAgentAccessModal } from "@/components/admin/reissue-agent-access-modal";
import { EmptyState } from "@/components/feedback/empty-state";
import { Button } from "@/components/ui/button";
import { filterAgentsByQuery, getAgentLifecycleLabel } from "@/lib/auth/agent-directory";
import { formatDateTimeForUser, type AppUserPreferences } from "@/lib/auth/user-preferences";
import { cn } from "@/lib/utils";
import type { AgentUser } from "@/lib/auth/agent-management";

type AgentListTableProps = {
  agents: AgentUser[];
  query?: string | null;
  preferences: AppUserPreferences;
  credentialTrackingAvailable?: boolean;
};

export function AgentListTable({
  agents,
  query,
  preferences,
  credentialTrackingAvailable = true,
}: AgentListTableProps) {
  const filteredAgents = filterAgentsByQuery(agents, query);
  const rowPaddingClassName = preferences.compactMode ? "px-4 py-3" : "px-5 py-4";

  if (filteredAgents.length === 0) {
    return (
      <EmptyState
        title={query ? "No agents matched that search" : "No agents provisioned yet"}
        description={
          query
            ? `No agent records matched “${query}”. Try a full name, work email, or system ID.`
            : "Create your first agent account to enable workforce ticket handling and admin oversight."
        }
        icon={UserRoundX}
        className="rounded-none border-0 shadow-none"
      />
    );
  }

  return (
    <div className="dashboard-data-table overflow-x-auto rounded-none border-0 shadow-none">
      <table className="min-w-full text-sm">
        <thead className="dashboard-table-head border-b border-slate-200">
          <tr>
            <th className="px-5 py-4 w-[25%]">Agent Identity</th>
            <th className="px-5 py-4 w-[15%]">System ID</th>
            <th className="px-5 py-4 w-[10%]">Status</th>
            <th className="px-5 py-4 w-[14%]">Lifecycle</th>
            <th className="px-5 py-4 w-[18%]">Credential Delivery</th>
            <th className="px-5 py-4 w-[12%]">Created At</th>
            <th className="px-5 py-4 text-right w-[16%]">Controls</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/85">
          {filteredAgents.map((agent) => (
            <tr
              key={agent.id}
              className="dashboard-table-row group align-middle"
            >
              <td className={rowPaddingClassName}>
                <div className="flex items-start gap-3">
                  <div className="dashboard-icon-chip mt-0.5 flex size-10 items-center justify-center text-[12px] font-semibold tracking-[0.16em] text-foreground">
                    {(agent.fullName ?? "Agent")
                      .split(" ")
                      .slice(0, 2)
                      .map((part) => part[0]?.toUpperCase() ?? "")
                      .join("")
                      .slice(0, 2)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 text-safe-wrap">
                      {agent.fullName ?? "Unnamed Agent"}
                    </p>
                    <p className="mt-0.5 text-[12px] font-medium text-slate-600 text-safe-wrap break-all">
                      {agent.email}
                    </p>
                  </div>
                </div>
              </td>
              <td className={cn(rowPaddingClassName, "font-mono text-[12px] tracking-wide uppercase text-slate-600")}>
                <span className="inline-flex max-w-full rounded-lg border border-slate-200 bg-slate-100/90 px-2.5 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] break-all">
                   {agent.systemId ?? "-"}
                </span>
              </td>
              <td className={rowPaddingClassName}>
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-[0.16em] uppercase",
                    agent.isActive
                      ? "border-green-200 bg-green-50 text-green-600"
                      : "border-slate-200 bg-slate-100 text-slate-500",
                  )}
                >
                  {agent.isActive ? "Active" : "Inactive"}
                </span>
              </td>
              <td className={rowPaddingClassName}>
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold tracking-[0.16em] uppercase",
                    agent.mustResetPassword
                      ? "border-stone-800/90 bg-[#24211e] text-white"
                      : "border-slate-200 bg-slate-100 text-slate-500",
                  )}
                >
                  {getAgentLifecycleLabel(agent)}
                </span>
              </td>
              <td className={rowPaddingClassName}>
                {!credentialTrackingAvailable ? (
                  <div className="space-y-1">
                    <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-700">
                      Unavailable
                    </span>
                    <p className="text-[12px] leading-5 text-slate-500 text-safe-wrap">
                      Apply migration 0005 to enable tracking.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em]",
                        agent.lastCredentialDeliveryStatus === "sent"
                          ? "border-green-200 bg-green-50 text-green-700"
                          : agent.lastCredentialDeliveryStatus === "failed"
                            ? "border-red-200 bg-red-50 text-red-700"
                            : "border-slate-200 bg-slate-100 text-slate-500",
                      )}
                    >
                      {agent.lastCredentialDeliveryStatus === "sent"
                        ? "Sent"
                        : agent.lastCredentialDeliveryStatus === "failed"
                          ? "Failed"
                          : "Pending"}
                    </span>
                    <p className="text-[12px] leading-5 text-slate-500 text-safe-wrap">
                      {agent.lastCredentialDeliveryStatus === "failed"
                        ? agent.lastCredentialDeliveryError ?? "The last credential email attempt failed."
                        : agent.lastCredentialDeliveryAt
                          ? `Last attempt ${formatDateTimeForUser(agent.lastCredentialDeliveryAt, preferences)}`
                          : "No credential email attempt recorded yet."}
                    </p>
                  </div>
                )}
              </td>
              <td className={cn(rowPaddingClassName, "text-[12px] font-medium text-slate-600")}>
                {formatDateTimeForUser(agent.createdAt, preferences)}
              </td>
              <td className={rowPaddingClassName}>
                <div className="flex flex-wrap justify-end gap-2">
                  <ReissueAgentAccessModal agent={agent} />
                  <form action={setAgentActiveAction}>
                    <input type="hidden" name="agentId" value={agent.id} />
                    <input
                      type="hidden"
                      name="nextState"
                      value={agent.isActive ? "inactive" : "active"}
                    />
                    <Button
                      variant={agent.isActive ? "destructive" : "outline"}
                      size="sm"
                      className={
                        agent.isActive
                          ? "border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                          : "border-stone-800/90 bg-[#24211e] text-white hover:bg-[#161412]"
                      }
                    >
                      <ShieldCheck className="size-4" aria-hidden="true" />
                      {agent.isActive ? "Deactivate" : "Reactivate"}
                    </Button>
                  </form>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
