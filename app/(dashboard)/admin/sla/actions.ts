"use server";

import { revalidatePath, refresh } from "next/cache";

import type { AdminSlaActionState } from "@/app/(dashboard)/admin/sla/action-state";
import { createSlaPolicy, toggleSlaPolicy } from "@/lib/admin/sla-policies";
import { requireRole } from "@/lib/auth/guards";
import { createSlaPolicySchema } from "@/lib/validations/admin";

export async function toggleSlaPolicyAction(
  policyId: string,
  isActive: boolean,
): Promise<{ ok: boolean; message: string }> {
  try {
    const adminProfile = await requireRole("admin");
    const result = await toggleSlaPolicy({
      actor: adminProfile,
      policyId,
      isActive,
    });

    if (result.ok) {
      revalidatePath("/admin/sla");
      refresh();
    }

    return { ok: result.ok, message: result.message };
  } catch (error) {
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Unable to toggle SLA policy.",
    };
  }
}

function readValue(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

export async function createSlaPolicyAction(
  _: AdminSlaActionState,
  formData: FormData,
): Promise<AdminSlaActionState> {
  const adminProfile = await requireRole("admin");

  const parsed = createSlaPolicySchema.safeParse({
    name: readValue(formData.get("name")),
    priority: readValue(formData.get("priority")),
    firstResponseTargetMinutes: readValue(formData.get("firstResponseTargetMinutes")),
    resolutionTargetMinutes: readValue(formData.get("resolutionTargetMinutes")),
    description: readValue(formData.get("description")) || undefined,
    status: readValue(formData.get("status")),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid SLA policy input.",
    };
  }

  try {
    const result = await createSlaPolicy({
      actor: adminProfile,
      input: parsed.data,
    });

    if (!result.ok) {
      return {
        status: "error",
        message: result.message,
      };
    }

    revalidatePath("/admin/sla");
    refresh();

    return {
      status: "success",
      message: result.message,
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Unable to create SLA policy.",
    };
  }
}
