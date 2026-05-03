"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import type { CreateRequesterTicketState } from "@/app/(dashboard)/requester/tickets/new/action-state";
import { requireRole } from "@/lib/auth/guards";
import { createRequesterTicket } from "@/lib/requester/tickets";
import { requesterTicketCreateSchema } from "@/lib/validations/ticket";

function readValue(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

export async function createRequesterTicketAction(
  _: CreateRequesterTicketState,
  formData: FormData,
): Promise<CreateRequesterTicketState> {
  const profile = await requireRole("requester");

  const parsed = requesterTicketCreateSchema.safeParse({
    subject: readValue(formData.get("subject")),
    description: readValue(formData.get("description")),
    priority: readValue(formData.get("priority")),
    category: readValue(formData.get("category")) || undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid ticket input.",
    };
  }

  const attachmentEntry = formData.get("attachment");
  const attachment =
    attachmentEntry instanceof File && attachmentEntry.size > 0
      ? attachmentEntry
      : null;

  try {
    const ticket = await createRequesterTicket({
      requesterId: profile.id,
      input: parsed.data,
      attachment,
    });

    revalidatePath("/requester");
    revalidatePath("/requester/tickets");

    redirect(`/requester/tickets/${ticket.id}?created=1`);
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Unable to create ticket.",
    };
  }
}
