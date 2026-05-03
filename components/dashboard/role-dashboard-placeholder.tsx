import { ArrowUpRight, Clock3, ShieldAlert, Sparkles, Ticket } from "lucide-react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { LoadingState } from "@/components/feedback/loading-state";
import { Button } from "@/components/ui/button";
import {
  dashboardRoleMeta,
  type DashboardRole,
} from "@/lib/constants/navigation";
import { cn } from "@/lib/utils";

type RoleDashboardPlaceholderProps = {
  role: DashboardRole;
};

type KpiStatus = "open" | "pending" | "progress" | "resolved" | "critical";

const statusMap: Record<KpiStatus, string> = {
  open: "bg-status-open",
  pending: "bg-status-pending",
  progress: "bg-status-progress",
  resolved: "bg-status-resolved",
  critical: "bg-status-critical",
};

const placeholderData = {
  requester: {
    title: "Request lifecycle clarity",
    summary:
      "Your dashboard foundation is ready. Ticket data and threaded conversation history will be connected in later phases.",
    metrics: [
      { label: "Open tickets", value: "04", status: "open" as const },
      { label: "Pending updates", value: "02", status: "pending" as const },
      { label: "Resolved this week", value: "09", status: "resolved" as const },
    ],
  },
  agent: {
    title: "Queue discipline with SLA awareness",
    summary:
      "This shell is structured for assignment triage, response velocity tracking, and escalation workflows.",
    metrics: [
      { label: "Assigned now", value: "17", status: "open" as const },
      { label: "At risk", value: "03", status: "critical" as const },
      { label: "In progress", value: "11", status: "progress" as const },
    ],
  },
  admin: {
    title: "Operational governance",
    summary:
      "Admin foundations are in place for user provisioning, policy controls, and audit visibility.",
    metrics: [
      { label: "Active users", value: "126", status: "open" as const },
      { label: "Policy exceptions", value: "01", status: "critical" as const },
      { label: "Compliant services", value: "12", status: "resolved" as const },
    ],
  },
};

export function RoleDashboardPlaceholder({ role }: RoleDashboardPlaceholderProps) {
  const content = placeholderData[role];
  const meta = dashboardRoleMeta[role];

  return (
    <div className="space-y-6">
      <section className="surface-card overflow-hidden">
        <div className="border-b border-border p-6">
          <p className="text-xs uppercase tracking-[0.18em] text-text-muted">{role}</p>
          <h2 className="mt-2 text-2xl font-semibold">{content.title}</h2>
          <p className="mt-2 max-w-3xl text-sm text-text-secondary">{content.summary}</p>
        </div>

        <div className="grid gap-4 p-6 md:grid-cols-3">
          {content.metrics.map((metric) => (
            <article
              key={metric.label}
              className="rounded-xl border border-border bg-surface-alt px-4 py-4"
            >
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-text-secondary">{metric.label}</p>
                <span className={cn("status-dot", statusMap[metric.status])} />
              </div>
              <p className="mt-3 text-2xl font-semibold text-foreground">{metric.value}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        <article className="surface-card p-5 sm:p-6">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold">Work Queue Surface</h3>
              <p className="mt-1 text-sm text-text-secondary">
                {meta.description}
              </p>
            </div>
            <Ticket className="size-5 text-primary" aria-hidden="true" />
          </div>

          {role === "requester" ? (
            <EmptyState
              title="No tickets in this placeholder"
              description="Create-ticket and ticket-list behavior will be connected in the next implementation phase."
              action={<Button size="sm">Create Ticket (Placeholder)</Button>}
            />
          ) : null}

          {role === "agent" ? (
            <LoadingState
              compact
              title="Syncing queue channels"
              description="Agent queue, SLA timers, and assignee metadata will render here once wired."
              className="rounded-xl border border-border bg-surface-alt"
            />
          ) : null}

          {role === "admin" ? (
            <div className="space-y-3">
              {[
                "Agent provisioning workflows",
                "SLA policy registry",
                "Audit log retention controls",
              ].map((item) => (
                <div
                  key={item}
                  className="flex items-center justify-between rounded-xl border border-border bg-surface-alt px-4 py-3"
                >
                  <p className="text-sm text-text-secondary">{item}</p>
                  <ArrowUpRight className="size-4 text-text-muted" aria-hidden="true" />
                </div>
              ))}
            </div>
          ) : null}
        </article>

        <article className="surface-card p-5 sm:p-6" id="sla-visibility">
          <div className="mb-4 flex items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-semibold">Operational Signals</h3>
              <p className="mt-1 text-sm text-text-secondary">
                Foundation visuals for loading, empty, and error states.
              </p>
            </div>
            <Clock3 className="size-5 text-accent" aria-hidden="true" />
          </div>

          {role === "admin" ? (
            <ErrorState
              title="Analytics connector unavailable"
              description="This is an intentional Phase 1 placeholder for resilient admin-level error handling surfaces."
              icon={ShieldAlert}
              action={
                <Button variant="outline" size="sm">
                  Retry (Placeholder)
                </Button>
              }
            />
          ) : (
            <ul className="space-y-3">
              {[
                {
                  title: "SLA breach warning surfaces",
                  body: "Status color mapping is ready for open, pending, in-progress, resolved, and critical flows.",
                  icon: Sparkles,
                },
                {
                  title: "Accessible empty and loading patterns",
                  body: "Reusable state components are installed for graceful dashboard transitions.",
                  icon: Clock3,
                },
              ].map((item) => {
                const Icon = item.icon;

                return (
                  <li
                    key={item.title}
                    className="rounded-xl border border-border bg-surface-alt px-4 py-3"
                  >
                    <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                      <Icon className="size-4 text-primary" aria-hidden="true" />
                      {item.title}
                    </div>
                    <p className="mt-2 text-sm text-text-secondary">{item.body}</p>
                  </li>
                );
              })}
            </ul>
          )}
        </article>
      </section>
    </div>
  );
}