export type AdminUsersActionState = {
  status: "idle" | "error" | "success" | "warning";
  message?: string;
  agentId?: string;
  systemId?: string | null;
};

export const initialAdminUsersActionState: AdminUsersActionState = {
  status: "idle",
};
