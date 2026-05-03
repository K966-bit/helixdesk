"use client";

import { useActionState } from "react";
import { Save } from "lucide-react";

import {
  updateAdminPreferencesAction,
} from "@/app/(dashboard)/admin/settings/actions";
import { initialAdminSettingsActionState } from "@/app/(dashboard)/admin/settings/action-state";
import { Button } from "@/components/ui/button";
import {
  commonTimeZones,
  type AppUserPreferences,
} from "@/lib/auth/user-preferences";

type AdminPreferencesFormProps = {
  preferences: AppUserPreferences;
};

const yesNoOptions = [
  { value: "true", label: "Enabled" },
  { value: "false", label: "Disabled" },
] as const;

export function AdminPreferencesForm({
  preferences,
}: AdminPreferencesFormProps) {
  const [state, action, pending] = useActionState(
    updateAdminPreferencesAction,
    initialAdminSettingsActionState,
  );

  return (
    <form action={action} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label htmlFor="admin-settings-timezone" className="block text-sm font-medium text-foreground">
            Time Zone
          </label>
          <select
            id="admin-settings-timezone"
            name="timeZone"
            defaultValue={preferences.timeZone}
            className="dashboard-command h-11 w-full rounded-xl px-4 text-sm text-foreground outline-none ring-black/8 transition-all duration-200 focus:border-stone-400 focus:ring-[3px]"
          >
            {commonTimeZones.map((timeZone) => (
              <option key={timeZone} value={timeZone}>
                {timeZone}
              </option>
            ))}
          </select>
        </div>

        <fieldset className="space-y-2">
          <legend className="block text-sm font-medium text-foreground">Time Format</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              { value: "false", label: "12-hour" },
              { value: "true", label: "24-hour" },
            ].map((option) => (
              <label
                key={option.value}
                className="dashboard-command flex h-11 cursor-pointer items-center gap-3 rounded-xl px-4 text-sm text-foreground"
              >
                <input
                  type="radio"
                  name="use24HourTime"
                  value={option.value}
                  defaultChecked={String(preferences.use24HourTime) === option.value}
                  className="size-4 accent-[#24211e]"
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <fieldset className="space-y-2">
          <legend className="block text-sm font-medium text-foreground">Compact Tables</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {yesNoOptions.map((option) => (
              <label
                key={`compact-${option.value}`}
                className="dashboard-command flex h-11 cursor-pointer items-center gap-3 rounded-xl px-4 text-sm text-foreground"
              >
                <input
                  type="radio"
                  name="compactMode"
                  value={option.value}
                  defaultChecked={String(preferences.compactMode) === option.value}
                  className="size-4 accent-[#24211e]"
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="space-y-2">
          <legend className="block text-sm font-medium text-foreground">Header Search Hints</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {yesNoOptions.map((option) => (
              <label
                key={`search-${option.value}`}
                className="dashboard-command flex h-11 cursor-pointer items-center gap-3 rounded-xl px-4 text-sm text-foreground"
              >
                <input
                  type="radio"
                  name="showSearchHints"
                  value={option.value}
                  defaultChecked={String(preferences.showSearchHints) === option.value}
                  className="size-4 accent-[#24211e]"
                />
                <span>{option.label}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      {state.status === "error" && state.message ? (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.message}
        </p>
      ) : null}

      {state.status === "success" && state.message ? (
        <p className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {state.message}
        </p>
      ) : null}

      <Button
        type="submit"
        disabled={pending}
        className="bg-[#24211e] text-white shadow-[0_18px_34px_rgba(32,29,26,0.2)] hover:bg-[#161412]"
      >
        <Save className="size-4" aria-hidden="true" />
        {pending ? "Saving..." : "Save Preferences"}
      </Button>
    </form>
  );
}
