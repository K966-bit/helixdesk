export type CreateRequesterTicketState = {
  status: "idle" | "error" | "success";
  message?: string;
};

export const initialCreateRequesterTicketState: CreateRequesterTicketState = {
  status: "idle",
};
