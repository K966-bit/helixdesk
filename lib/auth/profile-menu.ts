export type ProfileMenuRole = "requester" | "agent" | "admin";

export type ProfileMenuContext = {
  role: ProfileMenuRole;
  mustResetPassword: boolean;
};

export type ProfileMenuItem = {
  key: string;
  label: string;
  href: string;
  icon: "user" | "settings";
};

export function getProfileMenuItems(profile: ProfileMenuContext): ProfileMenuItem[] {
  if (profile.role === "admin") {
    return [
      {
        key: "profile",
        label: "Profile",
        href: "/admin/settings#profile",
        icon: "user",
      },
      {
        key: "preferences",
        label: "Preferences",
        href: "/admin/settings#preferences",
        icon: "settings",
      },
    ];
  }

  if (profile.role === "requester") {
    return [
      {
        key: "profile",
        label: "Profile & Settings",
        href: "/requester/settings#profile",
        icon: "user",
      },
    ];
  }

  if (profile.mustResetPassword) {
    return [
      {
        key: "password-reset",
        label: "Finish Password Setup",
        href: "/reset-password",
        icon: "settings",
      },
    ];
  }

  return [];
}
