import { sanitizeNextPath } from "@/lib/auth/guards";

import OnboardingClient from "./onboarding-client";

type OnboardingPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function readSingleValue(value: string | string[] | undefined): string | undefined {
  if (typeof value === "string") {
    return value;
  }

  if (Array.isArray(value)) {
    return value[0];
  }

  return undefined;
}

export default async function OnboardingPage({
  searchParams,
}: OnboardingPageProps) {
  const params = await searchParams;
  const nextPath = sanitizeNextPath(readSingleValue(params.next), "/requester");

  return <OnboardingClient nextPath={nextPath} />;
}
