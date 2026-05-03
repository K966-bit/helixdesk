import Link from "next/link";
import { notFound } from "next/navigation";
import { CalendarClock, ChevronLeft, MessageCircleMore, Timer } from "lucide-react";
import { z } from "zod";

import { EmptyState } from "@/components/feedback/empty-state";
import { TicketActivityTimeline } from "@/components/requester/ticket-activity-timeline";
import { TicketCommentForm } from "@/components/requester/ticket-comment-form";
import { TicketPriorityPill } from "@/components/requester/ticket-priority-pill";
import { TicketStatusPill } from "@/components/requester/ticket-status-pill";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/guards";
import { getRequesterTicketDetail } from "@/lib/requester/tickets";

type TicketDetailPageProps = {
  params: Promise<{ ticketId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function toSingleValue(value: string | string[] | undefined): string | null {
  if (!value) {
    return null;
  }

  if (Array.isArray(value)) {
    return value[0] ?? null;
  }

  return value;
}

function formatDate(value: string | null): string {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleString();
}

export default async function RequesterTicketDetailPage({
  params,
  searchParams,
}: TicketDetailPageProps) {
  const profile = await requireRole("requester");
  const [{ ticketId }, query] = await Promise.all([params, searchParams]);

  if (!z.uuid().safeParse(ticketId).success) {
    notFound();
  }

  const ticket = await getRequesterTicketDetail({
    requesterId: profile.id,
    ticketId,
  });

  if (!ticket) {
    notFound();
  }

  const showCreatedNotice = toSingleValue(query.created) === "1";

  return (
    <div className="space-y-6">
      <section className="surface-card p-6 sm:p-7">
        <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2">
          <Link href="/requester/tickets">
            <ChevronLeft className="size-4" aria-hidden="true" />
            Back to Tickets
          </Link>
        </Button>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.14em] text-text-muted">
              Ticket #{ticket.ticketNumber ?? "-"}
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-safe-wrap">{ticket.subject}</h2>
            <p className="mt-2 max-w-3xl text-sm text-text-secondary text-safe-wrap">{ticket.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TicketStatusPill status={ticket.status} />
            <TicketPriorityPill priority={ticket.priority} />
          </div>
        </div>

        {showCreatedNotice ? (
          <p className="mt-4 rounded-lg border border-accent/30 bg-accent-soft/60 px-3 py-2 text-sm text-accent">
            Ticket created successfully.
          </p>
        ) : null}

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <article className="rounded-xl border border-border bg-surface-alt px-4 py-3">
            <p className="text-xs uppercase tracking-[0.14em] text-text-muted">Category</p>
            <p className="mt-2 text-sm font-medium text-foreground">{ticket.category ?? "Uncategorized"}</p>
          </article>

          <article className="rounded-xl border border-border bg-surface-alt px-4 py-3">
            <p className="text-xs uppercase tracking-[0.14em] text-text-muted">Created</p>
            <p className="mt-2 text-sm font-medium text-foreground">{formatDate(ticket.createdAt)}</p>
          </article>

          <article className="rounded-xl border border-border bg-surface-alt px-4 py-3">
            <p className="text-xs uppercase tracking-[0.14em] text-text-muted">First Response Due</p>
            <p className="mt-2 text-sm font-medium text-foreground">{formatDate(ticket.firstResponseDueAt)}</p>
          </article>

          <article className="rounded-xl border border-border bg-surface-alt px-4 py-3">
            <p className="text-xs uppercase tracking-[0.14em] text-text-muted">Resolution Due</p>
            <p className="mt-2 text-sm font-medium text-foreground">{formatDate(ticket.resolutionDueAt)}</p>
          </article>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <article className="surface-card p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <MessageCircleMore className="size-4 text-primary" aria-hidden="true" />
            <h3 className="text-lg font-semibold">Comments</h3>
          </div>

          {ticket.comments.length === 0 ? (
            <EmptyState
              title="No comments yet"
              description="Start the thread by sharing additional context with support."
              className="mb-4"
            />
          ) : (
            <ul className="mb-4 space-y-3">
              {ticket.comments.map((comment) => (
                <li key={comment.id} className="rounded-xl border border-border bg-surface-alt px-4 py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-medium text-foreground">
                      {comment.authorId === profile.id ? "You" : "Support Team"}
                    </p>
                    <p className="text-xs text-text-muted">{formatDate(comment.createdAt)}</p>
                  </div>
                  <p className="mt-2 text-sm text-text-secondary text-safe-wrap">{comment.body}</p>
                </li>
              ))}
            </ul>
          )}

          <div className="rounded-xl border border-border bg-surface p-4">
            <TicketCommentForm ticketId={ticket.id} />
          </div>
        </article>

        <aside className="space-y-6">
          <article className="surface-card p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <Timer className="size-4 text-accent" aria-hidden="true" />
              <h3 className="text-lg font-semibold">Activity Timeline</h3>
            </div>
            <TicketActivityTimeline items={ticket.timeline} />
          </article>

          <article className="surface-card p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <CalendarClock className="size-4 text-primary" aria-hidden="true" />
              <h3 className="text-lg font-semibold">Status History</h3>
            </div>

            {ticket.statusHistory.length === 0 ? (
              <EmptyState
                title="No status changes yet"
                description="This ticket is currently in its initial lifecycle state."
              />
            ) : (
              <ul className="space-y-3">
                {ticket.statusHistory.map((entry) => (
                  <li key={entry.id} className="rounded-xl border border-border bg-surface-alt px-4 py-3">
                    <p className="text-sm font-medium text-foreground">
                      {entry.fromStatus ? `${entry.fromStatus} -> ${entry.toStatus}` : entry.toStatus}
                    </p>
                    {entry.note ? <p className="mt-1 text-sm text-text-secondary">{entry.note}</p> : null}
                    <p className="mt-2 text-xs text-text-muted">{formatDate(entry.createdAt)}</p>
                  </li>
                ))}
              </ul>
            )}
          </article>
        </aside>
      </section>
    </div>
  );
}
