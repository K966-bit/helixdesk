import { z } from "zod";

export const accountDeleteConfirmationText = "DELETE MY ACCOUNT";

export const requesterProfileUpdateSchema = z.object({
  fullName: z
    .string()
    .trim()
    .max(120, "Name must be 120 characters or fewer.")
    .refine((value) => value.length === 0 || value.length >= 2, {
      message: "Name must be at least 2 characters.",
    }),
});

export const requesterDeleteAccountSchema = z.object({
  confirmEmail: z.email("Enter a valid email.").trim().toLowerCase(),
  confirmText: z
    .string()
    .trim()
    .refine((value) => value.toUpperCase() === accountDeleteConfirmationText, {
      message: `Type \"${accountDeleteConfirmationText}\" to confirm deletion.`,
    }),
  reason: z
    .string()
    .trim()
    .max(400, "Reason must be 400 characters or fewer.")
    .optional(),
});

export type RequesterProfileUpdateInput = z.infer<typeof requesterProfileUpdateSchema>;
export type RequesterDeleteAccountInput = z.infer<typeof requesterDeleteAccountSchema>;
