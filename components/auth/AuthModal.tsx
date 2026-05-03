"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { X } from "lucide-react";

import { AuthChooser } from "./AuthChooser";
import { RequesterLogin } from "./RequesterLogin";
import { RequesterRegister } from "./RequesterRegister";
import { AgentLogin } from "./AgentLogin";

type ViewState = "chooser" | "requester-login" | "requester-register" | "agent-login";

export function AuthModal() {
  const router = useRouter();
  const searchParams = useSearchParams();
  
  const isOpen = searchParams?.get("auth") === "true";
  const nextPath = searchParams?.get("next") || undefined;
  const initialView = searchParams?.get("view") as ViewState | null;

  const closeModal = useCallback(() => {
    // Navigate back to the current pathname but without the auth search param
    const currentUrl = new URL(window.location.href);
    currentUrl.searchParams.delete("auth");
    currentUrl.searchParams.delete("next");
    currentUrl.searchParams.delete("view");
    router.replace(currentUrl.pathname + currentUrl.search);
  }, [router]);

  if (!isOpen) return null;

  return <AuthModalContent closeModal={closeModal} nextPath={nextPath} initialView={initialView} />;
}

type AuthModalContentProps = {
  closeModal: () => void;
  nextPath?: string;
  initialView?: ViewState | null;
};

function AuthModalContent({ closeModal, nextPath, initialView }: AuthModalContentProps) {
  const modalRef = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<ViewState>(initialView || "chooser");

  useEffect(() => {
    document.body.style.overflow = "hidden";
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeModal();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeModal]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Background Blur Overlay */}
      <div 
        className="absolute inset-0 bg-[#111111]/20 backdrop-blur-md transition-opacity" 
        onClick={closeModal}
        aria-hidden="true"
      />
      
      {/* Modal Content */}
      <div 
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Authentication"
        className="relative w-full max-w-[500px] bg-white rounded-2xl shadow-2xl p-6 sm:p-10 z-50 animate-in fade-in zoom-in-95 duration-200"
      >
        <button
          onClick={closeModal}
          className="absolute top-4 right-4 p-2 text-[#6b7280] hover:bg-[#f9fafb] rounded-full transition-colors"
          aria-label="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        {view === "chooser" && <AuthChooser onSelect={setView} />}
        {view === "requester-login" && <RequesterLogin onBack={() => setView("chooser")} nextPath={nextPath} />}
        {view === "requester-register" && <RequesterRegister onBack={() => setView("chooser")} nextPath={nextPath} />}
        {view === "agent-login" && <AgentLogin onBack={() => setView("chooser")} nextPath={nextPath} />}
      </div>
    </div>
  );
}
