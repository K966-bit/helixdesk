import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

function read(filePath) {
  return fs.readFileSync(path.join(process.cwd(), filePath), "utf8");
}

const checks = [
  {
    name: "dashboard shared styles define the premium light surface system",
    run() {
      const css = read("app/globals.css");

      assert.match(css, /--color-dashboard-canvas:/, "expected dashboard canvas token");
      assert.match(css, /\.dashboard-shell\b/, "expected dashboard shell utility");
      assert.match(css, /\.dashboard-topbar\b/, "expected sticky topbar utility");
      assert.match(css, /\.dashboard-panel\b/, "expected shared panel utility");
      assert.match(css, /\.dashboard-frost-panel\b/, "expected frosted panel utility");
      assert.match(css, /\.dashboard-data-table\b/, "expected shared data table utility");
    },
  },
  {
    name: "shared shell components adopt the new dashboard styling utilities",
    run() {
      const header = read("components/layout/dashboard-header.tsx");
      const sidebar = read("components/layout/dashboard-sidebar.tsx");
      const search = read("components/navigation/global-search.tsx");
      const modal = read("components/overlays/modal-container.tsx");
      const shell = read("components/layout/app-shell.tsx");

      assert.match(header, /dashboard-topbar/, "header should use the sticky topbar surface");
      assert.match(sidebar, /dashboard-sidebar/, "sidebar should use the new sidebar surface");
      assert.match(search, /dashboard-command/, "search should use the shared command surface");
      assert.match(modal, /dashboard-modal/, "modal should use the shared modal surface");
      assert.match(shell, /dashboard-shell/, "app shell should use the dashboard shell background");
    },
  },
  {
    name: "dashboard content routes adopt shared panel and table treatments",
    run() {
      const adminUsers = read("app/(dashboard)/admin/users/page.tsx");
      const agentTable = read("components/agent/agent-ticket-table.tsx");
      const requesterOverview = read("components/requester/requester-overview-cards.tsx");

      assert.match(adminUsers, /dashboard-panel/, "admin users page should use shared dashboard panels");
      assert.match(agentTable, /dashboard-data-table/, "agent ticket table should use shared table styling");
      assert.match(requesterOverview, /dashboard-kpi-card/, "requester overview should use shared KPI card styling");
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
    console.error(error.message);
  }
}

if (failures > 0) {
  process.exitCode = 1;
}
