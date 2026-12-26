"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CreditCard, Loader2, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PublicShell } from "@/components/PublicShell";
import { useCart, type CartItem } from "@/context/CartContext";
import { ApiError, apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types/marketplace";

function CheckoutContent() {
  const { items, subtotal, discountTotal, finalAmount, removeItem, clearCart } = useCart();
  const [gateway, setGateway] = useState<"stripe" | "sslcommerz">("stripe");
  const [paying, setPaying] = useState(false);
  const validatedRef = useRef(false);

  const validateCart = useCallback(
    async (cartItems: CartItem[]) => {
      if (cartItems.length === 0) return;
      const results = await Promise.all(
        cartItems.map(async (item) => {
          try {
            const res = await apiFetch<{ success: boolean; data: Product }>(
              `/api/products/${item.productId}`,
            );
            return res.data?.status === "approved" ? null : item.productId;
          } catch {
            return item.productId;
          }
        }),
      );
      const invalidIds = results.filter((id): id is string => id !== null);
      if (invalidIds.length > 0) {
        invalidIds.forEach((id) => removeItem(id));
        toast.info("Removed unavailable product(s) from your cart.");
      }
    },
    [removeItem],
  );

  useEffect(() => {
    if (items.length === 0 || validatedRef.current) return;
    validatedRef.current = true;
    void validateCart(items);
  }, [items, validateCart]);

  async function handleCheckout() {
    if (items.length === 0) return;
    try {
      setPaying(true);
      const endpoint =
        gateway === "sslcommerz"
          ? "/api/payments/sslcommerz/init"
          : "/api/payments/create-checkout-session";

      const res = await apiFetch<{
        success: boolean;
        data: { orderId: string; url: string };
      }>(endpoint, {
        method: "POST",
        body: JSON.stringify({ productIds: items.map((i) => i.productId) }),
      });

      if (!res.data.url) {
        throw new Error("Payment session URL was not returned.");
      }

      window.location.href = res.data.url;
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not initiate payment.";
      toast.error(message);
      if (
        err instanceof ApiError &&
        err.status === 400 &&
        /unavailable|not approved/i.test(message)
      ) {
        void validateCart(items);
      }
      setPaying(false);
    }
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-accent">Checkout</p>
          <h1 className="heading-display mt-1 text-4xl text-foreground">Your Order Summary</h1>
        </div>
        {items.length > 0 && (
          <button
            type="button"
            onClick={() => {
              clearCart();
              toast.success("Cart cleared.");
            }}
            className="rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-muted-foreground hover:text-danger hover:border-danger/40 cursor-pointer"
          >
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-border bg-surface p-12 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-muted-foreground">
            <ShoppingBag className="h-6 w-6" />
          </div>
          <h2 className="heading-display text-2xl text-foreground">Your cart is empty</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Browse curated templates, UI kits, and creative assets to add them here.
          </p>
          <Link
            href="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover transition-colors"
          >
            Explore Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            {items.map((item) => {
              const hasDiscount =
                item.discountPrice !== null &&
                item.discountPrice !== undefined &&
                item.discountPrice < item.price;

              return (
                <div
                  key={item.productId}
                  className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4"
                >
                  <img
                    src={item.thumbnail}
                    alt={item.name}
                    className="h-20 w-28 shrink-0 rounded-xl border border-border object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="font-mono text-[11px] text-accent">{item.category}</span>
                    <Link
                      href={`/products/${item.productId}`}
                      className="mt-0.5 block truncate text-sm font-semibold text-foreground hover:text-accent"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      by {item.sellerName} · {item.fileType}
                    </p>
                  </div>
                  <div className="text-right">
                    {hasDiscount ? (
                      <>
                        <p className="font-mono text-sm font-bold text-foreground">
                          {formatPrice(item.discountPrice!)}
                        </p>
                        <p className="font-mono text-xs text-muted-foreground line-through">
                          {formatPrice(item.price)}
                        </p>
                      </>
                    ) : (
                      <p className="font-mono text-sm font-bold text-foreground">
                        {formatPrice(item.price)}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      aria-label={`Remove ${item.name}`}
                      className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-danger cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          <aside className="lg:col-span-5 h-fit rounded-2xl border border-border bg-surface p-6 space-y-5">
            <h2 className="text-base font-semibold text-foreground">Payment Summary</h2>

            <dl className="space-y-3 border-y border-border py-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Subtotal ({items.length} items)</dt>
                <dd className="font-mono font-medium text-foreground">{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-muted-foreground">Applicable Discount</dt>
                <dd className="font-mono font-medium text-success">
                  -{formatPrice(discountTotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-border pt-3 text-base font-bold">
                <dt className="text-foreground">Final Amount</dt>
                <dd className="font-mono text-foreground">{formatPrice(finalAmount)}</dd>
              </div>
            </dl>

            <div className="space-y-2">
              <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Payment Gateway
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setGateway("stripe")}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    gateway === "stripe"
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-border bg-background text-foreground hover:bg-surface-muted"
                  }`}
                >
                  Stripe (Card)
                </button>
                <button
                  type="button"
                  onClick={() => setGateway("sslcommerz")}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                    gateway === "sslcommerz"
                      ? "border-accent bg-accent/10 text-accent"
                      : "border-border bg-background text-foreground hover:bg-surface-muted"
                  }`}
                >
                  SSLCommerz
                </button>
              </div>
            </div>

            <button
              type="button"
              disabled={paying}
              onClick={handleCheckout}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:bg-accent-hover disabled:opacity-60 transition-colors cursor-pointer"
            >
              {paying ? <Loader2 className="h-4 w-4 animate-spin" /> : <CreditCard className="h-4 w-4" />}
              {gateway === "sslcommerz" ? "Pay Securely with SSLCommerz" : "Pay Securely with Stripe"}
            </button>
            <p className="text-center text-xs text-muted-foreground">
              Instant private downloads unlock immediately after payment verification.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <PublicShell>
      <ProtectedRoute>
        <CheckoutContent />
      </ProtectedRoute>
    </PublicShell>
  );
}
