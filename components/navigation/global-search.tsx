"use client";

import * as React from "react";
import { Search, Loader2 } from "lucide-react";
import Link from "next/link";
import { globalPlatformSearch } from "@/lib/api/search";
import type { GlobalSearchResult } from "@/lib/api/search-types";
import { cn } from "@/lib/utils";

export function GlobalSearch() {
  const [isOpen, setIsOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);
  const [results, setResults] = React.useState<GlobalSearchResult[]>([]);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const trimmedQuery = query.trim();
  const showResults = isOpen && trimmedQuery.length > 1;

  React.useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  React.useEffect(() => {
    if (trimmedQuery.length > 1) {
      setIsLoading(true);
      const timer = setTimeout(async () => {
        try {
          const res = await globalPlatformSearch(trimmedQuery);
          setResults(res);
        } catch (e) {
          console.error(e);
        } finally {
          setIsLoading(false);
        }
      }, 400); 
      return () => clearTimeout(timer);
    } else {
      setIsLoading(false);
      setResults([]);
    }
  }, [trimmedQuery]);

  return (
    <div className="relative w-full" ref={containerRef}>
      <div 
        className={cn(
          "dashboard-command flex h-[3.25rem] items-center gap-3 rounded-2xl px-3.5 text-[14px] text-foreground transition-all duration-300",
          isOpen 
            ? "border-stone-400 bg-white ring-[4px] ring-black/6"
            : "hover:border-stone-300 focus-within:border-stone-400 focus-within:bg-white focus-within:ring-[4px] focus-within:ring-black/6"
        )}
      >
        <div className="dashboard-icon-chip flex size-9 shrink-0 items-center justify-center">
          <Search className="size-[16px] text-text-muted" aria-hidden="true" />
        </div>
        <input
          type="text"
          placeholder="Search tickets, users, or knowledge..."
          className="flex-1 bg-transparent text-foreground placeholder:text-text-muted focus:outline-none"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={(event) => {
            if (event.key === "Escape") {
              setIsOpen(false);
              event.currentTarget.blur();
            }
          }}
          aria-label="Global platform search"
        />
        <div className="dashboard-pill hidden px-2.5 py-1 text-[11px] font-medium sm:flex">
          <span className="uppercase tracking-[0.18em]">Live</span>
        </div>
        {isLoading && <Loader2 className="size-4 shrink-0 animate-spin text-text-muted" />}
      </div>

      {showResults && (
        <div className="dashboard-panel absolute left-0 top-[calc(100%+12px)] z-30 w-full origin-top overflow-hidden animate-in fade-in slide-in-from-top-2">
          <div className="flex items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/70 px-4 py-3">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-text-muted">
                Workspace Search
              </p>
              <p className="mt-1 text-[12px] text-text-secondary">
                Results for &quot;{trimmedQuery}&quot;
              </p>
            </div>
            <span className="dashboard-pill px-2.5 py-1 text-[11px] font-medium">
              {isLoading ? "Searching..." : `${results.length} result${results.length === 1 ? "" : "s"}`}
            </span>
          </div>

          {isLoading ? (
            <div className="flex flex-col items-center justify-center p-8 text-text-muted">
              <Loader2 className="mb-3 size-6 animate-spin text-foreground" />
              <p className="text-[13px] font-medium tracking-wide">Searching platform...</p>
            </div>
          ) : results.length > 0 ? (
            <div className="flex max-h-[380px] flex-col gap-1 overflow-y-auto p-2">
              {results.map((result) => (
                <Link
                  key={`${result.type}-${result.id}`}
                  href={result.url}
                  onClick={() => setIsOpen(false)}
                  className="group rounded-xl border border-transparent px-3 py-3 transition-all duration-200 hover:border-slate-200 hover:bg-slate-50/80 focus:bg-slate-50/80 focus:outline-none"
                >
                  <div className="flex items-start gap-3">
                    <span className="dashboard-pill-active mt-0.5 shrink-0 px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.18em]">
                      {result.type}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-[14px] font-semibold text-foreground text-safe-wrap">
                        {result.title}
                      </p>
                      <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-text-secondary text-safe-wrap">
                        {result.description}
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center p-8 text-center text-text-muted">
              <div className="mb-3 flex size-12 items-center justify-center rounded-2xl border border-border bg-surface-alt">
                <Search className="size-5 text-foreground" />
              </div>
              <p className="text-[13px] font-semibold text-foreground">
                No results found for &quot;{trimmedQuery}&quot;
              </p>
              <p className="mt-1 text-[12px] font-medium text-text-muted">
                Try adjusting your search terms
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
