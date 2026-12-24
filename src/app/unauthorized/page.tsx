import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-6 py-16">
      <div className="max-w-md w-full rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
          <ShieldAlert className="h-6 w-6" />
        </div>
        <p className="font-mono text-xs font-semibold uppercase tracking-widest text-danger">
          403 Forbidden
        </p>
        <h1 className="heading-display mt-2 text-3xl text-foreground">Access Denied</h1>
        <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
          You do not have permission to view this resource. Please sign in with an authorized account.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/login"
            className="inline-flex items-center rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover transition-colors"
          >
            Go to Login
          </Link>
          <Link
            href="/"
            className="inline-flex items-center rounded-lg border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
          >
            Return Home
          </Link>
        </div>
      </div>
    </div>
  );
}
