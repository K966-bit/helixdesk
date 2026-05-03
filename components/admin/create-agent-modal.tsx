"use client";

import * as React from "react";
import { useActionState } from "react";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  Fingerprint,
  KeyRound,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  UserCog,
} from "lucide-react";

import {
  createAgentAction,
} from "@/app/(dashboard)/admin/users/actions";
import { initialAdminUsersActionState } from "@/app/(dashboard)/admin/users/action-state";
import { ModalContainer } from "@/components/overlays/modal-container";
import { Button } from "@/components/ui/button";
import { generateAgentSystemId, generateTemporaryPassword } from "@/lib/auth/agent-credentials";
import { cn } from "@/lib/utils";

const inputClassName =
  "dashboard-command h-11 w-full rounded-xl px-4 text-sm text-slate-900 outline-none ring-black/8 transition-all duration-200 placeholder:text-slate-400 hover:border-stone-400 focus:border-stone-400 focus:ring-[3px]";

const generatedFieldClassName =
  "dashboard-command h-12 w-full rounded-xl bg-slate-50/90 px-4 text-sm font-mono tracking-[0.16em] text-slate-900 outline-none";

const sectionPanelClassName =
  "dashboard-panel-muted p-5 sm:p-6";

const actionButtonClassName =
  "flex h-8 items-center justify-center rounded-lg border border-white/90 bg-white/90 px-2.5 text-slate-600 shadow-[0_10px_20px_rgba(15,23,42,0.05)] transition-all duration-200 hover:border-stone-300 hover:bg-stone-50 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-60";

function CreateAgentModalBody({
  onOpenChange,
}: {
  onOpenChange: (open: boolean) => void;
}) {
  const [state, action, pending] = useActionState(
    createAgentAction,
    initialAdminUsersActionState,
  );
  const [systemId, setSystemId] = React.useState(() => generateAgentSystemId());
  const [tempPassword, setTempPassword] = React.useState(() => generateTemporaryPassword());
  const [showPassword, setShowPassword] = React.useState(false);
  const [copiedId, setCopiedId] = React.useState(false);
  const [copiedPass, setCopiedPass] = React.useState(false);
  const isProvisioned = state.status === "success" || state.status === "warning";

  const handleCopy = async (text: string, type: "id" | "pass") => {
    try {
      await navigator.clipboard.writeText(text);

      if (type === "id") {
        setCopiedId(true);
        window.setTimeout(() => setCopiedId(false), 1800);
      } else {
        setCopiedPass(true);
        window.setTimeout(() => setCopiedPass(false), 1800);
      }
    } catch (error) {
      console.error("Failed to copy generated credential.", error);
    }
  };

  const handleRegenerateSystemId = () => {
    if (isProvisioned) {
      return;
    }

    setSystemId(generateAgentSystemId());
    setCopiedId(false);
  };

  const handleRegeneratePassword = () => {
    if (isProvisioned) {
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
      title="Create Agent Account"
      description="Provision an agent with automated internal credentials and prepare their workspace without leaving the admin shell."
      size="lg"
      footer={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] leading-5 text-slate-600 text-safe-wrap">
            {isProvisioned
              ? "Account created. Share the credentials securely before closing this modal. The temporary password is not stored for later retrieval."
              : "Generated credentials follow the current provisioning flow and first-login reset policy."}
          </p>
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              {isProvisioned ? "Close" : "Cancel"}
            </Button>
            <Button
              type="submit"
              form="create-agent-form"
              disabled={pending || isProvisioned}
              className="bg-[#24211e] text-white shadow-[0_18px_34px_rgba(32,29,26,0.2)] hover:bg-[#161412]"
            >
              <UserCog className="size-4" aria-hidden="true" />
              <span>
                {pending ? "Creating..." : isProvisioned ? "Provisioned" : "Create Agent"}
              </span>
            </Button>
          </div>
        </div>
      }
    >
      <div className="grid gap-0 md:grid-cols-[minmax(0,1.45fr)_22rem]">
        <form
          action={action}
          id="create-agent-form"
          className="space-y-6 p-6 sm:p-8"
        >
          {state.status !== "idle" && state.message ? (
            <div
              className={cn(
                "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm animate-in fade-in slide-in-from-bottom-2",
                state.status === "error"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : state.status === "warning"
                    ? "border-amber-200 bg-amber-50 text-amber-800"
                    : "border-green-200 bg-green-50 text-green-700",
              )}
              aria-live="polite"
            >
              {state.status === "success" ? (
                <Check className="mt-0.5 size-4 shrink-0" />
              ) : state.status === "warning" ? (
                <ShieldCheck className="mt-0.5 size-4 shrink-0" />
              ) : (
                <ShieldCheck className="mt-0.5 size-4 shrink-0" />
              )}
              <div className="space-y-1">
                <p className="leading-6 text-safe-wrap">{state.message}</p>
                {isProvisioned ? (
                  <p className="text-[12px] leading-5 text-current/90 text-safe-wrap">
                    System ID {state.systemId ?? systemId} is now persisted and will appear in agent management immediately after refresh.
                  </p>
                ) : null}
              </div>
            </div>
          ) : null}

          <section className={sectionPanelClassName}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Identity Details
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600 text-safe-wrap">
                  Capture the human-facing profile while HelixDesk generates the internal credentials that back it.
                </p>
              </div>
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-[11px] font-medium text-slate-600">
                Required
              </span>
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div className="space-y-2.5">
                <label className="text-[13px] font-medium text-slate-900" htmlFor="agent-full-name">
                  Full Name
                </label>
                <input
                  id="agent-full-name"
                  name="fullName"
                  required
                  disabled={isProvisioned}
                  className={inputClassName}
                  placeholder="Amina Hassan"
                />
              </div>

              <div className="space-y-2.5">
                <label className="text-[13px] font-medium text-slate-900" htmlFor="agent-email">
                  Work Email
                </label>
                <input
                  id="agent-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  disabled={isProvisioned}
                  className={inputClassName}
                  placeholder="operations@company.com"
                />
              </div>
            </div>
          </section>

          <section className={sectionPanelClassName}>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                Generated Credentials
              </p>
              <p className="mt-2 text-sm leading-6 text-slate-600 text-safe-wrap">
                Credentials are generated here before submission so the admin can inspect, copy, and regenerate them deliberately.
              </p>
            </div>

            <div className="mt-5 space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white/76 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <label className="text-[13px] font-medium text-slate-900" htmlFor="agent-system-id">
                      System ID
                    </label>
                    <p className="mt-1 text-[12px] leading-5 text-slate-600 text-safe-wrap">
                      Auto-generated by default for audit-safe internal identity mapping.
                    </p>
                  </div>
                  <span className="dashboard-pill-active px-3 py-1 text-[11px] font-medium">
                    <Sparkles className="size-3.5" />
                    Auto-generated
                  </span>
                </div>

                <div className="relative mt-4">
                  <input
                    id="agent-system-id"
                    name="systemId"
                    required
                    readOnly
                    value={systemId}
                    className={`${generatedFieldClassName} pr-36`}
                  />
                  <div className="absolute inset-y-2 right-2 flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(systemId, "id")}
                      className={actionButtonClassName}
                      title="Copy system ID"
                    >
                      {copiedId ? <Check className="size-4 text-green-500" /> : <Copy className="size-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={handleRegenerateSystemId}
                      disabled={isProvisioned}
                      className={actionButtonClassName}
                      title="Regenerate system ID"
                    >
                      <RefreshCw className="size-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-start gap-2 text-[12px] leading-5 text-slate-600">
                  <Fingerprint className="mt-0.5 size-4 shrink-0 text-foreground" />
                  <p className="text-safe-wrap">
                    Read-only by default. Regenerate only if you need a fresh internal identifier before provisioning the profile.
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 bg-white/76 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <label className="text-[13px] font-medium text-slate-900" htmlFor="agent-temporary-password">
                      Temporary Password
                    </label>
                    <p className="mt-1 text-[12px] leading-5 text-slate-600 text-safe-wrap">
                      Share securely with the agent. HelixDesk will require a reset after the first sign-in.
                    </p>
                  </div>
                  <span className="dashboard-pill px-3 py-1 text-[11px] font-medium">
                    Reset on first login
                  </span>
                </div>

                <div className="relative mt-4">
                  <input
                    id="agent-temporary-password"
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
                      onClick={() => handleCopy(tempPassword, "pass")}
                      className={actionButtonClassName}
                      title="Copy temporary password"
                    >
                      {copiedPass ? <Check className="size-4 text-green-500" /> : <Copy className="size-4" />}
                    </button>
                    <button
                      type="button"
                      onClick={handleRegeneratePassword}
                      disabled={isProvisioned}
                      className={actionButtonClassName}
                      title="Regenerate temporary password"
                    >
                      <RefreshCw className="size-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-3 flex items-start gap-2 text-[12px] leading-5 text-slate-600">
                  <KeyRound className="mt-0.5 size-4 shrink-0 text-foreground" />
                  <p className="text-safe-wrap">
                    Visibility is temporary and intentional. Copy the password during provisioning if it needs to be shared with the agent.
                  </p>
                </div>
              </div>
            </div>
          </section>

        </form>

        <aside className="flex flex-col justify-between border-t border-slate-200/85 bg-slate-50/72 p-6 md:border-l md:border-t-0 sm:p-8">
          <div>
            <div className="flex items-start gap-3">
              <div className="dashboard-icon-chip flex h-12 w-12 items-center justify-center shadow-sm">
                <ShieldCheck className="size-5 text-foreground" />
              </div>
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  Provisioning Context
                </p>
                <h3 className="mt-2 text-lg font-semibold text-slate-900 text-safe-wrap">
                  Calm, governed account creation
                </h3>
                <p className="mt-2 text-sm leading-6 text-slate-600 text-safe-wrap">
                  The modal keeps the agent form on the left and the governance context on the right so the admin never loses sight of what is being created.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-3">
              {[
                {
                  label: "Identity",
                  value: "System ID is generated automatically and stored on the agent profile.",
                },
                {
                  label: "Password",
                  value: "Temporary password can be shown, copied, and regenerated before provisioning.",
                },
                {
                  label: "Recovery",
                  value: "Admins can later reissue access without storing plaintext credentials in the database.",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-white/90 bg-white/88 px-4 py-4 shadow-[0_14px_28px_rgba(15,23,42,0.05)]"
                >
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    {item.label}
                  </p>
                  <p className="mt-2 text-[13px] leading-6 text-slate-900 text-safe-wrap">{item.value}</p>
                </div>
              ))}
            </div>

            <ul className="mt-6 space-y-4 text-[13px] leading-6 text-slate-600">
              <li className="flex items-start gap-3">
                <span className="mt-[0.45rem] h-2 w-2 rounded-full bg-foreground" />
                <span className="text-safe-wrap">
                  Unique system IDs reduce collision risk and keep internal identity mapping clear.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-[0.45rem] h-2 w-2 rounded-full bg-slate-400" />
                <span className="text-safe-wrap">
                  Temporary passwords are generated before submit so the admin can inspect or replace them deliberately.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="mt-[0.45rem] h-2 w-2 rounded-full bg-foreground" />
                <span className="text-safe-wrap">
                  First-login reset enforcement stays intact, preserving the current security contract.
                </span>
              </li>
            </ul>
          </div>

          <div className="mt-6 rounded-xl border border-stone-800/90 bg-[#24211e] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/60">
              Provisioning Promise
            </p>
            <p className="mt-2 text-[13px] leading-6 text-white/82 text-safe-wrap">
              System IDs remain read-only by default, temporary passwords remain regenerable before submission, and recovery can happen later through reset-and-reissue instead of insecure plaintext retrieval.
            </p>
          </div>
        </aside>
      </div>
    </ModalContainer>
  );
}

export function CreateAgentModal() {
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
        onClick={() => setOpen(true)}
        className="bg-[#24211e] text-white shadow-[0_18px_34px_rgba(32,29,26,0.2)] hover:bg-[#161412]"
      >
        <Plus className="size-4" aria-hidden="true" />
        <span>Create Agent</span>
      </Button>

      {open ? (
        <CreateAgentModalBody
          key={dialogKey}
          onOpenChange={handleOpenChange}
        />
      ) : null}
    </>
  );
}
