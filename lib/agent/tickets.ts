import "server-only";

import type { AppProfile, AppRole } from "@/lib/auth/types";
import { notifyAdminsOfInternalNote, notifyAgentAssigned, notifyAgentClaimed, notifyRequesterOfPublicReply, notifyRequesterOfStatusChange } from "@/lib/notifications/notifications";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { listTicketAttachments, type TicketAttachment } from "@/lib/tickets/attachments";
import { recordAuditLog } from "@/lib/audit";
import type {
  AgentAssignmentUpdateInput,
  AgentReplyInput,
  AgentStatusUpdateInput,
  AgentTicketListFilterInput,
  AgentTicketPriority,
  AgentTicketStatus,
} from "@/lib/validations/agent-ticket";

type TicketRow = {
  id: string;
  ticket_number: number | null;
  subject: string;
  description: string | null;

  requester_id: string;
  assigned_agent_id: string | null;
  status: string;
  priority: string;
  category: string | null;
  first_response_due_at: string | null;
  resolution_due_at: string | null;
  resolved_at: string | null;
  closed_at: string | null;
  first_response_at: string | null;
  created_at: string | null;
  updated_at: string | null;
};

type TicketCommentRow = {
  id: string;
  ticket_id: string;
  author_id: string;
  body: string;
  is_internal: boolean;
  created_at: string | null;
};

type TicketStatusHistoryRow = {
  id: string;
  ticket_id: string;
  from_status: string | null;
  to_status: string;
  changed_by: string | null;
  note: string | null;
  created_at: string | null;
};

type ProfileLookupRow = {
  id: string;
  full_name: string | null;
  email: string | null;
  system_id: string | null;
};

export type AgentAssignableUser = {
  id: string;
  fullName: string | null;
  email: string;
  systemId: string | null;
};

export type AgentTicketListItem = {
  id: string;
  ticketNumber: number | null;
  subject: string;
  requesterId: string;
  assignedAgentId: string | null;
  status: AgentTicketStatus;
  priority: AgentTicketPriority;
  category: string | null;
  firstResponseDueAt: string | null;
  resolutionDueAt: string | null;
  firstResponseAt: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AgentTicketComment = {
  id: string;
  ticketId: string;
  authorId: string;
  body: string;
  isInternal: boolean;
  createdAt: string;
};

export type AgentTicketStatusHistory = {
  id: string;
  ticketId: string;
  fromStatus: AgentTicketStatus | null;
  toStatus: AgentTicketStatus;
  changedBy: string | null;
  note: string | null;
  createdAt: string;
};

export type AgentTicketTimelineItem = {
  id: string;
  kind: "status" | "public_reply" | "internal_note";
  createdAt: string;
  title: string;
  description: string;
};

export type AgentTicketDetail = {
  id: string;
  ticketNumber: number | null;
  subject: string;
  description: string;
  requesterId: string;
  assignedAgentId: string | null;
  status: AgentTicketStatus;
  priority: AgentTicketPriority;
  category: string | null;
  firstResponseDueAt: string | null;
  resolutionDueAt: string | null;
  resolvedAt: string | null;
  closedAt: string | null;
  createdAt: string;
  updatedAt: string;
  requesterLabel: string;
  assigneeLabel: string;
  comments: AgentTicketComment[];
  statusHistory: AgentTicketStatusHistory[];
  timeline: AgentTicketTimelineItem[];
  assignableAgents: AgentAssignableUser[];
};

export type AgentDashboardSummary = {
  totalAssigned: number;
  inProgress: number;
  pending: number;
  breached: number;
  dueSoon: number;
  recentlyUpdated: AgentTicketListItem[];
};

const ticketListSelect =
  "id,ticket_number,subject,requester_id,assigned_agent_id,status,priority,category,first_response_due_at,resolution_due_at,first_response_at,resolved_at,created_at,updated_at";

const ticketDetailSelect =
  "id,ticket_number,subject,description,requester_id,assigned_agent_id,status,priority,category,first_response_due_at,resolution_due_at,resolved_at,closed_at,first_response_at,created_at,updated_at";

function ensureIsoString(value: string | null | undefined): string {
  return value ?? new Date(0).toISOString();
}

function normalizeStatus(value: string): AgentTicketStatus {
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

function normalizePriority(value: string): AgentTicketPriority {
  if (value === "low" || value === "medium" || value === "high" || value === "critical") {
    return value;
  }

  return "medium";
}

function sanitizeLikeQuery(value: string): string {
  return value.replace(/[%_]/g, "").trim();
}

function toListItem(row: TicketRow): AgentTicketListItem {
  return {
    id: row.id,
    ticketNumber: row.ticket_number,
    subject: row.subject,
    requesterId: row.requester_id,
    assignedAgentId: row.assigned_agent_id,
    status: normalizeStatus(row.status),
    priority: normalizePriority(row.priority),
    category: row.category,
    firstResponseDueAt: row.first_response_due_at,
    resolutionDueAt: row.resolution_due_at,
    firstResponseAt: row.first_response_at,
    resolvedAt: row.resolved_at,
    createdAt: ensureIsoString(row.created_at),
    updatedAt: ensureIsoString(row.updated_at),
  };
}

function toComment(row: TicketCommentRow): AgentTicketComment {
  return {
    id: row.id,
    ticketId: row.ticket_id,
    authorId: row.author_id,
    body: row.body,
    isInternal: row.is_internal,
    createdAt: ensureIsoString(row.created_at),
  };
}

function toStatusHistory(row: TicketStatusHistoryRow): AgentTicketStatusHistory {
  return {
    id: row.id,
    ticketId: row.ticket_id,
    fromStatus: row.from_status ? normalizeStatus(row.from_status) : null,
    toStatus: normalizeStatus(row.to_status),
    changedBy: row.changed_by,
    note: row.note,
    createdAt: ensureIsoString(row.created_at),
  };
}

function createTimeline(
  comments: AgentTicketComment[],
  statusHistory: AgentTicketStatusHistory[],
): AgentTicketTimelineItem[] {
  const commentEvents = comments.map((comment) => ({
    id: `comment-${comment.id}`,
    kind: comment.isInternal ? "internal_note" : "public_reply",
    createdAt: comment.createdAt,
    title: comment.isInternal ? "Internal note" : "Public reply",
    description:
      comment.body.length > 130 ? `${comment.body.slice(0, 127)}...` : comment.body,
  })) as AgentTicketTimelineItem[];

  const statusEvents = statusHistory.map((entry) => {
    const transition = entry.fromStatus
      ? `${entry.fromStatus.replaceAll("_", " ")} -> ${entry.toStatus.replaceAll("_", " ")}`
      : entry.toStatus.replaceAll("_", " ");

    return {
      id: `status-${entry.id}`,
      kind: "status" as const,
      createdAt: entry.createdAt,
      title: "Status updated",
      description: transition,
    };
  });

  return [...statusEvents, ...commentEvents].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
}

function getDueMetrics(dueAt: string | null, now: number): {
  breached: boolean;
  dueSoon: boolean;
} {
  if (!dueAt) {
    return { breached: false, dueSoon: false };
  }

  const dueMs = new Date(dueAt).getTime();
  if (Number.isNaN(dueMs)) {
    return { breached: false, dueSoon: false };
  }

  const diffMinutes = Math.floor((dueMs - now) / 60000);

  return {
    breached: diffMinutes < 0,
    dueSoon: diffMinutes >= 0 && diffMinutes <= 120,
  };
}

async function resolveTicketLabels({
  actor,
  requesterId,
  assignedAgentId,
}: {
  actor: AppProfile;
  requesterId: string;
  assignedAgentId: string | null;
}): Promise<{ requesterLabel: string; assigneeLabel: string }> {
  if (actor.role !== "admin") {
    return {
      requesterLabel: `Requester ${requesterId.slice(0, 8)}`,
      assigneeLabel:
        assignedAgentId === actor.id
          ? "You"
          : assignedAgentId
            ? `Agent ${assignedAgentId.slice(0, 8)}`
            : "Unassigned",
    };
  }

  const ids = [requesterId, assignedAgentId].filter(
    (value): value is string => Boolean(value),
  );

  if (ids.length === 0) {
    return {
      requesterLabel: "Requester",
      assigneeLabel: "Unassigned",
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data } = await supabase
    .from("profiles")
    .select("id,full_name,email,system_id")
    .in("id", ids);

  const map = new Map<string, ProfileLookupRow>();
  ((data ?? []) as ProfileLookupRow[]).forEach((row) => {
    map.set(row.id, row);
  });

  const requesterProfile = map.get(requesterId);
  const assigneeProfile = assignedAgentId ? map.get(assignedAgentId) : null;

  const requesterLabel =
    requesterProfile?.full_name || requesterProfile?.email || `Requester ${requesterId.slice(0, 8)}`;
  const assigneeLabel = assignedAgentId
    ? assigneeProfile?.full_name || assigneeProfile?.email || `Agent ${assignedAgentId.slice(0, 8)}`
    : "Unassigned";

  return {
    requesterLabel,
    assigneeLabel,
  };
}

export async function listAgentTickets({
  actor,
  filters,
}: {
  actor: AppProfile;
  filters?: Partial<AgentTicketListFilterInput>;
}): Promise<AgentTicketListItem[]> {
  const supabase = await createSupabaseServerClient();

  let query = supabase.from("tickets").select(ticketListSelect);

  // Administrators can see all tickets in the repository.
  // Agents only see tickets assigned to them.
  if (actor.role === "agent") {
    query = query.eq("assigned_agent_id", actor.id);
  }
  if (filters?.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  if (filters?.priority && filters.priority !== "all") {
    query = query.eq("priority", filters.priority);
  }

  if (filters?.q) {
    const search = sanitizeLikeQuery(filters.q);

    if (search) {
      query = query.or(
        `subject.ilike.%${search}%,description.ilike.%${search}%,category.ilike.%${search}%`,
      );
    }
  }

  const { data, error } = await query
    .order("resolution_due_at", { ascending: true, nullsFirst: false })
    .order("updated_at", { ascending: false })
    .limit(100);

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as TicketRow[]).map(toListItem);
}

export async function listQueueTickets({
  actor,
  filters,
}: {
  actor: AppProfile;
  filters?: Partial<AgentTicketListFilterInput>;
}): Promise<AgentTicketListItem[]> {
  const supabase = await createSupabaseServerClient();

  let query = supabase.from("tickets").select(ticketListSelect);

  if (actor.role === "admin") {
    query = query.is("assigned_agent_id", null);
  } else {
    // Agents can see tickets assigned to them OR unassigned tickets in the queue.
    query = query
      .or(`assigned_agent_id.eq.${actor.id},assigned_agent_id.is.null`)
      .in("status", ["new", "open", "pending", "in_progress"]);
  }

  if (filters?.status && filters.status !== "all") {
    query = query.eq("status", filters.status);
  }

  if (filters?.priority && filters.priority !== "all") {
    query = query.eq("priority", filters.priority);
  }

  if (filters?.q) {
    const search = sanitizeLikeQuery(filters.q);

    if (search) {
      query = query.or(
        `subject.ilike.%${search}%,description.ilike.%${search}%,category.ilike.%${search}%`,
      );
    }
  }

  const { data, error } = await query
    .order("resolution_due_at", { ascending: true, nullsFirst: false })
    .order("updated_at", { ascending: false })
    .limit(100);

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as TicketRow[]).map(toListItem);
}

export async function getAgentDashboardSummary(
  actor: AppProfile,
): Promise<AgentDashboardSummary> {
  const tickets = await listAgentTickets({
    actor,
    filters: {
      status: "all",
      priority: "all",
    },
  });

  const now = Date.now();

  const totalAssigned = tickets.length;
  const inProgress = tickets.filter((ticket) => ticket.status === "in_progress").length;
  const pending = tickets.filter((ticket) => ticket.status === "pending").length;

  let breached = 0;
  let dueSoon = 0;

  tickets.forEach((ticket) => {
    if (ticket.status === "resolved" || ticket.status === "closed") {
      return;
    }

    const responseMetrics = getDueMetrics(ticket.firstResponseDueAt, now);
    const resolutionMetrics = getDueMetrics(ticket.resolutionDueAt, now);

    if (responseMetrics.breached || resolutionMetrics.breached) {
      breached += 1;
      return;
    }

    if (responseMetrics.dueSoon || resolutionMetrics.dueSoon) {
      dueSoon += 1;
    }
  });

  return {
    totalAssigned,
    inProgress,
    pending,
    breached,
    dueSoon,
    recentlyUpdated: tickets.slice(0, 6),
  };
}

export async function getAgentTicketDetail({
  actor,
  ticketId,
}: {
  actor: AppProfile;
  ticketId: string;
}): Promise<AgentTicketDetail | null> {
  const supabase = await createSupabaseServerClient();

  const { data: ticketData, error: ticketError } = await supabase
    .from("tickets")
    .select(ticketDetailSelect)
    .eq("id", ticketId)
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
        .select("id,ticket_id,author_id,body,is_internal,created_at")
        .eq("ticket_id", ticketId)
        .order("created_at", { ascending: true }),
      supabase
        .from("ticket_status_history")
        .select("id,ticket_id,from_status,to_status,changed_by,note,created_at")
        .eq("ticket_id", ticketId)
        .order("created_at", { ascending: true }),
    ]);

  if (commentError) {
    throw new Error(commentError.message);
  }

  if (historyError) {
    throw new Error(historyError.message);
  }

  const comments = ((commentData ?? []) as TicketCommentRow[]).map(toComment);
  const statusHistory = ((historyData ?? []) as TicketStatusHistoryRow[]).map(toStatusHistory);
  const labels = await resolveTicketLabels({
    actor,
    requesterId: ticketData.requester_id,
    assignedAgentId: ticketData.assigned_agent_id,
  });

  const assignableAgents =
    actor.role === "admin" ? await listAssignableAgents(actor.role) : [];

  return {
    id: ticketData.id,
    ticketNumber: ticketData.ticket_number,
    subject: ticketData.subject,
    description: ticketData.description ?? "",
    requesterId: ticketData.requester_id,
    assignedAgentId: ticketData.assigned_agent_id,
    status: normalizeStatus(ticketData.status),
    priority: normalizePriority(ticketData.priority),
    category: ticketData.category,
    firstResponseDueAt: ticketData.first_response_due_at,
    resolutionDueAt: ticketData.resolution_due_at,
    resolvedAt: ticketData.resolved_at,
    closedAt: ticketData.closed_at,
    createdAt: ensureIsoString(ticketData.created_at),
    updatedAt: ensureIsoString(ticketData.updated_at),
    requesterLabel: labels.requesterLabel,
    assigneeLabel: labels.assigneeLabel,
    comments,
    statusHistory,
    timeline: createTimeline(comments, statusHistory),
    assignableAgents,
  };
}

export async function listAssignableAgents(
  actorRole: AppRole,
): Promise<AgentAssignableUser[]> {
  if (actorRole !== "admin") {
    return [];
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("id,full_name,email,system_id")
    .eq("role", "agent")
    .eq("is_active", true)
    .order("full_name", { ascending: true });

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as ProfileLookupRow[]).map((row) => ({
    id: row.id,
    fullName: row.full_name,
    email: row.email ?? "",
    systemId: row.system_id,
  }));
}

async function getManageableTicket(ticketId: string): Promise<TicketRow | null> {
  const supabase = await createSupabaseServerClient();

  const { data, error } = await supabase
    .from("tickets")
    .select(ticketDetailSelect)
    .eq("id", ticketId)
    .maybeSingle();

  if (error && error.code !== "PGRST116") {
    throw new Error(error.message);
  }

  if (!data) {
    return null;
  }

  return data as TicketRow;
}

export async function addAgentReply({
  actor,
  input,
}: {
  actor: AppProfile;
  input: AgentReplyInput;
}): Promise<void> {
  const ticket = await getManageableTicket(input.ticketId);

  if (!ticket) {
    throw new Error("Ticket is not accessible.");
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("ticket_comments").insert({
    ticket_id: input.ticketId,
    author_id: actor.id,
    body: input.body,
    is_internal: input.visibility === "internal",
  });

  if (error) {
    throw new Error(error.message);
  }

  // Update first_response_at if this is the first public response from an agent/admin
  if (input.visibility === "public" && !ticket.first_response_at) {
    const now = new Date().toISOString();
    await supabase
      .from("tickets")
      .update({ first_response_at: now })
      .eq("id", input.ticketId);
    
    await recordAuditLog({
      actorId: actor.id,
      action: "ticket.sla.first_response",
      entityType: "ticket",
      entityId: ticket.id,
      metadata: { respondedAt: now },
    });
  }

  if (input.visibility === "internal") {
    await notifyAdminsOfInternalNote({
      actorId: actor.id,
      ticketId: ticket.id,
      ticketNumber: ticket.ticket_number,
      subject: ticket.subject,
    });
  }

  if (input.visibility === "public") {
    await notifyRequesterOfPublicReply({
      actorId: actor.id,
      requesterId: ticket.requester_id,
      ticketId: ticket.id,
      ticketNumber: ticket.ticket_number,
      subject: ticket.subject,
    });
  }
}

export async function updateAgentTicketStatus({
  actor,
  input,
}: {
  actor: AppProfile;
  input: AgentStatusUpdateInput;
}): Promise<void> {
  const ticket = await getManageableTicket(input.ticketId);

  if (!ticket) {
    throw new Error("Ticket not found or inaccessible.");
  }

  const currentStatus = normalizeStatus(ticket.status);
  const now = new Date().toISOString();
  
  const updateData: any = { status: input.status };
  if (input.status === "resolved") {
    updateData.resolved_at = ticket.resolved_at || now;
  } else if (input.status === "closed") {
    updateData.resolved_at = ticket.resolved_at || now;
    updateData.closed_at = ticket.closed_at || now;
  }

  const supabase = await createSupabaseServerClient();
  const { error: updateError } = await supabase
    .from("tickets")
    .update(updateData)
    .eq("id", input.ticketId);

  if (updateError) {
    throw new Error(updateError.message);
  }

  if (currentStatus !== input.status) {
    const { error: historyError } = await supabase.from("ticket_status_history").insert({
      ticket_id: input.ticketId,
      from_status: currentStatus,
      to_status: input.status,
      changed_by: actor.id,
      note: input.note?.trim() || null,
    });

    if (historyError) {
      throw new Error(historyError.message);
    }

    await recordAuditLog({
      actorId: actor.id,
      action: "ticket.status_update",
      entityType: "ticket",
      entityId: ticket.id,
      metadata: {
        fromStatus: currentStatus,
        toStatus: input.status,
        note: input.note,
      },
    });

    await notifyRequesterOfStatusChange({
      actorId: actor.id,
      requesterId: ticket.requester_id,
      ticketId: ticket.id,
      ticketNumber: ticket.ticket_number,
      subject: ticket.subject,
      status: input.status,
    });
  }
}

export async function updateAgentTicketAssignment({
  actor,
  input,
}: {
  actor: AppProfile;
  input: AgentAssignmentUpdateInput;
}): Promise<void> {
  if (actor.role !== "admin") {
    throw new Error("Only admins can assign or reassign tickets.");
  }

  const ticket = await getManageableTicket(input.ticketId);

  if (!ticket) {
    throw new Error("Ticket not found or inaccessible.");
  }

  const assigneeId = input.assigneeId === "unassigned" ? null : input.assigneeId;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("tickets")
    .update({
      assigned_agent_id: assigneeId,
    })
    .eq("id", input.ticketId);

  if (error) {
    throw new Error(error.message);
  }

  await supabase.from("ticket_status_history").insert({
    ticket_id: input.ticketId,
    from_status: normalizeStatus(ticket.status),
    to_status: normalizeStatus(ticket.status),
    changed_by: actor.id,
    note: assigneeId 
      ? `Ticket assigned to ${assigneeId}.` 
      : "Ticket moved to unassigned.",
  });

  if (assigneeId && assigneeId !== ticket.assigned_agent_id) {
    await notifyAgentAssigned({
      actorId: actor.id,
      agentId: assigneeId,
      ticketId: ticket.id,
      ticketNumber: ticket.ticket_number,
      subject: ticket.subject,
    });
  }

  await recordAuditLog({
    actorId: actor.id,
    action: "ticket.assigned",
    entityType: "ticket",
    entityId: ticket.id,
    metadata: {
      fromAgentId: ticket.assigned_agent_id,
      toAgentId: assigneeId,
    },
  });
}

export async function claimTicket({
  actor,
  ticketId,
}: {
  actor: AppProfile;
  ticketId: string;
}): Promise<void> {
  const ticket = await getManageableTicket(ticketId);

  if (!ticket) {
    throw new Error("Ticket not found or inaccessible.");
  }

  if (ticket.assigned_agent_id) {
    throw new Error("Ticket is already assigned.");
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("tickets")
    .update({
      assigned_agent_id: actor.id,
      status: "open", // Move to open when claimed
    })
    .eq("id", ticketId);

  if (error) {
    throw new Error(error.message);
  }

  await Promise.all([
    supabase.from("ticket_status_history").insert({
      ticket_id: ticketId,
      from_status: normalizeStatus(ticket.status),
      to_status: "open",
      changed_by: actor.id,
      note: "Ticket claimed by agent.",
    }),
    notifyAgentClaimed({
      actorId: actor.id,
      ticketId,
      ticketNumber: ticket.ticket_number,
      subject: ticket.subject,
    }),
    recordAuditLog({
      actorId: actor.id,
      action: "ticket.claimed",
      entityType: "ticket",
      entityId: ticketId,
      metadata: {
        agentId: actor.id,
      },
    }),
  ]);
}





