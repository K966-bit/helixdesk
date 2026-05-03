export type AdminSlaActionState = {
  status: "idle" | "error" | "success";
  message?: string;
};

export const initialAdminSlaActionState: AdminSlaActionState = {
  status: "idle",
};
