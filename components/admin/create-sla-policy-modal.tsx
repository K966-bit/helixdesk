"use client";

import * as React from "react";
import { useActionState } from "react";
import { Check, Plus, ShieldCheck } from "lucide-react";

import {
  createSlaPolicyAction,
} from "@/app/(dashboard)/admin/sla/actions";
import { initialAdminSlaActionState } from "@/app/(dashboard)/admin/sla/action-state";
import { ModalContainer } from "@/components/overlays/modal-container";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const inputClassName =
  "dashboard-command h-11 w-full rounded-xl px-4 text-sm text-slate-900 outline-none ring-black/8 transition-all duration-200 placeholder:text-slate-400 hover:border-stone-400 focus:border-stone-400 focus:ring-[3px]";

function CreateSlaPolicyModalBody({
  onOpenChange,
}: {
  onOpenChange: (open: boolean) => void;
}) {
  const formRef = React.useRef<HTMLFormElement | null>(null);
  const [state, action, pending] = useActionState(
    createSlaPolicyAction,
    initialAdminSlaActionState,
  );

  React.useEffect(() => {
    if (state.status === "success") {
      formRef.current?.reset();
      const timer = window.setTimeout(() => onOpenChange(false), 900);
      return () => window.clearTimeout(timer);
    }
  }, [onOpenChange, state.status]);

  return (
    <ModalContainer
      open
      onOpenChange={onOpenChange}
      title="Create SLA Policy"
      description="Define a policy that maps ticket priority to response and resolution targets without changing the surrounding admin workflow."
      size="md"
      footer={
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[12px] leading-5 text-slate-600">
            Policies are persisted immediately and become available to admin workflows after save.
          </p>
          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="ghost"
              onClick={() => onOpenChange(false)}
              className="text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              form="create-sla-policy-form"
              disabled={pending}
              className="bg-[#24211e] text-white shadow-[0_18px_34px_rgba(32,29,26,0.2)] hover:bg-[#161412]"
            >
              <ShieldCheck className="size-4" aria-hidden="true" />
              {pending ? "Creating..." : "Create Policy"}
            </Button>
          </div>
        </div>
      }
    >
      <form
        ref={formRef}
        action={action}
        id="create-sla-policy-form"
        className="space-y-6 p-6 sm:p-7"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="sla-name" className="block text-sm font-medium text-foreground">
              Policy Name
            </label>
            <input
              id="sla-name"
              name="name"
              required
              maxLength={120}
              className={inputClassName}
              placeholder="Critical Incident Coverage"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="sla-priority" className="block text-sm font-medium text-foreground">
              Priority
            </label>
            <select
              id="sla-priority"
              name="priority"
              defaultValue="medium"
              className={inputClassName}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <label htmlFor="sla-first-response" className="block text-sm font-medium text-foreground">
              First Response Target (minutes)
            </label>
            <input
              id="sla-first-response"
              name="firstResponseTargetMinutes"
              type="number"
              min={1}
              required
              className={inputClassName}
              placeholder="15"
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="sla-resolution" className="block text-sm font-medium text-foreground">
              Resolution Target (minutes)
            </label>
            <input
              id="sla-resolution"
              name="resolutionTargetMinutes"
              type="number"
              min={1}
              required
              className={inputClassName}
              placeholder="240"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_12rem]">
          <div className="space-y-2">
            <label htmlFor="sla-description" className="block text-sm font-medium text-foreground">
              Notes
            </label>
            <textarea
              id="sla-description"
              name="description"
              maxLength={400}
              rows={4}
              className={cn(inputClassName, "h-auto min-h-28 py-3 resize-none")}
              placeholder="Use this policy for high-touch incidents that require immediate queue ownership."
            />
          </div>

          <div className="space-y-2">
            <label htmlFor="sla-status" className="block text-sm font-medium text-foreground">
              Status
            </label>
            <select
              id="sla-status"
              name="status"
              defaultValue="active"
              className={inputClassName}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>

        {state.status !== "idle" && state.message ? (
          <div
            className={cn(
              "flex items-start gap-3 rounded-xl border px-4 py-3 text-sm shadow-sm",
              state.status === "error"
                ? "border-red-200 bg-red-50 text-red-700"
                : "border-green-200 bg-green-50 text-green-700",
            )}
          >
            {state.status === "success" ? (
              <Check className="mt-0.5 size-4 shrink-0" />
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

export function CreateSlaPolicyModal() {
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
        Create Policy
      </Button>

      {open ? (
        <CreateSlaPolicyModalBody
          key={dialogKey}
          onOpenChange={handleOpenChange}
        />
      ) : null}
    </>
  );
}
