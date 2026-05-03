import { z } from "zod";

export const agentTicketStatusValues = [
  "new",
  "open",
  "pending",
  "in_progress",
  "resolved",
  "closed",
] as const;

export const agentTicketPriorityValues = ["low", "medium", "high", "critical"] as const;

export const agentTicketListFilterSchema = z.object({
  q: z
    .string()
    .trim()
    .max(100, "Search text must be 100 characters or fewer.")
    .optional(),
  status: z.enum(["all", ...agentTicketStatusValues]).default("all"),
  priority: z.enum(["all", ...agentTicketPriorityValues]).default("all"),
});

export const agentReplySchema = z.object({
  ticketId: z.uuid("Invalid ticket identifier."),
  body: z
    .string()
    .trim()
    .min(1, "Message cannot be empty.")
    .max(2000, "Message must be 2000 characters or fewer."),
  visibility: z.enum(["public", "internal"]),
});

export const agentStatusUpdateSchema = z.object({
  ticketId: z.uuid("Invalid ticket identifier."),
  status: z.enum(agentTicketStatusValues),
  note: z
    .string()
    .trim()
    .max(300, "Status note must be 300 characters or fewer.")
    .optional(),
});

export const agentAssignmentUpdateSchema = z.object({
  ticketId: z.uuid("Invalid ticket identifier."),
  assigneeId: z.union([z.uuid("Invalid assignee."), z.literal("unassigned")]),
});

export type AgentTicketStatus = (typeof agentTicketStatusValues)[number];
export type AgentTicketPriority = (typeof agentTicketPriorityValues)[number];
export type AgentTicketListFilterInput = z.infer<typeof agentTicketListFilterSchema>;
export type AgentReplyInput = z.infer<typeof agentReplySchema>;
export type AgentStatusUpdateInput = z.infer<typeof agentStatusUpdateSchema>;
export type AgentAssignmentUpdateInput = z.infer<typeof agentAssignmentUpdateSchema>;
