import { createServerClient } from "@supabase/ssr";
import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";

import { isAdminEmail } from "@/lib/auth/admin-emails";
import {
  canRoleAccessPath,
  getRoleHomePath,
  RESET_PASSWORD_PATH,
  sanitizeNextPath,
} from "@/lib/auth/guards";
import { normalizeRole } from "@/lib/auth/profile";
import type { AppRole } from "@/lib/auth/types";
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/supabase/config";

type ProxyAuthContext = {
  role: AppRole;
  isActive: boolean;
  mustResetPassword: boolean;
};

function isProtectedPath(pathname: string): boolean {
  return ["/requester", "/agent", "/admin"].some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

function isResetPasswordPath(pathname: string): boolean {
  return pathname === RESET_PASSWORD_PATH;
}

async function resolveAuthContext(
  userId: string,
  email: string | null | undefined,
  client: ReturnType<typeof createServerClient>,
): Promise<ProxyAuthContext> {
  const { data } = await client
    .from("profiles")
    .select("role,is_active,must_reset_password")
    .eq("id", userId)
    .maybeSingle();

  const profile = data as {
    role: string | null;
    is_active: boolean | null;
    must_reset_password: boolean | null;
  } | null;

  if (profile) {
    const role = isAdminEmail(email) ? "admin" : normalizeRole(profile.role);

    return {
      role,
      isActive: profile.is_active ?? true,
      mustResetPassword: role === "agent" && (profile.must_reset_password ?? false),
    };
  }

  const role = isAdminEmail(email) ? "admin" : "requester";

  return {
    role,
    isActive: true,
    mustResetPassword: false,
  };
}

function redirectToLogin(
  request: NextRequest,
  params?: { error?: string },
): NextResponse {
  const loginUrl = request.nextUrl.clone();
  loginUrl.pathname = "/login";
  loginUrl.search = "";

  if (params?.error) {
    loginUrl.searchParams.set("error", params.error);
  }

  loginUrl.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);

  return NextResponse.redirect(loginUrl);
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(getSupabaseUrl(), getSupabasePublishableKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
      },
    },
  });

  const pathname = request.nextUrl.pathname;
  const protectedPath = isProtectedPath(pathname);
  const loginPath = pathname === "/login";
  const resetPath = isResetPasswordPath(pathname);

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    if (protectedPath || resetPath) {
      return redirectToLogin(request);
    }

    return response;
  }

  const authContext = await resolveAuthContext(user.id, user.email, supabase);

  if (!authContext.isActive) {
    await supabase.auth.signOut();
    return redirectToLogin(request, { error: "Account is inactive" });
  }

  if (authContext.mustResetPassword && !resetPath) {
    return NextResponse.redirect(new URL(RESET_PASSWORD_PATH, request.url));
  }

  if (resetPath && !authContext.mustResetPassword) {
    return NextResponse.redirect(new URL(getRoleHomePath(authContext.role), request.url));
  }

  if (loginPath) {
    return NextResponse.redirect(new URL(getRoleHomePath(authContext.role), request.url));
  }

  if (protectedPath && !canRoleAccessPath(authContext.role, pathname)) {
    return NextResponse.redirect(new URL(getRoleHomePath(authContext.role), request.url));
  }

  if (protectedPath) {
    const nextParam = sanitizeNextPath(request.nextUrl.searchParams.get("next"));

    if (!canRoleAccessPath(authContext.role, nextParam)) {
      const cleanedUrl = request.nextUrl.clone();
      cleanedUrl.searchParams.delete("next");
      return NextResponse.redirect(cleanedUrl);
    }
  }

  return response;
}

export const config = {
  matcher: [
    "/login",
    "/reset-password",
    "/requester/:path*",
    "/agent/:path*",
    "/admin/:path*",
  ],
};
