import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronLeft, MessageSquareMore, Shield, Timer } from "lucide-react";
import { z } from "zod";

import { AgentCommentForm } from "@/components/agent/agent-comment-form";
import { AgentTicketActionsForm } from "@/components/agent/agent-ticket-actions-form";
import { SlaBadge } from "@/components/agent/sla-badge";
import { AgentTicketTimeline } from "@/components/agent/agent-ticket-timeline";
import { EmptyState } from "@/components/feedback/empty-state";
import { TicketPriorityPill } from "@/components/requester/ticket-priority-pill";
import { TicketStatusPill } from "@/components/requester/ticket-status-pill";
import { Button } from "@/components/ui/button";
import { requireRole } from "@/lib/auth/guards";
import { getAgentTicketDetail } from "@/lib/agent/tickets";

type AgentTicketDetailPageProps = {
  params: Promise<{ ticketId: string }>;
};

function formatDate(value: string | null): string {
  if (!value) {
    return "-";
  }

  return new Date(value).toLocaleString();
}

export default async function AgentTicketDetailPage({ params }: AgentTicketDetailPageProps) {
  const profile = await requireRole(["agent", "admin"]);
  const { ticketId } = await params;

  if (!z.uuid().safeParse(ticketId).success) {
    notFound();
  }

  const ticket = await getAgentTicketDetail({
    actor: profile,
    ticketId,
  });

  if (!ticket) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <section className="surface-card p-6 sm:p-7">
        <Button asChild variant="ghost" size="sm" className="mb-4 -ml-2">
          <Link href="/agent/tickets">
            <ChevronLeft className="size-4" aria-hidden="true" />
            Back to Assigned Tickets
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

        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <article className="rounded-xl border border-border bg-surface-alt px-4 py-3">
            <p className="text-xs uppercase tracking-[0.14em] text-text-muted">Requester</p>
            <p className="mt-2 text-sm font-medium text-foreground">{ticket.requesterLabel}</p>
          </article>

          <article className="rounded-xl border border-border bg-surface-alt px-4 py-3">
            <p className="text-xs uppercase tracking-[0.14em] text-text-muted">Assignee</p>
            <p className="mt-2 text-sm font-medium text-foreground">{ticket.assigneeLabel}</p>
          </article>

          <article className="rounded-xl border border-border bg-surface-alt px-4 py-3">
            <p className="text-xs uppercase tracking-[0.14em] text-text-muted">Category</p>
            <p className="mt-2 text-sm font-medium text-foreground">{ticket.category ?? "Uncategorized"}</p>
          </article>

          <article className="rounded-xl border border-border bg-surface-alt px-4 py-3">
            <p className="text-xs uppercase tracking-[0.14em] text-text-muted">Updated</p>
            <p className="mt-2 text-sm font-medium text-foreground">{formatDate(ticket.updatedAt)}</p>
          </article>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <SlaBadge label="First response" dueAt={ticket.firstResponseDueAt} />
          <SlaBadge label="Resolution" dueAt={ticket.resolutionDueAt} />
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        <article className="surface-card p-5 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <MessageSquareMore className="size-4 text-primary" aria-hidden="true" />
            <h3 className="text-lg font-semibold">Conversation</h3>
          </div>

          {ticket.comments.length === 0 ? (
            <EmptyState
              title="No replies yet"
              description="Use public replies for requester communication and internal notes for team-only context."
            />
          ) : (
            <ul className="space-y-3">
              {ticket.comments.map((comment) => (
                <li
                  key={comment.id}
                  className={
                    comment.isInternal
                      ? "rounded-xl border border-status-pending/35 bg-status-pending/8 px-4 py-3"
                      : "rounded-xl border border-border bg-surface-alt px-4 py-3"
                  }
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
                      {comment.authorId === profile.id ? "You" : "Participant"}
                      {comment.isInternal ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-status-pending/35 bg-status-pending/10 px-2 py-0.5 text-[11px] text-status-pending">
                          <Shield className="size-3" aria-hidden="true" />
                          Internal
                        </span>
                      ) : (
                        <span className="rounded-full border border-status-open/30 bg-status-open/10 px-2 py-0.5 text-[11px] text-status-open">
                          Public
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-text-muted">{formatDate(comment.createdAt)}</p>
                  </div>
                  <p className="mt-2 text-sm text-text-secondary text-safe-wrap">{comment.body}</p>
                </li>
              ))}
            </ul>
          )}

          <div className="mt-4 rounded-xl border border-border bg-surface p-4">
            <AgentCommentForm ticketId={ticket.id} />
          </div>
        </article>

        <aside className="space-y-6">
          <article className="surface-card p-5 sm:p-6">
            <div className="mb-4 flex items-center gap-2">
              <Timer className="size-4 text-accent" aria-hidden="true" />
              <h3 className="text-lg font-semibold">Ticket Actions</h3>
            </div>

            <AgentTicketActionsForm
              ticketId={ticket.id}
              currentStatus={ticket.status}
              currentAssigneeId={ticket.assignedAgentId}
              assignableAgents={ticket.assignableAgents}
              canManageAssignment={profile.role === "admin"}
            />
          </article>

          <article className="surface-card p-5 sm:p-6">
            <h3 className="mb-4 text-lg font-semibold">Activity Timeline</h3>
            <AgentTicketTimeline items={ticket.timeline} />
          </article>
        </aside>
      </section>
    </div>
  );
}
