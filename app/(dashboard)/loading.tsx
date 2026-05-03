import { LoadingState } from "@/components/feedback/loading-state";

export default function DashboardLoading() {
  return (
    <LoadingState
      title="Preparing workspace"
      description="Loading your role dashboard shell and layout context."
      className="min-h-[45vh]"
    />
  );
}