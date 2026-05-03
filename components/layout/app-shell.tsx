"use client";

import * as React from "react";
import { usePathname } from "next/navigation";

import { DashboardHeader } from "@/components/layout/dashboard-header";
import { DashboardSidebar } from "@/components/layout/dashboard-sidebar";
import { ModalContainer } from "@/components/overlays/modal-container";
import type { AppProfile } from "@/lib/auth/types";
import type { NotificationFeed } from "@/lib/notifications/notifications";
import type { AppUserPreferences } from "@/lib/auth/user-preferences";

type AppShellProps = {
  children: React.ReactNode;
  profile: AppProfile;
  preferences: AppUserPreferences;
  notificationFeed: NotificationFeed;
  unassignedCount?: number;
};

export function AppShell({
  children,
  profile,
  preferences,
  notificationFeed,
  unassignedCount = 0,
}: AppShellProps) {
  const pathname = usePathname() ?? "/requester";
  const [isMobileNavOpen, setIsMobileNavOpen] = React.useState(false);

  return (
    <div className="dashboard-shell relative min-h-screen overflow-x-clip text-foreground">
      <div className="relative z-10 mx-auto flex min-h-screen w-full max-w-[1700px]">
        <DashboardSidebar pathname={pathname} className="hidden lg:flex" />

        <div className="relative flex min-h-screen min-w-0 flex-1 flex-col">
          <DashboardHeader
            pathname={pathname}
            profile={profile}
            preferences={preferences}
            notificationFeed={notificationFeed}
            unassignedCount={unassignedCount}
            onOpenNavigation={() => setIsMobileNavOpen(true)}
          />
          <main className="relative flex-1 px-4 pb-12 pt-5 sm:px-6 lg:px-10 lg:pt-7">
            <div className="relative mx-auto w-full max-w-[1240px]">{children}</div>
          </main>
        </div>
      </div>

      <ModalContainer
        open={isMobileNavOpen}
        onOpenChange={setIsMobileNavOpen}
        title="Workspace Navigation"
        description="Switch between requester, agent, and admin workspaces without leaving the current shell."
        size="sm"
      >
        <DashboardSidebar
          pathname={pathname}
          className="w-full border-none"
          onNavigate={() => setIsMobileNavOpen(false)}
        />
      </ModalContainer>
    </div>
  );
}
