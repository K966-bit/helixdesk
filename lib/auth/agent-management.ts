import "server-only";

import type { AppProfile } from "@/lib/auth/types";
import { sendAgentCredentialEmail } from "@/lib/email/agent-credentials";
import { notifyAdminsOfCredentialDeliveryFailure } from "@/lib/notifications/notifications";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import type {
  CreateAgentInput,
  ReissueAgentAccessInput,
} from "@/lib/validations/admin";

type ActionResult<T> =
  | { ok: true; data: T; message: string; severity: "success" | "warning" }
  | { ok: false; message: string };

export type AgentUser = {
  id: string;
  email: string;
  fullName: string | null;
  systemId: string | null;
  isActive: boolean;
  mustResetPassword: boolean;
  lastCredentialDeliveryStatus: "sent" | "failed" | null;
  lastCredentialDeliveryError: string | null;
  lastCredentialDeliveryAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type AgentDirectory = {
  agents: AgentUser[];
  credentialTrackingWarning: string | null;
};

type ProfileRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  system_id: string | null;
  role: string | null;
  is_active: boolean | null;
  must_reset_password: boolean | null;
  last_credential_delivery_status: string | null;
  last_credential_delivery_error: string | null;
  last_credential_delivery_at: string | null;
  created_at: string | null;
  updated_at: string | null;
};

const profileSelect =
  "id,email,full_name,system_id,role,is_active,must_reset_password,last_credential_delivery_status,last_credential_delivery_error,last_credential_delivery_at,created_at,updated_at";
const legacyProfileSelect =
  "id,email,full_name,system_id,role,is_active,must_reset_password,created_at,updated_at";
const credentialTrackingMigrationHint =
  "Apply migration 0005_email_delivery_tracking.sql and refresh Supabase schema cache to enable credential delivery tracking.";

function isMissingCredentialTrackingColumnError(
  error: { message?: string } | Error | null | undefined,
): boolean {
  const message = error?.message ?? "";

  return /last_credential_delivery_(status|error|at)/i.test(message);
}

function mapAgentRow(row: ProfileRow): AgentUser {
  return {
    id: row.id,
    email: row.email ?? "",
    fullName: row.full_name,
    systemId: row.system_id,
    isActive: row.is_active ?? true,
    mustResetPassword: row.must_reset_password ?? false,
    lastCredentialDeliveryStatus:
      row.last_credential_delivery_status === "sent" ||
      row.last_credential_delivery_status === "failed"
        ? row.last_credential_delivery_status
        : null,
    lastCredentialDeliveryError: row.last_credential_delivery_error ?? null,
    lastCredentialDeliveryAt: row.last_credential_delivery_at ?? null,
    createdAt: row.created_at ?? new Date(0).toISOString(),
    updatedAt: row.updated_at ?? new Date(0).toISOString(),
  };
}

async function writeAuditLog({
  actorId,
  action,
  entityId,
  metadata,
}: {
  actorId: string;
  action: string;
  entityId: string;
  metadata?: Record<string, unknown>;
}) {
  const adminClient = createSupabaseAdminClient();

  await adminClient.from("audit_logs").insert({
    actor_id: actorId,
    action,
    entity_type: "profile",
    entity_id: entityId,
    metadata: metadata ?? {},
  });
}

async function recordCredentialDeliveryResult({
  agentId,
  status,
  attemptedAt,
  errorMessage,
}: {
  agentId: string;
  status: "sent" | "failed";
  attemptedAt: string;
  errorMessage?: string | null;
}): Promise<"tracked" | "schema-missing"> {
  const adminClient = createSupabaseAdminClient();

  const { error } = await adminClient
    .from("profiles")
    .update({
      last_credential_delivery_status: status,
      last_credential_delivery_error: errorMessage ?? null,
      last_credential_delivery_at: attemptedAt,
    })
    .eq("id", agentId)
    .eq("role", "agent");

  if (error) {
    if (isMissingCredentialTrackingColumnError(error)) {
      return "schema-missing";
    }

    throw new Error(error.message);
  }

  return "tracked";
}

async function deliverAgentCredentials({
  actor,
  agentId,
  email,
  fullName,
  systemId,
  temporaryPassword,
  reason,
}: {
  actor: AppProfile;
  agentId: string;
  email: string;
  fullName: string;
  systemId: string;
  temporaryPassword: string;
  reason: "create" | "reissue";
}): Promise<Pick<Extract<ActionResult<AgentUser>, { ok: true }>, "message" | "severity">> {
  const attemptedAt = new Date().toISOString();

  try {
    await sendAgentCredentialEmail({
      email,
      fullName,
      systemId,
      temporaryPassword,
    });

    const trackingState = await recordCredentialDeliveryResult({
      agentId,
      status: "sent",
      attemptedAt,
    });

    await writeAuditLog({
      actorId: actor.id,
      action: "agent_credential_email_sent",
      entityId: agentId,
      metadata: {
        email,
        systemId,
        reason,
        deliveryStatus: "sent",
        triggeredBy: actor.email,
      },
    });

    if (trackingState === "schema-missing") {
      return {
        severity: "warning",
        message:
          reason === "create"
            ? `Agent created successfully. First-login credentials were emailed, but delivery tracking is unavailable. ${credentialTrackingMigrationHint}`
            : `Agent access was reissued successfully and the updated credentials were emailed, but delivery tracking is unavailable. ${credentialTrackingMigrationHint}`,
      };
    }

    return {
      severity: "success",
      message:
        reason === "create"
          ? "Agent created successfully. First-login credentials have been sent to the agent's email."
          : "Agent access was reissued successfully. Updated first-login credentials have been sent to the agent's email.",
    };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown email delivery failure.";

    const trackingState = await recordCredentialDeliveryResult({
      agentId,
      status: "failed",
      attemptedAt,
      errorMessage: message,
    });

    await writeAuditLog({
      actorId: actor.id,
      action: "agent_credential_email_failed",
      entityId: agentId,
      metadata: {
        email,
        systemId,
        reason,
        deliveryStatus: "failed",
        error: message,
        triggeredBy: actor.email,
      },
    });

    await notifyAdminsOfCredentialDeliveryFailure({
      actorId: actor.id,
      agentId,
      systemId,
      email,
      errorMessage: message,
    });

    return {
      severity: "warning",
      message:
        reason === "create"
          ? `Agent account was created, but credential email delivery failed. You can reissue credentials from the agent list. ${message}${trackingState === "schema-missing" ? ` ${credentialTrackingMigrationHint}` : ""}`
          : `Agent access was reissued, but credential email delivery failed. ${message} You can try reissuing access again after fixing email delivery.${trackingState === "schema-missing" ? ` ${credentialTrackingMigrationHint}` : ""}`,
    };
  }
}

export async function listAgents(): Promise<AgentDirectory> {
  const adminClient = createSupabaseAdminClient();

  const { data, error } = await adminClient
    .from("profiles")
    .select(profileSelect)
    .eq("role", "agent")
    .order("created_at", { ascending: false });

  if (!error && data) {
    return {
      agents: (data as ProfileRow[]).map(mapAgentRow),
      credentialTrackingWarning: null,
    };
  }

  if (!isMissingCredentialTrackingColumnError(error)) {
    throw new Error(error?.message ?? "Unable to load agents.");
  }

  const { data: legacyData, error: legacyError } = await adminClient
    .from("profiles")
    .select(legacyProfileSelect)
    .eq("role", "agent")
    .order("created_at", { ascending: false });

  if (legacyError || !legacyData) {
    throw new Error(legacyError?.message ?? "Unable to load agents.");
  }

  return {
    agents: (legacyData as ProfileRow[]).map(mapAgentRow),
    credentialTrackingWarning:
      "Credential delivery tracking columns are missing from the current Supabase schema. Apply migration 0005_email_delivery_tracking.sql and refresh the schema cache.",
  };
}

export async function createAgentAccount({
  actor,
  input,
}: {
  actor: AppProfile;
  input: CreateAgentInput;
}): Promise<ActionResult<AgentUser>> {
  const adminClient = createSupabaseAdminClient();

  const email = input.email.trim().toLowerCase();
  const systemId = input.systemId.trim().toUpperCase();

  const { data: existingEmail } = await adminClient
    .from("profiles")
    .select("id")
    .eq("email", email)
    .maybeSingle();

  if (existingEmail) {
    return { ok: false, message: "An account already exists for that email." };
  }

  const { data: existingSystemId } = await adminClient
    .from("profiles")
    .select("id")
    .eq("system_id", systemId)
    .maybeSingle();

  if (existingSystemId) {
    return { ok: false, message: "System ID is already assigned to another user." };
  }

  const { data: authData, error: authError } = await adminClient.auth.admin.createUser({
    email,
    password: input.temporaryPassword,
    email_confirm: true,
    user_metadata: {
      full_name: input.fullName,
      system_id: systemId,
      role: "agent",
      must_reset_password: true,
      provisioned_by_admin: true,
    },
  });

  if (authError || !authData.user) {
    return {
      ok: false,
      message: authError?.message ?? "Failed to create auth account for agent.",
    };
  }

  const createdUserId = authData.user.id;

  const { data: insertedProfile, error: profileError } = await adminClient
    .from("profiles")
    .insert({
      id: createdUserId,
      email,
      full_name: input.fullName ?? null,
      role: "agent",
      system_id: systemId,
      is_active: true,
      must_reset_password: true,
    })
    .select(profileSelect)
    .single();

  if (profileError || !insertedProfile) {
    await adminClient.auth.admin.deleteUser(createdUserId);

    return {
      ok: false,
      message:
        profileError?.message ?? "Agent profile creation failed. Auth user has been rolled back.",
    };
  }

  await writeAuditLog({
    actorId: actor.id,
    action: "agent_created",
    entityId: createdUserId,
    metadata: {
      email,
      systemId,
      provisionedBy: actor.email,
    },
  });

  const deliveryResult = await deliverAgentCredentials({
    actor,
    agentId: createdUserId,
    email,
    fullName: input.fullName,
    systemId,
    temporaryPassword: input.temporaryPassword,
    reason: "create",
  });

  return {
    ok: true,
    data: mapAgentRow(insertedProfile as ProfileRow),
    message: deliveryResult.message,
    severity: deliveryResult.severity,
  };
}

export async function reissueAgentAccess({
  actor,
  input,
}: {
  actor: AppProfile;
  input: ReissueAgentAccessInput;
}): Promise<ActionResult<AgentUser>> {
  const adminClient = createSupabaseAdminClient();
  const { data: targetProfile, error: targetError } = await adminClient
    .from("profiles")
    .select(profileSelect)
    .eq("id", input.agentId)
    .maybeSingle();

  if (targetError || !targetProfile) {
    return { ok: false, message: "Agent profile not found." };
  }

  const current = targetProfile as ProfileRow;

  if (current.role !== "agent") {
    return { ok: false, message: "Only agent profiles can be managed from this workflow." };
  }

  if (!(current.is_active ?? true)) {
    return { ok: false, message: "Reactivate the agent before reissuing access." };
  }

  const { error: authError } = await adminClient.auth.admin.updateUserById(
    input.agentId,
    {
      password: input.temporaryPassword,
      user_metadata: {
        full_name: current.full_name ?? "HelixDesk Agent",
        system_id: current.system_id,
        role: "agent",
        must_reset_password: true,
        provisioned_by_admin: true,
      },
    },
  );

  if (authError) {
    return {
      ok: false,
      message: authError.message,
    };
  }

  const { data: updatedProfile, error: profileError } = await adminClient
    .from("profiles")
    .update({
      must_reset_password: true,
    })
    .eq("id", input.agentId)
    .eq("role", "agent")
    .select(profileSelect)
    .single();

  if (profileError || !updatedProfile) {
    return {
      ok: false,
      message: profileError?.message ?? "Agent access was reset, but the profile update failed.",
    };
  }

  await writeAuditLog({
    actorId: actor.id,
    action: "agent_access_reissued",
    entityId: input.agentId,
    metadata: {
      email: current.email,
      systemId: current.system_id,
      reissuedBy: actor.email,
    },
  });

  const deliveryResult = await deliverAgentCredentials({
    actor,
    agentId: input.agentId,
    email: current.email ?? "",
    fullName: current.full_name ?? "HelixDesk Agent",
    systemId: current.system_id ?? "",
    temporaryPassword: input.temporaryPassword,
    reason: "reissue",
  });

  return {
    ok: true,
    data: mapAgentRow(updatedProfile as ProfileRow),
    message: deliveryResult.message,
    severity: deliveryResult.severity,
  };
}

export async function setAgentActiveState({
  actor,
  agentId,
  isActive,
}: {
  actor: AppProfile;
  agentId: string;
  isActive: boolean;
}): Promise<ActionResult<AgentUser>> {
  const adminClient = createSupabaseAdminClient();

  const { data: targetProfile, error: targetError } = await adminClient
    .from("profiles")
    .select(profileSelect)
    .eq("id", agentId)
    .maybeSingle();

  if (targetError || !targetProfile) {
    return { ok: false, message: "Agent profile not found." };
  }

  const current = targetProfile as ProfileRow;

  if (current.role !== "agent") {
    return { ok: false, message: "Only agent profiles can be managed from this workflow." };
  }

  const alreadyState = (current.is_active ?? true) === isActive;

  if (alreadyState) {
    return {
      ok: true,
      data: mapAgentRow(current),
      severity: "success",
      message: isActive
        ? "Agent is already active."
        : "Agent is already inactive.",
    };
  }

  const { data: updatedProfile, error: updateError } = await adminClient
    .from("profiles")
    .update({
      is_active: isActive,
    })
    .eq("id", agentId)
    .eq("role", "agent")
    .select(profileSelect)
    .single();

  if (updateError || !updatedProfile) {
    return {
      ok: false,
      message: updateError?.message ?? "Failed to update agent status.",
    };
  }

  await writeAuditLog({
    actorId: actor.id,
    action: isActive ? "agent_reactivated" : "agent_deactivated",
    entityId: agentId,
    metadata: {
      email: current.email,
      systemId: current.system_id,
      isActive,
      changedBy: actor.email,
    },
  });

  return {
    ok: true,
    data: mapAgentRow(updatedProfile as ProfileRow),
    severity: "success",
    message: isActive ? "Agent reactivated." : "Agent deactivated.",
  };
}

// Prepared for future "reset by admin" workflows.
export async function markAgentResetRequired({
  actor,
  agentId,
}: {
  actor: AppProfile;
  agentId: string;
}): Promise<ActionResult<null>> {
  const adminClient = createSupabaseAdminClient();

  const { error } = await adminClient
    .from("profiles")
    .update({ must_reset_password: true })
    .eq("id", agentId)
    .eq("role", "agent");

  if (error) {
    return { ok: false, message: "Failed to mark agent for password reset." };
  }

  await writeAuditLog({
    actorId: actor.id,
    action: "agent_reset_required",
    entityId: agentId,
    metadata: {
      triggeredBy: actor.email,
    },
  });

  return {
    ok: true,
    data: null,
    severity: "success",
    message: "Agent reset requirement updated.",
  };
}
