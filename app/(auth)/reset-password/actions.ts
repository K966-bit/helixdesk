"use server";

import { redirect } from "next/navigation";

import { getRoleHomePath, requireAuthenticatedUser, requireCurrentProfile } from "@/lib/auth/guards";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { agentFirstLoginResetSchema } from "@/lib/validations/agent-onboarding";

type ResetPasswordActionState = {
  status: "idle" | "error" | "success";
  message?: string;
};

function getFormValue(value: FormDataEntryValue | null): string {
  if (typeof value !== "string") {
    return "";
  }

  return value;
}

export async function completeFirstLoginResetAction(
  _: ResetPasswordActionState,
  formData: FormData,
): Promise<ResetPasswordActionState> {
  const user = await requireAuthenticatedUser();
  const profile = await requireCurrentProfile({ allowMustResetPassword: true });

  if (profile.role !== "agent") {
    redirect(getRoleHomePath(profile.role));
  }

  if (!profile.mustResetPassword) {
    redirect(getRoleHomePath(profile.role));
  }

  const parsed = agentFirstLoginResetSchema.safeParse({
    fullName: getFormValue(formData.get("fullName")),
    newPassword: getFormValue(formData.get("newPassword")),
    confirmPassword: getFormValue(formData.get("confirmPassword")),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid password reset input.",
    };
  }

  const adminClient = createSupabaseAdminClient();
  const normalizedFullName = parsed.data.fullName.trim();

  const { error: updateAuthError } = await adminClient.auth.admin.updateUserById(user.id, {
    password: parsed.data.newPassword,
    user_metadata: {
      full_name: normalizedFullName,
      system_id: profile.systemId,
      role: "agent",
      must_reset_password: false,
      provisioned_by_admin: true,
    },
  });

  if (updateAuthError) {
    return {
      status: "error",
      message: updateAuthError.message,
    };
  }

  const { error: profileError } = await adminClient
    .from("profiles")
    .update({
      full_name: normalizedFullName,
      must_reset_password: false,
    })
    .eq("id", profile.id)
    .eq("role", "agent");

  if (profileError) {
    return {
      status: "error",
      message: profileError.message,
    };
  }

  await adminClient.from("audit_logs").insert({
    actor_id: profile.id,
    action: "agent_first_login_password_reset",
    entity_type: "profile",
    entity_id: profile.id,
    metadata: {
      systemId: profile.systemId,
      email: profile.email,
      fullName: normalizedFullName,
    },
  });

  redirect("/agent");
}
