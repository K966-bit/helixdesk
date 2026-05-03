import { z } from "zod";

import { commonTimeZones, resolveUserPreferences } from "@/lib/auth/user-preferences";
export {
  createAgentSchema,
  reissueAgentAccessSchema,
} from "@/lib/validations/agent-onboarding";
export type {
  CreateAgentInput,
  ReissueAgentAccessInput,
} from "@/lib/validations/agent-onboarding";

export const setAgentActiveSchema = z.object({
  agentId: z.uuid("Invalid agent id."),
  nextState: z.enum(["active", "inactive"]),
});

export const createSlaPolicySchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Policy name must be at least 2 characters.")
      .max(120, "Policy name must be 120 characters or fewer."),
    priority: z.enum(["low", "medium", "high", "critical"]),
    firstResponseTargetMinutes: z.coerce
      .number()
      .int("First response target must be a whole number of minutes.")
      .min(1, "First response target must be at least 1 minute.")
      .max(10080, "First response target must be 7 days or less."),
    resolutionTargetMinutes: z.coerce
      .number()
      .int("Resolution target must be a whole number of minutes.")
      .min(1, "Resolution target must be at least 1 minute.")
      .max(43200, "Resolution target must be 30 days or less."),
    description: z
      .string()
      .trim()
      .max(400, "Notes must be 400 characters or fewer.")
      .optional(),
    status: z.enum(["active", "inactive"]),
  })
  .refine(
    (value) => value.resolutionTargetMinutes >= value.firstResponseTargetMinutes,
    {
      message: "Resolution target must be greater than or equal to first response.",
      path: ["resolutionTargetMinutes"],
    },
  );

export const adminProfileUpdateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .max(120, "Name must be 120 characters or fewer.")
    .refine((value) => value.length === 0 || value.length >= 2, {
      message: "Name must be at least 2 characters.",
    }),
});

export const adminPreferencesSchema = z
  .object({
    timeZone: z
      .string()
      .trim()
      .refine((value) => commonTimeZones.includes(value as (typeof commonTimeZones)[number]), {
        message: "Choose a supported time zone.",
      }),
    use24HourTime: z.boolean(),
    compactMode: z.boolean(),
    showSearchHints: z.boolean(),
  })
  .transform((value) => resolveUserPreferences(value));

export type SetAgentActiveInput = z.infer<typeof setAgentActiveSchema>;
export type CreateSlaPolicyInput = z.infer<typeof createSlaPolicySchema>;
export type AdminProfileUpdateInput = z.infer<typeof adminProfileUpdateSchema>;
export type AdminPreferencesInput = z.infer<typeof adminPreferencesSchema>;
