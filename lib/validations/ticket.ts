import { z } from "zod";

export const ticketStatusValues = [
  "new",
  "open",
  "pending",
  "in_progress",
  "resolved",
  "closed",
] as const;

export const ticketPriorityValues = ["low", "medium", "high", "critical"] as const;

export const requesterTicketCreateSchema = z.object({
  subject: z
    .string()
    .trim()
    .min(5, "Subject must be at least 5 characters.")
    .max(140, "Subject must be 140 characters or fewer."),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters.")
    .max(4000, "Description must be 4000 characters or fewer."),
  priority: z.enum(ticketPriorityValues),
  category: z
    .string()
    .trim()
    .max(60, "Category must be 60 characters or fewer.")
    .optional(),
});

export const requesterTicketCommentSchema = z.object({
  ticketId: z.uuid("Invalid ticket identifier."),
  body: z
    .string()
    .trim()
    .min(1, "Comment cannot be empty.")
    .max(1500, "Comment must be 1500 characters or fewer."),
});

export const requesterTicketFilterSchema = z.object({
  status: z.enum(["all", ...ticketStatusValues]).default("all"),
});

export type RequesterTicketCreateInput = z.infer<typeof requesterTicketCreateSchema>;
export type RequesterTicketCommentInput = z.infer<typeof requesterTicketCommentSchema>;
export type RequesterTicketFilterInput = z.infer<typeof requesterTicketFilterSchema>;
export type TicketStatus = (typeof ticketStatusValues)[number];
export type TicketPriority = (typeof ticketPriorityValues)[number];
