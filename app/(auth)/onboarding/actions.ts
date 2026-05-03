"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { requireCurrentProfile, sanitizeNextPath } from "@/lib/auth/guards";
import {
  sendRequesterWelcomeEmailIfNeeded,
  updateRequesterProfileName,
} from "@/lib/requester/account";

const onboardingSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters").max(100),
});

export type OnboardingActionState = {
  status: "idle" | "error" | "success";
  message?: string;
};

export async function completeOnboardingAction(
  _: OnboardingActionState,
  formData: FormData,
): Promise<OnboardingActionState> {
  const profile = await requireCurrentProfile({ allowOnboarding: true });

  if (profile.role !== "requester") {
    redirect("/");
  }

  const rawFullName = formData.get("fullName");
  const nextPath = sanitizeNextPath(formData.get("next")?.toString(), "/requester");
  
  const parsed = onboardingSchema.safeParse({
    fullName: typeof rawFullName === "string" ? rawFullName : "",
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid input.",
    };
  }

  try {
    await updateRequesterProfileName({
      requesterId: profile.id,
      fullName: parsed.data.fullName,
    });

    await sendRequesterWelcomeEmailIfNeeded({
      requesterId: profile.id,
    });

    // Re-check profile will now pass needsOnboarding guard
    redirect(nextPath);
  } catch (error) {
    return {
      status: "error",
      message: error instanceof Error ? error.message : "Unable to complete onboarding.",
    };
  }
}
