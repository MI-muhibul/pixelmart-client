"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Loader2, PlusCircle, Tag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";

interface CouponItem {
  code: string;
  discountType: "percent" | "fixed";
  discountValue: number;
  minOrderAmount: number;
  usageLimit: number;
  usedCount: number;
  expiresAt: string;
  isActive: boolean;
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState<"percent" | "fixed">("percent");
  const [discountValue, setDiscountValue] = useState("15");
  const [minOrderAmount, setMinOrderAmount] = useState("10");
  const [usageLimit, setUsageLimit] = useState("50");
  const [expiresAt, setExpiresAt] = useState(() =>
    new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
  );

  async function loadCoupons() {
    try {
      setLoading(true);
      const res = await apiFetch<{ success: boolean; data: CouponItem[] }>("/api/admin/coupons");
      setCoupons(res.data);
    } catch {
      setCoupons([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadCoupons();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    try {
      setSubmitting(true);
      await apiFetch("/api/admin/coupons", {
        method: "POST",
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          discountType,
          discountValue: Number(discountValue),
          minOrderAmount: Number(minOrderAmount || 0),
          usageLimit: Number(usageLimit || 100),
          expiresAt: new Date(`${expiresAt}T23:59:59Z`).toISOString(),
        }),
      });
      toast.success("Coupon created.");
      setCode("");
      await loadCoupons();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not create coupon.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(couponCode: string) {
    try {
      await apiFetch(`/api/admin/coupons/${encodeURIComponent(couponCode)}`, {
        method: "DELETE",
      });
      toast.success(`Coupon ${couponCode} deleted.`);
      await loadCoupons();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete coupon.");
    }
  }

  return (
    <DashboardShell
      role="admin"
      title="Coupons & Discounts"
      subtitle="Create promotional coupon codes with expiry dates, minimum spend, and usage caps."
    >
      <form
        onSubmit={handleCreate}
        className="mb-6 rounded-2xl border border-border bg-surface p-5 space-y-4"
      >
        <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <Tag className="h-4 w-4 text-accent" />
          <span>Create New Coupon</span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <input
            type="text"
            required
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Code (e.g. LAUNCH20)"
            aria-label="Coupon code"
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm font-mono uppercase outline-none focus:border-accent"
          />
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as "percent" | "fixed")}
            aria-label="Discount type"
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          >
            <option value="percent">Percent (%)</option>
            <option value="fixed">Fixed ($)</option>
          </select>
          <input
            type="number"
            min="1"
            step="0.01"
            required
            value={discountValue}
            onChange={(e) => setDiscountValue(e.target.value)}
            placeholder="Value"
            aria-label="Discount value"
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          />
          <input
            type="number"
            min="0"
            step="0.01"
            value={minOrderAmount}
            onChange={(e) => setMinOrderAmount(e.target.value)}
            placeholder="Min Spend ($)"
            aria-label="Minimum order amount"
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          />
          <input
            type="number"
            min="1"
            required
            value={usageLimit}
            onChange={(e) => setUsageLimit(e.target.value)}
            placeholder="Usage Limit"
            aria-label="Usage limit"
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          />
          <input
            type="date"
            required
            value={expiresAt}
            onChange={(e) => setExpiresAt(e.target.value)}
            aria-label="Expiry date"
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
        >
          {submitting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <PlusCircle className="h-3.5 w-3.5" />}
          Create Coupon
        </button>
      </form>

      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-muted-foreground">Loading coupons...</div>
        ) : coupons.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">No coupons created yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Discount</th>
                  <th className="px-4 py-3">Min Order</th>
                  <th className="px-4 py-3">Usage</th>
                  <th className="px-4 py-3">Expires</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {coupons.map((c) => (
                  <tr key={c.code} className="hover:bg-background/60">
                    <td className="px-4 py-3 font-mono font-semibold text-foreground">{c.code}</td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {c.discountType === "percent" ? `${c.discountValue}%` : `$${c.discountValue}`}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs">${c.minOrderAmount}</td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {c.usedCount} / {c.usageLimit}
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(c.expiresAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(c.code)}
                        className="inline-flex items-center gap-1 rounded px-2.5 py-1 text-xs font-semibold text-danger hover:bg-danger/10 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
