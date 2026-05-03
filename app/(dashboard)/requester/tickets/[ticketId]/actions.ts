"use server";

import { revalidatePath } from "next/cache";

import type { AddRequesterCommentState } from "@/app/(dashboard)/requester/tickets/[ticketId]/action-state";
import { requireRole } from "@/lib/auth/guards";
import { addRequesterTicketComment } from "@/lib/requester/tickets";
import { requesterTicketCommentSchema } from "@/lib/validations/ticket";

function readValue(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

export async function addRequesterCommentAction(
  _: AddRequesterCommentState,
  formData: FormData,
): Promise<AddRequesterCommentState> {
  const profile = await requireRole("requester");

  const parsed = requesterTicketCommentSchema.safeParse({
    ticketId: readValue(formData.get("ticketId")),
    body: readValue(formData.get("body")),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid comment input.",
    };
  }

  try {
    await addRequesterTicketComment({
      requesterId: profile.id,
      input: parsed.data,
    });

    revalidatePath(`/requester/tickets/${parsed.data.ticketId}`);
    revalidatePath("/requester/tickets");

    return {
      status: "success",
      message: "Comment posted.",
    };
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Unable to post comment.",
    };
  }
}
