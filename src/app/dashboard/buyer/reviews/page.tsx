"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Loader2, Pencil, PlusCircle, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import type { ReviewItem } from "@/types/marketplace";

interface EligibleProduct {
  productId: string;
  productName: string;
}

interface PaidOrder {
  paymentStatus: string;
  items: Array<{ productId: string; productName: string }>;
}

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [eligibleProducts, setEligibleProducts] = useState<EligibleProduct[]>([]);
  const [loading, setLoading] = useState(true);

  // Create review state
  const [showCreate, setShowCreate] = useState(false);
  const [newProductId, setNewProductId] = useState("");
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Edit review state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  async function loadData() {
    try {
      setLoading(true);
      const [revRes, ordRes] = await Promise.all([
        apiFetch<{ success: boolean; data: ReviewItem[] }>("/api/reviews/mine"),
        apiFetch<{ success: boolean; data: PaidOrder[] }>("/api/orders/mine"),
      ]);

      const fetchedReviews = revRes.data;
      setReviews(fetchedReviews);

      const reviewedIds = new Set(fetchedReviews.map((r) => String(r.productId)));
      const unreviewedMap = new Map<string, string>();
      for (const order of ordRes.data) {
        if (order.paymentStatus !== "paid") continue;
        for (const item of order.items ?? []) {
          const pid = String(item.productId);
          if (!reviewedIds.has(pid) && !unreviewedMap.has(pid)) {
            unreviewedMap.set(pid, item.productName);
          }
        }
      }
      const eligible = Array.from(unreviewedMap.entries()).map(([productId, productName]) => ({
        productId,
        productName,
      }));
      setEligibleProducts(eligible);
      if (eligible[0]) setNewProductId(eligible[0].productId);
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    if (!newProductId) return;
    if (newComment.trim().length < 5) {
      toast.error("Comment must be at least 5 characters.");
      return;
    }
    try {
      setSubmitting(true);
      await apiFetch("/api/reviews", {
        method: "POST",
        body: JSON.stringify({
          productId: newProductId,
          rating: newRating,
          comment: newComment.trim(),
        }),
      });
      toast.success("Review submitted.");
      setNewComment("");
      setNewRating(5);
      setShowCreate(false);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not submit review.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!editingId) return;
    if (comment.trim().length < 5) {
      toast.error("Comment must be at least 5 characters.");
      return;
    }
    try {
      await apiFetch(`/api/reviews/${editingId}`, {
        method: "PATCH",
        body: JSON.stringify({ rating, comment: comment.trim() }),
      });
      toast.success("Review updated.");
      setEditingId(null);
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update review.");
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiFetch(`/api/reviews/${id}`, { method: "DELETE" });
      toast.success("Review deleted.");
      await loadData();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete review.");
    }
  }

  return (
    <DashboardShell
      role="buyer"
      title="My Reviews"
      subtitle="Write, edit, or delete verified reviews for your purchased digital products."
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-muted-foreground">
          {eligibleProducts.length > 0
            ? `You have ${eligibleProducts.length} purchased product(s) ready to review.`
            : "All purchased products have been reviewed."}
        </p>
        {eligibleProducts.length > 0 && !showCreate && (
          <button
            type="button"
            onClick={() => setShowCreate(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground hover:bg-accent-hover cursor-pointer"
          >
            <PlusCircle className="h-3.5 w-3.5" />
            Write Review
          </button>
        )}
      </div>

      {showCreate && eligibleProducts.length > 0 && (
        <form
          onSubmit={handleCreate}
          className="mb-6 max-w-xl rounded-2xl border border-border bg-surface p-5 space-y-4"
        >
          <h2 className="text-sm font-semibold">Write a Verified Review</h2>
          <select
            value={newProductId}
            onChange={(e) => setNewProductId(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          >
            {eligibleProducts.map((p) => (
              <option key={p.productId} value={p.productId}>
                {p.productName}
              </option>
            ))}
          </select>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setNewRating(s)}
                className="cursor-pointer"
                aria-label={`Rate ${s} stars`}
              >
                <Star
                  className={`h-5 w-5 ${
                    s <= newRating ? "fill-amber-400 text-amber-400" : "text-border"
                  }`}
                />
              </button>
            ))}
          </div>
          <textarea
            rows={3}
            required
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Share your experience with this digital product..."
            className="w-full rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-accent"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground cursor-pointer"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Submit Review
            </button>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded-lg border border-border px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {editingId && (
        <form
          onSubmit={handleSave}
          className="mb-6 rounded-2xl border border-border bg-surface p-5 space-y-4 max-w-xl"
        >
          <h2 className="text-sm font-semibold">Edit Review</h2>
          <div className="flex items-center gap-1.5">
            {[1, 2, 3, 4, 5].map((s) => (
              <button key={s} type="button" onClick={() => setRating(s)} className="cursor-pointer">
                <Star
                  className={`h-5 w-5 ${
                    s <= rating ? "fill-amber-400 text-amber-400" : "text-border"
                  }`}
                />
              </button>
            ))}
          </div>
          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full rounded-lg border border-border bg-background p-3 text-sm outline-none focus:border-accent"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground cursor-pointer"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="rounded-lg border border-border px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-muted-foreground">Loading reviews...</p>
      ) : reviews.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted-foreground">
          You have not written any reviews yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((rev) => (
            <div key={rev._id} className="rounded-2xl border border-border bg-surface p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Link
                  href={`/products/${rev.productId}`}
                  className="truncate text-sm font-semibold text-foreground hover:text-accent"
                >
                  {rev.productName || "Purchased Product"}
                </Link>
                <span className="font-mono text-xs text-amber-500">{rev.rating}★</span>
              </div>
              <p className="text-sm text-muted-foreground">{rev.comment}</p>
              <div className="flex items-center gap-4 border-t border-border pt-3 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(rev._id);
                    setRating(rev.rating);
                    setComment(rev.comment);
                  }}
                  className="inline-flex items-center gap-1 font-medium hover:text-accent cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(rev._id)}
                  className="inline-flex items-center gap-1 font-medium text-danger hover:underline cursor-pointer"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
