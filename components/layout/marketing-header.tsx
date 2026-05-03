import Link from "next/link";

import { HelixLogo } from "@/components/branding/helix-logo";
import { MarketingNav } from "@/components/navigation/marketing-nav";
import { Button } from "@/components/ui/button";

export function MarketingHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-lg">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <HelixLogo />

        <MarketingNav className="hidden flex-1 justify-center md:flex" />

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" asChild>
            <Link href="/login">Sign In</Link>
          </Button>
          <Button
            size="sm"
            asChild
            className="bg-accent text-accent-foreground hover:bg-accent/90"
          >
            <Link href="/requester">Get Started</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
