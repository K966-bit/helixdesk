"use server";

import { redirect } from "next/navigation";

import {
  canRoleAccessPath,
  getRoleHomePath,
  RESET_PASSWORD_PATH,
  requiresPasswordReset,
  sanitizeNextPath,
} from "@/lib/auth/guards";
import { normalizeWorkforceIdentifier } from "@/lib/auth/login-identifiers";
import { findProvisionedUserEmailByIdentifier } from "@/lib/auth/provisioned-users";
import { ensureProfileForUser, normalizeRole } from "@/lib/auth/profile";
import { sendRequesterWelcomeEmailIfNeeded } from "@/lib/requester/account";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getAppUrl } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  loginSchema,
  oauthSignInSchema,
  requesterSignUpSchema,
} from "@/lib/validations/auth";

type AuthActionState = {
  status: "idle" | "error" | "success";
  message?: string;
};

function getFormValue(value: FormDataEntryValue | null): string {
  if (typeof value !== "string") {
    return "";
  }

  return value;
}

type IdentifierResolutionResult = {
  email: string | null;
  errorMessage?: string;
};

async function findProvisionedAuthEmailByIdentifier(
  identifier: string,
): Promise<string | null> {
  const adminClient = createSupabaseAdminClient();
  const perPage = 200;
  let page = 1;

  while (true) {
    const { data, error } = await adminClient.auth.admin.listUsers({
      page,
      perPage,
    });

    if (error) {
      throw new Error(error.message);
    }

    const email = findProvisionedUserEmailByIdentifier(
      identifier,
      (data.users ?? []).map((user) => ({
        email: user.email ?? null,
        user_metadata:
          user.user_metadata && typeof user.user_metadata === "object"
            ? (user.user_metadata as Record<string, unknown>)
            : null,
      })),
    );

    if (email) {
      return email;
    }

    if (!data.nextPage || data.nextPage <= page) {
      return null;
    }

    page = data.nextPage;
  }
}

async function resolveIdentifierToEmail(
  identifier: string,
): Promise<IdentifierResolutionResult> {
  const normalizedIdentifier = normalizeWorkforceIdentifier(identifier);

  if (normalizedIdentifier.includes("@")) {
    return { email: normalizedIdentifier };
  }

  const adminClient = createSupabaseAdminClient();
  const { data: profile, error } = await adminClient
    .from("profiles")
    .select("email")
    .eq("system_id", normalizedIdentifier)
    .maybeSingle();

  if (profile?.email) {
    return { email: profile.email.toLowerCase() };
  }

  try {
    const fallbackEmail = await findProvisionedAuthEmailByIdentifier(
      normalizedIdentifier,
    );

    if (fallbackEmail) {
      return { email: fallbackEmail };
    }
  } catch (fallbackError) {
    return {
      email: null,
      errorMessage:
        fallbackError instanceof Error
          ? fallbackError.message
          : "Unable to look up that workforce account right now.",
    };
  }

  if (error) {
    return {
      email: null,
      errorMessage: error.message,
    };
  }

  return { email: null };
}

export async function loginWithPasswordAction(
  _: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    identifier: getFormValue(formData.get("identifier")),
    password: getFormValue(formData.get("password")),
    audience: getFormValue(formData.get("audience")),
    next: getFormValue(formData.get("next")) || undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid sign-in input.",
    };
  }

  const { audience, password } = parsed.data;
  const identifier = normalizeWorkforceIdentifier(parsed.data.identifier);

  if (audience === "requester" && !identifier.includes("@")) {
    return {
      status: "error",
      message: "Requester sign-in requires an email address.",
    };
  }

  const lookup = await resolveIdentifierToEmail(identifier);

  if (lookup.errorMessage) {
    return {
      status: "error",
      message: lookup.errorMessage,
    };
  }

  if (!lookup.email) {
    return {
      status: "error",
      message: "No account found for that email or system ID.",
    };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: lookup.email,
    password,
  });

  if (error || !data.user) {
    return {
      status: "error",
      message: "Invalid credentials. Check your details and try again.",
    };
  }

  const profile = await ensureProfileForUser(data.user);

  if (!profile) {
    return {
      status: "error",
      message: "Unable to initialize profile.",
    };
  }

  if (!profile.isActive) {
    await supabase.auth.signOut();

    return {
      status: "error",
      message: "Account is inactive. Contact your administrator.",
    };
  }

  const role = normalizeRole(profile.role);

  if (audience === "requester" && role !== "requester") {
    return {
      status: "error",
      message: "This account uses workforce sign-in.",
    };
  }

  if (audience === "workforce" && role === "requester") {
    return {
      status: "error",
      message: "Requester accounts should sign in through requester access.",
    };
  }

  const fallbackPath = getRoleHomePath(role);
  let destination = sanitizeNextPath(parsed.data.next, fallbackPath);

  // Prevent generic default paths from hijacking the role's true home path
  const genericPaths = ["/requester", "/agent", "/admin"];
  if (genericPaths.includes(destination) && destination !== fallbackPath) {
    destination = fallbackPath;
  } else if (!canRoleAccessPath(role, destination)) {
    destination = fallbackPath;
  }

  if (requiresPasswordReset(profile)) {
    redirect(RESET_PASSWORD_PATH);
  }

  redirect(destination);
}

export async function signUpRequesterAction(
  _: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = requesterSignUpSchema.safeParse({
    fullName: getFormValue(formData.get("fullName")) || undefined,
    email: getFormValue(formData.get("email")),
    password: getFormValue(formData.get("password")),
    next: getFormValue(formData.get("next")) || undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: parsed.error.issues[0]?.message ?? "Invalid sign-up input.",
    };
  }

  const nextPath = sanitizeNextPath(parsed.data.next, "/requester");
  const callbackUrl = new URL("/auth/callback", getAppUrl());
  callbackUrl.searchParams.set("next", nextPath);

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      emailRedirectTo: callbackUrl.toString(),
      data: {
        full_name: parsed.data.fullName,
      },
    },
  });

  if (error) {
    return {
      status: "error",
      message: error.message,
    };
  }

  if (data.user) {
    await ensureProfileForUser(data.user);
  }

  if (data.session && data.user) {
    const profile = await ensureProfileForUser(data.user);

    if (profile) {
      if (profile.role === "requester") {
        await sendRequesterWelcomeEmailIfNeeded({
          requesterId: profile.id,
        });
      }

      redirect(getRoleHomePath(profile.role));
    }

    redirect("/requester");
  }

  return {
    status: "success",
    message:
      "Account created. Check your email to confirm your address and complete sign-in.",
  };
}

export async function signInWithGoogleAction(
  _: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const parsed = oauthSignInSchema.safeParse({
    next: getFormValue(formData.get("next")) || undefined,
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Invalid OAuth request.",
    };
  }

  const callbackUrl = new URL("/auth/callback", getAppUrl());
  callbackUrl.searchParams.set(
    "next",
    sanitizeNextPath(parsed.data.next, "/requester"),
  );

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: callbackUrl.toString(),
      queryParams: {
        prompt: "select_account",
      },
    },
  });

  if (error || !data.url) {
    return {
      status: "error",
      message: error?.message ?? "Unable to start Google sign-in.",
    };
  }

  redirect(data.url);
}

export async function logoutAction() {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();

  redirect("/login");
}
