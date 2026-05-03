import { TriangleAlert } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type ErrorStateProps = {
  title: string;
  description: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  className?: string;
};

export function ErrorState({
  title,
  description,
  icon: Icon = TriangleAlert,
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      className={cn(
        "dashboard-state-card flex flex-col items-center justify-center gap-4 overflow-hidden border border-red-200 bg-[linear-gradient(180deg,rgba(254,242,242,0.92),rgba(255,255,255,0.95))] px-6 py-12 text-center",
        className,
      )}
      role="alert"
    >
      <div className="flex items-center justify-center rounded-2xl border border-red-200 bg-red-100 p-3.5 text-red-500 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]">
        <Icon className="size-5" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        <p className="max-w-md text-sm leading-6 text-text-secondary">{description}</p>
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
