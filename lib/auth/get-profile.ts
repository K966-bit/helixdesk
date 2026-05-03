import "server-only";

import { cache } from "react";

import { getCurrentUser } from "@/lib/auth/get-user";
import { ensureProfileForUser } from "@/lib/auth/profile";
import type { AppProfile } from "@/lib/auth/types";

export const getCurrentProfile = cache(async (): Promise<AppProfile | null> => {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  return ensureProfileForUser(user);
});
