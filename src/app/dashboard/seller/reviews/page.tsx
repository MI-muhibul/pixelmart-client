"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import type { Product, ReviewItem } from "@/types/marketplace";

export default function SellerReviewsPage() {
  const { user, isLoading } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [productId, setProductId] = useState("");
  const [rating, setRating] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLoading || user?.role !== "seller") return;
    apiFetch<{ success: boolean; data: Product[] }>("/api/products/seller/mine")
      .then((res) => setProducts(res.data))
      .catch(() => {});
  }, [isLoading, user?.role]);

  useEffect(() => {
    if (isLoading || user?.role !== "seller") return;
    setLoading(true);
    const params = new URLSearchParams();
    if (productId) params.set("productId", productId);
    if (rating) params.set("rating", rating);

    apiFetch<{ success: boolean; data: ReviewItem[] }>(
      `/api/reviews/seller/mine?${params.toString()}`,
    )
      .then((res) => setReviews(res.data))
      .catch(() => setReviews([]))
      .finally(() => setLoading(false));
  }, [isLoading, user?.role, productId, rating]);

  return (
    <DashboardShell
      role="seller"
      title="Customer Reviews"
      subtitle="Read-only verified feedback across your published digital products."
    >
      <div className="mb-6 flex flex-wrap gap-3">
        <select
          value={productId}
          onChange={(e) => setProductId(e.target.value)}
          className="rounded-lg border border-border bg-surface px-3.5 py-2 text-sm outline-none focus:border-accent"
        >
          <option value="">All Products</option>
          {products.map((p) => (
            <option key={p._id} value={p._id}>
              {p.name}
            </option>
          ))}
        </select>

        <select
          value={rating}
          onChange={(e) => setRating(e.target.value)}
          className="rounded-lg border border-border bg-surface px-3.5 py-2 text-sm outline-none focus:border-accent"
        >
          <option value="">All Ratings</option>
          {[5, 4, 3, 2, 1].map((r) => (
            <option key={r} value={String(r)}>
              {r} Stars
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted-foreground">
          No matching customer reviews found.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((rev) => (
            <div key={rev._id} className="rounded-2xl border border-border bg-surface p-5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-foreground">{rev.productName}</p>
                <span className="inline-flex items-center gap-1 font-mono text-xs text-amber-500">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  {rev.rating}
                </span>
              </div>
              <p className="text-sm text-muted-foreground">{rev.comment}</p>
              <p className="font-mono text-xs text-muted-foreground">
                By {rev.buyerName} · {new Date(rev.createdAt).toLocaleDateString()}
              </p>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
