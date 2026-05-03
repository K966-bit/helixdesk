import { Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";

type LoadingStateProps = {
  title?: string;
  description?: string;
  className?: string;
  compact?: boolean;
};

export function LoadingState({
  title = "Loading content",
  description = "Please wait while we prepare this view.",
  className,
  compact = false,
}: LoadingStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center",
        compact
          ? "gap-2 py-6"
          : "dashboard-state-card gap-4 overflow-hidden px-6 py-12",
        className,
      )}
      role="status"
      aria-live="polite"
    >
      <div className={cn("rounded-xl border p-3.5", compact ? "border-transparent p-0" : "border-slate-200 bg-slate-50/90 shadow-[inset_0_1px_0_rgba(255,255,255,0.9)]")}>
        <Loader2 className="size-5 animate-spin text-foreground" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        <p className="max-w-md text-sm leading-6 text-text-secondary">{description}</p>
      </div>
    </div>
  );
}
