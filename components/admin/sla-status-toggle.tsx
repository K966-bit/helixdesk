"use client";

import { useState, useTransition } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import { toggleSlaPolicyAction } from "@/app/(dashboard)/admin/sla/actions";
import { cn } from "@/lib/utils";

export function SlaStatusToggle({ 
  policyId, 
  initialActive 
}: { 
  policyId: string; 
  initialActive: boolean; 
}) {
  const [isActive, setIsActive] = useState(initialActive);
  const [isPending, startTransition] = useTransition();

  const handleToggle = () => {
    const nextState = !isActive;
    startTransition(async () => {
      const result = await toggleSlaPolicyAction(policyId, nextState);
      if (result.ok) {
        setIsActive(nextState);
        toast.success(result.message);
      } else {
        toast.error(result.message);
      }
    });
  };

  return (
    <button
      onClick={handleToggle}
      disabled={isPending}
      className={cn(
        "inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] transition-all hover:opacity-80 active:scale-95 disabled:opacity-50",
        isActive
          ? "border-green-200 bg-green-50 text-green-700"
          : "border-slate-200 bg-slate-100 text-slate-500",
      )}
    >
      {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
      {isActive ? "Active" : "Inactive"}
    </button>
  );
}
