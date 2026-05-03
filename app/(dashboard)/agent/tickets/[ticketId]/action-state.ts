export type AgentDetailActionState = {
  status: "idle" | "error" | "success";
  message?: string;
};

export const initialAgentDetailActionState: AgentDetailActionState = {
  status: "idle",
};
