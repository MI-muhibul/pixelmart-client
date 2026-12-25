import { PublicShell } from "@/components/PublicShell";

export default function PrivacyPolicyPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 space-y-6">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Legal</p>
        <h1 className="heading-display text-4xl text-foreground">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground leading-relaxed">
          PixelMart collects only the account, order, and product metadata required to authenticate
          users, process verified payments, and deliver purchased digital downloads securely.
        </p>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">1. Account &amp; Session Data</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Authentication is powered by Better Auth with encrypted session cookies and signed
            JWTs. Passwords are never stored in plain text.
          </p>
        </section>
        <section className="space-y-2">
          <h2 className="text-lg font-semibold text-foreground">2. Payment Information</h2>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Card and payment details are processed directly by Stripe. PixelMart stores only
            verified transaction IDs, order totals, and payment status for auditing and support.
          </p>
        </section>
      </div>
    </PublicShell>
  );
}
