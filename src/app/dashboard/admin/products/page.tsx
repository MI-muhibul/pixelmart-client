"use client";

import { useCallback, useEffect, useState } from "react";
import { Archive, Check, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { Pagination } from "@/components/Pagination";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { PaginationMeta, Product } from "@/types/marketplace";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ total: 0, page: 1, totalPages: 1, limit: 10 });
  const [statusFilter, setStatusFilter] = useState("all");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (statusFilter !== "all") params.set("status", statusFilter);
      if (q.trim()) params.set("q", q.trim());

      const res = await apiFetch<{ success: boolean; data: Product[]; meta: PaginationMeta }>(
        `/api/admin/products?${params.toString()}`,
      );
      setProducts(res.data);
      setMeta(res.meta);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [page, statusFilter, q]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  async function updateStatus(id: string, status: "approved" | "rejected" | "archived") {
    try {
      await apiFetch(`/api/admin/products/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({
          status,
          ...(status === "rejected" ? { rejectionReason: reasons[id] ?? "" } : {}),
        }),
      });
      toast.success(`Product ${status}.`);
      await loadProducts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update status.");
    }
  }

  async function deleteProduct(id: string) {
    try {
      await apiFetch(`/api/admin/products/${id}`, { method: "DELETE" });
      toast.success("Product deleted.");
      await loadProducts();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete product.");
    }
  }

  return (
    <DashboardShell
      role="admin"
      title="Product Management"
      subtitle="Approve, reject with feedback, archive, or remove marketplace listings."
    >
      <div className="mb-5 flex flex-wrap gap-3">
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search product name..."
          className="w-full sm:w-72 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm outline-none focus:border-accent"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-border bg-surface px-3.5 py-2 text-sm outline-none focus:border-accent"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-muted-foreground">Loading products...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Seller</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Moderation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((prod) => (
                  <tr key={prod._id} className="hover:bg-background/60">
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{prod.name}</p>
                      <p className="font-mono text-[11px] text-muted-foreground">
                        {new Date(prod.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs">{prod.sellerName}</td>
                    <td className="px-4 py-3 text-xs">{prod.category}</td>
                    <td className="px-4 py-3 font-mono font-semibold">{formatPrice(prod.price)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[11px] uppercase ${
                          prod.status === "approved"
                            ? "bg-success/10 text-success"
                            : prod.status === "rejected"
                              ? "bg-danger/10 text-danger"
                              : "bg-surface-muted text-muted-foreground"
                        }`}
                      >
                        {prod.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => updateStatus(prod._id, "approved")}
                          className="rounded bg-success/15 p-1.5 text-success hover:bg-success/25 cursor-pointer"
                          title="Approve"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                        <input
                          type="text"
                          value={reasons[prod._id] ?? ""}
                          onChange={(e) =>
                            setReasons((prev) => ({ ...prev, [prod._id]: e.target.value }))
                          }
                          placeholder="Rejection reason..."
                          className="w-36 rounded border border-border bg-background px-2 py-1 text-xs outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => updateStatus(prod._id, "rejected")}
                          className="rounded bg-danger/15 p-1.5 text-danger hover:bg-danger/25 cursor-pointer"
                          title="Reject"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateStatus(prod._id, "archived")}
                          className="rounded bg-surface-muted p-1.5 text-foreground cursor-pointer"
                          title="Archive"
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProduct(prod._id)}
                          className="rounded p-1.5 text-danger hover:bg-danger/10 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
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
