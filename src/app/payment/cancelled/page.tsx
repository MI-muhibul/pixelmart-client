import Link from "next/link";
import { Ban } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";

export default function PaymentCancelledPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-lg px-4 py-20">
        <div className="rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-muted-foreground">
            <Ban className="h-7 w-7" />
          </div>
          <h1 className="heading-display mt-4 text-3xl text-foreground">Payment Cancelled</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You cancelled the checkout session. Your cart items are still saved.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/checkout"
              className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover transition-colors"
            >
              Return to Cart
            </Link>
            <Link
              href="/explore"
              className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
            >
              Browse Catalog
            </Link>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
