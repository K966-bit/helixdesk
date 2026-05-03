import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type NotificationType =
  | "ticket_created"
  | "ticket_assigned"
  | "ticket_claimed"
  | "ticket_public_reply"
  | "ticket_status_updated"
  | "ticket_resolved"
  | "credential_delivery_failed"
  | "sla_risk"
  | "sla_breach";

type NotificationRow = {
  id: string;
  recipient_id: string;
  actor_id: string | null;
  type: string;
  title: string;
  body: string | null;
  href: string | null;
  entity_type: string | null;
  entity_id: string | null;
  is_read: boolean | null;
  read_at: string | null;
  created_at: string | null;
};

type NotificationInsert = {
  recipientId: string;
  actorId?: string | null;
  type: NotificationType;
  title: string;
  body?: string | null;
  href?: string | null;
  entityType?: string | null;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
};

export type AppNotification = {
  id: string;
  recipientId: string;
  actorId: string | null;
  type: NotificationType;
  title: string;
  body: string | null;
  href: string | null;
  entityType: string | null;
  entityId: string | null;
  isRead: boolean;
  readAt: string | null;
  createdAt: string;
};

export type NotificationFeed = {
  unreadCount: number;
  items: AppNotification[];
};

export type NotificationRole = "admin" | "agent" | "requester";

const notificationSelect =
  "id,recipient_id,actor_id,type,title,body,href,entity_type,entity_id,is_read,read_at,created_at";

function isMissingNotificationsSchemaError(
  error: { message?: string } | Error | null | undefined,
): boolean {
  const message = error?.message ?? "";

  return /notifications/i.test(message) && /(does not exist|schema cache)/i.test(message);
}

function ensureTimestamp(value: string | null | undefined): string {
  return value ?? new Date(0).toISOString();
}

function mapNotificationRow(row: NotificationRow): AppNotification {
  return {
    id: row.id,
    recipientId: row.recipient_id,
    actorId: row.actor_id,
    type: row.type as NotificationType,
    title: row.title,
    body: row.body ?? null,
    href: row.href ?? null,
    entityType: row.entity_type ?? null,
    entityId: row.entity_id ?? null,
    isRead: row.is_read ?? false,
    readAt: row.read_at ?? null,
    createdAt: ensureTimestamp(row.created_at),
  };
}

async function insertNotifications(
  notifications: NotificationInsert[],
): Promise<void> {
  if (notifications.length === 0) {
    return;
  }

  const adminClient = createSupabaseAdminClient();
  const { error } = await adminClient.from("notifications").insert(
    notifications.map((notification) => ({
      recipient_id: notification.recipientId,
      actor_id: notification.actorId ?? null,
      type: notification.type,
      title: notification.title,
      body: notification.body ?? null,
      href: notification.href ?? null,
      entity_type: notification.entityType ?? null,
      entity_id: notification.entityId ?? null,
      metadata: notification.metadata ?? {},
    })),
  );

  if (error) {
    if (isMissingNotificationsSchemaError(error)) {
      return;
    }

    throw new Error(error.message);
  }
}

async function listActiveAdminRecipientIds(): Promise<string[]> {
  const adminClient = createSupabaseAdminClient();
  const { data, error } = await adminClient
    .from("profiles")
    .select("id")
    .eq("role", "admin")
    .eq("is_active", true);

  if (error) {
    throw new Error(error.message);
  }

  return ((data ?? []) as Array<{ id: string | null }>)
    .map((row) => row.id)
    .filter((value): value is string => Boolean(value));
}

function buildAdminTicketHref(ticketId: string): string {
  return `/admin/tickets/${ticketId}`;
}

function buildAgentTicketHref(ticketId: string): string {
  return `/agent/tickets/${ticketId}`;
}

function buildRequesterTicketHref(ticketId: string): string {
  return `/requester/tickets/${ticketId}`;
}

export async function getNotificationFeed(
  profileId: string,
  options?: { limit?: number; role?: NotificationRole },
): Promise<NotificationFeed> {
  const limit = options?.limit ?? 8;
  const role = options?.role;
  const supabase = await createSupabaseServerClient();

  const [{ data, error }, { count, error: countError }] = await Promise.all([
    supabase
      .from("notifications")
      .select(notificationSelect)
      .eq("recipient_id", profileId)
      .order("created_at", { ascending: false })
      .limit(limit),
    supabase
      .from("notifications")
      .select("id", { count: "exact", head: true })
      .eq("recipient_id", profileId)
      .eq("is_read", false),
  ]);

  if (error) {
    if (isMissingNotificationsSchemaError(error)) {
      return { unreadCount: 0, items: [] };
    }
    throw new Error(error.message);
  }

  const persistentNotifications = ((data ?? []) as NotificationRow[]).map(mapNotificationRow);
  const unreadCount = count ?? 0;

  if (!role) {
    return { unreadCount, items: persistentNotifications };
  }

  // Derive virtual notifications from system state
  const derived = await deriveNotifications({ profileId, role, limit });

  // Merge and sort
  const combined = [...persistentNotifications, ...derived]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, limit);

  // De-duplicate based on entity and type if they are very close in time
  const seen = new Set<string>();
  const unique = combined.filter((item) => {
    const key = `${item.type}-${item.entityId}-${item.createdAt.slice(0, 16)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });

  return {
    unreadCount,
    items: unique,
  };
}

async function deriveNotifications({
  profileId,
  role,
  limit,
}: {
  profileId: string;
  role: NotificationRole;
  limit: number;
}): Promise<AppNotification[]> {
  const supabase = await createSupabaseServerClient();
  const now = new Date();
  const derived: AppNotification[] = [];

  // 1. SLA Risks/Breaches for Staff
  if (role === "admin" || role === "agent") {
    let query = supabase
      .from("tickets")
      .select("id, ticket_number, subject, first_response_due_at, resolution_due_at")
      .in("status", ["new", "open", "pending", "in_progress"]);

    if (role === "agent") {
      query = query.eq("assigned_agent_id", profileId);
    }

    const { data: tickets } = await query.limit(5);

    if (tickets) {
      tickets.forEach((t) => {
        const isBreached =
          (t.first_response_due_at && new Date(t.first_response_due_at) < now) ||
          (t.resolution_due_at && new Date(t.resolution_due_at) < now);

        const isRisk =
          !isBreached &&
          ((t.first_response_due_at &&
            new Date(t.first_response_due_at).getTime() - now.getTime() < 120 * 60 * 1000) ||
            (t.resolution_due_at &&
              new Date(t.resolution_due_at).getTime() - now.getTime() < 120 * 60 * 1000));

        if (isBreached) {
          derived.push({
            id: `sla-breach-${t.id}`,
            recipientId: profileId,
            actorId: null,
            type: "sla_breach",
            title: `SLA Breach: Ticket #${t.ticket_number}`,
            body: `Deadline passed for "${t.subject}"`,
            href: role === "admin" ? buildAdminTicketHref(t.id) : buildAgentTicketHref(t.id),
            entityType: "ticket",
            entityId: t.id,
            isRead: false,
            readAt: null,
            createdAt: now.toISOString(),
          });
        } else if (isRisk) {
          derived.push({
            id: `sla-risk-${t.id}`,
            recipientId: profileId,
            actorId: null,
            type: "sla_risk",
            title: `SLA Risk: Ticket #${t.ticket_number}`,
            body: `Approaching deadline for "${t.subject}"`,
            href: role === "admin" ? buildAdminTicketHref(t.id) : buildAgentTicketHref(t.id),
            entityType: "ticket",
            entityId: t.id,
            isRead: false,
            readAt: null,
            createdAt: now.toISOString(),
          });
        }
      });
    }
  }

  // 2. Recent Audit Events for Admins
  if (role === "admin") {
    const { data: logs } = await supabase
      .from("audit_logs")
      .select("id, action, entity_type, entity_id, created_at, metadata")
      .in("action", ["ticket.created", "ticket.claimed", "ticket.assigned"])
      .order("created_at", { ascending: false })
      .limit(limit);

    if (logs) {
      logs.forEach((log) => {
        derived.push({
          id: `audit-${log.id}`,
          recipientId: profileId,
          actorId: null,
          type: "ticket_status_updated",
          title: `System Event: ${log.action.split(".")[1].toUpperCase()}`,
          body: `Activity on ${log.entity_type} ${log.entity_id}`,
          href: log.entity_type === "ticket" ? `/admin/tickets/${log.entity_id}` : null,
          entityType: log.entity_type,
          entityId: log.entity_id,
          isRead: true,
          readAt: log.created_at,
          createdAt: log.created_at,
        });
      });
    }
  }

  return derived;
}

export async function markNotificationRead({
  profileId,
  notificationId,
}: {
  profileId: string;
  notificationId: string;
}): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("notifications")
    .update({
      is_read: true,
      read_at: new Date().toISOString(),
    })
    .eq("id", notificationId)
    .eq("recipient_id", profileId);

  if (error) {
    if (isMissingNotificationsSchemaError(error)) {
      return;
    }

    throw new Error(error.message);
  }
}

export async function markAllNotificationsRead(profileId: string): Promise<void> {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase
    .from("notifications")
    .update({
      is_read: true,
      read_at: new Date().toISOString(),
    })
    .eq("recipient_id", profileId)
    .eq("is_read", false);

  if (error) {
    if (isMissingNotificationsSchemaError(error)) {
      return;
    }

    throw new Error(error.message);
  }
}

export async function notifyAdminsOfNewTicket({
  actorId,
  ticketId,
  ticketNumber,
  subject,
  priority,
}: {
  actorId: string;
  ticketId: string;
  ticketNumber: number | null;
  subject: string;
  priority: string;
}): Promise<void> {
  const adminRecipientIds = await listActiveAdminRecipientIds();
  const ticketLabel = ticketNumber ? `#${ticketNumber}` : "new";

  await insertNotifications(
    adminRecipientIds.map((recipientId) => ({
      recipientId,
      actorId,
      type: "ticket_created",
      title: `New ticket ${ticketLabel} submitted`,
      body: `${subject} was created with ${priority} priority and is awaiting review.`,
      href: buildAdminTicketHref(ticketId),
      entityType: "ticket",
      entityId: ticketId,
      metadata: {
        ticketNumber,
        priority,
      },
    })),
  );
}

export async function notifyAdminsOfCredentialDeliveryFailure({
  actorId,
  agentId,
  systemId,
  email,
  errorMessage,
}: {
  actorId: string;
  agentId: string;
  systemId: string;
  email: string;
  errorMessage: string;
}): Promise<void> {
  const adminRecipientIds = await listActiveAdminRecipientIds();

  await insertNotifications(
    adminRecipientIds.map((recipientId) => ({
      recipientId,
      actorId,
      type: "credential_delivery_failed",
      title: "Agent credential email failed",
      body: `Delivery to ${email} (${systemId}) failed: ${errorMessage}`,
      href: "/admin/users",
      entityType: "profile",
      entityId: agentId,
      metadata: {
        email,
        systemId,
        errorMessage,
      },
    })),
  );
}

export async function notifyAgentAssigned({
  actorId,
  agentId,
  ticketId,
  ticketNumber,
  subject,
}: {
  actorId: string;
  agentId: string;
  ticketId: string;
  ticketNumber: number | null;
  subject: string;
}): Promise<void> {
  await insertNotifications([
    {
      recipientId: agentId,
      actorId,
      type: "ticket_assigned",
      title: `Ticket ${ticketNumber ? `#${ticketNumber}` : ""} assigned to you`.trim(),
      body: subject,
      href: buildAgentTicketHref(ticketId),
      entityType: "ticket",
      entityId: ticketId,
      metadata: {
        ticketNumber,
      },
    },
  ]);
}

export async function notifyRequesterOfPublicReply({
  actorId,
  requesterId,
  ticketId,
  ticketNumber,
  subject,
}: {
  actorId: string;
  requesterId: string;
  ticketId: string;
  ticketNumber: number | null;
  subject: string;
}): Promise<void> {
  await insertNotifications([
    {
      recipientId: requesterId,
      actorId,
      type: "ticket_public_reply",
      title: `New reply on ticket ${ticketNumber ? `#${ticketNumber}` : ""}`.trim(),
      body: subject,
      href: buildRequesterTicketHref(ticketId),
      entityType: "ticket",
      entityId: ticketId,
      metadata: {
        ticketNumber,
      },
    },
  ]);
}

export async function notifyRequesterOfStatusChange({
  actorId,
  requesterId,
  ticketId,
  ticketNumber,
  subject,
  status,
}: {
  actorId: string;
  requesterId: string;
  ticketId: string;
  ticketNumber: number | null;
  subject: string;
  status: string;
}): Promise<void> {
  const isResolved = status === "resolved" || status === "closed";

  await insertNotifications([
    {
      recipientId: requesterId,
      actorId,
      type: isResolved ? "ticket_resolved" : "ticket_status_updated",
      title: isResolved
        ? `Ticket ${ticketNumber ? `#${ticketNumber}` : ""} resolved`.trim()
        : `Ticket ${ticketNumber ? `#${ticketNumber}` : ""} status updated`.trim(),
      body: isResolved
        ? `${subject} has been marked ${status.replaceAll("_", " ")}.`
        : `${subject} is now ${status.replaceAll("_", " ")}.`,
      href: buildRequesterTicketHref(ticketId),
      entityType: "ticket",
      entityId: ticketId,
      metadata: {
        ticketNumber,
        status,
      },
    },
  ]);
}

export async function notifyAgentClaimed({
  actorId,
  ticketId,
  ticketNumber,
  subject,
}: {
  actorId: string;
  ticketId: string;
  ticketNumber: number | null;
  subject: string;
}): Promise<void> {
  const adminRecipientIds = await listActiveAdminRecipientIds();

  await insertNotifications([
    ...adminRecipientIds.map((recipientId) => ({
      recipientId,
      actorId,
      type: "ticket_claimed" as const,
      title: `Ticket ${ticketNumber ? `#${ticketNumber}` : ""} claimed`,
      body: `Agent claimed "${subject}"`,
      href: buildAdminTicketHref(ticketId),
      entityType: "ticket",
      entityId: ticketId,
      metadata: { ticketNumber },
    })),
    {
      recipientId: actorId,
      actorId,
      type: "ticket_claimed" as const,
      title: `You claimed ticket ${ticketNumber ? `#${ticketNumber}` : ""}`,
      body: subject,
      href: buildAgentTicketHref(ticketId),
      entityType: "ticket",
      entityId: ticketId,
      metadata: { ticketNumber },
    },
  ]);
}

export async function notifyAgentOfReply({
  actorId,
  agentId,
  ticketId,
  ticketNumber,
  subject,
}: {
  actorId: string;
  agentId: string;
  ticketId: string;
  ticketNumber: number | null;
  subject: string;
}): Promise<void> {
  await insertNotifications([
    {
      recipientId: agentId,
      actorId,
      type: "ticket_public_reply",
      title: `New requester reply on #${ticketNumber}`,
      body: subject,
      href: buildAgentTicketHref(ticketId),
      entityType: "ticket",
      entityId: ticketId,
      metadata: { ticketNumber },
    },
  ]);
}

export async function notifyAdminsOfInternalNote({
  actorId,
  ticketId,
  ticketNumber,
  subject,
}: {
  actorId: string;
  ticketId: string;
  ticketNumber: number | null;
  subject: string;
}): Promise<void> {
  const adminRecipientIds = await listActiveAdminRecipientIds();

  await insertNotifications(
    adminRecipientIds
      .filter((id) => id !== actorId) // Don't notify the person who wrote the note
      .map((recipientId) => ({
        recipientId,
        actorId,
        type: "ticket_status_updated",
        title: `Internal Note on #${ticketNumber}`,
        body: subject,
        href: buildAdminTicketHref(ticketId),
        entityType: "ticket",
        entityId: ticketId,
        metadata: { ticketNumber, isInternal: true },
      })),
  );
}
