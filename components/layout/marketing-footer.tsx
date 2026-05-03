import Link from "next/link";

import { HelixLogo } from "@/components/branding/helix-logo";

type FooterLinkGroup = {
  title: string;
  links: Array<{ label: string; href: string }>;
};

const footerGroups: FooterLinkGroup[] = [
  {
    title: "Product",
    links: [
      { label: "Platform", href: "#platform" },
      { label: "Features", href: "#features" },
      { label: "Enterprise", href: "#enterprise" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Careers", href: "#" },
      { label: "Contact", href: "#" },
    ],
  },
  {
    title: "Support",
    links: [
      { label: "Help Center", href: "#" },
      { label: "Status", href: "#" },
      { label: "Security", href: "#" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy", href: "#" },
      { label: "Terms", href: "#" },
      { label: "DPA", href: "#" },
    ],
  },
];

export function MarketingFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-border bg-[#f4f7f4]">
      <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[1.35fr_2fr]">
          <div className="max-w-sm">
            <HelixLogo />
            <p className="mt-4 text-sm leading-relaxed text-text-secondary">
              HelixDesk is a premium support operations platform built for structured
              ticket handling, SLA discipline, and cross-team service clarity.
            </p>
            <p className="mt-4 text-sm text-text-muted">contact@helixdesk.com</p>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {footerGroups.map((group) => (
              <div key={group.title}>
                <h3 className="text-sm font-semibold text-foreground">{group.title}</h3>
                <ul className="mt-3 space-y-2">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="text-sm text-text-secondary hover:text-foreground">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-border/80 pt-5 text-sm text-text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{year} HelixDesk. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>LinkedIn</span>
            <span>X</span>
            <span>GitHub</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
