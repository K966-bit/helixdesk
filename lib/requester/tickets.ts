import "server-only";

import { getApplicableSlaPolicy } from "@/lib/admin/sla-policies";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { notifyAdminsOfNewTicket, notifyAgentAssigned, notifyAgentOfReply } from "@/lib/notifications/notifications";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  listTicketAttachments,
  uploadTicketAttachment,
  type TicketAttachment,
} from "@/lib/tickets/attachments";
import { pickAutoAssignmentCandidate, runAutoAssignment } from "@/lib/tickets/auto-assignment";
import { recordAuditLog } from "@/lib/audit";
import { resolveSlaDueDates } from "@/lib/tickets/sla";
import type {
  RequesterTicketCommentInput,
  RequesterTicketCreateInput,
  RequesterTicketFilterInput,
  TicketPriority,
  TicketStatus,
} from "@/lib/validations/ticket";

type TicketRow = {
  id: string;
  ticket_number: number | null;
  subject: string;
  description?: string | null;
  requester_id?: string;
  assigned_agent_id?: string | null;
  status: string;
  priority: string;
  category: string | null;
  first_response_at?: string | null;
  first_response_due_at?: string | null;
  resolution_due_at?: string | null;
  resolved_at?: string | null;
  closed_at?: string | null;
  created_at: string | null;
  updated_at: string | null;
};

type TicketCommentRow = {
  id: string;
  ticket_id: string;
  author_id: string;
  body: string;
  created_at: string | null;
};

type TicketStatusHistoryRow = {
  id: string;
  ticket_id: string;
  from_status: string | null;
  to_status: string;
  note: string | null;
  changed_by: string | null;
  created_at: string | null;
};

export type RequesterTicketListItem = {
  id: string;
  ticketNumber: number | null;
  subject: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: string | null;
  createdAt: string;
  updatedAt: string;
  resolutionDueAt: string | null;
};

export type RequesterTicketComment = {
  id: string;
  ticketId: string;
  authorId: string;
  body: string;
  createdAt: string;
};

export type RequesterTicketStatusHistory = {
  id: string;
  ticketId: string;
  fromStatus: TicketStatus | null;
  toStatus: TicketStatus;
  note: string | null;
  changedBy: string | null;
  createdAt: string;
};

export type RequesterTicketTimelineItem = {
  id: string;
  kind: "created" | "comment" | "status";
  createdAt: string;
  title: string;
  description: string;
};

export type RequesterTicketDetail = {
  id: string;
  ticketNumber: number | null;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  category: string | null;
  assignedAgentId: string | null;
  firstResponseDueAt: string | null;
  resolutionDueAt: string | null;
  resolvedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
  comments: RequesterTicketComment[];
  statusHistory: RequesterTicketStatusHistory[];
  timeline: RequesterTicketTimelineItem[];
  attachments: TicketAttachment[];
};

export type RequesterDashboardSummary = {
  totalTickets: number;
  openTickets: number;
  pendingTickets: number;
  resolvedTickets: number;
  recentTickets: RequesterTicketListItem[];
};

const ticketListSelect =
  "id,ticket_number,subject,status,priority,category,created_at,updated_at,resolution_due_at";

const ticketDetailSelect =
  "id,ticket_number,subject,description,status,priority,category,assigned_agent_id,first_response_due_at,resolution_due_at,resolved_at,closed_at,created_at,updated_at";

function ensureTimestamp(value: string | null | undefined): string {
  return value ?? new Date(0).toISOString();
}

function normalizeTicketStatus(value: string): TicketStatus {
  if (
    value === "new" ||
    value === "open" ||
    value === "pending" ||
    value === "in_progress" ||
    value === "resolved" ||
    value === "closed"
  ) {
    return value;
  }

  return "new";
}

function normalizeTicketPriority(value: string): TicketPriority {
  if (value === "low" || value === "medium" || value === "high" || value === "critical") {
    return value;
  }

  return "medium";
}

function toTicketListItem(row: TicketRow): RequesterTicketListItem {
  return {
    id: row.id,
    ticketNumber: row.ticket_number,
    subject: row.subject,
    status: normalizeTicketStatus(row.status),
    priority: normalizeTicketPriority(row.priority),
    category: row.category,
    createdAt: ensureTimestamp(row.created_at),
    updatedAt: ensureTimestamp(row.updated_at),
    resolutionDueAt: row.resolution_due_at ?? null,
  };
}

function toTicketComment(row: TicketCommentRow): RequesterTicketComment {
  return {
    id: row.id,
    ticketId: row.ticket_id,
    authorId: row.author_id,
    body: row.body,
    createdAt: ensureTimestamp(row.created_at),
  };
}

function toTicketStatusHistory(row: TicketStatusHistoryRow): RequesterTicketStatusHistory {
  return {
    id: row.id,
    ticketId: row.ticket_id,
    fromStatus: row.from_status ? normalizeTicketStatus(row.from_status) : null,
    toStatus: normalizeTicketStatus(row.to_status),
    note: row.note,
    changedBy: row.changed_by,
    createdAt: ensureTimestamp(row.created_at),
  };
}

function humanizeStatus(status: TicketStatus): string {
  return status.replaceAll("_", " ");
}

function buildTimeline(
  ticket: RequesterTicketListItem,
  comments: RequesterTicketComment[],
  statusHistory: RequesterTicketStatusHistory[],
  requesterId: string,
): RequesterTicketTimelineItem[] {
  const createdEvent: RequesterTicketTimelineItem = {
    id: `created-${ticket.id}`,
    kind: "created",
    createdAt: ticket.createdAt,
    title: "Ticket submitted",
    description: "Your ticket was created and added to the support queue.",
  };

  const commentEvents = comments.map((comment) => ({
    id: `comment-${comment.id}`,
    kind: "comment" as const,
    createdAt: comment.createdAt,
    title: comment.authorId === requesterId ? "You added a comment" : "Support team replied",
    description:
      comment.body.length > 120 ? `${comment.body.slice(0, 117)}...` : comment.body,
  }));

  const statusEvents = statusHistory.map((entry) => {
    const fromPart = entry.fromStatus ? `${humanizeStatus(entry.fromStatus)} -> ` : "";

    return {
      id: `status-${entry.id}`,
      kind: "status" as const,
      createdAt: entry.createdAt,
      title: "Status updated",
      description: `${fromPart}${humanizeStatus(entry.toStatus)}`,
    };
  });

  return [createdEvent, ...statusEvents, ...commentEvents].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
}

export async function listRequesterTickets(
  requesterId: string,
  filters?: Partial<RequesterTicketFilterInput>,
): Promise<RequesterTicketListItem[]> {
  const supabase = await createSupabaseServerClient();

  let query = supabase
    .from("tickets")
    .select(ticketListSelect)
    .eq("requester_id", requesterId)
    .order("updated_at", { ascending: false });

  if (filters?.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  const { data, error } = await query;

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as TicketRow[]).map(toTicketListItem);
}

export async function getRequesterDashboardSummary(
  requesterId: string,
): Promise<RequesterDashboardSummary> {
  const supabase = await createSupabaseServerClient();

  const [{ data: statusRows, error: statusError }, { data: recentRows, error: recentError }] =
    await Promise.all([
      supabase.from("tickets").select("status").eq("requester_id", requesterId),
      supabase
        .from("tickets")
        .select(ticketListSelect)
        .eq("requester_id", requesterId)
        .order("updated_at", { ascending: false })
        .limit(5),
    ]);

  if (statusError) {
    throw new Error(statusError.message);
  }

  if (recentError) {
    throw new Error(recentError.message);
  }

  const statuses = (statusRows ?? []) as { status: string }[];
  const totalTickets = statuses.length;
  const openTickets = statuses.filter(({ status }) =>
    ["new", "open", "in_progress"].includes(status),
  ).length;
  const pendingTickets = statuses.filter(({ status }) => status === "pending").length;
  const resolvedTickets = statuses.filter(({ status }) =>
    ["resolved", "closed"].includes(status),
  ).length;

  return {
    totalTickets,
    openTickets,
    pendingTickets,
    resolvedTickets,
    recentTickets: ((recentRows ?? []) as TicketRow[]).map(toTicketListItem),
  };
}

export async function getRequesterTicketDetail({
  requesterId,
  ticketId,
}: {
  requesterId: string;
  ticketId: string;
}): Promise<RequesterTicketDetail | null> {
  const supabase = await createSupabaseServerClient();

  const { data: ticketData, error: ticketError } = await supabase
    .from("tickets")
    .select(ticketDetailSelect)
    .eq("id", ticketId)
    .eq("requester_id", requesterId)
    .maybeSingle();

  if (ticketError && ticketError.code !== "PGRST116") {
    throw new Error(ticketError.message);
  }

  if (!ticketData) {
    return null;
  }

  const [{ data: commentData, error: commentError }, { data: historyData, error: historyError }] =
    await Promise.all([
      supabase
        .from("ticket_comments")
        .select("id,ticket_id,author_id,body,created_at")
        .eq("ticket_id", ticketId)
        .order("created_at", { ascending: true }),
      supabase
        .from("ticket_status_history")
        .select("id,ticket_id,from_status,to_status,note,changed_by,created_at")
        .eq("ticket_id", ticketId)
        .order("created_at", { ascending: true }),
    ]);

  if (commentError) {
    throw new Error(commentError.message);
  }

  if (historyError) {
    throw new Error(historyError.message);
  }

  const ticket = toTicketListItem(ticketData as TicketRow);
  const comments = ((commentData ?? []) as TicketCommentRow[]).map(toTicketComment);
  const statusHistory = ((historyData ?? []) as TicketStatusHistoryRow[]).map(
    toTicketStatusHistory,
  );
  const attachments = await listTicketAttachments(ticketId);

  return {
    id: ticket.id,
    ticketNumber: ticket.ticketNumber,
    subject: ticketData.subject,
    description: ticketData.description ?? "",
    status: normalizeTicketStatus(ticketData.status),
    priority: normalizeTicketPriority(ticketData.priority),
    category: ticketData.category,
    assignedAgentId: ticketData.assigned_agent_id ?? null,
    firstResponseDueAt: ticketData.first_response_due_at ?? null,
    resolutionDueAt: ticketData.resolution_due_at ?? null,
    resolvedAt: ticketData.resolved_at ?? null,
    closedAt: ticketData.closed_at ?? null,
    createdAt: ticket.createdAt,
    updatedAt: ticket.updatedAt,
    comments,
    statusHistory,
    timeline: buildTimeline(ticket, comments, statusHistory, requesterId),
    attachments,
  };
}

export async function createRequesterTicket({
  requesterId,
  input,
  attachment,
}: {
  requesterId: string;
  input: RequesterTicketCreateInput;
  attachment?: File | null;
}): Promise<{ id: string; ticketNumber: number | null }> {
  const supabase = await createSupabaseServerClient();
  const adminClient = createSupabaseAdminClient();
  const createdAt = new Date().toISOString();
  const activeSlaPolicy = await getApplicableSlaPolicy(input.priority);
  const dueDates = activeSlaPolicy
    ? resolveSlaDueDates({
        createdAt,
        firstResponseTargetMinutes: activeSlaPolicy.firstResponseTargetMinutes,
        resolutionTargetMinutes: activeSlaPolicy.resolutionTargetMinutes,
      })
    : null;
  const autoAssignedAgentId = await runAutoAssignment();

  const { data, error } = await supabase
    .from("tickets")
    .insert({
      requester_id: requesterId,
      subject: input.subject,
      description: input.description,
      category: input.category?.trim() || null,
      priority: input.priority,
      status: autoAssignedAgentId ? "open" : "new",
      assigned_agent_id: autoAssignedAgentId,
      sla_policy_id: activeSlaPolicy?.id ?? null,
      first_response_due_at: dueDates?.firstResponseDueAt ?? null,
      resolution_due_at: dueDates?.resolutionDueAt ?? null,
      created_at: createdAt,
    })
    .select("id,ticket_number")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Unable to create ticket.");
  }

  await Promise.all([
    adminClient.from("ticket_status_history").insert({
      ticket_id: data.id,
      from_status: null,
      to_status: autoAssignedAgentId ? "open" : "new",
      changed_by: requesterId,
      note: autoAssignedAgentId
        ? "Ticket created by requester and auto-assigned."
        : "Ticket created by requester.",
    }),
    notifyAdminsOfNewTicket({
      actorId: requesterId,
      ticketId: data.id,
      ticketNumber: data.ticket_number,
      subject: input.subject,
      priority: input.priority,
    }),
    ...(autoAssignedAgentId
      ? [
          notifyAgentAssigned({
            actorId: requesterId,
            agentId: autoAssignedAgentId,
            ticketId: data.id,
            ticketNumber: data.ticket_number,
            subject: input.subject,
          }),
        ]
      : []),
    recordAuditLog({
      actorId: requesterId,
      action: "ticket.created",
      entityType: "ticket",
      entityId: data.id,
      metadata: {
        ticketNumber: data.ticket_number,
        autoAssigned: !!autoAssignedAgentId,
        assignedAgentId: autoAssignedAgentId,
      },
    }),
  ]);

  if (attachment) {
    await uploadTicketAttachment({
      ticketId: data.id,
      uploadedBy: requesterId,
      file: attachment,
    });
  }

  return {
    id: data.id,
    ticketNumber: data.ticket_number,
  };
}

export async function addRequesterTicketComment({
  requesterId,
  input,
}: {
  requesterId: string;
  input: RequesterTicketCommentInput;
}): Promise<void> {
  const supabase = await createSupabaseServerClient();

  const { data: ticket, error: ticketError } = await supabase
    .from("tickets")
    .select("id,ticket_number,subject,assigned_agent_id")
    .eq("id", input.ticketId)
    .eq("requester_id", requesterId)
    .maybeSingle();

  if (ticketError && ticketError.code !== "PGRST116") {
    throw new Error(ticketError.message);
  }

  if (!ticket) {
    throw new Error("Ticket not found.");
  }

  const { error: commentError } = await supabase.from("ticket_comments").insert({
    ticket_id: input.ticketId,
    author_id: requesterId,
    body: input.body,
    is_internal: false,
  });

  if (commentError) {
    throw new Error(commentError.message);
  }

  if (ticket.assigned_agent_id) {
    await notifyAgentOfReply({
      actorId: requesterId,
      agentId: ticket.assigned_agent_id,
      ticketId: ticket.id,
      ticketNumber: ticket.ticket_number,
      subject: ticket.subject,
    });
  }
}
