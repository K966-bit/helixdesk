import { Inbox } from "lucide-react";
import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type EmptyStateProps = {
  title: string;
  description: string;
  icon?: LucideIcon;
  action?: React.ReactNode;
  className?: string;
};

export function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "dashboard-state-card flex flex-col items-center justify-center gap-4 overflow-hidden border border-dashed border-slate-300/90 px-6 py-12 text-center",
        className,
      )}
    >
      <div className="dashboard-icon-chip p-3.5 text-foreground">
        <Icon className="size-5" aria-hidden="true" />
      </div>
      <div className="space-y-2">
        <h3 className="text-base font-semibold text-foreground text-safe-wrap">{title}</h3>
        <p className="max-w-md text-sm leading-6 text-text-secondary text-safe-wrap">{description}</p>
      </div>
      {action ? <div className="pt-1">{action}</div> : null}
    </div>
  );
}
