"use client";

import { ErrorState } from "@/components/feedback/error-state";
import { Button } from "@/components/ui/button";

type RequesterErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function RequesterError({ reset }: RequesterErrorProps) {
  return (
    <ErrorState
      title="Requester workspace unavailable"
      description="Something interrupted this requester view. Please try again."
      action={
        <Button variant="outline" onClick={reset}>
          Retry
        </Button>
      }
      className="min-h-[35vh]"
    />
  );
}
