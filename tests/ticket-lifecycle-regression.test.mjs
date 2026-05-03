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
    name: "auto-assignment chooses the least-loaded active agent",
    async run() {
      const { pickAutoAssignmentCandidate } = await import(
        "../lib/tickets/auto-assignment.ts"
      );

      const selected = pickAutoAssignmentCandidate([
        {
          id: "agent-1",
          openTicketCount: 3,
          createdAt: "2026-05-01T08:00:00.000Z",
        },
        {
          id: "agent-2",
          openTicketCount: 1,
          createdAt: "2026-05-02T08:00:00.000Z",
        },
        {
          id: "agent-3",
          openTicketCount: 1,
          createdAt: "2026-04-30T08:00:00.000Z",
        },
      ]);

      assert.equal(selected, "agent-3");
    },
  },
  {
    name: "sla helper calculates first-response and resolution due dates",
    async run() {
      const { resolveSlaDueDates } = await import("../lib/tickets/sla.ts");

      const dueDates = resolveSlaDueDates({
        createdAt: "2026-05-03T09:00:00.000Z",
        firstResponseTargetMinutes: 30,
        resolutionTargetMinutes: 240,
      });

      assert.deepEqual(dueDates, {
        firstResponseDueAt: "2026-05-03T09:30:00.000Z",
        resolutionDueAt: "2026-05-03T13:00:00.000Z",
      });
    },
  },
  {
    name: "ticket lifecycle migration and live attachment form exist",
    run() {
      assert.equal(
        exists("supabase/migrations/0007_ticket_lifecycle_enhancements.sql"),
        true,
        "ticket lifecycle enhancement migration should exist",
      );

      const migrationSource = read("supabase/migrations/0007_ticket_lifecycle_enhancements.sql");
      assert.match(migrationSource, /first_response_at/i);
      assert.match(migrationSource, /ticket_attachments/i);

      const formSource = read("components/requester/create-ticket-form.tsx");
      assert.match(
        formSource,
        /type=\"file\"/,
        "requester create ticket form should include a file input",
      );
    },
  },
];

let failures = 0;

for (const check of checks) {
  try {
    await check.run();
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
