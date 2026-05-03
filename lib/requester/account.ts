import "server-only";

import type { AppProfile } from "@/lib/auth/types";
import { sendRequesterWelcomeEmail } from "@/lib/email/requester-welcome";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type RequesterProfileRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: string | null;
  is_active: boolean | null;
  welcome_email_sent_at: string | null;
};

async function writeRequesterAuditLog({
  actorId,
  action,
  metadata,
}: {
  actorId: string;
  action: string;
  metadata?: Record<string, unknown>;
}) {
  const adminClient = createSupabaseAdminClient();

  await adminClient.from("audit_logs").insert({
    actor_id: actorId,
    action,
    entity_type: "profile",
    entity_id: actorId,
    metadata: metadata ?? {},
  });
}

export async function updateRequesterProfileName({
  requesterId,
  fullName,
}: {
  requesterId: string;
  fullName: string | null;
}): Promise<void> {
  const supabase = await createSupabaseServerClient();

  const { error: updateProfileError } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
    })
    .eq("id", requesterId)
    .eq("role", "requester");

  if (updateProfileError) {
    throw new Error(updateProfileError.message);
  }

  await supabase.auth.updateUser({
    data: {
      full_name: fullName,
    },
  });
}

export async function sendRequesterWelcomeEmailIfNeeded({
  requesterId,
}: {
  requesterId: string;
}): Promise<"sent" | "skipped" | "failed"> {
  const adminClient = createSupabaseAdminClient();
  const { data, error } = await adminClient
    .from("profiles")
    .select("id,email,full_name,role,is_active,welcome_email_sent_at")
    .eq("id", requesterId)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  const profile = data as RequesterProfileRow | null;

  if (
    !profile ||
    profile.role !== "requester" ||
    !(profile.is_active ?? true) ||
    profile.welcome_email_sent_at ||
    !profile.email ||
    !profile.full_name
  ) {
    return "skipped";
  }

  try {
    await sendRequesterWelcomeEmail({
      email: profile.email,
      fullName: profile.full_name,
    });

    const attemptedAt = new Date().toISOString();
    const { error: updateError } = await adminClient
      .from("profiles")
      .update({
        welcome_email_sent_at: attemptedAt,
      })
      .eq("id", requesterId)
      .eq("role", "requester");

    if (updateError) {
      throw new Error(updateError.message);
    }

    await writeRequesterAuditLog({
      actorId: requesterId,
      action: "requester_welcome_email_sent",
      metadata: {
        email: profile.email,
        sentAt: attemptedAt,
      },
    });

    return "sent";
  } catch (error) {
    await writeRequesterAuditLog({
      actorId: requesterId,
      action: "requester_welcome_email_failed",
      metadata: {
        email: profile.email,
        error: error instanceof Error ? error.message : "Unknown email delivery failure.",
      },
    });

    return "failed";
  }
}

export async function deleteRequesterAccount({
  profile,
  reason,
}: {
  profile: AppProfile;
  reason?: string;
}): Promise<void> {
  const adminClient = createSupabaseAdminClient();

  await adminClient.from("audit_logs").insert({
    actor_id: profile.id,
    action: "requester_account_deleted",
    entity_type: "profile",
    entity_id: profile.id,
    metadata: {
      email: profile.email,
      reason: reason?.trim() || null,
      role: profile.role,
    },
  });

  const { error: deleteError } = await adminClient.auth.admin.deleteUser(profile.id);

  if (deleteError) {
    throw new Error(deleteError.message);
  }

  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
}
