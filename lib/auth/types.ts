export type AppRole = "requester" | "agent" | "admin";

export type AppProfile = {
  id: string;
  email: string;
  fullName: string | null;
  role: AppRole;
  systemId: string | null;
  isActive: boolean;
  mustResetPassword: boolean;
  createdAt: string;
  updatedAt: string;
};