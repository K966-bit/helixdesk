export type SlaDueDateInput = {
  createdAt: string;
  firstResponseTargetMinutes: number;
  resolutionTargetMinutes: number;
};

export type SlaDueDates = {
  firstResponseDueAt: string;
  resolutionDueAt: string;
};

export function resolveSlaDueDates(input: SlaDueDateInput): SlaDueDates {
  const createdAtMs = new Date(input.createdAt).getTime();

  return {
    firstResponseDueAt: new Date(
      createdAtMs + input.firstResponseTargetMinutes * 60_000,
    ).toISOString(),
    resolutionDueAt: new Date(
      createdAtMs + input.resolutionTargetMinutes * 60_000,
    ).toISOString(),
  };
}
