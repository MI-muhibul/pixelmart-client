import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";

export default function HomePage() {
  return (
    <PublicShell>
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8 text-center">
        <span className="inline-block rounded-full border border-border bg-surface px-3.5 py-1 font-mono text-xs text-muted-foreground">
          Curated Digital Marketplace
        </span>
        <h1 className="heading-display mt-5 text-5xl sm:text-6xl text-foreground">
          Curated digital craft for builders &amp; studios.
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-base text-muted-foreground leading-relaxed">
          PixelMart is a multi-vendor marketplace for website templates, UI kits, source-code
          packages, illustrations, and creative assets.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover transition-colors"
          >
            Explore Products
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/become-a-seller"
            className="inline-flex items-center rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
          >
            Become a Seller
          </Link>
        </div>
      </section>
    </PublicShell>
  );
}
