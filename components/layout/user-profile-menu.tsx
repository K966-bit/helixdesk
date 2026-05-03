"use client";

import * as React from "react";
import Link from "next/link";
import { ChevronDown, LogOut, Settings, User as UserIcon } from "lucide-react";

import { logoutAction } from "@/app/(auth)/login/actions";
import { getProfileMenuItems } from "@/lib/auth/profile-menu";
import type { AppProfile } from "@/lib/auth/types";

type UserProfileMenuProps = {
  profile: AppProfile;
};

const roleDescriptions: Record<AppProfile["role"], string> = {
  admin: "Platform governance",
  agent: "Workforce operations",
  requester: "Requester access",
};

function getProfileInitials(profile: AppProfile) {
  const source = profile.fullName ?? profile.email ?? "HelixDesk";

  return source
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2);
}

export function UserProfileMenu({ profile }: UserProfileMenuProps) {
  const [isOpen, setIsOpen] = React.useState(false);
  const menuRef = React.useRef<HTMLDivElement>(null);
  const items = getProfileMenuItems({
    role: profile.role,
    mustResetPassword: profile.mustResetPassword,
  });

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="dashboard-command group flex h-11 items-center gap-3 rounded-2xl px-2.5 pr-3 text-left text-sm font-medium text-muted-foreground transition-all duration-200 hover:bg-white focus:outline-none focus:ring-2 focus:ring-black/8"
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        <span className="flex size-8 items-center justify-center rounded-xl bg-[#24211e] text-[12px] font-semibold tracking-[0.18em] text-white">
          {getProfileInitials(profile)}
        </span>
        <span className="hidden min-w-0 flex-1 md:flex md:flex-col">
          <span className="truncate text-[13px] font-semibold text-foreground text-safe-wrap">
            {profile.fullName ?? profile.email}
          </span>
          <span className="truncate text-[11px] font-medium text-text-muted text-safe-wrap">
            {roleDescriptions[profile.role]}
          </span>
        </span>
        <ChevronDown
          className={`size-4 text-text-muted transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div className="dashboard-panel absolute right-0 mt-2 w-[18rem] origin-top-right overflow-hidden p-2 animate-in fade-in zoom-in-95">
          <div className="dashboard-panel-muted px-3 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-xl bg-[#24211e] text-sm font-semibold tracking-[0.18em] text-white">
                {getProfileInitials(profile)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground text-safe-wrap">
                  {profile.fullName ?? "HelixDesk User"}
                </p>
                <p className="truncate text-xs text-text-secondary text-safe-wrap">{profile.email}</p>
              </div>
            </div>
            <div className="mt-3 dashboard-pill px-3 py-1.5 text-[11px] font-medium">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              {roleDescriptions[profile.role]}
            </div>
            {profile.systemId ? (
              <p className="mt-3 rounded-xl border border-white/90 bg-white/84 px-3 py-2 text-[11px] font-medium uppercase tracking-[0.16em] text-text-secondary break-all">
                {profile.systemId}
              </p>
            ) : null}
          </div>

          {items.length > 0 ? (
            <div className="mt-2 flex flex-col gap-1">
              {items.map((item) => {
                const Icon = item.icon === "settings" ? Settings : UserIcon;

                return (
                  <Link
                    key={item.key}
                    href={item.href}
                    onClick={() => setIsOpen(false)}
                    className="flex items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-sm text-text-secondary transition-all duration-200 hover:bg-slate-50 hover:text-foreground"
                  >
                    <Icon className="size-4" />
                    <span className="flex-1 text-left text-safe-wrap">{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ) : null}

          <div className="my-2 h-px flex-none bg-border" />

          <form action={logoutAction} className="block">
            <button
              type="submit"
              className="flex w-full items-center gap-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-sm font-medium text-red-600 transition-all duration-200 hover:bg-red-100"
            >
              <LogOut className="size-4" />
              <span className="flex-1 text-left">Logout</span>
              <span className="text-[11px] uppercase tracking-[0.16em] text-red-400">
                End session
              </span>
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
