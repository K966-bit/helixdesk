"use server";

import { redirect } from "next/navigation";
import { refresh, revalidatePath } from "next/cache";

import type { AdminUsersActionState } from "@/app/(dashboard)/admin/users/action-state";
import {
  createAgentAccount,
  reissueAgentAccess,
  setAgentActiveState,
} from "@/lib/auth/agent-management";
import { requireRole } from "@/lib/auth/guards";
import {
  createAgentSchema,
  reissueAgentAccessSchema,
  setAgentActiveSchema,
} from "@/lib/validations/admin";

function readFormValue(value: FormDataEntryValue | null): string {
  if (typeof value !== "string") {
    return "";
  }

  return value;
}

function usersPageUrl(params: { notice?: string; error?: string }): string {
  const search = new URLSearchParams();

  if (params.notice) {
    search.set("notice", params.notice);
  }

  if (params.error) {
    search.set("error", params.error);
  }

  const queryString = search.toString();

  return queryString ? `/admin/users?${queryString}` : "/admin/users";
}

export async function createAgentAction(
  _: AdminUsersActionState,
  formData: FormData,
): Promise<AdminUsersActionState> {
  const adminProfile = await requireRole("admin");

  const parsed = createAgentSchema.safeParse({
    fullName: readFormValue(formData.get("fullName")) || undefined,
    email: readFormValue(formData.get("email")),
    systemId: readFormValue(formData.get("systemId")),
    temporaryPassword: readFormValue(formData.get("temporaryPassword")),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid agent provisioning input.",
    };
  }

  try {
    const result = await createAgentAccount({
      actor: adminProfile,
      input: parsed.data,
    });

    if (!result.ok) {
      return {
        status: "error",
        message: result.message,
      };
    }

    revalidatePath("/admin/users");
    revalidatePath("/admin");
    refresh();

    return {
      status: result.severity,
      message: result.message,
      agentId: result.data.id,
      systemId: result.data.systemId,
    };
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "Failed to provision agent account.",
    };
  }
}

export async function reissueAgentAccessAction(
  _: AdminUsersActionState,
  formData: FormData,
): Promise<AdminUsersActionState> {
  const adminProfile = await requireRole("admin");

  const parsed = reissueAgentAccessSchema.safeParse({
    agentId: readFormValue(formData.get("agentId")),
    temporaryPassword: readFormValue(formData.get("temporaryPassword")),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid access reissue input.",
    };
  }

  try {
    const result = await reissueAgentAccess({
      actor: adminProfile,
      input: parsed.data,
    });

    if (!result.ok) {
      return {
        status: "error",
        message: result.message,
      };
    }

    revalidatePath("/admin/users");
    refresh();

    return {
      status: result.severity,
      message: result.message,
      agentId: result.data.id,
      systemId: result.data.systemId,
    };
  } catch (error) {
    return {
      status: "error",
      message:
        error instanceof Error
          ? error.message
          : "Failed to reissue agent access.",
    };
  }
}

export async function setAgentActiveAction(formData: FormData) {
  const adminProfile = await requireRole("admin");

  const parsed = setAgentActiveSchema.safeParse({
    agentId: readFormValue(formData.get("agentId")),
    nextState: readFormValue(formData.get("nextState")),
  });

  if (!parsed.success) {
    redirect(
      usersPageUrl({
        error: parsed.error.issues[0]?.message ?? "Invalid status change request.",
      }),
    );
  }

  const targetState = parsed.data.nextState === "active";

  try {
    const result = await setAgentActiveState({
      actor: adminProfile,
      agentId: parsed.data.agentId,
      isActive: targetState,
    });

    revalidatePath("/admin/users");

    if (!result.ok) {
      redirect(usersPageUrl({ error: result.message }));
    }

    redirect(usersPageUrl({ notice: result.message }));
  } catch (error) {
    redirect(
      usersPageUrl({
        error:
          error instanceof Error ? error.message : "Failed to update agent status.",
      }),
    );
  }
}
