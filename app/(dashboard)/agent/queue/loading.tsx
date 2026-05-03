import { LoadingState } from "@/components/feedback/loading-state";

export default function AgentQueueLoading() {
  return (
    <LoadingState
      title="Loading queue"
      description="Syncing queue tickets and SLA priorities."
      className="min-h-[35vh]"
    />
  );
}
