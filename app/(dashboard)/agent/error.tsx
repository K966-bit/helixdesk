"use client";

import { ErrorState } from "@/components/feedback/error-state";
import { Button } from "@/components/ui/button";

type AgentErrorProps = {
  error: Error & { digest?: string };
  reset: () => void;
};

export default function AgentError({ reset }: AgentErrorProps) {
  return (
    <ErrorState
      title="Agent workspace unavailable"
      description="Something interrupted this agent view. Try reloading the route."
      action={
        <Button variant="outline" onClick={reset}>
          Retry
        </Button>
      }
      className="min-h-[35vh]"
    />
  );
}
