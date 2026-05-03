"use client";

import { useActionState, useState } from "react";
import { KeyRound, ShieldAlert, Eye, EyeOff } from "lucide-react";

import { completeFirstLoginResetAction } from "@/app/(auth)/reset-password/actions";
import { Button } from "@/components/ui/button";

const initialState = {
  status: "idle",
  message: "",
} as const;

export function FirstLoginResetForm({ initialFullName }: { initialFullName: string | null }) {
  const [state, action, pending] = useActionState(
    completeFirstLoginResetAction,
    initialState,
  );
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  return (
    <form action={action} className="space-y-4">
      <label className="block text-sm font-medium text-foreground" htmlFor="full-name">
        Full Name
      </label>
      <input
        id="full-name"
        name="fullName"
        type="text"
        required
        defaultValue={initialFullName ?? ""}
        autoComplete="name"
        className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none ring-primary/25 transition focus:ring-3"
        placeholder="Confirm or update your display name"
      />

      <label className="block text-sm font-medium text-foreground" htmlFor="new-password">
        New Password
      </label>
      <div className="relative">
        <input
          id="new-password"
          name="newPassword"
          type={showNewPassword ? "text" : "password"}
          required
          autoComplete="new-password"
          className="h-10 w-full rounded-lg border border-border bg-surface pl-3 pr-10 text-sm outline-none ring-primary/25 transition focus:ring-3"
          placeholder="Create a strong password"
        />
        <button
          type="button"
          onClick={() => setShowNewPassword(!showNewPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground transition-colors"
          aria-label={showNewPassword ? "Hide password" : "Show password"}
        >
          {showNewPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>

      <label className="block text-sm font-medium text-foreground" htmlFor="confirm-password">
        Confirm Password
      </label>
      <div className="relative">
        <input
          id="confirm-password"
          name="confirmPassword"
          type={showConfirmPassword ? "text" : "password"}
          required
          autoComplete="new-password"
          className="h-10 w-full rounded-lg border border-border bg-surface pl-3 pr-10 text-sm outline-none ring-primary/25 transition focus:ring-3"
          placeholder="Re-enter your password"
        />
        <button
          type="button"
          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground transition-colors"
          aria-label={showConfirmPassword ? "Hide password" : "Show password"}
        >
          {showConfirmPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      </div>

      <p className="rounded-lg border border-border bg-surface-alt px-3 py-2 text-xs text-text-secondary">
        Confirm your profile name and choose a password with at least 10 characters, uppercase, lowercase, and a number.
      </p>

      {state.status === "error" && state.message ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/8 px-3 py-2 text-sm text-destructive">
          <span className="inline-flex items-center gap-1.5">
            <ShieldAlert className="size-4" aria-hidden="true" />
            {state.message}
          </span>
        </p>
      ) : null}

      <Button type="submit" className="w-full" disabled={pending}>
        <KeyRound className="size-4" aria-hidden="true" />
        {pending ? "Saving Setup..." : "Save and Continue"}
      </Button>
    </form>
  );
}
