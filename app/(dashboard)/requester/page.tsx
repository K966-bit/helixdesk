import { ErrorState } from "@/components/feedback/error-state";
import { RequesterOverviewCards } from "@/components/requester/requester-overview-cards";
import { requireRole } from "@/lib/auth/guards";
import { getRequesterDashboardSummary } from "@/lib/requester/tickets";

export default async function RequesterDashboardPage() {
  const profile = await requireRole("requester");

  let summary: Awaited<ReturnType<typeof getRequesterDashboardSummary>> | null = null;

  try {
    summary = await getRequesterDashboardSummary(profile.id);
  } catch {
    summary = null;
  }

  if (!summary) {
    return (
      <ErrorState
        title="Unable to load requester dashboard"
        description="We couldn't fetch your ticket overview right now. Please refresh in a moment."
      />
    );
  }

  return <RequesterOverviewCards summary={summary} />;
}
