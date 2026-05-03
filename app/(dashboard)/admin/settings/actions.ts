"use server";

import { revalidatePath, refresh } from "next/cache";

import type { AdminSettingsActionState } from "@/app/(dashboard)/admin/settings/action-state";
import {
  updateAdminPreferences,
  updateAdminProfileName,
} from "@/lib/admin/settings";
import { requireRole } from "@/lib/auth/guards";
import {
  adminPreferencesSchema,
  adminProfileUpdateSchema,
} from "@/lib/validations/admin";

function readValue(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

export async function updateAdminProfileAction(
  _: AdminSettingsActionState,
  formData: FormData,
): Promise<AdminSettingsActionState> {
  const profile = await requireRole("admin");

  const parsed = adminProfileUpdateSchema.safeParse({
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
    await updateAdminProfileName({
      profile,
      fullName: normalizedName.length > 0 ? normalizedName : null,
    });

    revalidatePath("/admin/settings");
    refresh();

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

export async function updateAdminPreferencesAction(
  _: AdminSettingsActionState,
  formData: FormData,
): Promise<AdminSettingsActionState> {
  const profile = await requireRole("admin");

  const parsed = adminPreferencesSchema.safeParse({
    timeZone: readValue(formData.get("timeZone")),
    use24HourTime: readValue(formData.get("use24HourTime")) === "true",
    compactMode: readValue(formData.get("compactMode")) === "true",
    showSearchHints: readValue(formData.get("showSearchHints")) === "true",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid preferences input.",
    };
  }

  try {
    await updateAdminPreferences({
      profile,
      preferences: parsed.data,
    });

    revalidatePath("/admin/settings");
    refresh();

    return {
      status: "success",
      message: "Preferences saved.",
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Unable to update preferences.",
    };
  }
}
