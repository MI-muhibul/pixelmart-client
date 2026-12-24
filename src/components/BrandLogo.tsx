import Link from "next/link";
import { cn } from "@/lib/utils";

interface BrandLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function BrandLogo({ className, size = "md" }: BrandLogoProps) {
  const iconDim = size === "sm" ? "h-7 w-7" : size === "lg" ? "h-10 w-10" : "h-8 w-8";
  const textSize = size === "sm" ? "text-lg" : size === "lg" ? "text-2xl" : "text-xl";

  return (
    <Link href="/" className={cn("inline-flex items-center gap-2.5 group", className)}>
      <span
        className={cn(
          "inline-flex items-center justify-center rounded-lg bg-foreground text-background transition-colors group-hover:bg-accent",
          iconDim,
        )}
      >
        <svg viewBox="0 0 24 24" className="h-4/6 w-4/6" fill="none" aria-hidden="true">
          <rect x="3" y="3" width="8" height="8" rx="1.5" fill="currentColor" />
          <rect x="13" y="3" width="8" height="8" rx="1.5" fill="#E04F26" className="group-hover:fill-white transition-colors" />
          <rect x="3" y="13" width="8" height="8" rx="1.5" fill="currentColor" opacity="0.65" />
          <path d="M13 13h8v4a4 4 0 0 1-4 4h-4v-8Z" fill="currentColor" />
        </svg>
      </span>
      <span className={cn("font-bold tracking-tight text-foreground", textSize)}>
        Pixel<span className="text-accent">Mart</span>
      </span>
    </Link>
  );
}
