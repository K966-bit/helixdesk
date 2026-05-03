import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function read(relativePath) {
  return fs.readFileSync(path.join(process.cwd(), relativePath), "utf8");
}

const agentManagementSource = read("lib/auth/agent-management.ts");
const adminUsersPageSource = read("app/(dashboard)/admin/users/page.tsx");

assert.match(
  agentManagementSource,
  /legacyProfileSelect/,
  "agent management should keep a legacy profile select for pre-migration compatibility",
);

assert.match(
  agentManagementSource,
  /credentialTrackingWarning/,
  "agent management should expose a credential tracking warning when schema support is missing",
);

assert.match(
  agentManagementSource,
  /Apply migration 0005_email_delivery_tracking\.sql/i,
  "agent management should instruct admins to apply the tracking migration when schema columns are unavailable",
);

assert.match(
  adminUsersPageSource,
  /credentialTrackingWarning/,
  "admin users page should render credential tracking warnings instead of crashing on missing columns",
);

console.log("PASS agent management remains compatible when email tracking columns are not yet available");
