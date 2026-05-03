import { AgentOverviewCards } from "@/components/agent/agent-overview-cards";
import { ErrorState } from "@/components/feedback/error-state";
import { requireRole } from "@/lib/auth/guards";
import { getAgentDashboardSummary } from "@/lib/agent/tickets";

export default async function AgentDashboardPage() {
  const profile = await requireRole(["agent", "admin"]);

  let summary: Awaited<ReturnType<typeof getAgentDashboardSummary>> | null = null;

  try {
    summary = await getAgentDashboardSummary(profile);
  } catch {
    summary = null;
  }

  if (!summary) {
    return (
      <ErrorState
        title="Unable to load agent workspace"
        description="We couldn't fetch assigned workload metrics right now."
      />
    );
  }

  return <AgentOverviewCards summary={summary} />;
}
