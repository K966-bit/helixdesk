type ProvisionedUserMetadata = Record<string, unknown> | null | undefined;

type ProvisionedUserCandidate = {
  email?: string | null;
  user_metadata?: ProvisionedUserMetadata;
};

type ProvisionedAgentProfileSeed = {
  email: string;
  fullName: string | null;
  role: "agent";
  systemId: string;
  isActive: true;
  mustResetPassword: boolean;
};

function normalizeWorkforceIdentifier(identifier: string): string {
  const normalized = identifier.trim();

  if (normalized.includes("@")) {
    return normalized.toLowerCase();
  }

  return normalized.toUpperCase();
}

function readMetadataString(
  metadata: ProvisionedUserMetadata,
  key: string,
): string | null {
  const value = metadata?.[key];

  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();

  return trimmed.length > 0 ? trimmed : null;
}

function readMetadataBoolean(
  metadata: ProvisionedUserMetadata,
  key: string,
): boolean | null {
  const value = metadata?.[key];

  return typeof value === "boolean" ? value : null;
}

function normalizeProvisionedEmail(email: string | null | undefined): string | null {
  if (typeof email !== "string") {
    return null;
  }

  const trimmed = email.trim().toLowerCase();

  return trimmed.length > 0 ? trimmed : null;
}

function normalizeProvisionedSystemId(
  metadata: ProvisionedUserMetadata,
): string | null {
  const rawSystemId = readMetadataString(metadata, "system_id");

  if (!rawSystemId) {
    return null;
  }

  const normalized = normalizeWorkforceIdentifier(rawSystemId);

  return normalized.includes("@") ? null : normalized;
}

function isProvisionedAgentMetadata(metadata: ProvisionedUserMetadata): boolean {
  const provisionedByAdmin = readMetadataBoolean(metadata, "provisioned_by_admin");
  const role = readMetadataString(metadata, "role");
  const systemId = normalizeProvisionedSystemId(metadata);

  if (!systemId) {
    return false;
  }

  return provisionedByAdmin === true || role === "agent";
}

export function getProvisionedAgentProfileSeed(
  user: ProvisionedUserCandidate,
): ProvisionedAgentProfileSeed | null {
  const email = normalizeProvisionedEmail(user.email);
  const metadata = user.user_metadata;

  if (!email || !isProvisionedAgentMetadata(metadata)) {
    return null;
  }

  const systemId = normalizeProvisionedSystemId(metadata);

  if (!systemId) {
    return null;
  }

  return {
    email,
    fullName:
      readMetadataString(metadata, "full_name") ??
      readMetadataString(metadata, "name"),
    role: "agent",
    systemId,
    isActive: true,
    mustResetPassword:
      readMetadataBoolean(metadata, "must_reset_password") ?? true,
  };
}

export function findProvisionedUserEmailByIdentifier(
  identifier: string,
  users: ProvisionedUserCandidate[],
): string | null {
  const normalizedIdentifier = normalizeWorkforceIdentifier(identifier);

  if (normalizedIdentifier.includes("@")) {
    return normalizeProvisionedEmail(normalizedIdentifier);
  }

  for (const user of users) {
    const seed = getProvisionedAgentProfileSeed(user);

    if (seed?.systemId === normalizedIdentifier) {
      return seed.email;
    }
  }

  return null;
}
