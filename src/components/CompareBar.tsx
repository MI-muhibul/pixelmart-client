"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Scale, X } from "lucide-react";
import { useCompare } from "@/context/CompareContext";

export function CompareBar() {
  const pathname = usePathname();
  const { compareItems, removeCompare, clearCompare } = useCompare();

  if (compareItems.length === 0 || pathname === "/compare") return null;

  return (
    <div className="fixed bottom-4 left-1/2 z-40 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 rounded-2xl border border-border bg-foreground px-4 py-3 text-background shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-medium">
          <Scale className="h-4 w-4 text-accent" />
          <span>Compare ({compareItems.length}/3):</span>
          <div className="flex flex-wrap gap-1.5">
            {compareItems.map((item) => (
              <span
                key={item._id}
                className="inline-flex items-center gap-1 rounded-md bg-background/15 px-2 py-0.5 text-[11px]"
              >
                <span className="max-w-[110px] truncate">{item.name}</span>
                <button
                  type="button"
                  onClick={() => removeCompare(item._id)}
                  className="hover:text-accent cursor-pointer"
                  aria-label={`Remove ${item.name}`}
                >
                  <X className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={clearCompare}
            className="text-xs text-background/70 hover:text-background cursor-pointer"
          >
            Clear
          </button>
          <Link
            href="/compare"
            className="rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-accent-foreground hover:bg-accent-hover transition-colors"
          >
            Compare Now
          </Link>
        </div>
      </div>
    </div>
  );
}
