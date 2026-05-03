import assert from "node:assert/strict";

const checks = [
  {
    name: "findProvisionedUserEmailByIdentifier resolves admin-provisioned agent IDs from auth metadata",
    async run() {
      const { findProvisionedUserEmailByIdentifier } = await import(
        "../lib/auth/provisioned-users.ts"
      );

      const email = findProvisionedUserEmailByIdentifier("hd-agt-2201", [
        {
          email: "agent.one@helixdesk.local",
          user_metadata: {
            system_id: "HD-AGT-2201",
            provisioned_by_admin: true,
            role: "agent",
          },
        },
      ]);

      assert.equal(email, "agent.one@helixdesk.local");
    },
  },
  {
    name: "getProvisionedAgentProfileSeed rebuilds missing agent profiles from auth metadata",
    async run() {
      const { getProvisionedAgentProfileSeed } = await import(
        "../lib/auth/provisioned-users.ts"
      );

      const seed = getProvisionedAgentProfileSeed({
        email: "agent.two@helixdesk.local",
        user_metadata: {
          full_name: "Agent Two",
          system_id: "HD-AGT-2202",
          provisioned_by_admin: true,
          role: "agent",
          must_reset_password: true,
        },
      });

      assert.deepEqual(seed, {
        email: "agent.two@helixdesk.local",
        fullName: "Agent Two",
        role: "agent",
        systemId: "HD-AGT-2202",
        isActive: true,
        mustResetPassword: true,
      });
    },
  },
  {
    name: "getProvisionedAgentProfileSeed ignores requester metadata without a provisioned workforce identity",
    async run() {
      const { getProvisionedAgentProfileSeed } = await import(
        "../lib/auth/provisioned-users.ts"
      );

      const seed = getProvisionedAgentProfileSeed({
        email: "requester@helixdesk.local",
        user_metadata: {
          full_name: "Requester Person",
        },
      });

      assert.equal(seed, null);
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
