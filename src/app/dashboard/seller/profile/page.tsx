"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { ProfileEditorCard } from "@/components/ProfileEditorCard";
import { useAuth } from "@/context/AuthContext";

export default function SellerProfilePage() {
  const { user } = useAuth();

  return (
    <DashboardShell
      role="seller"
      title="Seller Profile"
      subtitle="Manage your creator profile and view your public storefront listings."
    >
      <div className="space-y-6">
        {user && (
          <div className="flex items-center justify-between rounded-2xl border border-border bg-surface p-5 max-w-2xl">
            <div>
              <p className="text-sm font-semibold text-foreground">Public Creator Listings</p>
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

        <ProfileEditorCard />
      </div>
    </DashboardShell>
  );
}
