"use client";

import React from "react";
import { User, UserPlus, Shield } from "lucide-react";

type AuthChooserProps = {
  onSelect: (view: "requester-login" | "requester-register" | "agent-login") => void;
};

export function AuthChooser({ onSelect }: AuthChooserProps) {
  return (
    <div className="flex flex-col animate-in fade-in slide-in-from-bottom-4 duration-300">
      <h2 className="text-[28px] font-heading font-semibold text-[#111111] mb-2 tracking-tight text-center">
        Access HelixDesk
      </h2>
      <p className="text-[15px] font-sans text-[#6b7280] mb-8 text-center">
        Choose how you want to continue into the platform.
      </p>

      <div className="space-y-3">
        <button
          onClick={() => onSelect("requester-login")}
          className="w-full flex items-center p-4 border border-[#e5e7eb] rounded-xl bg-white hover:bg-[#f9fafb] hover:border-[#d1d5db] transition-all group text-left shadow-sm"
        >
          <div className="w-10 h-10 rounded-full bg-[#f9fafb] border border-[#e5e7eb] flex items-center justify-center mr-4 group-hover:bg-white transition-colors">
            <User className="w-5 h-5 text-[#242424]" />
          </div>
          <div>
            <div className="font-heading font-semibold text-[16px] text-[#111111]">Requester Sign In</div>
            <div className="font-sans text-[13px] text-[#6b7280]">Sign in to an existing account</div>
          </div>
        </button>

        <button
          onClick={() => onSelect("requester-register")}
          className="w-full flex items-center p-4 border border-[#e5e7eb] rounded-xl bg-white hover:bg-[#f9fafb] hover:border-[#d1d5db] transition-all group text-left shadow-sm"
        >
          <div className="w-10 h-10 rounded-full bg-[#f9fafb] border border-[#e5e7eb] flex items-center justify-center mr-4 group-hover:bg-white transition-colors">
            <UserPlus className="w-5 h-5 text-[#242424]" />
          </div>
          <div>
            <div className="font-heading font-semibold text-[16px] text-[#111111]">New Requester Registration</div>
            <div className="font-sans text-[13px] text-[#6b7280]">Create a new account to submit tickets</div>
          </div>
        </button>

        <div className="my-6 border-t border-[#e5e7eb]" />

        <button
          onClick={() => onSelect("agent-login")}
          className="w-full flex items-center p-4 border border-[#e5e7eb] rounded-xl bg-white hover:bg-[#f9fafb] hover:border-[#d1d5db] transition-all group text-left shadow-sm"
        >
          <div className="w-10 h-10 rounded-full bg-[#f9fafb] border border-[#e5e7eb] flex items-center justify-center mr-4 group-hover:bg-white transition-colors">
            <Shield className="w-5 h-5 text-[#242424]" />
          </div>
          <div>
            <div className="font-heading font-semibold text-[16px] text-[#111111]">Agent / Admin Sign In</div>
            <div className="font-sans text-[13px] text-[#6b7280]">Workforce portal login</div>
          </div>
        </button>
      </div>

      <p className="mt-8 text-center text-[13px] font-sans text-[#6b7280] leading-relaxed">
        Requester accounts can self-register. Agent and admin access is provisioned by administrators.
      </p>
    </div>
  );
}
