export type RequesterSettingsActionState = {
  status: "idle" | "error" | "success";
  message?: string;
};

export const initialRequesterSettingsActionState: RequesterSettingsActionState = {
  status: "idle",
};

export type DeleteRequesterAccountState = {
  status: "idle" | "error";
  message?: string;
};

export const initialDeleteRequesterAccountState: DeleteRequesterAccountState = {
  status: "idle",
};
