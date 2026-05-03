import Link from "next/link";

import { marketingNavItems } from "@/lib/constants/navigation";
import { cn } from "@/lib/utils";

type MarketingNavProps = {
  className?: string;
};

export function MarketingNav({ className }: MarketingNavProps) {
  return (
    <nav aria-label="Marketing" className={className}>
      <ul className="flex items-center gap-1">
        {marketingNavItems.map((item, index) => {
          const isDefaultActive = index === 0;

          return (
            <li key={item.label}>
              <Link
                href={item.href}
                className={cn(
                  "relative rounded-md px-3 py-2 text-sm font-medium text-text-secondary transition-colors hover:text-foreground",
                  "after:absolute after:bottom-1 after:left-3 after:h-0.5 after:rounded-full after:transition-all after:duration-200",
                  isDefaultActive
                    ? "text-foreground after:w-[calc(100%-1.5rem)] after:bg-accent/70"
                    : "after:w-0 after:bg-accent/60 hover:after:w-[calc(100%-1.5rem)]",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
