"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type {
  DeleteRequesterAccountState,
  RequesterSettingsActionState,
} from "@/app/(dashboard)/requester/settings/action-state";
import { requireRole } from "@/lib/auth/guards";
import { deleteRequesterAccount, updateRequesterProfileName } from "@/lib/requester/account";
import {
  requesterDeleteAccountSchema,
  requesterProfileUpdateSchema,
} from "@/lib/validations/requester-account";

function readValue(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

export async function updateRequesterProfileAction(
  _: RequesterSettingsActionState,
  formData: FormData,
): Promise<RequesterSettingsActionState> {
  const profile = await requireRole("requester");

  const parsed = requesterProfileUpdateSchema.safeParse({
    fullName: readValue(formData.get("fullName")),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid profile input.",
    };
  }

  const normalizedName = parsed.data.fullName.trim();

  try {
    await updateRequesterProfileName({
      requesterId: profile.id,
      fullName: normalizedName.length > 0 ? normalizedName : null,
    });

    revalidatePath("/requester");
    revalidatePath("/requester/settings");

    return {
      status: "success",
      message: "Profile updated.",
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Unable to update profile.",
    };
  }
}

export async function deleteRequesterAccountAction(
  _: DeleteRequesterAccountState,
  formData: FormData,
): Promise<DeleteRequesterAccountState> {
  const profile = await requireRole("requester");

  const parsed = requesterDeleteAccountSchema.safeParse({
    confirmEmail: readValue(formData.get("confirmEmail")),
    confirmText: readValue(formData.get("confirmText")),
    reason: readValue(formData.get("reason")) || undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid delete-account input.",
    };
  }

  if (parsed.data.confirmEmail !== profile.email.toLowerCase()) {
    return {
      status: "error",
      message: "Confirmation email does not match your account.",
    };
  }

  try {
    await deleteRequesterAccount({
      profile,
      reason: parsed.data.reason,
    });

    redirect("/login?notice=Account%20deleted%20successfully");
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Unable to delete account.",
    };
  }
}
