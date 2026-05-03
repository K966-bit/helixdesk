import { LoadingState } from "@/components/feedback/loading-state";

export default function RequesterSettingsLoading() {
  return (
    <LoadingState
      title="Loading settings"
      description="Preparing your profile and account preferences."
      className="min-h-[35vh]"
    />
  );
}
