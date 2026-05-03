import "server-only";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  resolveUserPreferences,
  type AppUserPreferences,
} from "@/lib/auth/user-preferences";

type UserPreferencesRow = {
  profile_id: string;
  time_zone: string | null;
  use_24_hour_time: boolean | null;
  compact_mode: boolean | null;
  show_search_hints: boolean | null;
};

function mapPreferencesRow(row: UserPreferencesRow | null | undefined): AppUserPreferences {
  return resolveUserPreferences(
    row
      ? {
          timeZone: row.time_zone ?? undefined,
          use24HourTime: row.use_24_hour_time ?? undefined,
          compactMode: row.compact_mode ?? undefined,
          showSearchHints: row.show_search_hints ?? undefined,
        }
      : null,
  );
}

export async function getUserPreferences(profileId: string): Promise<AppUserPreferences> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("user_preferences")
    .select("profile_id,time_zone,use_24_hour_time,compact_mode,show_search_hints")
    .eq("profile_id", profileId)
    .maybeSingle();

  if (error && error.code !== "PGRST116") {
    if (error.code === "42P01" || error.code === "PGRST205") {
      return mapPreferencesRow(null);
    }

    throw error;
  }

  return mapPreferencesRow((data as UserPreferencesRow | null | undefined) ?? null);
}

export async function upsertUserPreferences({
  profileId,
  preferences,
}: {
  profileId: string;
  preferences: AppUserPreferences;
}) {
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("user_preferences").upsert(
    {
      profile_id: profileId,
      time_zone: preferences.timeZone,
      use_24_hour_time: preferences.use24HourTime,
      compact_mode: preferences.compactMode,
      show_search_hints: preferences.showSearchHints,
    },
    {
      onConflict: "profile_id",
    },
  );

  if (error) {
    throw new Error(error.message);
  }
}
