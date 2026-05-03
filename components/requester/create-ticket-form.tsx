"use client";

import { useActionState } from "react";
import { FilePlus2, Send } from "lucide-react";

import {
  createRequesterTicketAction,
} from "@/app/(dashboard)/requester/tickets/new/actions";
import { initialCreateRequesterTicketState } from "@/app/(dashboard)/requester/tickets/new/action-state";
import { Button } from "@/components/ui/button";

type CreateTicketFormProps = {
  defaultCategory?: string;
};

export function CreateTicketForm({ defaultCategory }: CreateTicketFormProps) {
  const [state, action, pending] = useActionState(
    createRequesterTicketAction,
    initialCreateRequesterTicketState,
  );

  return (
    <form action={action} encType="multipart/form-data" className="space-y-4">
      <div>
        <label htmlFor="ticket-subject" className="block text-sm font-medium text-foreground">
          Subject
        </label>
        <input
          id="ticket-subject"
          name="subject"
          required
          maxLength={140}
          className="mt-1 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none ring-primary/25 transition focus:ring-3"
          placeholder="Example: VPN access issue on macOS"
        />
      </div>

      <div>
        <label htmlFor="ticket-category" className="block text-sm font-medium text-foreground">
          Category (optional)
        </label>
        <input
          id="ticket-category"
          name="category"
          maxLength={60}
          defaultValue={defaultCategory}
          className="mt-1 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none ring-primary/25 transition focus:ring-3"
          placeholder="Access, Billing, Hardware, Security..."
        />
      </div>

      <div>
        <label htmlFor="ticket-priority" className="block text-sm font-medium text-foreground">
          Priority
        </label>
        <select
          id="ticket-priority"
          name="priority"
          className="mt-1 h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm outline-none ring-primary/25 transition focus:ring-3"
          defaultValue="medium"
        >
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
      </div>



      <div>
        <label htmlFor="ticket-description" className="block text-sm font-medium text-foreground">
          Description
        </label>
        <textarea
          id="ticket-description"
          name="description"
          required
          rows={8}
          maxLength={4000}
          className="mt-1 w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm outline-none ring-primary/25 transition focus:ring-3"
          placeholder="Share context, symptoms, screenshots references, and urgency details."
        />
      </div>

      <div>
        <label htmlFor="ticket-attachment" className="block text-sm font-medium text-foreground">
          Attachment (optional)
        </label>
        <input
          id="ticket-attachment"
          name="attachment"
          type="file"
          className="mt-1 block w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground file:mr-3 file:rounded-md file:border-0 file:bg-[#24211e] file:px-3 file:py-2 file:text-sm file:font-medium file:text-white hover:file:bg-[#161412]"
        />
        <p className="mt-2 text-xs text-text-secondary">
          Upload a screenshot, document, or log file up to 5 MB.
        </p>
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

      <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-text-secondary">
          Tickets are created in status <strong>New</strong> and become visible in your list immediately.
        </p>

        <Button type="submit" disabled={pending}>
          {pending ? (
            <>
              <Send className="size-4" aria-hidden="true" />
              Creating...
            </>
          ) : (
            <>
              <FilePlus2 className="size-4" aria-hidden="true" />
              Submit Ticket
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
