"use server";

import { revalidatePath } from "next/cache";

import type { AgentDetailActionState } from "@/app/(dashboard)/agent/tickets/[ticketId]/action-state";
import { requireRole } from "@/lib/auth/guards";
import {
  addAgentReply,
  claimTicket,
  updateAgentTicketAssignment,
  updateAgentTicketStatus,
} from "@/lib/agent/tickets";
import {
  agentAssignmentUpdateSchema,
  agentReplySchema,
  agentStatusUpdateSchema,
} from "@/lib/validations/agent-ticket";

function readValue(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

function revalidateAgentRoutes(ticketId: string) {
  revalidatePath("/agent");
  revalidatePath("/agent/tickets");
  revalidatePath("/agent/queue");
  revalidatePath(`/agent/tickets/${ticketId}`);
}

export async function addAgentReplyAction(
  _: AgentDetailActionState,
  formData: FormData,
): Promise<AgentDetailActionState> {
  const profile = await requireRole(["agent", "admin"]);

  const parsed = agentReplySchema.safeParse({
    ticketId: readValue(formData.get("ticketId")),
    body: readValue(formData.get("body")),
    visibility: readValue(formData.get("visibility")),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid reply input.",
    };
  }

  try {
    await addAgentReply({
      actor: profile,
      input: parsed.data,
    });

    revalidateAgentRoutes(parsed.data.ticketId);

    return {
      status: "success",
      message:
        parsed.data.visibility === "internal"
          ? "Internal note added."
          : "Reply posted.",
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Unable to post reply.",
    };
  }
}

export async function updateAgentStatusAction(
  _: AgentDetailActionState,
  formData: FormData,
): Promise<AgentDetailActionState> {
  const profile = await requireRole(["agent", "admin"]);

  const parsed = agentStatusUpdateSchema.safeParse({
    ticketId: readValue(formData.get("ticketId")),
    status: readValue(formData.get("status")),
    note: readValue(formData.get("note")) || undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid status input.",
    };
  }

  try {
    await updateAgentTicketStatus({
      actor: profile,
      input: parsed.data,
    });

    revalidateAgentRoutes(parsed.data.ticketId);

    return {
      status: "success",
      message: "Ticket status updated.",
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Unable to update status.",
    };
  }
}

export async function updateAgentAssignmentAction(
  _: AgentDetailActionState,
  formData: FormData,
): Promise<AgentDetailActionState> {
  const profile = await requireRole(["agent", "admin"]);

  const parsed = agentAssignmentUpdateSchema.safeParse({
    ticketId: readValue(formData.get("ticketId")),
    assigneeId: readValue(formData.get("assigneeId")),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid assignment input.",
    };
  }

  try {
    await updateAgentTicketAssignment({
      actor: profile,
      input: parsed.data,
    });

    revalidateAgentRoutes(parsed.data.ticketId);

    return {
      status: "success",
      message:
        parsed.data.assigneeId === "unassigned"
          ? "Ticket moved to unassigned queue."
          : "Ticket assignee updated.",
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Unable to update assignment.",
    };
  }
}
export async function claimTicketAction(
  _: AgentDetailActionState,
  formData: FormData,
): Promise<AgentDetailActionState> {
  const profile = await requireRole(["agent", "admin"]);

  const ticketId = readValue(formData.get("ticketId"));

  if (!ticketId) {
    return {
      status: "error",
      message: "Ticket ID is required.",
    };
  }

  try {
    await claimTicket({
      actor: profile,
      ticketId,
    });

    revalidateAgentRoutes(ticketId);

    return {
      status: "success",
      message: "Ticket claimed successfully.",
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Unable to claim ticket.",
    };
  }
}
