import { LoadingState } from "@/components/feedback/loading-state";

export default function RequesterTicketDetailLoading() {
  return (
    <LoadingState
      title="Loading ticket thread"
      description="Gathering comments, timeline events, and latest ticket details."
      className="min-h-[35vh]"
    />
  );
}
