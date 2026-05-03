"use client";

import { useActionState } from "react";
import { MessageSquareMore } from "lucide-react";

import {
  addRequesterCommentAction,
} from "@/app/(dashboard)/requester/tickets/[ticketId]/actions";
import { initialAddRequesterCommentState } from "@/app/(dashboard)/requester/tickets/[ticketId]/action-state";
import { Button } from "@/components/ui/button";

type TicketCommentFormProps = {
  ticketId: string;
};

export function TicketCommentForm({ ticketId }: TicketCommentFormProps) {
  const [state, action, pending] = useActionState(
    addRequesterCommentAction,
    initialAddRequesterCommentState,
  );

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="ticketId" value={ticketId} />

      <label htmlFor="comment-body" className="block text-sm font-medium text-foreground">
        Add comment
      </label>

      <textarea
        id="comment-body"
        name="body"
        required
        rows={5}
        maxLength={1500}
        className="w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none ring-primary/25 transition focus:ring-3"
        placeholder="Share more detail, answer follow-up questions, or provide new context."
      />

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
          {pending ? "Posting..." : "Post Comment"}
        </Button>
      </div>
    </form>
  );
}
