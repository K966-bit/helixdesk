export type AgentDirectoryItem = {
  id: string;
  fullName: string | null;
  email: string;
  systemId: string | null;
  isActive: boolean;
  mustResetPassword: boolean;
};

function normalizeQueryValue(value: string | null | undefined): string {
  return value?.trim().toLowerCase() ?? "";
}

export function filterAgentsByQuery<T extends AgentDirectoryItem>(
  agents: T[],
  query: string | null | undefined,
): T[] {
  const normalizedQuery = normalizeQueryValue(query);

  if (!normalizedQuery) {
    return agents;
  }

  return agents.filter((agent) => {
    const haystacks = [
      agent.fullName,
      agent.email,
      agent.systemId,
    ];

    return haystacks.some((value) =>
      normalizeQueryValue(value).includes(normalizedQuery),
    );
  });
}

export function getAgentLifecycleLabel(agent: Pick<AgentDirectoryItem, "isActive" | "mustResetPassword">) {
  if (!agent.isActive) {
    return "Inactive";
  }

  if (agent.mustResetPassword) {
    return "Reset required";
  }

  return "Ready";
}
