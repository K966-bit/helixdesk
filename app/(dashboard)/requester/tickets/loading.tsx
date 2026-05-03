import { LoadingState } from "@/components/feedback/loading-state";

export default function RequesterTicketsLoading() {
  return (
    <LoadingState
      title="Loading tickets"
      description="Preparing your requester ticket list and status filters."
      className="min-h-[35vh]"
    />
  );
}
