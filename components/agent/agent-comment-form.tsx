"use client";

import { useActionState } from "react";
import { MessageSquareMore } from "lucide-react";

import {
  addAgentReplyAction,
} from "@/app/(dashboard)/agent/tickets/[ticketId]/actions";
import { initialAgentDetailActionState } from "@/app/(dashboard)/agent/tickets/[ticketId]/action-state";
import { Button } from "@/components/ui/button";

type AgentCommentFormProps = {
  ticketId: string;
};

export function AgentCommentForm({ ticketId }: AgentCommentFormProps) {
  const [state, action, pending] = useActionState(
    addAgentReplyAction,
    initialAgentDetailActionState,
  );

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="ticketId" value={ticketId} />

      <div className="grid gap-3 sm:grid-cols-[1fr_180px] sm:items-end">
        <div>
          <label htmlFor="agent-comment-body" className="block text-sm font-medium text-foreground">
            Message
          </label>
          <textarea
            id="agent-comment-body"
            name="body"
            required
            rows={5}
            maxLength={2000}
            className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none ring-primary/25 transition focus:ring-3"
            placeholder="Reply to the requester or add a private internal note."
          />
        </div>

        <div>
          <label htmlFor="agent-comment-visibility" className="block text-sm font-medium text-foreground">
            Visibility
          </label>
          <select
            id="agent-comment-visibility"
            name="visibility"
            defaultValue="public"
            className="mt-1 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none"
          >
            <option value="public">Public reply</option>
            <option value="internal">Internal note</option>
          </select>
        </div>
      </div>

      {state.status === "error" && state.message ? (
        <p className="rounded-lg border border-destructive/30 bg-destructive/8 px-3 py-2 text-sm text-destructive">
          {state.message}
        </p>
      ) : null}

      {state.status === "success" && state.message ? (
        <p className="rounded-lg border border-accent/30 bg-accent-soft/60 px-3 py-2 text-sm text-accent">
          {state.message}
        </p>
      ) : null}

      <div className="flex justify-end">
        <Button type="submit" disabled={pending}>
          <MessageSquareMore className="size-4" aria-hidden="true" />
          {pending ? "Posting..." : "Post Message"}
        </Button>
      </div>
    </form>
  );
}
