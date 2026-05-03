"use server";

import { revalidatePath } from "next/cache";
import { updateAgentTicketAssignment } from "@/lib/agent/tickets";
import { requireRole } from "@/lib/auth/guards";

export async function assignTicketAction(formData: FormData) {
  try {
    const adminProfile = await requireRole("admin");
    const ticketId = formData.get("ticketId") as string;
    const assigneeId = formData.get("assigneeId") as string;

    if (!ticketId || !assigneeId) {
      return { ok: false, message: "Missing required fields." };
    }

    await updateAgentTicketAssignment({
      actor: adminProfile,
      input: {
        ticketId,
        assigneeId: assigneeId === "unassigned" ? "unassigned" : assigneeId,
      },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/tickets");
    revalidatePath("/admin/queues");

    return { ok: true, message: "Ticket assigned successfully." };
  } catch (error) {
    console.error("Failed to assign ticket:", error);
    return {
      ok: false,
      message: error instanceof Error ? error.message : "Failed to assign ticket.",
    };
  }
}
