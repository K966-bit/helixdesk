"use client";

import React, { useActionState, useState } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { loginWithPasswordAction, signInWithGoogleAction } from "@/app/(auth)/login/actions";

const initialAuthActionState = { status: "idle" as const };

export const GoogleIcon = () => (
  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    <path d="M1 1h22v22H1z" fill="none"/>
  </svg>
);

type Props = {
  onBack: () => void;
  nextPath?: string;
};

export function RequesterLogin({ onBack, nextPath = "/requester" }: Props) {
  const [signInState, signInAction, isPending] = useActionState(loginWithPasswordAction, initialAuthActionState);
  const [googleState, googleAction, googlePending] = useActionState(signInWithGoogleAction, initialAuthActionState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center mb-6">
        <button onClick={onBack} className="p-2 -ml-2 rounded-lg text-[#6b7280] hover:bg-[#f9fafb] transition-colors" aria-label="Go back">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-[24px] font-heading font-semibold text-[#111111] tracking-tight ml-2">Requester Sign In</h2>
      </div>

      {(signInState.status === "error" || googleState.status === "error") && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-[14px] text-red-600 font-sans">
          {signInState.message || googleState.message}
        </div>
      )}

      <form action={signInAction} className="space-y-5">
        <input type="hidden" name="audience" value="requester" />
        <input type="hidden" name="next" value={nextPath} />

        <div className="space-y-1.5">
          <label className="text-[13px] font-sans font-semibold text-[#242424]" htmlFor="email">Email address</label>
          <input
            id="email"
            name="identifier"
            type="email"
            required
            autoComplete="email"
            className="w-full h-[44px] rounded-lg border border-[#e5e7eb] px-3 font-sans text-[15px] focus:outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111] transition-shadow shadow-sm"
            placeholder="you@company.com"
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
          className="w-full h-[48px] bg-[#242424] text-white rounded-[8px] font-sans font-medium text-[16px] hover:bg-[#111111] shadow-level-2 transition-colors disabled:opacity-50"
        >
          {isPending ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="my-6 relative flex items-center justify-center">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#e5e7eb]"></div></div>
        <div className="relative bg-white px-4 text-[12px] font-sans font-medium text-[#6b7280] uppercase tracking-wider">or</div>
      </div>

      <form action={googleAction}>
         <input type="hidden" name="next" value={nextPath} />
         <button
           type="submit"
           disabled={googlePending}
           className="w-full h-[48px] bg-white border border-[#e5e7eb] text-[#242424] rounded-[8px] font-sans font-medium text-[15px] hover:bg-[#f9fafb] shadow-sm transition-colors flex items-center justify-center disabled:opacity-50"
         >
           <GoogleIcon />
           {googlePending ? "Redirecting..." : "Continue with Google"}
         </button>
      </form>
    </div>
  );
}
