"use client";

import { useActionState, useState } from "react";
import { Chrome, KeyRound, Mail, UserPlus, Users, Eye, EyeOff } from "lucide-react";

import {
  loginWithPasswordAction,
  signInWithGoogleAction,
  signUpRequesterAction,
} from "@/app/(auth)/login/actions";

const initialAuthActionState = { status: "idle" as const };
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LoginFormProps = {
  nextPath?: string;
  initialError?: string;
};

function StatusMessage({
  state,
  className,
}: {
  state: { status: "idle" | "error" | "success"; message?: string };
  className?: string;
}) {
  if (state.status === "idle" || !state.message) {
    return null;
  }

  const toneClass =
    state.status === "error"
      ? "border-destructive/30 bg-destructive/8 text-destructive"
      : "border-accent/30 bg-accent-soft/60 text-accent";

  return (
    <p className={cn("rounded-lg border px-3 py-2 text-sm", toneClass, className)}>
      {state.message}
    </p>
  );
}

export function LoginForm({ nextPath = "/requester", initialError }: LoginFormProps) {
  const [requesterSignInState, requesterSignInAction, requesterSignInPending] =
    useActionState(loginWithPasswordAction, initialAuthActionState);
  const [workforceSignInState, workforceSignInAction, workforceSignInPending] =
    useActionState(loginWithPasswordAction, initialAuthActionState);
  const [signUpState, signUpAction, signUpPending] = useActionState(
    signUpRequesterAction,
    initialAuthActionState,
  );
  const [googleState, googleAction, googlePending] = useActionState(
    signInWithGoogleAction,
    initialAuthActionState,
  );

  const [showRequesterPass, setShowRequesterPass] = useState(false);
  const [showWorkforcePass, setShowWorkforcePass] = useState(false);
  const [showSignUpPass, setShowSignUpPass] = useState(false);

  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="surface-card p-6 sm:p-7">
        <div className="mb-5 flex items-center gap-2">
          <Mail className="size-4 text-primary" aria-hidden="true" />
          <h2 className="text-lg font-semibold">Requester Access</h2>
        </div>

        <form action={requesterSignInAction} className="space-y-3">
          <input type="hidden" name="audience" value="requester" />
          <input type="hidden" name="next" value={nextPath} />

          <label className="block text-sm font-medium text-foreground" htmlFor="requester-identifier">
            Email
          </label>
          <input
            id="requester-identifier"
            name="identifier"
            type="email"
            required
            autoComplete="email"
            className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none ring-primary/25 transition focus:ring-3"
            placeholder="you@company.com"
          />

          <label className="block text-sm font-medium text-foreground" htmlFor="requester-password">
            Password
          </label>
          <div className="relative">
            <input
              id="requester-password"
              name="password"
              type={showRequesterPass ? "text" : "password"}
              required
              autoComplete="current-password"
              className="h-10 w-full rounded-lg border border-border bg-surface pl-3 pr-10 text-sm outline-none ring-primary/25 transition focus:ring-3"
              placeholder="Enter your password"
            />
            <button
              type="button"
              onClick={() => setShowRequesterPass(!showRequesterPass)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground transition-colors"
              aria-label={showRequesterPass ? "Hide password" : "Show password"}
            >
              {showRequesterPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            </button>
          </div>

          <StatusMessage state={requesterSignInState} />

          <Button type="submit" className="w-full" disabled={requesterSignInPending}>
            {requesterSignInPending ? "Signing in..." : "Sign In as Requester"}
          </Button>
        </form>

        <div className="my-5 h-px bg-border" />

        <form action={googleAction} className="space-y-3">
          <input type="hidden" name="next" value={nextPath} />
          <StatusMessage state={googleState} />

          <Button
            type="submit"
            variant="outline"
            className="w-full"
            disabled={googlePending}
          >
            <Chrome className="size-4" aria-hidden="true" />
            {googlePending ? "Redirecting..." : "Continue with Google"}
          </Button>
        </form>

        {initialError ? (
          <p className="mt-4 rounded-lg border border-destructive/30 bg-destructive/8 px-3 py-2 text-sm text-destructive">
            {initialError}
          </p>
        ) : null}
      </section>

      <div className="space-y-6">
        <section className="surface-card p-6 sm:p-7">
          <div className="mb-5 flex items-center gap-2">
            <Users className="size-4 text-accent" aria-hidden="true" />
            <h2 className="text-lg font-semibold">Agent / Admin Access</h2>
          </div>

          <form action={workforceSignInAction} className="space-y-3">
            <input type="hidden" name="audience" value="workforce" />
            <input type="hidden" name="next" value={nextPath} />

            <label className="block text-sm font-medium text-foreground" htmlFor="workforce-identifier">
              System ID or Email
            </label>
            <input
              id="workforce-identifier"
              name="identifier"
              required
              autoComplete="username"
              className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none ring-primary/25 transition focus:ring-3"
              placeholder="HD-AGT-001 or agent@company.com"
            />

            <label className="block text-sm font-medium text-foreground" htmlFor="workforce-password">
              Password
            </label>
            <div className="relative">
              <input
                id="workforce-password"
                name="password"
                type={showWorkforcePass ? "text" : "password"}
                required
                autoComplete="current-password"
                className="h-10 w-full rounded-lg border border-border bg-surface pl-3 pr-10 text-sm outline-none ring-primary/25 transition focus:ring-3"
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShowWorkforcePass(!showWorkforcePass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground transition-colors"
                aria-label={showWorkforcePass ? "Hide password" : "Show password"}
              >
                {showWorkforcePass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>

            <StatusMessage state={workforceSignInState} />

            <Button type="submit" className="w-full" disabled={workforceSignInPending}>
              <KeyRound className="size-4" aria-hidden="true" />
              {workforceSignInPending ? "Signing in..." : "Sign In to Workforce Portal"}
            </Button>
          </form>
        </section>

        <section className="surface-card p-6 sm:p-7">
          <div className="mb-5 flex items-center gap-2">
            <UserPlus className="size-4 text-primary" aria-hidden="true" />
            <h2 className="text-lg font-semibold">New Requester Registration</h2>
          </div>

          <form action={signUpAction} className="space-y-3">
            <input type="hidden" name="next" value={nextPath} />

            <label className="block text-sm font-medium text-foreground" htmlFor="signup-name">
              Full name
            </label>
            <input
              id="signup-name"
              name="fullName"
              autoComplete="name"
              className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none ring-primary/25 transition focus:ring-3"
              placeholder="Your full name"
            />

            <label className="block text-sm font-medium text-foreground" htmlFor="signup-email">
              Email
            </label>
            <input
              id="signup-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              className="h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none ring-primary/25 transition focus:ring-3"
              placeholder="you@company.com"
            />

            <label className="block text-sm font-medium text-foreground" htmlFor="signup-password">
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                name="password"
                type={showSignUpPass ? "text" : "password"}
                required
                autoComplete="new-password"
                className="h-10 w-full rounded-lg border border-border bg-surface pl-3 pr-10 text-sm outline-none ring-primary/25 transition focus:ring-3"
                placeholder="At least 8 characters"
              />
              <button
                type="button"
                onClick={() => setShowSignUpPass(!showSignUpPass)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-foreground transition-colors"
                aria-label={showSignUpPass ? "Hide password" : "Show password"}
              >
                {showSignUpPass ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
            </div>

            <StatusMessage state={signUpState} />

            <Button type="submit" variant="outline" className="w-full" disabled={signUpPending}>
              {signUpPending ? "Creating account..." : "Create Requester Account"}
            </Button>
          </form>
        </section>
      </div>
    </div>
  );
}