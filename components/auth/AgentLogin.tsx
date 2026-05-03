"use client";

import React, { useActionState, useState } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { loginWithPasswordAction } from "@/app/(auth)/login/actions";

const initialAuthActionState = { status: "idle" as const };

type Props = {
  onBack: () => void;
  nextPath?: string;
};

export function AgentLogin({ onBack, nextPath = "/agent" }: Props) {
  const [signInState, signInAction, isPending] = useActionState(loginWithPasswordAction, initialAuthActionState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center mb-6">
        <button onClick={onBack} className="p-2 -ml-2 rounded-lg text-[#6b7280] hover:bg-[#f9fafb] transition-colors" aria-label="Go back">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-[24px] font-heading font-semibold text-[#111111] tracking-tight ml-2">Agent / Admin Sign In</h2>
      </div>

      {signInState.status === "error" && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-[14px] text-red-600 font-sans">
          {signInState.message}
        </div>
      )}

      <form action={signInAction} className="space-y-5">
        <input type="hidden" name="audience" value="workforce" />
        <input type="hidden" name="next" value={nextPath} />

        <div className="space-y-1.5">
          <label className="text-[13px] font-sans font-semibold text-[#242424]" htmlFor="identifier">System ID or Email</label>
          <input
            id="identifier"
            name="identifier"
            type="text"
            required
            autoComplete="username"
            className="w-full h-[44px] rounded-lg border border-[#e5e7eb] px-3 font-sans text-[15px] focus:outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111] transition-shadow shadow-sm"
            placeholder="HD-AGT-001"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[13px] font-sans font-semibold text-[#242424]" htmlFor="password">Password</label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              className="w-full h-[44px] rounded-lg border border-[#e5e7eb] pl-3 pr-10 font-sans text-[15px] focus:outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111] transition-shadow shadow-sm"
              placeholder="Enter your password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b7280] hover:text-[#111111] transition-colors"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={isPending}
          className="w-full h-[48px] bg-[#242424] text-white rounded-[8px] font-sans font-medium text-[16px] hover:bg-[#111111] shadow-level-2 transition-colors disabled:opacity-50 mt-2"
        >
          {isPending ? "Authenticating..." : "Sign In to Workforce Portal"}
        </button>
      </form>
      
      <p className="mt-8 text-center text-[13px] font-sans text-[#6b7280] leading-relaxed">
        Agent and admin access is provisioned internally. If you cannot log in, contact your IT administrator.
      </p>
    </div>
  );
}
