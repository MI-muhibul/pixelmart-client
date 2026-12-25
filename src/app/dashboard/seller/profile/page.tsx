"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { BadgeCheck, Clock, ExternalLink, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { ProfileEditorCard } from "@/components/ProfileEditorCard";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

export default function SellerProfilePage() {
  const { user, refreshUser } = useAuth();
  const [portfolioProof, setPortfolioProof] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const verificationStatus = user?.sellerVerification?.status;

  async function handleVerificationSubmit(e: FormEvent) {
    e.preventDefault();
    try {
      setSubmitting(true);
      await apiFetch("/api/users/seller-verification", {
        method: "POST",
        body: JSON.stringify({
          portfolioProof: portfolioProof.trim(),
          notes: notes.trim(),
        }),
      });
      toast.success("Verification request submitted.");
      await refreshUser();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit verification.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardShell
      role="seller"
      title="Seller Profile"
      subtitle="Manage your creator profile, verification badge, and public storefront listings."
    >
      <div className="space-y-6">
        {user && (
          <div className="flex items-center justify-between rounded-2xl border border-border bg-surface p-5 max-w-2xl">
            <div>
              <div className="flex items-center gap-1.5">
                <p className="text-sm font-semibold text-foreground">Public Creator Listings</p>
                {verificationStatus === "approved" && (
                  <BadgeCheck className="h-4 w-4 text-success" aria-label="Verified Seller" />
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Share your approved catalog with buyers.
              </p>
            </div>
            <Link
              href={`/explore?sellerId=${encodeURIComponent(user.id)}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3.5 py-2 text-xs font-semibold hover:bg-surface-muted"
            >
              View Public Store
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>
          </div>
        )}

        {/* Optional 4: Seller Verification */}
        <div className="max-w-2xl rounded-2xl border border-border bg-surface p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-foreground">Seller Verification Badge</h2>
            {verificationStatus === "approved" && (
              <span className="inline-flex items-center gap-1 rounded bg-success/10 px-2.5 py-1 font-mono text-xs text-success">
                <BadgeCheck className="h-3.5 w-3.5" /> Verified Creator
              </span>
            )}
            {verificationStatus === "pending" && (
              <span className="inline-flex items-center gap-1 rounded bg-surface-muted px-2.5 py-1 font-mono text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5" /> Pending Review
              </span>
            )}
          </div>

          {verificationStatus !== "approved" && verificationStatus !== "pending" && (
            <form onSubmit={handleVerificationSubmit} className="space-y-3">
              <input
                type="text"
                required
                value={portfolioProof}
                onChange={(e) => setPortfolioProof(e.target.value)}
                placeholder="Portfolio URL, GitHub, or Dribbble verification link..."
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm outline-none focus:border-accent"
              />
              <input
                type="text"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Optional verification notes..."
                className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm outline-none focus:border-accent"
              />
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 rounded-lg bg-foreground px-4 py-2 text-xs font-semibold text-background hover:bg-accent disabled:opacity-60 cursor-pointer"
              >
                {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Request Verified Badge
              </button>
            </form>
          )}
        </div>

        <ProfileEditorCard />
      </div>
    </DashboardShell>
  );
}
