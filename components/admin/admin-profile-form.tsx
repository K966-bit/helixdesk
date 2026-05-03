"use client";

import { useActionState } from "react";
import { BadgeCheck, Save } from "lucide-react";

import {
  updateAdminProfileAction,
} from "@/app/(dashboard)/admin/settings/actions";
import { initialAdminSettingsActionState } from "@/app/(dashboard)/admin/settings/action-state";
import { Button } from "@/components/ui/button";
import type { AppProfile } from "@/lib/auth/types";

type AdminProfileFormProps = {
  profile: AppProfile;
};

function getRoleLabel(profile: AppProfile) {
  if (profile.role === "admin") {
    return "Administrator";
  }

  if (profile.role === "agent") {
    return "Agent";
  }

  return "Requester";
}

export function AdminProfileForm({ profile }: AdminProfileFormProps) {
  const [state, action, pending] = useActionState(
    updateAdminProfileAction,
    initialAdminSettingsActionState,
  );

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="admin-settings-email" className="block text-sm font-medium text-foreground">
            Work Email
          </label>
          <input
            id="admin-settings-email"
            value={profile.email}
            readOnly
            className="dashboard-command h-11 w-full rounded-xl px-4 text-sm text-text-secondary"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="admin-settings-role" className="block text-sm font-medium text-foreground">
            Access Role
          </label>
          <div className="dashboard-command flex h-11 items-center gap-3 rounded-xl px-4 text-sm text-foreground">
            <BadgeCheck className="size-4 text-foreground" aria-hidden="true" />
            <span>{getRoleLabel(profile)}</span>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="admin-settings-name" className="block text-sm font-medium text-foreground">
            Full Name
          </label>
          <input
            id="admin-settings-name"
            name="fullName"
            defaultValue={profile.fullName ?? ""}
            maxLength={120}
            className="dashboard-command h-11 w-full rounded-xl px-4 text-sm text-foreground outline-none ring-black/8 transition-all duration-200 focus:border-stone-400 focus:ring-[3px]"
            placeholder="Your display name"
          />
        </div>

        <div className="space-y-2">
          <label htmlFor="admin-settings-system-id" className="block text-sm font-medium text-foreground">
            System ID
          </label>
          <input
            id="admin-settings-system-id"
            value={profile.systemId ?? "Assigned on workforce profiles only"}
            readOnly
            className="dashboard-command h-11 w-full rounded-xl px-4 text-sm text-text-secondary"
          />
        </div>
      </div>

      {state.status === "error" && state.message ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.message}
        </p>
      ) : null}

      {state.status === "success" && state.message ? (
        <p className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {state.message}
        </p>
      ) : null}

      <Button
        type="submit"
        disabled={pending}
        className="bg-[#24211e] text-white shadow-[0_18px_34px_rgba(32,29,26,0.2)] hover:bg-[#161412]"
      >
        <Save className="size-4" aria-hidden="true" />
        {pending ? "Saving..." : "Save Profile"}
      </Button>
    </form>
  );
}
