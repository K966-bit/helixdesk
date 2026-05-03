"use client";

import { ErrorState } from "@/components/feedback/error-state";
import { Button } from "@/components/ui/button";

type DashboardErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function DashboardError({ reset }: DashboardErrorProps) {
  return (
    <ErrorState
      title="Dashboard could not load"
      description="An unexpected issue interrupted the placeholder view. Try refreshing this route to continue."
      action={
        <Button variant="outline" onClick={reset}>
          Try again
        </Button>
      }
      className="min-h-[45vh]"
    />
  );
}