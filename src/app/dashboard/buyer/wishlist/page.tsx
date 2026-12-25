"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { ProductCard } from "@/components/ProductCard";
import { apiFetch } from "@/lib/api";
import type { Product } from "@/types/marketplace";

export default function BuyerWishlistPage() {
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: Product[] }>("/api/users/wishlist")
      .then((res) => setItems(res.data))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      role="buyer"
      title="My Wishlist"
      subtitle="Approved digital products you saved for later."
    >
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading wishlist...</p>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center space-y-2">
          <Heart className="mx-auto h-7 w-7 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            Your wishlist is empty. Click the heart icon on any product card to save it here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
