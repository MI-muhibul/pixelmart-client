import Link from "next/link";
import { ArrowRight, Layers, ShieldCheck, Users } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";

export default function AboutPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8 space-y-12">
        <div className="max-w-3xl">
          <p className="font-mono text-xs uppercase tracking-widest text-accent">About PixelMart</p>
          <h1 className="heading-display mt-2 text-4xl sm:text-5xl text-foreground">
            Built for independent digital creators and modern product teams.
          </h1>
          <p className="mt-4 text-base text-muted-foreground leading-relaxed">
            PixelMart connects designers, developers, and authors with teams looking for reliable,
            ready-to-ship website templates, UI kits, source-code starters, graphics, and
            creative assets.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-border bg-surface p-6 space-y-3">
            <Layers className="h-6 w-6 text-accent" />
            <h2 className="text-lg font-semibold text-foreground">Curated Catalog</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Every submitted digital product undergoes Admin review for accurate descriptions,
              formats, and asset quality before appearing in the catalog.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-6 space-y-3">
            <ShieldCheck className="h-6 w-6 text-accent" />
            <h2 className="text-lg font-semibold text-foreground">Protected Delivery</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Digital files are stored privately and unlocked exclusively for verified purchasers
              after server-side Stripe confirmation.
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-6 space-y-3">
            <Users className="h-6 w-6 text-accent" />
            <h2 className="text-lg font-semibold text-foreground">90% Creator Share</h2>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Creators retain 90% of every verified sale with real-time analytics and transparent
              10% platform commission reporting.
            </p>
          </div>
        </div>

        <div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover transition-colors"
          >
            Explore the Marketplace
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </PublicShell>
  );
}
