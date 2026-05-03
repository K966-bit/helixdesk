import { LoadingState } from "@/components/feedback/loading-state";

export default function AgentTicketsLoading() {
  return (
    <LoadingState
      title="Loading assigned tickets"
      description="Preparing ticket rows, filters, and SLA indicators."
      className="min-h-[35vh]"
    />
  );
}
