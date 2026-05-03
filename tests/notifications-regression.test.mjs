import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function exists(relativePath) {
  return fs.existsSync(path.join(process.cwd(), relativePath));
}

function read(relativePath) {
  return fs.readFileSync(path.join(process.cwd(), relativePath), "utf8");
}

const checks = [
  {
    name: "notifications migration exists",
    run() {
      assert.equal(
        exists("supabase/migrations/0006_notifications.sql"),
        true,
        "notifications migration should exist",
      );

      const migration = read("supabase/migrations/0006_notifications.sql");
      assert.match(
        migration,
        /create table if not exists public\.notifications/i,
        "notifications migration should create the notifications table",
      );
    },
  },
  {
    name: "notification data layer and header integration exist",
    run() {
      assert.equal(
        exists("lib/notifications/notifications.ts"),
        true,
        "notification data layer should exist",
      );
      assert.equal(
        exists("components/layout/notification-center.tsx"),
        true,
        "notification center component should exist",
      );

      const headerSource = read("components/layout/dashboard-header.tsx");
      assert.match(
        headerSource,
        /NotificationCenter/,
        "dashboard header should render the notification center",
      );
    },
  },
  {
    name: "ticket and agent workflows reference notification helpers",
    run() {
      const requesterSource = read("lib/requester/tickets.ts");
      const agentSource = read("lib/agent/tickets.ts");

      assert.match(
        requesterSource,
        /notification/i,
        "requester ticket workflow should reference notifications",
      );
      assert.match(
        agentSource,
        /notification/i,
        "agent ticket workflow should reference notifications",
      );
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
