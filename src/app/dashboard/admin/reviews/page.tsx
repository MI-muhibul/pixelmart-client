"use client";

import { useCallback, useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { Pagination } from "@/components/Pagination";
import { apiFetch } from "@/lib/api";
import type { PaginationMeta, ReviewItem } from "@/types/marketplace";

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ total: 0, page: 1, totalPages: 1, limit: 10 });
  const [page, setPage] = useState(1);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const loadReviews = useCallback(async () => {
    try {
      setLoading(true);
      const res = await apiFetch<{ success: boolean; data: ReviewItem[]; meta: PaginationMeta }>(
        `/api/admin/reviews?page=${page}&limit=10`,
      );
      setReviews(res.data);
      setMeta(res.meta);
    } catch {
      setReviews([]);
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  async function removeReview(id: string) {
    try {
      await apiFetch(`/api/admin/reviews/${id}`, {
        method: "DELETE",
        body: JSON.stringify({ reason: reasons[id] ?? "" }),
      });
      toast.success("Review removed.");
      await loadReviews();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not remove review.");
    }
  }

  return (
    <DashboardShell
      role="admin"
      title="Review Management"
      subtitle="Moderate customer reviews and remove policy violations with an audit reason."
    >
      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-muted-foreground">Loading reviews...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-3 py-3">Reviewer</th>
                  <th className="px-3 py-3">Product</th>
                  <th className="px-3 py-3">Rating</th>
                  <th className="px-3 py-3">Comment</th>
                  <th className="px-3 py-3">Date</th>
                  <th className="px-3 py-3">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {reviews.map((rev) => (
                  <tr key={rev._id} className="hover:bg-background/60">
                    <td className="px-3 py-3 font-medium">{rev.buyerName}</td>
                    <td className="px-3 py-3 text-xs">{rev.productName || "—"}</td>
                    <td className="px-3 py-3 font-mono">{rev.rating}★</td>
                    <td className="px-3 py-3 max-w-[180px] truncate text-xs text-muted-foreground">
                      {rev.comment}
                    </td>
                    <td className="px-3 py-3 text-xs text-muted-foreground">
                      {new Date(rev.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={reasons[rev._id] ?? ""}
                          onChange={(e) =>
                            setReasons((prev) => ({ ...prev, [rev._id]: e.target.value }))
                          }
                          placeholder="Moderation reason..."
                          className="w-32 rounded border border-border bg-background px-2 py-1 text-xs outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => removeReview(rev._id)}
                          className="inline-flex items-center gap-1 rounded bg-danger/15 px-2.5 py-1 text-xs font-semibold text-danger hover:bg-danger/25 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-6">
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          limit={meta.limit}
          onPageChange={setPage}
        />
      </div>
    </DashboardShell>
  );
}
