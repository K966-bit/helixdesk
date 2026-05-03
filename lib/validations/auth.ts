import { z } from "zod";

export const loginSchema = z.object({
  identifier: z.string().trim().min(3, "Enter your email or system ID."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  audience: z.enum(["requester", "workforce"]),
  next: z.string().optional(),
});

export const requesterSignUpSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").optional(),
  email: z.email("Enter a valid email address.").trim().toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .regex(/[a-zA-Z]/, "Password must include at least one letter.")
    .regex(/[0-9]/, "Password must include at least one number."),
  next: z.string().optional(),
});

export const oauthSignInSchema = z.object({
  next: z.string().optional(),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RequesterSignUpInput = z.infer<typeof requesterSignUpSchema>;
export type OAuthSignInInput = z.infer<typeof oauthSignInSchema>;