import { createSupabaseAdminClient } from "@/lib/supabase/admin";

export type AutoAssignmentCandidate = {
  id: string;
  openTicketCount: number;
  createdAt: string;
};

export function pickAutoAssignmentCandidate(
  candidates: AutoAssignmentCandidate[],
): string | null {
  if (candidates.length === 0) {
    return null;
  }

  return [...candidates]
    .sort((left, right) => {
      if (left.openTicketCount !== right.openTicketCount) {
        return left.openTicketCount - right.openTicketCount;
      }

      const leftCreatedAt = new Date(left.createdAt).getTime();
      const rightCreatedAt = new Date(right.createdAt).getTime();

      if (leftCreatedAt !== rightCreatedAt) {
        return leftCreatedAt - rightCreatedAt;
      }

      return left.id.localeCompare(right.id);
    })[0]?.id ?? null;
}

export async function runAutoAssignment(): Promise<string | null> {
  const adminClient = createSupabaseAdminClient();

  const { data: activeAgents, error: activeAgentsError } = await adminClient
    .from("profiles")
    .select("id,created_at")
    .eq("role", "agent")
    .eq("is_active", true);

  if (activeAgentsError || !activeAgents || activeAgents.length === 0) {
    return null;
  }

  const agentRows = activeAgents as Array<{ id: string; created_at: string | null }>;

  const { data: assignedTickets, error: assignedTicketsError } = await adminClient
    .from("tickets")
    .select("assigned_agent_id")
    .in(
      "assigned_agent_id",
      agentRows.map((row) => row.id),
    )
    .in("status", ["new", "open", "pending", "in_progress"]);

  if (assignedTicketsError) {
    return null;
  }

  const workloadMap = new Map<string, number>();
  agentRows.forEach((agent) => workloadMap.set(agent.id, 0));
  ((assignedTickets ?? []) as Array<{ assigned_agent_id: string | null }>).forEach((row) => {
    if (!row.assigned_agent_id) {
      return;
    }

    workloadMap.set(
      row.assigned_agent_id,
      (workloadMap.get(row.assigned_agent_id) ?? 0) + 1,
    );
  });

  return pickAutoAssignmentCandidate(
    agentRows.map((agent) => ({
      id: agent.id,
      openTicketCount: workloadMap.get(agent.id) ?? 0,
      createdAt: agent.created_at ?? new Date(0).toISOString(),
    })),
  );
}
