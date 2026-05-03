"use client";

import Link from "next/link";
import { motion } from "framer-motion";

import {
  dashboardNavItems,
  type DashboardRole,
} from "@/lib/constants/navigation";
import { cn } from "@/lib/utils";

type DashboardNavProps = {
  role: DashboardRole;
  pathname: string;
  onNavigate?: () => void;
  className?: string;
};

export function DashboardNav({
  role,
  pathname,
  onNavigate,
  className,
}: DashboardNavProps) {
  const items = dashboardNavItems[role];

  return (
    <nav aria-label={`${role} navigation`} className={className}>
      <ul className="space-y-2">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href &&
            (pathname === item.href || pathname.startsWith(`${item.href}/`));

          if (!item.href || item.comingSoon) {
            return (
              <li key={item.label}>
                <div className="dashboard-panel-muted px-3.5 py-3 text-text-muted">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-xl border border-white/80 bg-white/80 p-2 shadow-[0_10px_22px_rgba(15,23,42,0.04)]">
                      <Icon className="size-4 text-text-muted" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium leading-tight">{item.label}</p>
                      <p className="mt-1 text-xs leading-5 text-text-muted">
                        {item.description}
                      </p>
                    </div>
                    <span className="rounded-full border border-border bg-muted px-2 py-0.5 text-[10px] uppercase tracking-[0.16em] text-text-muted">
                      Soon
                    </span>
                  </div>
                </div>
              </li>
            );
          }

          return (
            <li key={item.label}>
              <Link
                href={item.href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "group relative block overflow-hidden rounded-xl border px-3.5 py-3.5 transition-all duration-300",
                  isActive
                    ? "border-stone-800/90 bg-[#24211e] text-white shadow-[0_18px_36px_rgba(32,29,26,0.22)]"
                    : "border-transparent bg-transparent text-slate-600 hover:border-stone-200 hover:bg-white/78 hover:text-slate-900",
                )}
              >
                {isActive ? (
                  <div className="pointer-events-none absolute bottom-3 left-0 top-3 w-[3px] rounded-r-full bg-white/75" />
                ) : null}

                <motion.div
                  whileHover={{ x: 2 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="relative z-10 flex items-start gap-3.5"
                >
                  <div
                    className={cn(
                      "mt-0.5 rounded-xl border p-2 transition-all duration-300",
                      isActive
                        ? "border-white/10 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]"
                        : "border-white/80 bg-white/80 shadow-[0_10px_22px_rgba(15,23,42,0.04)] group-hover:bg-white",
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4 transition-colors duration-300",
                        isActive
                          ? "text-white"
                          : "text-text-muted group-hover:text-foreground",
                      )}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-[14px] font-semibold leading-tight tracking-[0.02em]">
                        {item.label}
                      </p>
                      {isActive ? (
                        <span className="rounded-full border border-white/10 bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/82">
                          Live
                        </span>
                      ) : null}
                    </div>
                    <p
                      className={cn(
                        "mt-1.5 text-[12px] leading-5 transition-colors duration-300",
                        isActive
                          ? "text-white/68"
                          : "text-text-muted group-hover:text-text-secondary",
                      )}
                    >
                      {item.description}
                    </p>
                  </div>
                </motion.div>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
