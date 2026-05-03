import { CheckCircle2, ShieldCheck, TriangleAlert, UsersRound } from "lucide-react";
import Link from "next/link";

import { CreateAgentModal } from "@/components/admin/create-agent-modal";
import { AgentListTable } from "@/components/admin/agent-list-table";
import { requireRole } from "@/lib/auth/guards";
import { listAgents } from "@/lib/auth/agent-management";
import { getUserPreferences } from "@/lib/auth/user-preferences-store";
import { cn } from "@/lib/utils";

type AdminUsersPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function singleParam(value: string | string[] | undefined): string | null {
  if (!value) {
    return null;
  }

  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value;
}

export default async function AdminUsersPage({ searchParams }: AdminUsersPageProps) {
  const profile = await requireRole("admin");

  const params = await searchParams;
  const notice = singleParam(params.notice);
  const error = singleParam(params.error);
  const query = singleParam(params.query)?.trim() ?? null;
  const { agents, credentialTrackingWarning } = await listAgents();
  const preferences = await getUserPreferences(profile.id);
  const activeAgents = agents.filter((agent) => agent.isActive).length;
  const resetRequiredAgents = agents.filter((agent) => agent.mustResetPassword).length;
  const newestAgent = agents[0];

  return (
    <div className="space-y-6">
      <section className="dashboard-panel overflow-hidden p-6 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-500">
              Admin Control
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[0.01em] text-slate-900 sm:text-[2rem]">
              Agent provisioning with deliberate credential governance
            </h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Create agent accounts with system-generated IDs and temporary passwords, while keeping first-login reset requirements and admin oversight intact.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <div className="dashboard-panel-muted px-4 py-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Managed Agents
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{agents.length}</p>
              </div>
              <div className="dashboard-panel-muted px-4 py-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Active Access
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{activeAgents}</p>
              </div>
              <div className="dashboard-panel-muted px-4 py-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Reset Required
                </p>
                <p className="mt-2 text-2xl font-semibold text-slate-900">{resetRequiredAgents}</p>
              </div>
            </div>

            {newestAgent ? (
              <div className="dashboard-pill mt-4 px-3 py-1.5 text-[12px]">
                <UsersRound className="size-4 text-foreground" />
                Latest provisioned profile: {newestAgent.fullName ?? newestAgent.email}
              </div>
            ) : null}

            {query ? (
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="dashboard-pill-active px-3 py-1.5 text-[11px] font-medium">
                  Search filter: {query}
                </span>
                <Link
                  href="/admin/users"
                  className="text-sm font-medium text-text-secondary transition-colors hover:text-foreground"
                >
                  Clear search
                </Link>
              </div>
            ) : null}
          </div>

          <CreateAgentModal />
        </div>

        {notice ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700 shadow-sm">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p className="leading-6">{notice}</p>
          </div>
        ) : null}

        {error ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 shadow-sm">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p className="leading-6">{error}</p>
          </div>
        ) : null}

        {credentialTrackingWarning ? (
          <div className="mt-5 flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800 shadow-sm">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <p className="leading-6">{credentialTrackingWarning}</p>
          </div>
        ) : null}
      </section>

      <section className="dashboard-panel overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-slate-200 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Managed Agents
            </p>
            <h3 className="mt-2 text-lg font-semibold text-slate-900">Provisioned workforce directory</h3>
            <p className="mt-1 text-sm text-slate-600">
              Review system identifiers, access state, reset enforcement, and lifecycle controls.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {[
              { label: "Governed", value: agents.length },
              { label: "Active", value: activeAgents },
              { label: "Reset", value: resetRequiredAgents },
            ].map((chip) => (
              <span
                key={chip.label}
                className={cn(
                  "dashboard-pill px-3 py-1.5 text-[11px] font-medium",
                  chip.label === "Reset" && chip.value > 0 ? "border-stone-800/90 bg-[#24211e] text-white" : "",
                )}
              >
                {chip.label}
                <span className={cn("font-semibold", chip.label === "Reset" && chip.value > 0 ? "text-white" : "text-slate-900")}>{chip.value}</span>
              </span>
            ))}
            <span className="dashboard-pill-active px-3 py-1.5 text-[11px] font-medium">
              <ShieldCheck className="size-3.5" />
              First-login reset remains enforced
            </span>
          </div>
        </div>

        <AgentListTable
          agents={agents}
          query={query}
          preferences={preferences}
          credentialTrackingAvailable={!credentialTrackingWarning}
        />
      </section>
    </div>
  );
}
