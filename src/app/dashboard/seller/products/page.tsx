"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Archive, ExternalLink, Pencil, PlusCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types/marketplace";

export default function SellerProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Product | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editDiscountPrice, setEditDiscountPrice] = useState("");
  const [editShortDescription, setEditShortDescription] = useState("");
  const [editUpdateNote, setEditUpdateNote] = useState("");

  async function loadMine() {
    try {
      setLoading(true);
      const res = await apiFetch<{ success: boolean; data: Product[] }>("/api/products/seller/mine");
      setProducts(res.data);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadMine();
  }, []);

  async function handleUpdate(e: FormEvent) {
    e.preventDefault();
    if (!editing) return;
    const parsedPrice = Number(editPrice);
    const hasDiscount = editDiscountPrice.trim() !== "";
    const parsedDiscount = hasDiscount ? Number(editDiscountPrice) : null;
    if (
      parsedDiscount !== null &&
      (!Number.isFinite(parsedDiscount) || parsedDiscount <= 0 || parsedDiscount >= parsedPrice)
    ) {
      toast.error("Discount price must be greater than 0 and less than the regular price.");
      return;
    }
    try {
      await apiFetch(`/api/products/${editing._id}`, {
        method: "PATCH",
        body: JSON.stringify({
          name: editName.trim(),
          price: parsedPrice,
          discountPrice: parsedDiscount,
          shortDescription: editShortDescription.trim(),
          ...(editUpdateNote.trim() ? { updateNote: editUpdateNote.trim() } : {}),
        }),
      });
      toast.success("Product updated (major edits return to Pending for re-approval).");
      setEditing(null);
      setEditUpdateNote("");
      await loadMine();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update product.");
    }
  }

  async function handleArchiveOrDelete(id: string, archive: boolean) {
    try {
      await apiFetch(`/api/products/${id}${archive ? "?archive=true" : ""}`, {
        method: "DELETE",
      });
      toast.success(archive ? "Product archived." : "Product deleted.");
      await loadMine();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Action failed.");
    }
  }

  return (
    <DashboardShell
      role="seller"
      title="My Products"
      subtitle="Track approval status, rejection feedback, and manage your listings."
    >
      <div className="mb-5 flex justify-end">
        <Link
          href="/dashboard/seller/products/add"
          className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground hover:bg-accent-hover transition-colors"
        >
          <PlusCircle className="h-4 w-4" />
          Add New Product
        </Link>
      </div>

      {editing && (
        <form
          onSubmit={handleUpdate}
          className="mb-6 max-w-lg rounded-2xl border border-border bg-surface p-5 space-y-4"
        >
          <h2 className="text-sm font-semibold">Edit Product: {editing.name}</h2>
          <input
            type="text"
            required
            placeholder="Product name"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              placeholder="Price"
              value={editPrice}
              onChange={(e) => setEditPrice(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
            />
            <input
              type="number"
              step="0.01"
              min="0.01"
              placeholder="Discount price (optional)"
              value={editDiscountPrice}
              onChange={(e) => setEditDiscountPrice(e.target.value)}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </div>
          <input
            type="text"
            required
            minLength={10}
            placeholder="Short description"
            value={editShortDescription}
            onChange={(e) => setEditShortDescription(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          />
          <input
            type="text"
            placeholder="Update note for buyers (optional)"
            value={editUpdateNote}
            onChange={(e) => setEditUpdateNote(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground cursor-pointer"
            >
              Save Changes
            </button>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg border border-border px-4 py-2 text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-muted-foreground">Loading your products...</div>
        ) : products.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            You have not submitted any products yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Sales</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((prod) => (
                  <tr key={prod._id} className="hover:bg-background/60">
                    <td className="px-4 py-3">
                      <p className="font-medium text-foreground">{prod.name}</p>
                      {prod.status === "rejected" && prod.rejectionReason && (
                        <p className="mt-1 text-xs text-danger">
                          Rejection reason: {prod.rejectionReason}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs">{prod.category}</td>
                    <td className="px-4 py-3 font-mono font-semibold">{formatPrice(prod.price)}</td>
                    <td className="px-4 py-3 font-mono">{prod.totalSales}</td>
                    <td className="px-4 py-3 font-mono">
                      {Number(prod.averageRating || 0).toFixed(1)}★
                    </td>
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
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(prod.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-2">
                        {prod.status === "approved" && (
                          <Link
                            href={`/products/${prod._id}`}
                            className="rounded p-1.5 hover:bg-surface-muted"
                            title="View Details"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                          </Link>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setEditing(prod);
                            setEditName(prod.name);
                            setEditPrice(String(prod.price));
                            setEditDiscountPrice(
                              prod.discountPrice !== null && prod.discountPrice !== undefined
                                ? String(prod.discountPrice)
                                : "",
                            );
                            setEditShortDescription(prod.shortDescription ?? "");
                          }}
                          className="rounded p-1.5 hover:bg-surface-muted cursor-pointer"
                          title="Edit"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleArchiveOrDelete(prod._id, true)}
                          className="rounded p-1.5 hover:bg-surface-muted cursor-pointer"
                          title="Archive"
                        >
                          <Archive className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleArchiveOrDelete(prod._id, false)}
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
    </DashboardShell>
  );
}
