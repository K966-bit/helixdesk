import { NextResponse } from "next/server";

import {
  canRoleAccessPath,
  getRoleHomePath,
  ONBOARDING_PATH,
  RESET_PASSWORD_PATH,
  requiresPasswordReset,
  sanitizeNextPath,
} from "@/lib/auth/guards";
import { ensureProfileForUser, normalizeRole } from "@/lib/auth/profile";
import { sendRequesterWelcomeEmailIfNeeded } from "@/lib/requester/account";
import { createSupabaseServerClient } from "@/lib/supabase/server";

function redirectToLogin(requestUrl: URL, message: string) {
  const loginUrl = new URL("/login", requestUrl.origin);
  loginUrl.searchParams.set("error", message);

  return NextResponse.redirect(loginUrl);
}

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const authError = requestUrl.searchParams.get("error_description");

  if (authError) {
    return redirectToLogin(requestUrl, authError);
  }

  if (!code) {
    return redirectToLogin(requestUrl, "Missing authentication code.");
  }

  const supabase = await createSupabaseServerClient();
  const { error: exchangeError } = await supabase.auth.exchangeCodeForSession(code);

  if (exchangeError) {
    return redirectToLogin(requestUrl, exchangeError.message);
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return redirectToLogin(requestUrl, "Unable to complete authentication.");
  }

  const profile = await ensureProfileForUser(user);

  if (!profile) {
    return redirectToLogin(requestUrl, "Unable to initialize user profile.");
  }

  if (!profile.isActive) {
    return redirectToLogin(requestUrl, "Account is inactive.");
  }

  if (requiresPasswordReset(profile)) {
    return NextResponse.redirect(new URL(RESET_PASSWORD_PATH, requestUrl.origin));
  }

  const role = normalizeRole(profile.role);
  const fallbackPath = getRoleHomePath(role);
  let destination = sanitizeNextPath(requestUrl.searchParams.get("next"), fallbackPath);

  if (profile.role === "requester" && !profile.fullName) {
    const onboardingUrl = new URL(ONBOARDING_PATH, requestUrl.origin);
    if (destination !== fallbackPath) {
      onboardingUrl.searchParams.set("next", destination);
    }
    return NextResponse.redirect(onboardingUrl);
  }

  if (profile.role === "requester") {
    await sendRequesterWelcomeEmailIfNeeded({
      requesterId: profile.id,
    });
  }

  if (!canRoleAccessPath(role, destination)) {
    destination = fallbackPath;
  }

  return NextResponse.redirect(new URL(destination, requestUrl.origin));
}
