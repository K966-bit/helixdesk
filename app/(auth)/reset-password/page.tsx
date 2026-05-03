import { redirect } from "next/navigation";

import { FirstLoginResetForm } from "@/components/auth/first-login-reset-form";
import { HelixLogo } from "@/components/branding/helix-logo";
import { getRoleHomePath, requireCurrentProfile } from "@/lib/auth/guards";

export default async function ResetPasswordPage() {
  const profile = await requireCurrentProfile({ allowMustResetPassword: true });

  if (profile.role !== "agent") {
    redirect(getRoleHomePath(profile.role));
  }

  if (!profile.mustResetPassword) {
    redirect("/agent");
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center px-4 sm:px-6">
          <HelixLogo />
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 py-12 sm:px-6">
        <div className="surface-card p-6 sm:p-8">
          <p className="text-xs uppercase tracking-[0.16em] text-text-muted">Security Step</p>
          <h1 className="mt-2 text-2xl font-semibold">Reset Temporary Password</h1>
          <p className="mt-2 text-sm text-text-secondary">
            Your agent account is provisioned with a temporary password. Confirm your
            profile name and set a new password to unlock workspace access.
          </p>

          <div className="mt-6">
            <FirstLoginResetForm initialFullName={profile.fullName} />
          </div>
        </div>
      </main>
    </div>
  );
}
