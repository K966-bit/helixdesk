import { LoadingState } from "@/components/feedback/loading-state";

export default function AgentTicketDetailLoading() {
  return (
    <LoadingState
      title="Loading ticket detail"
      description="Preparing comments, status controls, and timeline events."
      className="min-h-[35vh]"
    />
  );
}
