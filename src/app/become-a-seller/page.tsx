"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { CheckCircle2, Clock, Loader2, Store, XCircle } from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PublicShell } from "@/components/PublicShell";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";

interface SellerAppData {
  role: string;
  sellerApplication: {
    storeName: string;
    storeDescription: string;
    portfolioUrl?: string;
    specialty?: string;
    status: "pending" | "approved" | "rejected";
    rejectionReason?: string | null;
    submittedAt?: string;
  } | null;
}

function BecomeSellerContent() {
  const { user, refreshUser } = useAuth();
  const [appData, setAppData] = useState<SellerAppData | null>(null);
  const [loading, setLoading] = useState(true);

  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [specialty, setSpecialty] = useState("UI Kits & Templates");
  const [submitting, setSubmitting] = useState(false);

  async function fetchStatus() {
    try {
      setLoading(true);
      const res = await apiFetch<{ success: boolean; data: SellerAppData }>(
        "/api/users/seller-application",
      );
      setAppData(res.data);
    } catch {
      setAppData(null);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void fetchStatus();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (storeName.trim().length < 2) {
      toast.error("Store name must be at least 2 characters.");
      return;
    }
    if (storeDescription.trim().length < 20) {
      toast.error("Store description must be at least 20 characters.");
      return;
    }

    try {
      setSubmitting(true);
      await apiFetch("/api/users/seller-application", {
        method: "POST",
        body: JSON.stringify({
          storeName: storeName.trim(),
          storeDescription: storeDescription.trim(),
          portfolioUrl: portfolioUrl.trim(),
          specialty: specialty.trim(),
        }),
      });
      toast.success("Seller application submitted for Admin review.");
      await Promise.all([fetchStatus(), refreshUser()]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit application.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center text-sm text-muted-foreground">
        Loading application status...
      </div>
    );
  }

  const app = appData?.sellerApplication;
  const isSeller = user?.role === "seller" || appData?.role === "seller";

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      <div>
        <p className="font-mono text-xs uppercase tracking-widest text-accent">Creator Program</p>
        <h1 className="heading-display mt-1 text-4xl text-foreground">Become a PixelMart Seller</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Publish your templates, UI kits, code packages, and digital assets—keep 90% of every
          verified sale.
        </p>
      </div>

      {isSeller || app?.status === "approved" ? (
        <div className="rounded-2xl border border-success/30 bg-surface p-8 space-y-4">
          <div className="flex items-center gap-3 text-success">
            <CheckCircle2 className="h-6 w-6" />
            <h2 className="text-lg font-semibold text-foreground">
              Your Seller Account is Approved
            </h2>
          </div>
          <p className="text-sm text-muted-foreground">
            You have full access to the Seller Dashboard to upload products, track sales, and view
            net earnings.
          </p>
          <Link
            href="/dashboard/seller"
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover transition-colors"
          >
            <Store className="h-4 w-4" />
            Open Seller Dashboard
          </Link>
        </div>
      ) : app?.status === "pending" ? (
        <div className="rounded-2xl border border-border bg-surface p-8 space-y-3">
          <div className="flex items-center gap-3 text-amber-600">
            <Clock className="h-6 w-6" />
            <h2 className="text-lg font-semibold text-foreground">Application Under Review</h2>
          </div>
          <p className="text-sm text-muted-foreground">
            Your application for <strong>{app.storeName}</strong> is currently{" "}
            <span className="font-mono font-semibold text-foreground">Pending</span>. An Admin will
            review it shortly.
          </p>
        </div>
      ) : (
        <>
          {app?.status === "rejected" && (
            <div className="rounded-2xl border border-danger/30 bg-danger/5 p-6 space-y-2">
              <div className="flex items-center gap-2 text-danger">
                <XCircle className="h-5 w-5" />
                <h2 className="text-sm font-semibold">Previous Application Rejected</h2>
              </div>
              <p className="text-sm text-muted-foreground">
                Reason: {app.rejectionReason || "Did not meet current marketplace guidelines."}
              </p>
              <p className="text-xs text-muted-foreground">
                You may update your store details and submit a new application below.
              </p>
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-border bg-surface p-6 sm:p-8 space-y-5"
          >
            <div>
              <label htmlFor="storeName" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Store Name
              </label>
              <input
                id="storeName"
                type="text"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                placeholder="Northstar Design Foundry"
                className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="specialty" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Primary Asset Specialty
              </label>
              <input
                id="specialty"
                type="text"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                placeholder="UI Kits, Next.js Templates, Source Code"
                className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="portfolioUrl" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Portfolio / GitHub / Dribbble URL (Optional)
              </label>
              <input
                id="portfolioUrl"
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://github.com/yourhandle"
                className="mt-1.5 w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground outline-none focus:border-accent"
              />
            </div>

            <div>
              <label htmlFor="storeDescription" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Store Description
              </label>
              <textarea
                id="storeDescription"
                rows={4}
                required
                value={storeDescription}
                onChange={(e) => setStoreDescription(e.target.value)}
                placeholder="Describe the digital products you plan to publish and your quality standards..."
                className="mt-1.5 w-full rounded-lg border border-border bg-background p-3.5 text-sm text-foreground outline-none focus:border-accent"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
              Submit Seller Application
            </button>
          </form>
        </>
      )}
    </div>
  );
}

export default function BecomeSellerPage() {
  return (
    <PublicShell>
      <ProtectedRoute>
        <BecomeSellerContent />
      </ProtectedRoute>
    </PublicShell>
  );
}
