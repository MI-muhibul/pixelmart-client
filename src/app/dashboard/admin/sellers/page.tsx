"use client";

import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface Applicant {
  id: string;
  name: string;
  email: string;
  role: string;
  sellerApplication: {
    storeName: string;
    storeDescription: string;
    portfolioUrl?: string;
    specialty?: string;
    status: "pending" | "approved" | "rejected";
    rejectionReason?: string | null;
    submittedAt?: string;
  };
}

export default function AdminSellersPage() {
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [reasons, setReasons] = useState<Record<string, string>>({});

  async function loadApplicants() {
    try {
      setLoading(true);
      const res = await apiFetch<{ success: boolean; data: Applicant[] }>(
        "/api/admin/seller-applications",
      );
      setApplicants(res.data);
    } catch {
      setApplicants([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadApplicants();
  }, []);

  async function handleAction(id: string, action: "approve" | "reject") {
    try {
      await apiFetch(`/api/admin/seller-applications/${id}`, {
        method: "PATCH",
        body: JSON.stringify({
          action,
          ...(action === "reject" ? { reason: reasons[id] ?? "" } : {}),
        }),
      });
      toast.success(
        action === "approve"
          ? "Seller approved! User role upgraded to seller."
          : "Application rejected.",
      );
      await loadApplicants();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    }
  }

  return (
    <DashboardShell
      role="admin"
      title="Seller Applications"
      subtitle="Review buyer applications and automatically upgrade approved creators to Seller."
    >
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading applications...</p>
      ) : applicants.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted-foreground">
          No seller applications submitted yet.
        </div>
      ) : (
        <div className="space-y-4">
          {applicants.map((app) => (
            <div
              key={app.id}
              className="rounded-2xl border border-border bg-surface p-6 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-base font-semibold text-foreground">
                    {app.sellerApplication.storeName}
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    Applicant: {app.name} ({app.email}) · Current role:{" "}
                    <span className="font-mono uppercase">{app.role}</span>
                  </p>
                </div>
                <span
                  className={`rounded px-2.5 py-1 font-mono text-xs uppercase ${
                    app.sellerApplication.status === "approved"
                      ? "bg-success/10 text-success"
                      : app.sellerApplication.status === "rejected"
                        ? "bg-danger/10 text-danger"
                        : "bg-surface-muted text-foreground"
                  }`}
                >
                  {app.sellerApplication.status}
                </span>
              </div>

              <p className="text-sm text-muted-foreground leading-relaxed">
                {app.sellerApplication.storeDescription}
              </p>

              {app.sellerApplication.portfolioUrl && (
                <a
                  href={app.sellerApplication.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-block text-xs font-semibold text-accent hover:underline"
                >
                  Portfolio: {app.sellerApplication.portfolioUrl}
                </a>
              )}

              {app.sellerApplication.status === "pending" && (
                <div className="flex flex-wrap items-center gap-3 border-t border-border pt-4">
                  <button
                    type="button"
                    onClick={() => handleAction(app.id, "approve")}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-success px-4 py-2 text-xs font-semibold text-white cursor-pointer"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Approve &amp; Upgrade to Seller
                  </button>
                  <input
                    type="text"
                    value={reasons[app.id] ?? ""}
                    onChange={(e) =>
                      setReasons((prev) => ({ ...prev, [app.id]: e.target.value }))
                    }
                    placeholder="Rejection reason (required if rejecting)..."
                    className="flex-1 min-w-[220px] rounded-lg border border-border bg-background px-3 py-2 text-xs outline-none focus:border-accent"
                  />
                  <button
                    type="button"
                    onClick={() => handleAction(app.id, "reject")}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-danger/40 px-4 py-2 text-xs font-semibold text-danger hover:bg-danger/10 cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                    Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
