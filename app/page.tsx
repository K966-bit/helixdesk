import Link from "next/link";
import React, { Suspense } from "react";
import { AuthModal } from "@/components/auth/AuthModal";

function Button({
  className,
  variant,
  size,
  children,
  href = "#",
  ...props
}: Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  href?: string;
  variant?: "primary" | "secondary" | "white";
  size?: "default" | "sm";
}) {
  const baseStyled = "inline-flex items-center justify-center font-sans font-medium transition-all rounded-[8px]";
  
  let variantStyles = "";
  if (variant === "primary") {
    variantStyles = "bg-[#242424] text-white hover:bg-[#111111] shadow-inset-highlight";
  } else if (variant === "secondary") {
    variantStyles = "bg-[#ffffff] text-[#242424] shadow-level-2 hover:bg-[#f9fafb] border border-[#e5e7eb]";
  } else if (variant === "white") {
    variantStyles = "bg-white text-[#111111] hover:bg-[#f3f4f6] shadow-sm";
  } else {
    variantStyles = "bg-[#242424] text-white hover:bg-[#111111] shadow-inset-highlight";
  }

  const sizeStyles = size === "sm" ? "px-4 py-2 text-[14px]" : "px-6 py-3 text-[16px]";

  return (
    <Link href={href} className={`${baseStyled} ${variantStyles} ${sizeStyles} ${className || ""}`} {...props}>
      {children}
    </Link>
  );
}

function SectionLabel({ children, dark = false }: { children: React.ReactNode, dark?: boolean }) {
  return (
    <div className="flex items-center justify-center mb-6">
      <span className={`text-[13px] font-heading font-semibold uppercase tracking-widest ${dark ? 'text-[#9ca3af]' : 'text-[#6b7280]'}`}>
        {children}
      </span>
    </div>
  );
}

const GoogleIcon = () => (
  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
    <path d="M1 1h22v22H1z" fill="none" />
  </svg>
);

function Navigation() {
  return (
    <div className="sticky top-6 z-40 w-full px-4 sm:px-6 pointer-events-none flex justify-center mb-6">
      <header className="pointer-events-auto w-full max-w-[1100px] bg-[rgba(10,10,12,0.7)] backdrop-blur-md border border-[rgba(255,255,255,0.08)] rounded-[20px] shadow-[0_8px_32px_-8px_rgba(0,0,0,0.3)]">
        <div className="px-6 h-[64px] flex items-center justify-between">
          <div className="flex items-center gap-10">
            <Link href="/" className="text-white font-heading font-semibold text-[20px] tracking-tight">
              HelixDesk
            </Link>
            <nav className="hidden lg:flex items-center gap-7">
              {[
                { name: "Platform", href: "#platform" },
                { name: "Features", href: "#features" },
                { name: "Security", href: "#security" },
                { name: "Enterprise", href: "#enterprise" },
                { name: "Help Center", href: "#help-center" },
              ].map((item) => (
                <Link key={item.name} href={item.href} className="font-sans text-[14px] font-medium text-[#9ca3af] hover:text-white transition-colors">
                  {item.name}
                </Link>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-5">
            <Link href="?auth=true&view=requester-login" className="hidden sm:inline-flex font-sans text-[14px] font-medium text-[#9ca3af] hover:text-white transition-colors">
              Sign In
            </Link>
            <Button href="?auth=true&view=requester-register" size="sm" variant="white">
              Get Started
            </Button>
          </div>
        </div>
      </header>
    </div>
  );
}

function Hero() {
  return (
    <section className="pt-[72px] pb-[96px] text-center max-w-[1000px] mx-auto px-6 flex flex-col items-center">
      <div className="inline-flex items-center justify-center bg-[#f9fafb] border border-[#e5e7eb] text-[#242424] px-5 py-2 rounded-full text-[13px] font-heading font-semibold uppercase tracking-wide mb-6 shadow-sm">
        Enterprise-ready support operations
      </div>
      <h1 className="text-cal-hero tracking-tight mb-5 flex flex-col sm:inline-block">
        <span className="font-[family-name:var(--font-playfair)] italic font-semibold text-[#4b5563] sm:pr-3">
          Support operations
        </span>
        <span className="text-[#111111] mt-1 sm:mt-0">
          without the chaos.
        </span>
      </h1>
      <h2 className="text-[24px] font-heading font-semibold text-[#242424] max-w-3xl mb-4 leading-snug">
        Route, resolve, and measure every ticket from one structured platform built for requesters, agents, and admins.
      </h2>
      <p className="font-sans text-[18px] font-normal leading-[1.6] text-[#6b7280] max-w-2xl mx-auto mb-10">
        HelixDesk gives teams a calm, accountable system for ticket intake, assignment, SLA oversight, and service visibility — without scattered workflows.
      </p>
      <div className="flex flex-col sm:flex-row items-center gap-4 justify-center w-full sm:w-auto">
        <Button href="?auth=true&view=requester-register" variant="primary" className="w-full sm:w-auto px-8">Get Started</Button>
        <Button href="?auth=true&view=requester-login" variant="secondary" className="w-full sm:w-auto px-6">
          <GoogleIcon />
          Sign In with Google
        </Button>
      </div>
    </section>
  );
}

function Metrics() {
  const metrics = [
    { value: "184", label: "Active tickets" },
    { value: "96.4%", label: "SLA adherence" },
    { value: "11 min", label: "median response" },
    { value: "24/7", label: "visibility" },
  ];

  return (
    <section className="py-[80px] bg-[#f9fafb] border-y border-[#e5e7eb]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-12 text-center">
          {metrics.map((m, i) => (
            <div key={i} className="flex flex-col items-center">
              <span className="font-heading text-[56px] font-bold text-[#111111] mb-2 leading-none tracking-tight">{m.value}</span>
              <span className="font-sans text-[15px] font-bold text-[#6b7280] uppercase tracking-wider">{m.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CorePlatform() {
  const cards = [
    {
      title: "Structured ticket intake",
      body: "Collect requests in a consistent format so nothing gets lost, duplicated, or ignored."
    },
    {
      title: "Role-based workflows",
      body: "Give requesters, agents, and administrators the exact visibility and control they need."
    },
    {
      title: "SLA oversight",
      body: "Track time-sensitive work with clear deadlines, queue health, and escalation awareness."
    },
    {
      title: "Operational reporting",
      body: "Monitor ticket volume, response pace, workload distribution, and service quality from one place."
    }
  ];

  return (
    <section id="platform" className="py-[120px] max-w-[1200px] mx-auto px-6">
      <SectionLabel>Core platform</SectionLabel>
      <h2 className="text-[48px] font-heading font-semibold text-center text-[#111111] max-w-3xl mx-auto mb-20 leading-tight tracking-tight">
        Everything support teams need to stay fast, aligned, and accountable.
      </h2>
      <div className="grid md:grid-cols-2 gap-8">
        {cards.map((card, i) => (
          <div key={i} className="bg-[#111111] bg-gradient-to-br from-[#1c1c1c] to-[#0a0a0c] p-10 rounded-[20px] shadow-[0_12px_40px_-10px_rgba(0,0,0,0.15)] border border-[rgba(255,255,255,0.08)] hover:border-[rgba(255,255,255,0.15)] transition-colors">
            <h3 className="font-heading text-[24px] font-semibold text-[#f9fafb] mb-4">{card.title}</h3>
            <p className="font-sans text-[17px] font-normal leading-[1.6] text-[#9ca3af]">
              {card.body}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function ProductUI() {
  return (
    <section id="features" className="py-[120px] bg-[#f9fafb] border-y border-[#e5e7eb] overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-6 text-center mb-16">
        <SectionLabel>Live operations preview</SectionLabel>
        <h2 className="text-[48px] font-heading font-semibold text-[#111111] mb-6 tracking-tight">
          A cleaner way to manage support.
        </h2>
        <p className="font-sans text-[20px] font-normal text-[#6b7280] max-w-2xl mx-auto">
          HelixDesk centralizes every ticket, status update, handoff, and decision into one operational workspace.
        </p>
      </div>

      <div className="w-full max-w-[1100px] mx-auto bg-white rounded-t-[16px] shadow-2xl border border-[#e5e7eb] border-b-0 overflow-hidden flex flex-col md:flex-row min-h-[600px] relative">
        {/* Mock Window Header */}
        <div className="absolute top-0 left-0 right-0 h-12 bg-white border-b border-[#e5e7eb] flex items-center px-4 gap-2 z-10 w-full">
          <div className="flex gap-2">
            <div className="w-3 h-3 rounded-full bg-[#ef4444]"></div>
            <div className="w-3 h-3 rounded-full bg-[#f5b041]"></div>
            <div className="w-3 h-3 rounded-full bg-[#22c55e]"></div>
          </div>
          <div className="mx-auto bg-[#f9fafb] border border-[#e5e7eb] text-[#6b7280] text-[12px] font-sans px-4 py-1 rounded-md">
            app.helixdesk.com/agent/queue
          </div>
        </div>

        {/* Left Panel: Ticket List */}
        <div className="w-full md:w-[35%] bg-white border-r border-[#e5e7eb] pt-12 flex flex-col">
          <div className="p-4 border-b border-[#e5e7eb] bg-[#f9fafb] flex justify-between items-center">
            <span className="font-heading font-semibold text-[#111111] text-[16px]">Active Queue</span>
            <span className="bg-[#e5e7eb] text-[#242424] text-[12px] px-2 py-0.5 rounded-full font-semibold">184</span>
          </div>
          <div className="flex-1 overflow-y-auto">
            {/* Ticket 1 */}
            <div className="p-4 border-b border-[#e5e7eb] bg-[#f9fafb] cursor-pointer">
              <div className="flex justify-between items-start mb-2">
                <span className="font-heading font-semibold text-[#111111] text-[15px]">Login failure</span>
                <span className="bg-red-100 text-red-700 text-[11px] font-bold px-2 py-0.5 rounded uppercase tracking-wide">Critical</span>
              </div>
              <p className="font-sans text-[13px] text-[#6b7280] mb-3 line-clamp-1">Users in EMEA cannot authenticate via SSO.</p>
              <div className="flex justify-between items-center text-[12px] font-sans font-medium text-[#6b7280]">
                <span>HD-4092</span>
                <span className="text-red-600 font-bold">1m SLA</span>
              </div>
            </div>
            {/* Ticket 2 */}
            <div className="p-4 border-b border-[#e5e7eb] hover:bg-[#f9fafb] transition-colors cursor-pointer">
              <div className="flex justify-between items-start mb-2">
                <span className="font-heading font-semibold text-[#242424] text-[15px]">VPN issue</span>
                <span className="bg-orange-100 text-orange-700 text-[11px] font-bold px-2 py-0.5 rounded uppercase tracking-wide">High</span>
              </div>
              <p className="font-sans text-[13px] text-[#6b7280] mb-3 line-clamp-1">Connection drops after 5 minutes of usage.</p>
              <div className="flex justify-between items-center text-[12px] font-sans font-medium text-[#6b7280]">
                <span>HD-4091</span>
                <span>2h SLA</span>
              </div>
            </div>
            {/* Ticket 3 */}
            <div className="p-4 border-b border-[#e5e7eb] hover:bg-[#f9fafb] transition-colors cursor-pointer">
              <div className="flex justify-between items-start mb-2">
                <span className="font-heading font-semibold text-[#242424] text-[15px]">Email sync issue</span>
                <span className="bg-blue-100 text-blue-700 text-[11px] font-bold px-2 py-0.5 rounded uppercase tracking-wide">Medium</span>
              </div>
              <p className="font-sans text-[13px] text-[#6b7280] mb-3 line-clamp-1">Desktop client not pulling new emails.</p>
              <div className="flex justify-between items-center text-[12px] font-sans font-medium text-[#6b7280]">
                <span>HD-4088</span>
                <span>12h SLA</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Ticket Details / Dashboard */}
        <div className="w-full md:w-[65%] bg-[#ffffff] pt-12 flex flex-col relative">
           <div className="p-8 pb-4 border-b border-[#e5e7eb]">
              <div className="flex justify-between items-start mb-4">
                 <div>
                   <h3 className="font-heading text-[28px] font-bold text-[#111111] leading-tight">Login failure</h3>
                   <span className="font-sans text-[14px] text-[#6b7280]">Reported by <strong className="text-[#242424] font-semibold">Sarah Jenkins</strong> • 10 mins ago</span>
                 </div>
                 <div className="flex items-center gap-2">
                    <span className="bg-yellow-100 text-yellow-800 border border-yellow-200 text-[12px] font-bold px-3 py-1 rounded-full uppercase tracking-wide">In Progress</span>
                 </div>
              </div>
           </div>

           <div className="p-8 flex-1 grid grid-cols-3 gap-6">
              <div className="col-span-2 space-y-6">
                <div className="p-4 rounded-xl border border-[#e5e7eb] bg-[#f9fafb]">
                   <p className="font-sans text-[15px] leading-relaxed text-[#242424]">
                      Hi support, starting around 10 minutes ago, none of the EMEA team members can access the centralized dashboard. We are getting a 500 Internal Server error during the SAML handoff. Please advise.
                   </p>
                </div>

                <div className="flex gap-4">
                   <div className="w-8 h-8 rounded-full bg-[#242424] flex items-center justify-center text-white font-heading font-bold text-[12px] shrink-0 mt-1">
                     AG
                   </div>
                   <div className="p-4 rounded-xl border border-[#e5e7eb] bg-white w-full">
                     <span className="font-heading font-bold text-[#111111] text-[14px] block mb-1">Agent Dave</span>
                     <p className="font-sans text-[14px] text-[#242424]">
                       Acknowledged. We are looking into the identity provider logs right now. Escalate to Engineering.
                     </p>
                   </div>
                </div>
              </div>

              <div className="col-span-1 space-y-6">
                 <div>
                    <h4 className="font-heading text-[12px] font-bold text-[#6b7280] uppercase tracking-wider mb-2">Assignee</h4>
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-[#111111] flex items-center justify-center text-white font-heading text-[10px]">D</div>
                      <span className="font-sans text-[14px] font-medium text-[#242424]">Dave Smith</span>
                    </div>
                 </div>
                 <div>
                    <h4 className="font-heading text-[12px] font-bold text-[#6b7280] uppercase tracking-wider mb-2">Priority</h4>
                    <span className="bg-red-100 text-red-700 text-[12px] font-bold px-2 py-1 rounded uppercase tracking-wide">Critical</span>
                 </div>
                 <div>
                    <h4 className="font-heading text-[12px] font-bold text-[#6b7280] uppercase tracking-wider mb-2">SLA Target</h4>
                    <div className="flex flex-col">
                       <span className="font-sans text-[14px] font-bold text-red-600">00:01:23 remaining</span>
                       <span className="font-sans text-[12px] text-[#6b7280]">First Response Time</span>
                    </div>
                    <div className="w-full bg-[#e5e7eb] h-1.5 rounded-full mt-2 overflow-hidden">
                       <div className="bg-red-500 h-full w-[95%]"></div>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </div>
    </section>
  );
}

function RoleSection() {
  const roles = [
    {
      role: "REQUESTER",
      desc: "Submit issues quickly, follow status changes, and stay informed without chasing support teams for updates."
    },
    {
      role: "AGENT",
      desc: "Work from prioritized queues, manage assignments, update statuses, collaborate clearly, and resolve tickets with confidence."
    },
    {
      role: "ADMIN",
      desc: "Oversee users, roles, queues, and system performance with the visibility needed to keep service operations healthy."
    }
  ];

  return (
    <section id="enterprise" className="py-[120px] max-w-[1200px] mx-auto px-6">
      <div className="grid md:grid-cols-3 gap-12">
        {roles.map((r, i) => (
          <div key={i} className="flex flex-col">
            <div className="text-[14px] font-heading font-bold uppercase tracking-widest text-[#111111] mb-4 border-b-2 border-[#111111] pb-4 inline-block w-max">
              {r.role}
            </div>
            <p className="font-sans text-[17px] font-normal leading-[1.6] text-[#6b7280] mt-2">
              {r.desc}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Workflow() {
  const steps = ["Capture", "Route", "Resolve", "Measure"];

  return (
    <section className="py-[100px] bg-[#111111] text-center border-y border-[#111111]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex items-center justify-center mb-10">
           <span className="text-[13px] font-heading font-bold uppercase tracking-widest text-[#898989]">
            Workflow
          </span>
        </div>
        <div className="flex flex-wrap justify-center items-center gap-4 md:gap-8">
          {steps.map((step, i) => (
            <React.Fragment key={i}>
              <div className="bg-[#242424] rounded-lg px-8 py-5 shadow-lg border border-[#374151]">
                <span className="font-heading text-[22px] font-bold text-white tracking-tight">{step}</span>
              </div>
              {i < steps.length - 1 && (
                <div className="text-[#6b7280] font-sans text-xl">→</div>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    </section>
  );
}

function MixedSections() {
  return (
    <section className="py-[120px] max-w-[1200px] mx-auto px-6">
      <div className="grid md:grid-cols-2 gap-10 lg:gap-16">
        {/* Knowledge Base */}
        <div id="help-center" className="bg-[#111111] bg-gradient-to-br from-[#1c1c1c] to-[#0a0a0c] p-12 rounded-[20px] border border-[rgba(255,255,255,0.08)] shadow-[0_12px_40px_-10px_rgba(0,0,0,0.15)] hover:border-[rgba(255,255,255,0.15)] transition-colors">
          <SectionLabel dark>Knowledge Base</SectionLabel>
          <h2 className="text-[32px] font-heading font-bold text-center text-white mb-6 leading-tight tracking-tight">
            Reduce repetitive tickets with structured knowledge
          </h2>
          <p className="font-sans text-[17px] font-normal leading-[1.6] text-[#9ca3af] text-center max-w-md mx-auto">
            Publish trusted answers, onboarding guides, and internal documentation so users can solve common problems before submitting a request.
          </p>
        </div>

        {/* Security */}
        <div id="security" className="bg-[#111111] bg-gradient-to-br from-[#1c1c1c] to-[#0a0a0c] p-12 rounded-[20px] border border-[rgba(255,255,255,0.08)] shadow-[0_12px_40px_-10px_rgba(0,0,0,0.15)] hover:border-[rgba(255,255,255,0.15)] transition-colors">
          <SectionLabel dark>Security</SectionLabel>
          <h2 className="text-[32px] font-heading font-bold text-center text-white mb-8 leading-tight tracking-tight">
            Secure access and disciplined permissions
          </h2>
          <ul className="space-y-5 max-w-sm mx-auto">
            {["Google authentication", "Role-based access", "Protected dashboards", "Audit visibility"].map((item, i) => (
              <li key={i} className="flex items-center gap-4">
                <div className="w-2 h-2 bg-white rounded-full flex-shrink-0" />
                <span className="font-sans text-[18px] font-medium text-[#e5e7eb]">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function FinalCTA() {
  return (
    <section className="py-[120px] bg-[#ffffff] text-center border-t border-[#e5e7eb]">
      <div className="max-w-[800px] mx-auto px-6">
        <h2 className="text-[48px] font-heading font-bold text-[#111111] mb-10 leading-tight tracking-tight">
          Modern helpdesk operations for teams that need clarity, speed, and control.
        </h2>
        <Button href="?auth=true&view=requester-register" variant="primary" size="default" className="px-10 py-4 text-[18px]">Get Started</Button>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative bg-[#080808] border-t border-[#1a1e29] py-20 overflow-hidden mt-6">
      <div className="absolute top-[-100px] left-1/2 -translate-x-1/2 w-[800px] h-[300px] bg-[#222736] opacity-30 blur-[120px] rounded-[100%] pointer-events-none"></div>
      <div className="relative max-w-[1200px] mx-auto px-6 flex flex-col md:flex-row justify-between items-center md:items-start gap-8 z-10">
        <div className="text-center md:text-left max-w-sm">
          <div className="text-white font-heading font-bold text-[24px] tracking-tight mb-4">
            HelixDesk
          </div>
          <p className="font-sans text-[15px] font-normal text-[#9ca3af] leading-relaxed">
            Support operations platform for structured ticket handling and SLA visibility
          </p>
        </div>
        <div className="flex flex-wrap justify-center md:justify-end gap-x-8 gap-y-4">
           {["Platform", "Features", "Security", "Help Center"].map((link) => (
             <Link key={link} href="#" className="font-sans text-[15px] font-medium text-[#9ca3af] hover:text-white transition-colors">
               {link}
             </Link>
           ))}
        </div>
      </div>
    </footer>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Suspense fallback={null}>
        <AuthModal />
      </Suspense>
      <Navigation />
      <main className="flex-1">
        <Hero />
        <Metrics />
        <CorePlatform />
        <ProductUI />
        <RoleSection />
        <Workflow />
        <MixedSections />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}
