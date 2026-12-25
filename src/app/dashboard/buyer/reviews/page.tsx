"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Pencil, Star, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import type { ReviewItem } from "@/types/marketplace";

export default function BuyerReviewsPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  async function loadReviews() {
    try {
      setLoading(true);
      const res = await apiFetch<{ success: boolean; data: ReviewItem[] }>("/api/reviews/mine");
      setReviews(res.data);
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadReviews();
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    if (!editingId) return;
    try {
      await apiFetch(`/api/reviews/${editingId}`, {
        method: "PATCH",
        body: JSON.stringify({ rating, comment: comment.trim() }),
      });
      toast.success("Review updated.");
      setEditingId(null);
      await loadReviews();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update review.");
    }
  }

  async function handleDelete(id: string) {
    try {
      await apiFetch(`/api/reviews/${id}`, { method: "DELETE" });
      toast.success("Review deleted.");
      await loadReviews();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete review.");
    }
  }

  return (
    <DashboardShell
      role="buyer"
      title="My Reviews"
      subtitle="Manage reviews you submitted on purchased digital products."
    >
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
          You have not written any reviews yet. Visit a purchased product page to leave feedback.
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
