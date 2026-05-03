"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";

import {
  updateRequesterProfileAction,
} from "@/app/(dashboard)/requester/settings/actions";
import { initialRequesterSettingsActionState } from "@/app/(dashboard)/requester/settings/action-state";
import { Button } from "@/components/ui/button";

type RequesterProfileFormProps = {
  fullName: string | null;
  email: string;
};

export function RequesterProfileForm({ fullName, email }: RequesterProfileFormProps) {
  const [state, action, pending] = useActionState(
    updateRequesterProfileAction,
    initialRequesterSettingsActionState,
  );

  return (
    <form action={action} className="space-y-4">
      <div>
        <label htmlFor="settings-email" className="block text-sm font-medium text-foreground">
          Email
        </label>
        <input
          id="settings-email"
          value={email}
          readOnly
          className="mt-1 h-10 w-full rounded-lg border border-border bg-surface-alt px-3 text-sm text-text-secondary"
        />
      </div>

      <div>
        <label htmlFor="settings-name" className="block text-sm font-medium text-foreground">
          Full name
        </label>
        <input
          id="settings-name"
          name="fullName"
          defaultValue={fullName ?? ""}
          maxLength={120}
          className="mt-1 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none ring-primary/25 transition focus:ring-3"
          placeholder="Your display name"
        />
      </div>

      {state.status === "error" && state.message ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/8 px-3 py-2 text-sm text-destructive">
          {state.message}
        </p>
      ) : null}

      {state.status === "success" && state.message ? (
        <p className="rounded-lg border border-accent/30 bg-accent-soft/60 px-3 py-2 text-sm text-accent">
          {state.message}
        </p>
      ) : null}

      <Button type="submit" disabled={pending}>
        <Save className="size-4" aria-hidden="true" />
        {pending ? "Saving..." : "Save Changes"}
      </Button>
    </form>
  );
}
