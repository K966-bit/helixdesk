import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function read(filePath) {
  return fs.readFileSync(path.join(process.cwd(), filePath), "utf8");
}

const checks = [
  {
    name: "use server modules only export async functions",
    async run() {
      const useServerFiles = [
        "app/(dashboard)/admin/sla/actions.ts",
        "app/(dashboard)/admin/users/actions.ts",
        "app/(dashboard)/admin/settings/actions.ts",
        "app/(dashboard)/requester/tickets/[ticketId]/actions.ts",
        "app/(dashboard)/requester/settings/actions.ts",
        "app/(dashboard)/requester/tickets/new/actions.ts",
        "app/(dashboard)/agent/tickets/[ticketId]/actions.ts",
        "app/(auth)/login/actions.ts",
        "lib/api/search.ts",
      ];

      for (const filePath of useServerFiles) {
        const contents = read(filePath);
        assert.match(contents, /^"use server";/m, `${filePath} should remain a use server module`);

        const invalidExports = [...contents.matchAll(/^export\s+(?!async function\b)(.+)$/gm)].map(
          (match) => match[0],
        );

        assert.deepEqual(
          invalidExports,
          [],
          `${filePath} has non-async exports: ${invalidExports.join(", ")}`,
        );
      }
    },
  },
  {
    name: "filterAgentsByQuery matches agent name, email, and system ID",
    async run() {
      const { filterAgentsByQuery } = await import("../lib/auth/agent-directory.ts");

      const agents = [
        {
          id: "agent-1",
          fullName: "Amina Hassan",
          email: "amina@helixdesk.local",
          systemId: "HD-AGT-1024",
          isActive: true,
          mustResetPassword: false,
        },
        {
          id: "agent-2",
          fullName: "Ben Carter",
          email: "ben@helixdesk.local",
          systemId: "HD-AGT-2048",
          isActive: true,
          mustResetPassword: true,
        },
      ];

      assert.equal(filterAgentsByQuery(agents, "").length, 2);
      assert.deepEqual(
        filterAgentsByQuery(agents, "amina").map((agent) => agent.id),
        ["agent-1"],
      );
      assert.deepEqual(
        filterAgentsByQuery(agents, "HD-AGT-2048").map((agent) => agent.id),
        ["agent-2"],
      );
      assert.deepEqual(
        filterAgentsByQuery(agents, "helixdesk.local").map((agent) => agent.id),
        ["agent-1", "agent-2"],
      );
    },
  },
  {
    name: "getProfileMenuItems routes admin profile and preferences into admin settings anchors",
    async run() {
      const { getProfileMenuItems } = await import("../lib/auth/profile-menu.ts");

      const items = getProfileMenuItems({
        role: "admin",
        mustResetPassword: false,
      });

      assert.deepEqual(
        items.map((item) => ({ label: item.label, href: item.href })),
        [
          { label: "Profile", href: "/admin/settings#profile" },
          { label: "Preferences", href: "/admin/settings#preferences" },
        ],
      );
    },
  },
  {
    name: "resolveUserPreferences merges stored values over the HelixDesk defaults",
    async run() {
      const { defaultUserPreferences, resolveUserPreferences } = await import(
        "../lib/auth/user-preferences.ts"
      );

      const resolved = resolveUserPreferences({
        timeZone: "Africa/Nairobi",
        use24HourTime: true,
      });

      assert.deepEqual(resolved, {
        ...defaultUserPreferences,
        timeZone: "Africa/Nairobi",
        use24HourTime: true,
      });
    },
  },
  {
    name: "formatSlaTargetLabel renders readable minute and hour labels",
    async run() {
      const { formatSlaTargetLabel } = await import("../lib/admin/sla-policy-display.ts");

      assert.equal(formatSlaTargetLabel(30), "30 min");
      assert.equal(formatSlaTargetLabel(60), "1 hr");
      assert.equal(formatSlaTargetLabel(150), "2 hr 30 min");
    },
  },
  {
    name: "createAgentSchema requires a full name for agent provisioning",
    async run() {
      const { createAgentSchema } = await import("../lib/validations/agent-onboarding.ts");

      const parsed = createAgentSchema.safeParse({
        email: "agent@helixdesk.local",
        systemId: "HD-AGT-2201",
        temporaryPassword: "TempPass2201",
      });

      assert.equal(parsed.success, false);
      assert.equal(parsed.error?.issues[0]?.path[0], "fullName");
    },
  },
  {
    name: "firstLoginResetSchema requires profile confirmation alongside the new password",
    async run() {
      const { agentFirstLoginResetSchema } = await import("../lib/validations/agent-onboarding.ts");

      const parsed = agentFirstLoginResetSchema.safeParse({
        newPassword: "AgentReset2201",
        confirmPassword: "AgentReset2201",
      });

      assert.equal(parsed.success, false);
      assert.equal(parsed.error?.issues[0]?.path[0], "fullName");
    },
  },
  {
    name: "normalizeWorkforceIdentifier uppercases system IDs and preserves emails",
    async run() {
      const { normalizeWorkforceIdentifier } = await import("../lib/auth/login-identifiers.ts");

      assert.equal(normalizeWorkforceIdentifier("hd-agt-2201"), "HD-AGT-2201");
      assert.equal(
        normalizeWorkforceIdentifier("Agent@HelixDesk.Local "),
        "agent@helixdesk.local",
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
