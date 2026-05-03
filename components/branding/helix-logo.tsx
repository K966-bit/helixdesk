import Link from "next/link";

import { cn } from "@/lib/utils";

type HelixLogoProps = {
  className?: string;
  compact?: boolean;
  href?: string;
};

export function HelixLogo({
  className,
  compact = false,
  href = "/",
}: HelixLogoProps) {
  const content = (
    <>
      <span className="relative flex size-9 items-center justify-center rounded-xl bg-accent/12 text-accent">
        <span className="absolute inset-1 rounded-lg border border-accent/35" />
        <span className="size-2.5 rounded-full bg-accent" />
      </span>
      {!compact ? (
        <span className="leading-none">
          <span className="block text-sm font-semibold uppercase tracking-[0.2em] text-accent">
            Helix
          </span>
          <span className="block text-lg font-semibold tracking-tight text-foreground">Desk</span>
        </span>
      ) : null}
    </>
  );

  if (!href) {
    return <div className={cn("inline-flex items-center gap-2.5", className)}>{content}</div>;
  }

  return (
    <Link href={href} className={cn("inline-flex items-center gap-2.5", className)}>
      {content}
      <span className="sr-only">HelixDesk</span>
    </Link>
  );
}
