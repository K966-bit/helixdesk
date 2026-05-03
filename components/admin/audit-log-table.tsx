"use client";

import { ShieldCheck } from "lucide-react";
import { formatDateTimeForUser, type AppUserPreferences } from "@/lib/auth/user-preferences";
import { EmptyState } from "@/components/feedback/empty-state";
import type { AuditLogEntry } from "@/lib/api/admin";
import { cn } from "@/lib/utils";

type AuditLogTableProps = {
  logs: AuditLogEntry[];
  preferences: AppUserPreferences;
};

export function AuditLogTable({ logs, preferences }: AuditLogTableProps) {
  const rowPaddingClassName = preferences.compactMode ? "px-4 py-3" : "px-5 py-4";

  if (logs.length === 0) {
    return (
      <EmptyState
        title="No audit activity found"
        description="All system events and organizational changes will appear here as they occur."
        icon={ShieldCheck}
        className="rounded-none border-0 shadow-none"
      />
    );
  }

  return (
    <div className="dashboard-data-table overflow-x-auto rounded-none border-0 shadow-none">
      <table className="min-w-full text-sm">
        <thead className="dashboard-table-head border-b border-slate-200 text-slate-500 font-semibold text-[11px] uppercase tracking-[0.12em]">
          <tr>
            <th className="px-5 py-4 text-left w-[25%] font-semibold">Event Action</th>
            <th className="px-5 py-4 text-left w-[20%] font-semibold">Actor</th>
            <th className="px-5 py-4 text-left w-[15%] font-semibold">Entity Type</th>
            <th className="px-5 py-4 text-left w-[20%] font-semibold">Entity ID</th>
            <th className="px-5 py-4 text-right w-[20%] font-semibold">Timestamp</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200/85">
          {logs.map((log) => (
            <tr key={log.id} className="dashboard-table-row group align-middle">
              <td className={rowPaddingClassName}>
                <div className="flex flex-col gap-1">
                  <span className="font-semibold text-slate-900 tracking-tight capitalize">
                    {log.action.replace(/_/g, " ")}
                  </span>
                  {log.metadata && Object.keys(log.metadata).length > 0 && (
                     <div className="text-[10px] text-slate-500 font-medium font-mono bg-slate-50/80 px-2 py-1 rounded border border-slate-100 max-w-[240px] truncate" title={JSON.stringify(log.metadata)}>
                        {JSON.stringify(log.metadata)}
                     </div>
                  )}
                </div>
              </td>
              <td className={rowPaddingClassName}>
                <div className="min-w-0">
                  <p className="font-medium text-slate-900 truncate">
                    {log.actor_name || "System"}
                  </p>
                  {log.actor_email && (
                    <p className="text-[11px] text-slate-500 truncate">{log.actor_email}</p>
                  )}
                </div>
              </td>
              <td className={rowPaddingClassName}>
                <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100/50 px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase text-slate-600">
                  {log.entity_type}
                </span>
              </td>
              <td className={cn(rowPaddingClassName, "font-mono text-[11px] text-slate-400")}>
                <span className="truncate block max-w-[120px]" title={log.entity_id}>
                   {log.entity_id}
                </span>
              </td>
              <td className={cn(rowPaddingClassName, "text-right text-[12px] font-medium text-slate-500 whitespace-nowrap")}>
                {formatDateTimeForUser(log.created_at, preferences)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
