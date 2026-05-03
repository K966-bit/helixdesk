"use client";

import { HelixLogo } from "@/components/branding/helix-logo";
import { DashboardNav } from "@/components/navigation/dashboard-nav";
import { dashboardRoleMeta, getRoleFromPath } from "@/lib/constants/navigation";
import { cn } from "@/lib/utils";

type DashboardSidebarProps = {
  pathname: string;
  className?: string;
  onNavigate?: () => void;
};

export function DashboardSidebar({
  pathname,
  className,
  onNavigate,
}: DashboardSidebarProps) {
  const role = getRoleFromPath(pathname);
  const roleMeta = dashboardRoleMeta[role];

  return (
    <aside
      className={cn(
        "dashboard-sidebar relative w-[19rem] shrink-0 overflow-hidden text-foreground",
        className,
      )}
    >
      <div className="flex h-full flex-col">
        <div className="border-b border-white/70 px-5 py-5 pb-6">
          <div className="flex items-center justify-between gap-3">
            <div className="group flex items-center">
              <HelixLogo className="text-foreground transition-all duration-300 group-hover:drop-shadow-[0_0_12px_rgba(79,70,229,0.22)]" />
            </div>
            <span className="dashboard-pill-active px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em]">
              Secure
            </span>
          </div>

          <div className="dashboard-panel-muted mt-6 overflow-hidden px-4 py-4">
            <div>
              <p className="mb-2 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-text-muted">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                Active Role
              </p>
              <p className="text-[15px] font-semibold tracking-[0.02em] text-foreground">
                {roleMeta.label}
              </p>
              <p className="mt-2 text-[12px] leading-5 text-text-secondary">
                {roleMeta.description}
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-[11px] font-medium text-stone-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                Session authenticated
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5">
          <div className="mb-4 px-2">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-text-muted">
              Workspace Navigation
            </p>
            <p className="mt-1 text-[12px] leading-5 text-text-secondary">
              Monitor platform health, move through queues, and manage policy without losing context.
            </p>
          </div>
          <DashboardNav role={role} pathname={pathname} onNavigate={onNavigate} />
        </div>

        <div className="border-t border-white/70 px-4 py-4">
          <div className="dashboard-panel-muted px-4 py-3.5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-text-muted">
              Operations Note
            </p>
            <p className="mt-2 text-[12px] leading-5 text-text-secondary">
              Routing, auth, and queue actions stay intact while we harden the shell around them.
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
