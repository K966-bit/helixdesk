import { AppShell } from "@/components/layout/app-shell";
import { requireCurrentProfile } from "@/lib/auth/guards";
import { getNotificationFeed } from "@/lib/notifications/notifications";
import { getUserPreferences } from "@/lib/auth/user-preferences-store";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type DashboardLayoutProps = {
  children: React.ReactNode;
};

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const profile = await requireCurrentProfile();
  const [preferences, notificationFeed] = await Promise.all([
    getUserPreferences(profile.id),
    getNotificationFeed(profile.id, { role: profile.role }),
  ]);

  let unassignedCount = 0;
  if (profile.role === "admin") {
    const supabase = await createSupabaseServerClient();
    const { count } = await supabase
      .from("tickets")
      .select("*", { count: "exact", head: true })
      .is("assigned_agent_id", null);
    unassignedCount = count ?? 0;
  }

  return (
    <AppShell
      profile={profile}
      preferences={preferences}
      notificationFeed={notificationFeed}
      unassignedCount={unassignedCount}
    >
      {children}
    </AppShell>
  );
}
