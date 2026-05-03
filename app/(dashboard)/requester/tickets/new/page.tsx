import Link from "next/link";
import { ChevronLeft } from "lucide-react";

import { CreateTicketForm } from "@/components/requester/create-ticket-form";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/guards";

export default async function RequesterCreateTicketPage() {
  await requireRole("requester");

  return (
    <div className="space-y-6">
      <section className="surface-card p-6 sm:p-7">
        <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2">
          <Link href="/requester/tickets">
            <ChevronLeft className="size-4" aria-hidden="true" />
            Back to Tickets
          </Link>
        </Button>

        <p className="text-xs uppercase tracking-[0.18em] text-text-muted">Requester Workspace</p>
        <h2 className="mt-2 text-2xl font-semibold">Create a New Ticket</h2>
        <p className="mt-2 max-w-3xl text-sm text-text-secondary">
          Provide clear details so the support team can triage quickly and respond with the right context.
        </p>

        <div className="mt-6">
          <CreateTicketForm />
        </div>
      </section>
    </div>
  );
}
