export type AppUserPreferences = {
  timeZone: string;
  use24HourTime: boolean;
  compactMode: boolean;
  showSearchHints: boolean;
};

export const defaultUserPreferences: AppUserPreferences = {
  timeZone: "UTC",
  use24HourTime: false,
  compactMode: false,
  showSearchHints: true,
};

export const commonTimeZones = [
  "UTC",
  "Africa/Nairobi",
  "America/New_York",
  "America/Los_Angeles",
  "Europe/London",
] as const;

export function resolveUserPreferences(
  preferences: Partial<AppUserPreferences> | null | undefined,
): AppUserPreferences {
  return {
    ...defaultUserPreferences,
    ...(preferences?.timeZone ? { timeZone: preferences.timeZone } : {}),
    ...(typeof preferences?.use24HourTime === "boolean"
      ? { use24HourTime: preferences.use24HourTime }
      : {}),
    ...(typeof preferences?.compactMode === "boolean"
      ? { compactMode: preferences.compactMode }
      : {}),
    ...(typeof preferences?.showSearchHints === "boolean"
      ? { showSearchHints: preferences.showSearchHints }
      : {}),
  };
}

export function formatDateTimeForUser(
  value: string,
  preferences: AppUserPreferences,
  locale = "en-US",
): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const formatterOptions: Intl.DateTimeFormatOptions = {
    dateStyle: "medium",
    timeStyle: "short",
    hour12: !preferences.use24HourTime,
  };

  try {
    return new Intl.DateTimeFormat(locale, {
      ...formatterOptions,
      timeZone: preferences.timeZone,
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat(locale, formatterOptions).format(date);
  }
}
