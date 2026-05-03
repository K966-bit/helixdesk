import { UserRoundCog } from "lucide-react";

import { DeleteAccountForm } from "@/components/requester/delete-account-form";
import { RequesterProfileForm } from "@/components/requester/requester-profile-form";
import { requireRole } from "@/lib/auth/guards";

export default async function RequesterSettingsPage() {
  const profile = await requireRole("requester");

  return (
    <div className="space-y-6">
      <section className="surface-card p-6 sm:p-7">
        <div className="mb-5 flex items-center gap-2">
          <UserRoundCog className="size-4 text-primary" aria-hidden="true" />
          <h2 className="text-2xl font-semibold">Profile & Settings</h2>
        </div>

        <p className="max-w-3xl text-sm text-text-secondary">
          Manage your requester profile details and security-sensitive account actions.
        </p>

        <div className="mt-6">
          <RequesterProfileForm fullName={profile.fullName} email={profile.email} />
        </div>
      </section>

      <section className="surface-card border-destructive/25 p-6 sm:p-7">
        <h3 className="text-lg font-semibold text-foreground">Delete Account</h3>
        <p className="mt-1 text-sm text-text-secondary">
          This permanently removes your HelixDesk requester account.
        </p>

        <div className="mt-5">
          <DeleteAccountForm email={profile.email} />
        </div>
      </section>
    </div>
  );
}
