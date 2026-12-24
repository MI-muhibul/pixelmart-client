import Link from "next/link";
import { BrandLogo } from "@/components/BrandLogo";
import { XIcon } from "@/components/XIcon";

export default function HomePage() {
  return (
    <main className="min-h-screen flex flex-col justify-between bg-background px-6 py-10 max-w-6xl mx-auto w-full">
      <header className="flex items-center justify-between border-b border-border pb-5">
        <BrandLogo />
        <div className="flex items-center gap-3">
          <Link
            href="/explore"
            className="rounded-lg border border-border bg-surface px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-muted transition-colors"
          >
            Explore Products
          </Link>
          <Link
            href="/login"
            className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground hover:bg-accent-hover transition-colors"
          >
            Sign In
          </Link>
        </div>
      </header>

      <section className="py-20 text-center max-w-3xl mx-auto">
        <span className="inline-block rounded-full border border-border bg-surface px-3.5 py-1 font-mono text-xs text-muted-foreground">
          Phase 1 Foundation Active
        </span>
        <h1 className="heading-display mt-5 text-5xl sm:text-6xl text-foreground">
          Curated digital craft for builders &amp; studios.
        </h1>
        <p className="mt-4 text-base text-muted-foreground leading-relaxed">
          PixelMart is a multi-vendor marketplace for website templates, UI kits, source-code
          packages, illustrations, and creative assets.
        </p>
      </section>

      <footer className="flex items-center justify-between border-t border-border pt-6 text-xs text-muted-foreground">
        <span>© 2026 PixelMart</span>
        <span className="inline-flex items-center gap-2">
          Follow us on <XIcon className="h-3.5 w-3.5 text-foreground" />
        </span>
      </footer>
    </main>
  );
}
