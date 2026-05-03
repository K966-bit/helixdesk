"use client";

import { useActionState } from "react";
import { RefreshCcw, Shuffle } from "lucide-react";

import {
  claimTicketAction,
  updateAgentAssignmentAction,
  updateAgentStatusAction,
} from "@/app/(dashboard)/agent/tickets/[ticketId]/actions";
import { initialAgentDetailActionState } from "@/app/(dashboard)/agent/tickets/[ticketId]/action-state";
import type { AgentAssignableUser } from "@/lib/agent/tickets";
import type { AgentTicketStatus } from "@/lib/validations/agent-ticket";
import { Button } from "@/components/ui/button";

type AgentTicketActionsFormProps = {
  ticketId: string;
  currentStatus: AgentTicketStatus;
  currentAssigneeId: string | null;
  assignableAgents: AgentAssignableUser[];
  canManageAssignment: boolean;
};

const statusOptions: { value: AgentTicketStatus; label: string }[] = [
  { value: "new", label: "New" },
  { value: "open", label: "Open" },
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "closed", label: "Closed" },
];

export function AgentTicketActionsForm({
  ticketId,
  currentStatus,
  currentAssigneeId,
  assignableAgents,
  canManageAssignment,
}: AgentTicketActionsFormProps) {
  const [statusState, statusAction, statusPending] = useActionState(
    updateAgentStatusAction,
    initialAgentDetailActionState,
  );

  const [assignmentState, assignmentAction, assignmentPending] = useActionState(
    updateAgentAssignmentAction,
    initialAgentDetailActionState,
  );

  const [claimState, claimAction, claimPending] = useActionState(
    claimTicketAction,
    initialAgentDetailActionState,
  );

  const isUnassigned = !currentAssigneeId;

  return (
    <div className="space-y-5">
      <form action={statusAction} className="space-y-3">
        <input type="hidden" name="ticketId" value={ticketId} />

        <div>
          <label htmlFor="ticket-status" className="block text-sm font-medium text-foreground">
            Update status
          </label>
          <select
            id="ticket-status"
            name="status"
            defaultValue={currentStatus}
            className="mt-1 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="ticket-status-note" className="block text-sm font-medium text-foreground">
            Status note (optional)
          </label>
          <textarea
            id="ticket-status-note"
            name="note"
            maxLength={300}
            rows={3}
            className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none ring-primary/25 transition focus:ring-3"
            placeholder="Internal context for this transition."
          />
        </div>

        {statusState.status === "error" && statusState.message ? (
          <p className="rounded-lg border border-destructive/30 bg-destructive/8 px-3 py-2 text-sm text-destructive">
            {statusState.message}
          </p>
        ) : null}

        {statusState.status === "success" && statusState.message ? (
          <p className="rounded-lg border border-accent/30 bg-accent-soft/60 px-3 py-2 text-sm text-accent">
            {statusState.message}
          </p>
        ) : null}

        <Button type="submit" disabled={statusPending}>
          <RefreshCcw className="size-4" aria-hidden="true" />
          {statusPending ? "Updating..." : "Update Status"}
        </Button>
      </form>

      {canManageAssignment ? (
        <form action={assignmentAction} className="space-y-3 border-t border-border pt-5">
          <input type="hidden" name="ticketId" value={ticketId} />

          <div>
            <label htmlFor="ticket-assignee" className="block text-sm font-medium text-foreground">
              Assign / Reassign
            </label>
            <select
              id="ticket-assignee"
              name="assigneeId"
              defaultValue={currentAssigneeId ?? "unassigned"}
              disabled={assignmentPending}
              className="mt-1 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              <option value="unassigned">Unassigned</option>
              {assignableAgents.map((agent) => (
                <option key={agent.id} value={agent.id}>
                  {agent.fullName ?? agent.email}
                  {agent.systemId ? ` (${agent.systemId})` : ""}
                </option>
              ))}
            </select>
          </div>

          {assignmentState.status === "error" && assignmentState.message ? (
            <p className="rounded-lg border border-destructive/30 bg-destructive/8 px-3 py-2 text-sm text-destructive">
              {assignmentState.message}
            </p>
          ) : null}

          {assignmentState.status === "success" && assignmentState.message ? (
            <p className="rounded-lg border border-accent/30 bg-accent-soft/60 px-3 py-2 text-sm text-accent">
              {assignmentState.message}
            </p>
          ) : null}

          <Button type="submit" variant="outline" disabled={assignmentPending}>
            <Shuffle className="size-4" aria-hidden="true" />
            {assignmentPending ? "Saving..." : "Save Assignment"}
          </Button>
        </form>
      ) : isUnassigned ? (
        <form action={claimAction} className="space-y-3 border-t border-border pt-5">
          <input type="hidden" name="ticketId" value={ticketId} />
          
          <p className="text-sm text-text-secondary">
            This ticket is currently unassigned. You can claim it to start working on it.
          </p>

          {claimState.status === "error" && claimState.message ? (
            <p className="rounded-lg border border-destructive/30 bg-destructive/8 px-3 py-2 text-sm text-destructive">
              {claimState.message}
            </p>
          ) : null}

          {claimState.status === "success" && claimState.message ? (
            <p className="rounded-lg border border-accent/30 bg-accent-soft/60 px-3 py-2 text-sm text-accent">
              {claimState.message}
            </p>
          ) : null}

          <Button type="submit" variant="outline" disabled={claimPending}>
            <Shuffle className="size-4" aria-hidden="true" />
            {claimPending ? "Claiming..." : "Claim Ticket"}
          </Button>
        </form>
      ) : (
        <div className="space-y-3 border-t border-border pt-5">
          <p className="text-xs text-text-secondary">
            Assignment controls are restricted to admins. This ticket is assigned to another agent.
          </p>
        </div>
      )}
    </div>
  );
}
