"use client";

import { Inbox, Menu } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { NotificationCenter } from "@/components/layout/notification-center";
import { UserProfileMenu } from "@/components/layout/user-profile-menu";
import { GlobalSearch } from "@/components/navigation/global-search";
import { dashboardRoleMeta, getRoleFromPath } from "@/lib/constants/navigation";
import type { AppProfile } from "@/lib/auth/types";
import type { NotificationFeed } from "@/lib/notifications/notifications";
import type { AppUserPreferences } from "@/lib/auth/user-preferences";

type DashboardHeaderProps = {
  pathname: string;
  profile: AppProfile;
  preferences: AppUserPreferences;
  notificationFeed: NotificationFeed;
  unassignedCount?: number;
  onOpenNavigation: () => void;
};

export function DashboardHeader({
  pathname,
  profile,
  preferences,
  notificationFeed,
  unassignedCount = 0,
  onOpenNavigation,
}: DashboardHeaderProps) {
  const role = getRoleFromPath(pathname);
  const roleMeta = dashboardRoleMeta[role];

  return (
    <header className="dashboard-topbar sticky top-0 z-40">
      <div className="mx-auto max-w-[1240px] px-4 py-4 sm:px-6 lg:px-10 lg:py-5">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div className="flex min-w-0 items-start gap-4">
            <Button
              variant="outline"
              size="icon-sm"
              className="mt-1 border-white/70 bg-white/86 text-muted-foreground shadow-[0_10px_26px_rgba(15,23,42,0.08)] hover:bg-white lg:hidden"
              onClick={onOpenNavigation}
              aria-label="Open navigation"
            >
              <Menu className="size-4" aria-hidden="true" />
            </Button>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="dashboard-pill px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em]">
                  {role}
                </span>
                <span className="dashboard-pill hidden px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.16em] sm:inline-flex">
                  Operational visibility
                </span>
              </div>

              <h1 className="mt-3 truncate text-xl font-semibold tracking-[-0.02em] text-foreground sm:text-[2rem]">
                {roleMeta.label}
              </h1>
              <p className="mt-1.5 max-w-2xl text-sm leading-6 text-text-secondary">
                {roleMeta.description}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 self-end xl:self-auto">
            {role === "admin" && unassignedCount > 0 && (
              <Button asChild variant="outline" size="sm" className="hidden gap-2 border-status-pending/30 bg-status-pending/5 px-3 text-status-pending hover:bg-status-pending/10 sm:flex">
                <Link href="/admin/queues">
                  <Inbox className="size-4" />
                  <span>{unassignedCount} unassigned</span>
                </Link>
              </Button>
            )}

            <NotificationCenter
              notifications={notificationFeed.items}
              unreadCount={notificationFeed.unreadCount}
            />

            <div className="hidden h-8 w-px bg-border sm:block" />
            <UserProfileMenu profile={profile} />
          </div>
        </div>

        <div className="dashboard-frost-panel mt-5 flex flex-col gap-3 p-3 sm:p-4 xl:flex-row xl:items-center">
          <div className="min-w-0 flex-1">
            <GlobalSearch />
          </div>

          {preferences.showSearchHints ? (
            <div className="dashboard-pill hidden px-3 py-2 text-[12px] font-medium xl:flex">
              <span className="h-2 w-2 rounded-full bg-primary shadow-[0_0_0_5px_rgba(35,32,29,0.08)]" />
              Search spans tickets, users, and knowledge records
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
