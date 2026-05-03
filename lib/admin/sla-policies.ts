import "server-only";

import type { AppProfile } from "@/lib/auth/types";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type { CreateSlaPolicyInput } from "@/lib/validations/admin";

type ActionResult<T> =
  | { ok: true; data: T; message: string }
  | { ok: false; message: string };

export type SlaPolicy = {
  id: string;
  name: string;
  description: string | null;
  priority: "low" | "medium" | "high" | "critical";
  firstResponseTargetMinutes: number;
  resolutionTargetMinutes: number;
  isDefault: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
};

type SlaPolicyRow = {
  id: string;
  name: string;
  description: string | null;
  priority: "low" | "medium" | "high" | "critical";
  first_response_target_minutes: number | null;
  resolution_target_minutes: number | null;
  is_default: boolean | null;
  is_active: boolean | null;
  created_at: string | null;
  updated_at: string | null;
};

const priorityRank: Record<SlaPolicy["priority"], number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
};

function mapSlaPolicyRow(row: SlaPolicyRow): SlaPolicy {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    priority: row.priority,
    firstResponseTargetMinutes: row.first_response_target_minutes ?? 0,
    resolutionTargetMinutes: row.resolution_target_minutes ?? 0,
    isDefault: row.is_default ?? false,
    isActive: row.is_active ?? true,
    createdAt: row.created_at ?? new Date(0).toISOString(),
    updatedAt: row.updated_at ?? new Date(0).toISOString(),
  };
}

function sortPolicies(policies: SlaPolicy[]) {
  return [...policies].sort((left, right) => {
    if (left.isActive !== right.isActive) {
      return Number(right.isActive) - Number(left.isActive);
    }

    if (priorityRank[left.priority] !== priorityRank[right.priority]) {
      return priorityRank[left.priority] - priorityRank[right.priority];
    }

    return left.name.localeCompare(right.name);
  });
}

async function writeAuditLog({
  actorId,
  policyId,
  action,
  metadata,
}: {
  actorId: string;
  policyId: string;
  action: string;
  metadata: Record<string, unknown>;
}) {
  const adminClient = createSupabaseAdminClient();

  await adminClient.from("audit_logs").insert({
    actor_id: actorId,
    action,
    entity_type: "sla_policy",
    entity_id: policyId,
    metadata,
  });
}

export async function listSlaPolicies(): Promise<SlaPolicy[]> {
  const adminClient = createSupabaseAdminClient();
  const { data, error } = await adminClient
    .from("sla_policies")
    .select(
      "id,name,description,priority,first_response_target_minutes,resolution_target_minutes,is_default,is_active,created_at,updated_at",
    );

  if (error || !data) {
    throw new Error(error?.message ?? "Unable to load SLA policies.");
  }

  return sortPolicies((data as SlaPolicyRow[]).map(mapSlaPolicyRow));
}

async function deactivateSamePriorityPolicies(
  adminClient: any,
  priority: SlaPolicy["priority"],
  excludeId?: string,
) {
  const { error } = await adminClient
    .from("sla_policies")
    .update({ is_active: false })
    .eq("priority", priority)
    .eq("is_active", true)
    .neq("id", excludeId || "00000000-0000-0000-0000-000000000000");

  if (error) {
    console.error("Failed to deactivate redundant policies:", error.message);
  }
}

export async function createSlaPolicy({
  actor,
  input,
}: {
  actor: AppProfile;
  input: CreateSlaPolicyInput;
}): Promise<ActionResult<SlaPolicy>> {
  const adminClient = createSupabaseAdminClient();
  const normalizedName = input.name.trim();
  const normalizedDescription = input.description?.trim() || null;
  const isActive = input.status === "active";

  const { data: existingPolicy } = await adminClient
    .from("sla_policies")
    .select("id")
    .ilike("name", normalizedName)
    .maybeSingle();

  if (existingPolicy) {
    return { ok: false, message: "An SLA policy with that name already exists." };
  }

  // If new policy is active, deactivate other active policies for the same priority
  if (isActive) {
    await deactivateSamePriorityPolicies(adminClient, input.priority);
  }

  const { data, error } = await adminClient
    .from("sla_policies")
    .insert({
      name: normalizedName,
      description: normalizedDescription,
      priority: input.priority,
      first_response_target_minutes: input.firstResponseTargetMinutes,
      resolution_target_minutes: input.resolutionTargetMinutes,
      is_active: isActive,
      is_default: false,
      created_by: actor.id,
    })
    .select(
      "id,name,description,priority,first_response_target_minutes,resolution_target_minutes,is_default,is_active,created_at,updated_at",
    )
    .single();

  if (error || !data) {
    return {
      ok: false,
      message: error?.message ?? "Unable to create SLA policy.",
    };
  }

  const policy = mapSlaPolicyRow(data as SlaPolicyRow);

  await writeAuditLog({
    actorId: actor.id,
    policyId: policy.id,
    action: "sla_policy_created",
    metadata: {
      name: policy.name,
      priority: policy.priority,
      isActive: policy.isActive,
      firstResponseTargetMinutes: policy.firstResponseTargetMinutes,
      resolutionTargetMinutes: policy.resolutionTargetMinutes,
    },
  });

  return {
    ok: true,
    data: policy,
    message: "SLA policy created successfully.",
  };
}

export async function toggleSlaPolicy({
  actor,
  policyId,
  isActive,
}: {
  actor: AppProfile;
  policyId: string;
  isActive: boolean;
}): Promise<ActionResult<void>> {
  const adminClient = createSupabaseAdminClient();

  // Fetch current policy to know priority
  const { data: currentPolicy, error: fetchError } = await adminClient
    .from("sla_policies")
    .select("priority")
    .eq("id", policyId)
    .single();

  if (fetchError || !currentPolicy) {
    return { ok: false, message: "Policy not found." };
  }

  if (isActive) {
    await deactivateSamePriorityPolicies(adminClient, currentPolicy.priority, policyId);
  }

  const { error } = await adminClient
    .from("sla_policies")
    .update({ is_active: isActive })
    .eq("id", policyId);

  if (error) {
    return { ok: false, message: error.message };
  }

  await writeAuditLog({
    actorId: actor.id,
    policyId,
    action: "sla_policy_toggled",
    metadata: { isActive },
  });

  return { ok: true, data: undefined, message: `Policy ${isActive ? "activated" : "deactivated"} successfully.` };
}

export async function getApplicableSlaPolicy(
  priority: SlaPolicy["priority"],
): Promise<SlaPolicy | null> {
  const adminClient = createSupabaseAdminClient();
  const { data, error } = await adminClient
    .from("sla_policies")
    .select(
      "id,name,description,priority,first_response_target_minutes,resolution_target_minutes,is_default,is_active,created_at,updated_at",
    )
    .eq("is_active", true)
    .or(`priority.eq.${priority},is_default.eq.true`)
    .order("is_default", { ascending: false })
    .order("updated_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const policies = (data ?? []) as SlaPolicyRow[];
  const exactPriorityPolicy = policies.find((policy) => policy.priority === priority);

  if (exactPriorityPolicy) {
    return mapSlaPolicyRow(exactPriorityPolicy);
  }

  const defaultPolicy = policies.find((policy) => policy.is_default ?? false);

  return defaultPolicy ? mapSlaPolicyRow(defaultPolicy) : null;
}
