import Link from "next/link";
import { Search, SlidersHorizontal } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { AgentTicketListFilterInput } from "@/lib/validations/agent-ticket";

type AgentTicketSearchBarProps = {
  filters: AgentTicketListFilterInput;
  basePath: string;
};

const statusOptions = [
  { label: "All statuses", value: "all" },
  { label: "New", value: "new" },
  { label: "Open", value: "open" },
  { label: "Pending", value: "pending" },
  { label: "In Progress", value: "in_progress" },
  { label: "Resolved", value: "resolved" },
  { label: "Closed", value: "closed" },
] as const;

const priorityOptions = [
  { label: "All priorities", value: "all" },
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
  { label: "Critical", value: "critical" },
] as const;

export function AgentTicketSearchBar({ filters, basePath }: AgentTicketSearchBarProps) {
  return (
    <form method="GET" className="dashboard-filter-bar p-3.5">
      <div className="flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-text-muted">
        <SlidersHorizontal className="size-3.5" aria-hidden="true" />
        Search & Filter
      </div>

      <div className="mt-3 grid gap-3 md:grid-cols-[1.4fr_1fr_1fr_auto_auto] md:items-end">
        <div>
          <label className="block text-xs font-medium text-text-secondary" htmlFor="ticket-search">
            Search
          </label>
          <div className="dashboard-command mt-1 flex h-11 items-center rounded-xl px-3">
            <Search className="size-4 text-text-muted" aria-hidden="true" />
            <input
              id="ticket-search"
              name="q"
              defaultValue={filters.q ?? ""}
              className="ml-2 w-full bg-transparent text-sm outline-none"
              placeholder="Subject, description, or category"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-text-secondary" htmlFor="ticket-status-filter">
            Status
          </label>
          <select
            id="ticket-status-filter"
            name="status"
            defaultValue={filters.status}
            className="dashboard-command mt-1 h-11 w-full rounded-xl px-3 text-sm outline-none"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-medium text-text-secondary" htmlFor="ticket-priority-filter">
            Priority
          </label>
          <select
            id="ticket-priority-filter"
            name="priority"
            defaultValue={filters.priority}
            className="dashboard-command mt-1 h-11 w-full rounded-xl px-3 text-sm outline-none"
          >
            {priorityOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <Button type="submit">Apply</Button>

        <Button variant="outline" asChild>
          <Link href={basePath}>Clear</Link>
        </Button>
      </div>
    </form>
  );
}
