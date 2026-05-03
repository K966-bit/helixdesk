"use client";

import React, { useActionState, useState } from "react";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { signUpRequesterAction, signInWithGoogleAction } from "@/app/(auth)/login/actions";

const initialAuthActionState = { status: "idle" as const };
import { GoogleIcon } from "./RequesterLogin";

type Props = {
  onBack: () => void;
  nextPath?: string;
};

export function RequesterRegister({ onBack, nextPath = "/requester" }: Props) {
  const [signUpState, signUpAction, isPending] = useActionState(signUpRequesterAction, initialAuthActionState);
  const [googleState, googleAction, googlePending] = useActionState(signInWithGoogleAction, initialAuthActionState);
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex items-center mb-6">
        <button onClick={onBack} className="p-2 -ml-2 rounded-lg text-[#6b7280] hover:bg-[#f9fafb] transition-colors" aria-label="Go back">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-[24px] font-heading font-semibold text-[#111111] tracking-tight ml-2">New Requester</h2>
      </div>

      {(signUpState.status === "error" || googleState.status === "error") && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-[14px] text-red-600 font-sans">
          {signUpState.message || googleState.message}
        </div>
      )}
      
      {signUpState.status === "success" && (
        <div className="mb-6 p-4 bg-green-50 border border-green-200 rounded-lg text-[14px] text-green-700 font-sans">
          {signUpState.message}
        </div>
      )}

      <form action={signUpAction} className="space-y-4">
        <input type="hidden" name="next" value={nextPath} />

        <div className="space-y-1.5">
          <label className="text-[13px] font-sans font-semibold text-[#242424]" htmlFor="fullName">Full Name</label>
          <input
            id="fullName"
            name="fullName"
            type="text"
            required
            autoComplete="name"
            className="w-full h-[40px] rounded-lg border border-[#e5e7eb] px-3 font-sans text-[15px] focus:outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111] transition-shadow shadow-sm"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[13px] font-sans font-semibold text-[#242424]" htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            className="w-full h-[40px] rounded-lg border border-[#e5e7eb] px-3 font-sans text-[15px] focus:outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111] transition-shadow shadow-sm"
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
              autoComplete="new-password"
              className="w-full h-[40px] rounded-lg border border-[#e5e7eb] pl-3 pr-10 font-sans text-[15px] focus:outline-none focus:border-[#111111] focus:ring-1 focus:ring-[#111111] transition-shadow shadow-sm"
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

        <div className="pt-2">
          <button
            type="submit"
            disabled={isPending || signUpState.status === "success"}
            className="w-full h-[44px] bg-[#242424] text-white rounded-[8px] font-sans font-medium text-[15px] hover:bg-[#111111] shadow-level-2 transition-colors disabled:opacity-50"
          >
            {isPending ? "Creating account..." : "Create Account"}
          </button>
        </div>
      </form>

      <div className="my-5 relative flex items-center justify-center">
        <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-[#e5e7eb]"></div></div>
        <div className="relative bg-white px-4 text-[12px] font-sans font-medium text-[#6b7280] uppercase tracking-wider">or</div>
      </div>

      <form action={googleAction}>
         <input type="hidden" name="next" value={nextPath} />
         <button
           type="submit"
           disabled={googlePending}
           className="w-full h-[44px] bg-white border border-[#e5e7eb] text-[#242424] rounded-[8px] font-sans font-medium text-[15px] hover:bg-[#f9fafb] shadow-sm transition-colors flex items-center justify-center disabled:opacity-50"
         >
           <GoogleIcon />
           {googlePending ? "Redirecting..." : "Continue with Google"}
         </button>
      </form>
    </div>
  );
}
