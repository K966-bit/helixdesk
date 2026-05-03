import "server-only";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type AuditLogInput = {
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  metadata?: Record<string, any>;
};

export async function recordAuditLog(input: AuditLogInput): Promise<void> {
  const adminClient = createSupabaseAdminClient();

  const { error } = await adminClient.from("audit_logs").insert({
    actor_id: input.actorId,
    action: input.action,
    entity_type: input.entityType,
    entity_id: input.entityId,
    metadata: input.metadata || {},
  });

  if (error) {
    console.error("Failed to record audit log:", error.message);
  }
}
