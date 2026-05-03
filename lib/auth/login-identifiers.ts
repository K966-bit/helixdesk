export function normalizeWorkforceIdentifier(identifier: string): string {
  const normalized = identifier.trim();

  if (normalized.includes("@")) {
    return normalized.toLowerCase();
  }

  return normalized.toUpperCase();
}
