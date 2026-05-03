export type AdminSettingsActionState = {
  status: "idle" | "error" | "success";
  message?: string;
};

export const initialAdminSettingsActionState: AdminSettingsActionState = {
  status: "idle",
};
