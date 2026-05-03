"use client";

import * as React from "react";
import { useActionState } from "react";
import { Check, Copy, Eye, EyeOff, KeyRound, RefreshCw, ShieldCheck } from "lucide-react";

import {
  reissueAgentAccessAction,
} from "@/app/(dashboard)/admin/users/actions";
import { initialAdminUsersActionState } from "@/app/(dashboard)/admin/users/action-state";
import { ModalContainer } from "@/components/overlays/modal-container";
import { Button } from "@/components/ui/button";
import { generateTemporaryPassword } from "@/lib/auth/agent-credentials";
import type { AgentUser } from "@/lib/auth/agent-management";
import { cn } from "@/lib/utils";

const generatedFieldClassName =
  "dashboard-command h-12 w-full rounded-xl bg-slate-50/90 px-4 text-sm font-mono tracking-[0.16em] text-slate-900 outline-none";

const actionButtonClassName =
  "flex h-8 items-center justify-center rounded-lg border border-white/90 bg-white/90 px-2.5 text-slate-600 shadow-[0_10px_20px_rgba(15,23,42,0.05)] transition-all duration-200 hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-60";

function ReissueAgentAccessModalBody({
  agent,
  onOpenChange,
}: {
  agent: AgentUser;
  onOpenChange: (open: boolean) => void;
}) {
  const [state, action, pending] = useActionState(
    reissueAgentAccessAction,
    initialAdminUsersActionState,
  );
  const [tempPassword, setTempPassword] = React.useState(() => generateTemporaryPassword());
  const [showPassword, setShowPassword] = React.useState(false);
  const [copiedPass, setCopiedPass] = React.useState(false);
  const isReissued = state.status === "success" || state.status === "warning";

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(tempPassword);
      setCopiedPass(true);
      window.setTimeout(() => setCopiedPass(false), 1800);
    } catch (error) {
      console.error("Failed to copy temporary password.", error);
    }
  };

  const handleRegeneratePassword = () => {
    if (isReissued) {
      return;
    }

    setTempPassword(generateTemporaryPassword());
    setCopiedPass(false);
    setShowPassword(true);
    window.setTimeout(() => setShowPassword(false), 2500);
  };

  return (
    <ModalContainer
      open
      onOpenChange={onOpenChange}
      title="Reissue Agent Access"
      description="Generate a new temporary password, require a reset on next sign-in, and keep the credential visible only long enough to share securely."
      size="md"
      footer={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] leading-5 text-slate-600 text-safe-wrap">
            {isReissued
              ? "Access reissued. Share the new temporary password now because it will not be retrievable after this modal closes."
              : "Reissuing access keeps the agent record intact while forcing a fresh password change on next login."}
          </p>
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              {isReissued ? "Close" : "Cancel"}
            </Button>
            <Button
              type="submit"
              form={`reissue-access-form-${agent.id}`}
              disabled={pending || isReissued}
              className="bg-[#24211e] text-white shadow-[0_18px_34px_rgba(32,29,26,0.2)] hover:bg-[#161412]"
            >
              <KeyRound className="size-4" aria-hidden="true" />
              {pending ? "Reissuing..." : isReissued ? "Reissued" : "Reissue Access"}
            </Button>
          </div>
        </div>
      }
    >
      <form
        id={`reissue-access-form-${agent.id}`}
        action={action}
        className="space-y-6 p-6 sm:p-7"
      >
        <input type="hidden" name="agentId" value={agent.id} />

        <div className="dashboard-panel-muted p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
            Agent Context
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Agent
              </p>
              <p className="mt-1 text-sm font-semibold text-foreground text-safe-wrap">
                {agent.fullName ?? agent.email}
              </p>
              <p className="mt-1 text-[12px] text-text-secondary text-safe-wrap">{agent.email}</p>
            </div>
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                System ID
              </p>
              <p className="mt-1 font-mono text-sm tracking-[0.14em] text-foreground break-all">
                {agent.systemId ?? "Not assigned"}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white/76 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <label className="text-[13px] font-medium text-slate-900" htmlFor={`reissue-temp-password-${agent.id}`}>
                New Temporary Password
              </label>
              <p className="mt-1 text-[12px] leading-5 text-slate-600 text-safe-wrap">
                Share securely with the agent. HelixDesk will enforce another password change at the next sign-in.
              </p>
            </div>
            <span className="dashboard-pill px-3 py-1 text-[11px] font-medium">
              Reset required
            </span>
          </div>

          <div className="relative mt-4">
            <input
              id={`reissue-temp-password-${agent.id}`}
              name="temporaryPassword"
              type={showPassword ? "text" : "password"}
              required
              readOnly
              value={tempPassword}
              className={`${generatedFieldClassName} pr-44`}
            />
            <div className="absolute inset-y-2 right-2 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className={actionButtonClassName}
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className={actionButtonClassName}
                title="Copy temporary password"
              >
                {copiedPass ? <Check className="size-4 text-green-500" /> : <Copy className="size-4" />}
              </button>
              <button
                type="button"
                onClick={handleRegeneratePassword}
                disabled={isReissued}
                className={actionButtonClassName}
                title="Regenerate temporary password"
              >
                <RefreshCw className="size-4" />
              </button>
            </div>
          </div>
        </div>

        {state.status !== "idle" && state.message ? (
          <div
            className={cn(
              "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm",
              state.status === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : state.status === "warning"
                  ? "border-amber-200 bg-amber-50 text-amber-800"
                  : "border-green-200 bg-green-50 text-green-700",
            )}
          >
            {state.status === "success" ? (
              <Check className="mt-0.5 size-4 shrink-0" />
            ) : state.status === "warning" ? (
              <ShieldCheck className="mt-0.5 size-4 shrink-0" />
            ) : (
              <ShieldCheck className="mt-0.5 size-4 shrink-0" />
            )}
            <p className="leading-6 text-safe-wrap">{state.message}</p>
          </div>
        ) : null}
      </form>
    </ModalContainer>
  );
}

export function ReissueAgentAccessModal({ agent }: { agent: AgentUser }) {
  const [open, setOpen] = React.useState(false);
  const [dialogKey, setDialogKey] = React.useState(0);

  const handleOpenChange = React.useCallback((nextOpen: boolean) => {
    setOpen(nextOpen);

    if (!nextOpen) {
      setDialogKey((current) => current + 1);
    }
  }, []);

  return (
    <>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={!agent.isActive}
        onClick={() => setOpen(true)}
        className="border-stone-300 bg-white/90 text-slate-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        <KeyRound className="size-4" aria-hidden="true" />
        Reissue Access
      </Button>

      {open ? (
        <ReissueAgentAccessModalBody
          key={dialogKey}
          agent={agent}
          onOpenChange={handleOpenChange}
        />
      ) : null}
    </>
  );
}
