"use server";

import { refresh } from "next/cache";

import { requireCurrentProfile } from "@/lib/auth/guards";
import { markAllNotificationsRead, markNotificationRead } from "@/lib/notifications/notifications";
import { markNotificationReadSchema } from "@/lib/validations/notifications";

function readValue(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

export async function markNotificationReadAction(formData: FormData) {
  const profile = await requireCurrentProfile();
  const parsed = markNotificationReadSchema.safeParse({
    notificationId: readValue(formData.get("notificationId")),
  });

  if (!parsed.success) {
    return;
  }

  await markNotificationRead({
    profileId: profile.id,
    notificationId: parsed.data.notificationId,
  });

  refresh();
}

export async function markAllNotificationsReadAction() {
  const profile = await requireCurrentProfile();

  await markAllNotificationsRead(profile.id);

  refresh();
}
