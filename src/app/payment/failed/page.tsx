import Link from "next/link";
import { AlertCircle } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";

export default function PaymentFailedPage() {
  return (
    <PublicShell>
      <div className="mx-auto max-w-lg px-4 py-20">
        <div className="rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
            <AlertCircle className="h-7 w-7" />
          </div>
          <h1 className="heading-display mt-4 text-3xl text-foreground">Payment Failed</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Your payment could not be processed. No charges were completed.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/checkout"
              className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover transition-colors"
            >
              Try Checkout Again
            </Link>
            <Link
              href="/explore"
              className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
            >
              Explore Products
            </Link>
          </div>
        </div>
      </div>
    </PublicShell>
  );
}
