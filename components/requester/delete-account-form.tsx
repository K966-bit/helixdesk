"use client";

import { useActionState } from "react";
import { AlertTriangle, Trash2 } from "lucide-react";

import {
  deleteRequesterAccountAction,
} from "@/app/(dashboard)/requester/settings/actions";
import { initialDeleteRequesterAccountState } from "@/app/(dashboard)/requester/settings/action-state";
import { Button } from "@/components/ui/button";
import { accountDeleteConfirmationText } from "@/lib/validations/requester-account";

type DeleteAccountFormProps = {
  email: string;
};

export function DeleteAccountForm({ email }: DeleteAccountFormProps) {
  const [state, action, pending] = useActionState(
    deleteRequesterAccountAction,
    initialDeleteRequesterAccountState,
  );

  return (
    <form action={action} className="space-y-4">
      <div className="rounded-lg border border-destructive/30 bg-destructive/8 px-3 py-2 text-sm text-destructive">
        <p className="inline-flex items-start gap-2">
          <AlertTriangle className="mt-0.5 size-4" aria-hidden="true" />
          Deleting your account is permanent. Tickets, comments, and access cannot be restored.
        </p>
      </div>

      <div>
        <label
          htmlFor="delete-confirm-email"
          className="block text-sm font-medium text-foreground"
        >
          Confirm your email
        </label>
        <input
          id="delete-confirm-email"
          name="confirmEmail"
          type="email"
          required
          defaultValue={email}
          autoComplete="email"
          className="mt-1 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none ring-primary/25 transition focus:ring-3"
        />
      </div>

      <div>
        <label htmlFor="delete-confirm-text" className="block text-sm font-medium text-foreground">
          Type confirmation text
        </label>
        <input
          id="delete-confirm-text"
          name="confirmText"
          required
          className="mt-1 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none ring-primary/25 transition focus:ring-3"
          placeholder={accountDeleteConfirmationText}
        />
        <p className="mt-1 text-xs text-text-secondary">Type exactly: {accountDeleteConfirmationText}</p>
      </div>

      <div>
        <label htmlFor="delete-reason" className="block text-sm font-medium text-foreground">
          Reason (optional)
        </label>
        <textarea
          id="delete-reason"
          name="reason"
          rows={3}
          maxLength={400}
          className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none ring-primary/25 transition focus:ring-3"
          placeholder="Tell us why you're leaving so we can improve."
        />
      </div>

      {state.status === "error" && state.message ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/8 px-3 py-2 text-sm text-destructive">
          {state.message}
        </p>
      ) : null}

      <Button type="submit" variant="destructive" disabled={pending}>
        <Trash2 className="size-4" aria-hidden="true" />
        {pending ? "Deleting account..." : "Delete My Account"}
      </Button>
    </form>
  );
}
