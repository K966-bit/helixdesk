import { z } from "zod";

export const markNotificationReadSchema = z.object({
  notificationId: z.uuid("Invalid notification identifier."),
});

export type MarkNotificationReadInput = z.infer<typeof markNotificationReadSchema>;
