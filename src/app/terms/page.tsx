import { PublicShell } from "@/components/PublicShell";

export default function TermsPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 space-y-6">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Legal</p>
        <h1 className="heading-display text-4xl text-foreground">Terms &amp; Conditions</h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          By accessing or purchasing digital products on PixelMart, you agree to the licensing,
          creator payout, and acceptable-use terms outlined below.
        </p>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">1. Digital Licenses</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Each verified purchase grants a non-exclusive license to use the downloaded asset in
            personal or commercial projects. Redistribution or resale of raw marketplace packages is
            prohibited.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">2. Creator Commission</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Approved Sellers receive 90% net earnings on verified paid sales, with a 10% platform
            commission retained by PixelMart.
          </p>
        </section>
      </div>
    </PublicShell>
  );
}
