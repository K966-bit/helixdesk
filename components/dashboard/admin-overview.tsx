"use client";

import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CircleCheck,
  CircleDashed,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";

import { ErrorState } from "@/components/feedback/error-state";
import { type AdminDashboardMetrics } from "@/lib/api/admin";
import { cn } from "@/lib/utils";

export function AdminOverview({ metrics }: { metrics: AdminDashboardMetrics | null }) {
  if (!metrics) {
    return (
      <ErrorState
        title="Failed to load admin metrics"
        description="There was a problem communicating with the database, so the admin overview could not be assembled."
        icon={AlertTriangle}
        className="min-h-[22rem]"
      />
    );
  }

  const queueHealth = metrics.queueHealth.map((segment, idx) => {
    const styles = [
      { dotClass: "bg-[#2f2a25]", barClass: "bg-gradient-to-r from-[#49423c] to-[#26221e]" },
      { dotClass: "bg-[#cec5bc]", barClass: "bg-gradient-to-r from-[#ddd6cf] to-[#c5bbb0]" },
    ];
    const style = styles[idx] || styles[0];
    return { ...segment, ...style };
  });

  const weeklyVolumes = metrics.weeklyVolumes;

  const kpis = [
    {
      label: "Active Tickets",
      value: metrics.totalActiveTickets.toString().padStart(2, "0"),
      detail: "Open, pending, and in-progress work under governance.",
      icon: Activity,
      accentClass: "bg-white/68",
      featured: true,
    },
    {
      label: "Resolved Today",
      value: metrics.ticketsResolvedToday.toString().padStart(2, "0"),
      detail: "Tickets closed since the start of the current day.",
      icon: CircleCheck,
      accentClass: "bg-[#2f2a25]",
    },
    {
      label: "SLA Compliance",
      value: `${metrics.slaCompliancePercent}%`,
      detail: "Current compliance posture across tracked service windows.",
      icon: ShieldCheck,
      accentClass: "bg-[#8f867d]",
    },
    {
      label: "Active Agents",
      value: metrics.activeAgents.toString().padStart(2, "0"),
      detail: "Provisioned agents with active access to queue workflows.",
      icon: Users,
      accentClass: "bg-[#6f6760]",
    },
    {
      label: "Unassigned",
      value: metrics.unassignedTickets.toString().padStart(2, "0"),
      detail: "Tickets waiting for ownership in monitored queues.",
      icon: CircleDashed,
      accentClass: "bg-[#b4aca4]",
    },
  ];

  const summaryStats = [
    {
      label: "Tickets in motion",
      value: metrics.totalActiveTickets.toString(),
    },
    {
      label: "Agents online",
      value: metrics.activeAgents.toString(),
    },
    {
      label: "Compliance posture",
      value: `${metrics.slaCompliancePercent}%`,
    },
  ];

  const quickActions = [
    {
      href: "/admin/users",
      label: "Manage Agents",
      description: "Provision workforce access and review account posture.",
      icon: Users,
    },
    {
      href: "/admin/queues",
      label: "View Queues",
      description: "Inspect queue ownership, pressure, and assignment gaps.",
      icon: Activity,
    },
    {
      href: "/admin/kb",
      label: "Knowledge Base",
      description: "Manage public articles and internal guides.",
      icon: BookOpen,
    },
    {
      href: "/admin/sla",
      label: "SLA Policies",
      description: "Configure resolution targets and response windows.",
      icon: ShieldCheck,
    },
    {
      href: "/admin/settings",
      label: "Profile & Settings",
      description: "Manage admin identity and workspace preferences.",
      icon: Settings,
    },
];

  return (
    <div className="space-y-6">
      <section className="dashboard-panel p-6 sm:p-7">
        <div className="flex flex-col gap-5 xl:flex-row xl:items-end xl:justify-between">
          <div className="max-w-2xl">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-text-muted">
              Admin Control Surface
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-[0.01em] text-foreground sm:text-[2rem]">
              Platform signal, queue pressure, and governance posture in one pass
            </h2>
            <p className="mt-3 text-sm leading-6 text-text-secondary">
              The admin shell keeps operational visibility tight without changing your routing or existing workflows. Use this surface to scan active volume, identify coverage gaps, and move directly into queue or user controls.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {summaryStats.map((stat) => (
              <div
                key={stat.label}
                className="dashboard-panel-muted px-4 py-4"
              >
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted">
                  {stat.label}
                </p>
                <p className="mt-3 text-2xl font-semibold tracking-tight text-foreground text-safe-wrap">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;

          return (
            <article
              key={kpi.label}
              className={cn(
                "kpi-card group overflow-hidden transition-all duration-300",
                kpi.featured
                  ? "border-[#24211e] bg-[linear-gradient(145deg,#2d2925_0%,#171513_100%)] text-white shadow-[0_22px_42px_rgba(28,24,21,0.22)] hover:border-[#24211e]"
                  : "hover:border-stone-300",
              )}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className={cn(
                    "text-[11px] font-semibold uppercase tracking-[0.18em]",
                    kpi.featured ? "text-white/60" : "text-text-muted",
                  )}>
                    {kpi.label}
                  </p>
                  <p className={cn(
                    "mt-3 text-3xl font-semibold tracking-tight",
                    kpi.featured ? "text-white" : "text-foreground",
                  )}>
                    {kpi.value}
                  </p>
                </div>
                <div className={cn(
                  "flex size-11 items-center justify-center rounded-xl border",
                  kpi.featured
                    ? "border-white/10 bg-white/10"
                    : "border-stone-200 bg-stone-50",
                )}>
                  <Icon className={cn("size-5", kpi.featured ? "text-white" : "text-foreground")} aria-hidden="true" />
                </div>
              </div>

              <div className="mt-5 flex items-center gap-2">
                <span className={cn("h-2 w-2 rounded-full", kpi.accentClass)} />
                <p className={cn(
                  "text-[12px] leading-5 text-safe-wrap",
                  kpi.featured ? "text-white/68" : "text-text-secondary",
                )}>{kpi.detail}</p>
              </div>
            </article>
          );
        })}
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.65fr_1fr]">
        <article className="dashboard-panel p-6 sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-text-muted">
                Platform Volume
              </p>
              <h3 className="mt-2 text-xl font-semibold text-foreground">
                Seven-day movement across monitored queues
              </h3>
              <p className="mt-2 text-sm leading-6 text-text-secondary">
                This trend view stays intentionally simple while the broader analytics layer is still being wired.
              </p>
            </div>

            <span className="dashboard-pill hidden px-3 py-1.5 text-[11px] font-medium sm:inline-flex">
              Updated with live admin metrics
            </span>
          </div>

          <div className="mt-8">
            <div className="pointer-events-none absolute inset-x-0 top-0 grid gap-4">
              {[0, 1, 2, 3].map((line) => (
                <div key={line} className="h-px bg-border" />
              ))}
            </div>

            <div className="relative flex h-[18rem] items-end gap-3 pt-8">
              {weeklyVolumes.map((entry) => (
                <div key={entry.day} className="group flex flex-1 flex-col items-center gap-3">
                  <div className="flex h-full w-full items-end">
                    <div
                      className={cn(
                        "relative w-full rounded-t-xl border border-b-0 border-border bg-gradient-to-b from-[#b8b0a8] to-[#6e6760] shadow-sm transition-all duration-300 group-hover:from-[#c6beb6] group-hover:to-[#514b44]",
                        entry.value === Math.max(...weeklyVolumes.map((item) => item.value))
                          ? "from-[#3d3834] to-[#201d19]"
                          : "",
                      )}
                      style={{ height: `${entry.value}%` }}
                    >
                      <div className="absolute -top-10 left-1/2 -translate-x-1/2 rounded-lg border border-border bg-white px-2.5 py-1 text-[11px] font-medium text-foreground opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100">
                        {entry.value}
                      </div>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-text-muted">
                    {entry.day}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </article>

        <div className="flex flex-col gap-6">
          <article className="dashboard-panel p-6">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-text-muted">
                Queue Health
              </p>
              <h3 className="mt-2 text-xl font-semibold text-foreground">SLA pressure assessment</h3>
            </div>

            <div className="mt-6 space-y-5">
              {queueHealth.map((segment) => (
                <div key={segment.label} className="space-y-2.5">
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      <span className={cn("h-2.5 w-2.5 rounded-full", segment.dotClass)} />
                      <span className="text-sm font-medium text-foreground">{segment.label}</span>
                    </div>
                    <span className="text-sm font-semibold text-foreground">{segment.value}%</span>
                  </div>
                  <p className="text-[12px] leading-5 text-text-secondary text-safe-wrap">{segment.note}</p>
                  <div className="h-2.5 overflow-hidden rounded-full bg-[#efebe7]">
                    <div
                      className={cn("h-full rounded-full", segment.barClass)}
                      style={{ width: `${segment.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </article>

          <article className="dashboard-panel p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-text-muted">
              Quick Actions
            </p>

            <div className="mt-5 flex flex-col gap-3">
              {quickActions.map((action) => {
                const Icon = action.icon;

                return (
                  <Link
                    key={action.href}
                    href={action.href}
                    className="group rounded-xl border border-stone-200 bg-white px-4 py-4 shadow-[0_12px_24px_rgba(25,22,19,0.05)] transition-all duration-200 hover:border-stone-300 hover:shadow-[0_16px_30px_rgba(25,22,19,0.08)]"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex size-10 items-center justify-center rounded-xl border border-stone-200 bg-stone-50">
                        <Icon className="size-4 text-foreground" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-3">
                          <p className="text-sm font-semibold text-foreground text-safe-wrap">{action.label}</p>
                          <ArrowRight className="size-4 text-text-muted transition-transform duration-200 group-hover:translate-x-1 group-hover:text-foreground" />
                        </div>
                        <p className="mt-1 text-[12px] leading-5 text-text-secondary text-safe-wrap">
                          {action.description}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
