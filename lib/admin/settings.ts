import "server-only";

import type { AppProfile } from "@/lib/auth/types";
import type { AppUserPreferences } from "@/lib/auth/user-preferences";
import { upsertUserPreferences } from "@/lib/auth/user-preferences-store";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function updateAdminProfileName({
  profile,
  fullName,
}: {
  profile: AppProfile;
  fullName: string | null;
}) {
  const supabase = await createSupabaseServerClient();

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
    })
    .eq("id", profile.id)
    .eq("role", "admin");

  if (profileError) {
    throw new Error(profileError.message);
  }

  const { error: authError } = await supabase.auth.updateUser({
    data: {
      full_name: fullName,
    },
  });

  if (authError) {
    throw new Error(authError.message);
  }

  await supabase.from("audit_logs").insert({
    actor_id: profile.id,
    action: "admin_profile_updated",
    entity_type: "profile",
    entity_id: profile.id,
    metadata: {
      email: profile.email,
      fullName,
      role: profile.role,
    },
  });
}

export async function updateAdminPreferences({
  profile,
  preferences,
}: {
  profile: AppProfile;
  preferences: AppUserPreferences;
}) {
  await upsertUserPreferences({
    profileId: profile.id,
    preferences,
  });

  const supabase = await createSupabaseServerClient();
  await supabase.from("audit_logs").insert({
    actor_id: profile.id,
    action: "admin_preferences_updated",
    entity_type: "profile",
    entity_id: profile.id,
    metadata: {
      email: profile.email,
      preferences,
    },
  });
}
