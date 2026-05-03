import { Settings, UserRoundCog } from "lucide-react";

import { AdminPreferencesForm } from "@/components/admin/admin-preferences-form";
import { AdminProfileForm } from "@/components/admin/admin-profile-form";
import { requireRole } from "@/lib/auth/guards";
import { getUserPreferences } from "@/lib/auth/user-preferences-store";

export default async function AdminSettingsPage() {
  const profile = await requireRole("admin");
  const preferences = await getUserPreferences(profile.id);

  return (
    <div className="space-y-6">
      <section className="surface-card p-6 sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-text-muted">Admin Account</p>
            <h2 className="mt-2 text-2xl font-semibold">Profile & Preferences</h2>
            <p className="mt-2 max-w-3xl text-sm text-text-secondary">
              Keep your admin identity up to date and choose the dashboard preferences that shape how HelixDesk renders dates, tables, and header guidance.
            </p>
          </div>

          <div className="dashboard-panel-muted max-w-sm px-4 py-3.5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted">
              Workspace Defaults
            </p>
            <p className="mt-2 text-sm leading-6 text-text-secondary text-safe-wrap">
              Profile changes persist to Supabase immediately, while preference changes refresh the current shell so the header and admin tables reflect your chosen defaults.
            </p>
          </div>
        </div>
      </section>

      <section id="profile" className="surface-card overflow-hidden">
        <div className="flex flex-col gap-4 border-b border-border px-6 py-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <UserRoundCog className="size-4 text-primary" aria-hidden="true" />
              <h3 className="text-lg font-semibold">Profile</h3>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary text-safe-wrap">
              Review the current administrator identity that governs workforce access, audit visibility, and operational safeguards.
            </p>
          </div>

          <span className="dashboard-pill-active px-3 py-1.5 text-[11px] font-medium">
            <Settings className="size-3.5" />
            Governance session active
          </span>
        </div>

        <div className="p-6 sm:p-7">
          <AdminProfileForm profile={profile} />
        </div>
      </section>

      <section id="preferences" className="surface-card overflow-hidden">
        <div className="border-b border-border px-6 py-5">
          <h3 className="text-lg font-semibold">Preferences</h3>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-text-secondary text-safe-wrap">
            Choose how HelixDesk formats operational timestamps, whether dense tables are preferred, and how much search guidance appears in the shared admin shell.
          </p>
        </div>

        <div className="grid gap-6 p-6 lg:grid-cols-[minmax(0,1.3fr)_20rem] sm:p-7">
          <AdminPreferencesForm preferences={preferences} />

          <aside className="dashboard-panel-muted p-5">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted">
              Current Preference Snapshot
            </p>

            <div className="mt-4 space-y-3 text-sm text-text-secondary">
              <div className="rounded-xl border border-white/90 bg-white/88 px-4 py-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted">
                  Time Zone
                </p>
                <p className="mt-1 text-safe-wrap text-foreground">{preferences.timeZone}</p>
              </div>
              <div className="rounded-xl border border-white/90 bg-white/88 px-4 py-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted">
                  Time Format
                </p>
                <p className="mt-1 text-foreground">
                  {preferences.use24HourTime ? "24-hour clock" : "12-hour clock"}
                </p>
              </div>
              <div className="rounded-xl border border-white/90 bg-white/88 px-4 py-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted">
                  Workspace Density
                </p>
                <p className="mt-1 text-foreground">
                  {preferences.compactMode ? "Compact admin tables" : "Comfortable admin tables"}
                </p>
              </div>
              <div className="rounded-xl border border-white/90 bg-white/88 px-4 py-3">
                <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-text-muted">
                  Search Hints
                </p>
                <p className="mt-1 text-foreground">
                  {preferences.showSearchHints ? "Visible in the header" : "Hidden from the header"}
                </p>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
