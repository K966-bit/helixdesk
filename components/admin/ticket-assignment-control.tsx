"use client";

import * as React from "react";
import { UserPlus, Loader2, Check } from "lucide-react";
import { assignTicketAction } from "@/app/(dashboard)/admin/tickets/actions";
import { cn } from "@/lib/utils";

type Agent = {
  id: string;
  fullName: string | null;
  email: string;
};

export function TicketAssignmentControl({
  ticketId,
  currentAgentId,
  agents,
}: {
  ticketId: string;
  currentAgentId: string | null;
  agents: Agent[];
}) {
  const [isPending, setIsPending] = React.useState(false);
  const [success, setSuccess] = React.useState(false);

  async function handleAssign(e: React.ChangeEvent<HTMLSelectElement>) {
    const assigneeId = e.target.value;
    if (assigneeId === (currentAgentId || "unassigned")) return;

    setIsPending(true);
    setSuccess(false);

    const formData = new FormData();
    formData.append("ticketId", ticketId);
    formData.append("assigneeId", assigneeId);

    const result = await assignTicketAction(formData);

    if (result.ok) {
      setSuccess(true);
      setTimeout(() => setSuccess(false), 2000);
    } else {
      alert(result.message);
    }
    
    setIsPending(false);
  }

  return (
    <div className="relative flex items-center gap-2">
      <div className="relative flex-1">
        <select
          disabled={isPending}
          value={currentAgentId || "unassigned"}
          onChange={handleAssign}
          className={cn(
            "h-9 w-full appearance-none rounded-lg border border-stone-200 bg-white pl-8 pr-8 text-[12px] font-medium text-foreground transition-all duration-200 hover:border-stone-300 focus:border-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-400/10 disabled:opacity-60",
            success && "border-green-500 bg-green-50 text-green-700"
          )}
        >
          <option value="unassigned">Unassigned</option>
          {agents.map((agent) => (
            <option key={agent.id} value={agent.id}>
              {agent.fullName || agent.email}
            </option>
          ))}
        </select>
        <div className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-text-muted">
          {isPending ? (
            <Loader2 className="size-3.5 animate-spin" />
          ) : success ? (
            <Check className="size-3.5 text-green-600" />
          ) : (
            <UserPlus className="size-3.5" />
          )}
        </div>
        <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 border-l border-stone-200 pl-2">
          <svg
            className="size-3 text-text-muted"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>
    </div>
  );
}
