import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function read(relativePath) {
  return fs.readFileSync(path.join(process.cwd(), relativePath), "utf8");
}

function readMigrations() {
  const migrationsDir = path.join(process.cwd(), "supabase", "migrations");
  return fs
    .readdirSync(migrationsDir)
    .sort()
    .map((fileName) => read(path.join("supabase", "migrations", fileName)))
    .join("\n");
}

const checks = [
  {
    name: "email tracking migration adds credential delivery and welcome email columns",
    run() {
      const migrationSource = readMigrations();

      assert.match(migrationSource, /welcome_email_sent_at/i);
      assert.match(migrationSource, /last_credential_delivery_status/i);
      assert.match(migrationSource, /last_credential_delivery_error/i);
      assert.match(migrationSource, /last_credential_delivery_at/i);
    },
  },
  {
    name: "server-only resend utility exists and reads required environment variables",
    run() {
      const resendSource = read("lib/email/resend.ts");

      assert.match(resendSource, /import\s+"server-only";/);
      assert.match(resendSource, /RESEND_API_KEY/);
      assert.match(resendSource, /RESEND_FROM_EMAIL/);
    },
  },
  {
    name: "agent provisioning flow sends credential emails and records delivery status",
    run() {
      const source = read("lib/auth/agent-management.ts");

      assert.match(source, /sendAgentCredentialEmail/);
      assert.match(source, /last_credential_delivery_status/);
      assert.match(source, /last_credential_delivery_error/);
      assert.match(source, /last_credential_delivery_at/);
      assert.match(
        source,
        /Agent account was created, but credential email delivery failed\. You can reissue credentials from the agent list\./,
      );
    },
  },
  {
    name: "requester onboarding or auth flow can send a welcome email exactly once",
    run() {
      const accountSource = read("lib/requester/account.ts");
      const callbackSource = read("app/auth/callback/route.ts");
      const onboardingSource = read("app/(auth)/onboarding/actions.ts");

      assert.match(accountSource, /welcome_email_sent_at/);
      assert.match(accountSource, /sendRequesterWelcomeEmail/);
      assert.match(callbackSource + "\n" + onboardingSource, /sendRequesterWelcomeEmailIfNeeded/);
    },
  },
];

let failures = 0;

for (const check of checks) {
  try {
    check.run();
    console.log(`PASS ${check.name}`);
  } catch (error) {
    failures += 1;
    console.error(`FAIL ${check.name}`);
    console.error(error instanceof Error ? error.message : String(error));
  }
}

if (failures > 0) {
  process.exitCode = 1;
}
