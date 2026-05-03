import "server-only";

import type { User } from "@supabase/supabase-js";

import { isAdminEmail } from "@/lib/auth/admin-emails";
import { getProvisionedAgentProfileSeed } from "@/lib/auth/provisioned-users";
import type { AppProfile, AppRole } from "@/lib/auth/types";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";

type ProfileRow = {
  id: string;
  email: string | null;
  full_name: string | null;
  role: string | null;
  system_id: string | null;
  is_active: boolean | null;
  must_reset_password: boolean | null;
  created_at: string | null;
  updated_at: string | null;
};

const profileSelect =
  "id,email,full_name,role,system_id,is_active,must_reset_password,created_at,updated_at";

async function isAllowlistedAdminEmail(
  email: string,
  adminClient: ReturnType<typeof createSupabaseAdminClient>,
): Promise<boolean> {
  const normalizedEmail = email.trim().toLowerCase();

  if (!normalizedEmail) {
    return false;
  }

  if (isAdminEmail(normalizedEmail)) {
    return true;
  }

  const { data, error } = await adminClient
    .from("admin_allowlist")
    .select("email")
    .eq("email", normalizedEmail)
    .eq("is_active", true)
    .maybeSingle();

  if (error) {
    // Keep authentication usable even if the allowlist table is unavailable.
    return false;
  }

  return Boolean(data?.email);
}

export function normalizeRole(role: string | null | undefined): AppRole {
  if (role === "admin" || role === "agent" || role === "requester") {
    return role;
  }

  return "requester";
}

function toIsoString(value: string | null): string {
  return value ?? new Date(0).toISOString();
}

function mapProfileRow(row: ProfileRow): AppProfile {
  return {
    id: row.id,
    email: row.email ?? "",
    fullName: row.full_name,
    role: normalizeRole(row.role),
    systemId: row.system_id,
    isActive: row.is_active ?? true,
    mustResetPassword: row.must_reset_password ?? false,
    createdAt: toIsoString(row.created_at),
    updatedAt: toIsoString(row.updated_at),
  };
}

function getPreferredRoleForEmail(email: string, shouldBeAdmin: boolean): AppRole {
  if (shouldBeAdmin) {
    return "admin";
  }

  return isAdminEmail(email) ? "admin" : "requester";
}

function getUserDisplayName(user: User): string | null {
  const fromMetadata =
    user.user_metadata?.full_name ?? user.user_metadata?.name ?? null;

  if (!fromMetadata || typeof fromMetadata !== "string") {
    return null;
  }

  const trimmed = fromMetadata.trim();

  return trimmed.length > 0 ? trimmed : null;
}

export async function ensureProfileForUser(user: User): Promise<AppProfile | null> {
  const email = user.email?.toLowerCase() ?? "";

  if (!email) {
    return null;
  }

  const adminClient = createSupabaseAdminClient();
  const shouldBeAdmin = await isAllowlistedAdminEmail(email, adminClient);
  const provisionedAgentSeed = getProvisionedAgentProfileSeed(user);

  const { data: existingProfile, error: fetchError } = await adminClient
    .from("profiles")
    .select(profileSelect)
    .eq("id", user.id)
    .maybeSingle();

  if (fetchError && fetchError.code !== "PGRST116") {
    throw fetchError;
  }

  const existingProfileRow = existingProfile as ProfileRow | null;

  if (existingProfileRow) {
    const existingRole = normalizeRole(existingProfileRow.role);
    const nextRole = shouldBeAdmin
      ? "admin"
      : provisionedAgentSeed?.role ?? existingRole;
    const nextSystemId =
      existingProfileRow.system_id ?? provisionedAgentSeed?.systemId ?? null;
    const nextFullName =
      existingProfileRow.full_name ??
      provisionedAgentSeed?.fullName ??
      getUserDisplayName(user);
    const shouldUpdate =
      existingProfileRow.email !== email ||
      nextRole !== existingRole ||
      existingProfileRow.system_id !== nextSystemId ||
      existingProfileRow.full_name !== nextFullName;

    if (!shouldUpdate) {
      return mapProfileRow(existingProfileRow);
    }

    const { data: updatedProfile, error: updateError } = await adminClient
      .from("profiles")
      .update({
        email,
        full_name: nextFullName,
        role: nextRole,
        system_id: nextSystemId,
      })
      .eq("id", user.id)
      .select(profileSelect)
      .single();

    if (updateError) {
      throw updateError;
    }

    return mapProfileRow(updatedProfile as ProfileRow);
  }

  const { data: insertedProfile, error: insertError } = await adminClient
    .from("profiles")
    .insert({
      id: user.id,
      email,
      full_name: provisionedAgentSeed?.fullName ?? getUserDisplayName(user),
      role: provisionedAgentSeed?.role ?? getPreferredRoleForEmail(email, shouldBeAdmin),
      system_id: provisionedAgentSeed?.systemId ?? null,
      is_active: true,
      must_reset_password: provisionedAgentSeed?.mustResetPassword ?? false,
    })
    .select(profileSelect)
    .single();

  if (insertError) {
    throw insertError;
  }

  return mapProfileRow(insertedProfile as ProfileRow);
}

export async function getProfileByUserId(
  userId: string,
): Promise<AppProfile | null> {
  const supabase = await createSupabaseServerClient();

  const { data: profile, error } = await supabase
    .from("profiles")
    .select(profileSelect)
    .eq("id", userId)
    .maybeSingle();

  if (error && error.code !== "PGRST116") {
    throw error;
  }

  const profileRow = profile as ProfileRow | null;

  if (!profileRow) {
    return null;
  }

  return mapProfileRow(profileRow);
}
