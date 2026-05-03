"use client";

import React, { useActionState } from "react";
import { UserCircle2 } from "lucide-react";

import { completeOnboardingAction } from "./actions";

const initialState = { status: "idle" as const };

export default function OnboardingClient({ nextPath }: { nextPath: string }) {
  const [state, action, pending] = useActionState(completeOnboardingAction, initialState);

  return (
    <div className="min-h-screen bg-[#f9fafb] flex flex-col items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-[480px] animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="bg-white rounded-[24px] shadow-2xl border border-[#e5e7eb] p-8 sm:p-12">
          <div className="flex flex-col items-center text-center mb-10">
            <div className="w-16 h-16 bg-[#f3f4f6] rounded-2xl flex items-center justify-center mb-6 shadow-sm border border-[#e5e7eb]">
              <UserCircle2 className="w-10 h-10 text-[#111111]" />
            </div>
            <h1 className="text-[32px] font-heading font-bold text-[#111111] tracking-tight mb-3">
              Welcome to HelixDesk
            </h1>
            <p className="font-sans text-[16px] text-[#6b7280] leading-relaxed">
              Let&apos;s complete your profile to get you started with your dashboard.
            </p>
          </div>

          {state.status === "error" && (
            <div className="mb-8 rounded-xl border border-red-200 bg-red-50 p-4 text-[14px] font-sans text-red-600 shadow-sm">
              {state.message}
            </div>
          )}

          <form action={action} className="space-y-8">
            <input type="hidden" name="next" value={nextPath} />
            <div className="space-y-2">
              <label
                htmlFor="fullName"
                className="ml-1 text-[13px] font-sans font-semibold uppercase tracking-wider text-[#242424]"
              >
                What is your full name?
              </label>
              <input
                id="fullName"
                name="fullName"
                type="text"
                required
                autoFocus
                placeholder="Enter your name"
                className="h-[52px] w-full rounded-xl border border-[#e5e7eb] px-4 font-sans text-[16px] shadow-sm transition-all focus:border-[#111111] focus:outline-none focus:ring-2 focus:ring-[#111111]/5"
              />
              <p className="ml-1 font-sans text-[12px] text-[#9ca3af]">
                This is how you&apos;ll be identified in tickets and replies.
              </p>
            </div>

            <button
              type="submit"
              disabled={pending}
              className="flex h-[56px] w-full items-center justify-center gap-2 rounded-xl bg-[#111111] font-sans text-[16px] font-semibold text-white shadow-lg shadow-black/10 transition-all hover:bg-black disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="h-5 w-5 animate-spin text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    />
                  </svg>
                  Finalizing...
                </span>
              ) : (
                "Complete Onboarding"
              )}
            </button>
          </form>
        </div>

        <div className="mt-8 text-center">
          <p className="font-sans text-[13px] text-[#9ca3af]">HelixDesk Secure Onboarding</p>
        </div>
      </div>
    </div>
  );
}
