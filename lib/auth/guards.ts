import "server-only";

import { redirect } from "next/navigation";

import { getCurrentProfile } from "@/lib/auth/get-profile";
import { getCurrentUser } from "@/lib/auth/get-user";
import type { AppProfile, AppRole } from "@/lib/auth/types";

export const RESET_PASSWORD_PATH = "/reset-password";
export const ONBOARDING_PATH = "/onboarding";

export function getRoleHomePath(role: AppRole): string {
  if (role === "admin") {
    return "/admin";
  }

  if (role === "agent") {
    return "/agent";
  }

  return "/requester";
}

export function needsOnboarding(profile: AppProfile): boolean {
  // Currently, we only require a full name for requesters
  return profile.role === "requester" && !profile.fullName;
}

export function canRoleAccessPath(role: AppRole, pathname: string): boolean {
  if (pathname.startsWith("/admin")) {
    return role === "admin";
  }

  if (pathname.startsWith("/agent")) {
    return role === "agent" || role === "admin";
  }

  if (pathname.startsWith("/requester")) {
    return role === "requester" || role === "agent" || role === "admin";
  }

  return true;
}

export function sanitizeNextPath(
  rawPath: string | null | undefined,
  fallback = "/requester",
): string {
  if (!rawPath) {
    return fallback;
  }

  if (!rawPath.startsWith("/") || rawPath.startsWith("//")) {
    return fallback;
  }

  return rawPath;
}

export function requiresPasswordReset(profile: Pick<AppProfile, "role" | "mustResetPassword">): boolean {
  return profile.role === "agent" && profile.mustResetPassword;
}

export async function requireAuthenticatedUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/?auth=true");
  }

  return user;
}

type RequireProfileOptions = {
  allowMustResetPassword?: boolean;
  allowOnboarding?: boolean;
};

export async function requireCurrentProfile(
  options?: RequireProfileOptions,
): Promise<AppProfile> {
  await requireAuthenticatedUser();

  const profile = await getCurrentProfile();

  if (!profile) {
    redirect("/?auth=true");
  }

  if (!profile.isActive) {
    redirect("/?auth=true&error=Account%20is%20inactive");
  }

  if (!options?.allowMustResetPassword && requiresPasswordReset(profile)) {
    redirect(RESET_PASSWORD_PATH);
  }

  if (!options?.allowOnboarding && needsOnboarding(profile)) {
    redirect(ONBOARDING_PATH);
  }

  return profile;
}

export async function requireRole(
  allowedRoles: AppRole | AppRole[],
): Promise<AppProfile> {
  const roleList = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  const profile = await requireCurrentProfile();

  if (!roleList.includes(profile.role)) {
    redirect(getRoleHomePath(profile.role));
  }

  return profile;
}
