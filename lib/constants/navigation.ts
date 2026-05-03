import {
  BookOpenText,
  LayoutDashboard,
  ListFilter,
  ShieldCheck,
  SlidersHorizontal,
  Ticket,
  UserRoundCog,
  UsersRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

export type DashboardRole = "requester" | "agent" | "admin";

export type MarketingNavItem = {
  label: string;
  href: string;
};

export type DashboardNavItem = {
  label: string;
  description: string;
  icon: LucideIcon;
  href?: string;
  comingSoon?: boolean;
};

export const marketingNavItems: MarketingNavItem[] = [
  { label: "Platform", href: "#platform" },
  { label: "Features", href: "#features" },
  { label: "Enterprise", href: "#enterprise" },
];

export const dashboardRoleMeta = {
  requester: {
    label: "Requester Workspace",
    description: "Submit requests and track responses in one timeline.",
  },
  agent: {
    label: "Agent Workspace",
    description: "Triage queues, honor SLAs, and keep every update accountable.",
  },
  admin: {
    label: "Admin Workspace",
    description: "Control users, policies, and operational risk with confidence.",
  },
} satisfies Record<
  DashboardRole,
  {
    label: string;
    description: string;
  }
>;

export const dashboardNavItems: Record<DashboardRole, DashboardNavItem[]> = {
  requester: [
    {
      label: "Overview",
      description: "Your ticket summary and activity",
      icon: LayoutDashboard,
      href: "/requester",
    },
    {
      label: "Tickets",
      description: "Create, search, and monitor requests",
      icon: Ticket,
      href: "/requester/tickets",
    },
    {
      label: "Profile & Settings",
      description: "Manage your account and preferences",
      icon: UserRoundCog,
      href: "/requester/settings",
    },
  ],
  agent: [
    {
      label: "Overview",
      description: "Assigned queue snapshot",
      icon: LayoutDashboard,
      href: "/agent",
    },
    {
      label: "Assigned Tickets",
      description: "Search and manage your workload",
      icon: Ticket,
      href: "/agent/tickets",
    },
    {
      label: "Queue View",
      description: "Unassigned queue (admin) or actionable queue",
      icon: ListFilter,
      href: "/agent/queue",
    },
  ],
  admin: [
    {
      label: "Overview",
      description: "Platform health and governance",
      icon: LayoutDashboard,
      href: "/admin",
    },
    {
      label: "User Management",
      description: "Create agents and manage access",
      icon: UsersRound,
      href: "/admin/users",
    },
    {
      label: "Queue Management",
      description: "Platform-wide ticket queues",
      icon: ListFilter,
      href: "/admin/queues",
    },
    {
      label: "Knowledge Base",
      description: "Create and publish self-service articles",
      icon: BookOpenText,
      href: "/admin/kb",
    },
    {
      label: "SLA Policies",
      description: "Control response targets",
      icon: SlidersHorizontal,
      href: "/admin/sla",
    },
    {
      label: "Audit Logs",
      description: "Review critical platform actions",
      icon: ShieldCheck,
      href: "/admin/audit",
    },
    {
      label: "Settings",
      description: "Manage your profile and workspace preferences",
      icon: UserRoundCog,
      href: "/admin/settings",
    },
  ],
};

export function getRoleFromPath(pathname: string): DashboardRole {
  if (pathname.startsWith("/agent")) {
    return "agent";
  }

  if (pathname.startsWith("/admin")) {
    return "admin";
  }

  return "requester";
}
