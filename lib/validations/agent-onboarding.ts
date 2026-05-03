import { z } from "zod";

const systemIdPattern = /^[A-Z0-9][A-Z0-9_-]{3,31}$/;
const onboardingPasswordSchema = z
  .string()
  .min(10, "Password must be at least 10 characters.")
  .regex(/[A-Z]/, "Password must include an uppercase letter.")
  .regex(/[a-z]/, "Password must include a lowercase letter.")
  .regex(/[0-9]/, "Password must include a number.");

export const createAgentSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(120, "Full name must be 120 characters or fewer."),
  email: z.email("Enter a valid work email.").trim().toLowerCase(),
  systemId: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      systemIdPattern,
      "System ID must be 4-32 characters using A-Z, 0-9, _ or -.",
    ),
  temporaryPassword: onboardingPasswordSchema,
});

export const reissueAgentAccessSchema = z.object({
  agentId: z.uuid("Invalid agent id."),
  temporaryPassword: onboardingPasswordSchema,
});

export const agentFirstLoginResetSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, "Enter your full name.")
      .max(120, "Full name must be 120 characters or fewer."),
    newPassword: onboardingPasswordSchema,
    confirmPassword: z.string().min(1, "Confirm your new password."),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type CreateAgentInput = z.infer<typeof createAgentSchema>;
export type ReissueAgentAccessInput = z.infer<typeof reissueAgentAccessSchema>;
export type AgentFirstLoginResetInput = z.infer<typeof agentFirstLoginResetSchema>;
