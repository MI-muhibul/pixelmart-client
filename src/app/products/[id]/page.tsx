"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  FileArchive,
  HardDrive,
  Loader2,
  Pencil,
  ShoppingBag,
  ShoppingCart,
  Star,
  Tag,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { PublicShell } from "@/components/PublicShell";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { Product, ReviewItem } from "@/types/marketplace";

interface SellerProfile {
  id: string;
  name: string;
  image?: string | null;
  bio?: string;
  isVerifiedSeller?: boolean;
}

interface ProductDetailPayload {
  product: Product;
  seller: SellerProfile;
  reviews: ReviewItem[];
}

export default function ProductDetailsPage() {
  const params = useParams<{ id: string }>();
  const productId = params?.id;
  const router = useRouter();
  const { user, isLoading: authLoading } = useAuth();
  const { addItem, hasItem } = useCart();

  const [data, setData] = useState<ProductDetailPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState<string>("");

  // Review state
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [submittingReview, setSubmittingReview] = useState(false);

  const loadProduct = useCallback(async () => {
    if (!productId) return;
    try {
      setLoading(true);
      const res = await apiFetch<{ success: boolean; data: ProductDetailPayload }>(
        `/api/products/${productId}`,
      );
      setData(res.data);
      setActiveImage(res.data.product.thumbnail);
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  function requireBuyerAuth(): boolean {
    if (authLoading) return false;
    if (!user) {
      toast.info("Please sign in to purchase digital products.");
      router.push(`/login?callbackUrl=${encodeURIComponent(`/products/${params.id}`)}`);
      return false;
    }
    return true;
  }

  function handleAddToCart() {
    if (!data || !requireBuyerAuth()) return;
    if (data.product.sellerId === user?.id) {
      toast.error("You cannot purchase your own product.");
      return;
    }
    const added = addItem(data.product);
    if (added) {
      toast.success("Added to cart.");
    } else {
      toast.info("This product is already in your cart.");
    }
  }

  function handleBuyNow() {
    if (!data || !requireBuyerAuth()) return;
    if (data.product.sellerId === user?.id) {
      toast.error("You cannot purchase your own product.");
      return;
    }
    addItem(data.product);
    router.push("/checkout");
  }

  async function handleReviewSubmit(e: FormEvent) {
    e.preventDefault();
    if (!data || !user) return;
    if (comment.trim().length < 5) {
      toast.error("Please write at least 5 characters for your review.");
      return;
    }

    try {
      setSubmittingReview(true);
      if (editingReviewId) {
        await apiFetch(`/api/reviews/${editingReviewId}`, {
          method: "PATCH",
          body: JSON.stringify({ rating, comment: comment.trim() }),
        });
        toast.success("Review updated.");
      } else {
        await apiFetch("/api/reviews", {
          method: "POST",
          body: JSON.stringify({
            productId: data.product._id,
            rating,
            comment: comment.trim(),
          }),
        });
        toast.success("Review submitted.");
      }
      setComment("");
      setRating(5);
      setEditingReviewId(null);
      await loadProduct();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save review.");
    } finally {
      setSubmittingReview(false);
    }
  }

  async function handleDeleteReview(reviewId: string) {
    try {
      await apiFetch(`/api/reviews/${reviewId}`, { method: "DELETE" });
      toast.success("Review deleted.");
      await loadProduct();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not delete review.");
    }
  }

  if (loading) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="h-96 animate-pulse rounded-2xl border border-border bg-surface-muted" />
        </div>
      </PublicShell>
    );
  }

  if (!data) {
    return (
      <PublicShell>
        <div className="mx-auto max-w-xl px-4 py-24 text-center">
          <h1 className="heading-display text-3xl text-foreground">Product unavailable</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            This product could not be found or is awaiting approval.
          </p>
          <Link
            href="/explore"
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Explore
          </Link>
        </div>
      </PublicShell>
    );
  }

  const { product, seller, reviews } = data;
  const gallery = [product.thumbnail, ...(product.previewImages || [])].filter(Boolean);
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price;
  const isOwnProduct = user?.id === product.sellerId;
  const myReview = user ? reviews.find((r) => r.buyerId === user.id) : undefined;
  const alreadyInCart = hasItem(product._id);

  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-14">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Explore Products
        </Link>

        {/* Main Product Section */}
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Gallery */}
          <div className="lg:col-span-7 space-y-4">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-surface-muted">
              <img
                src={activeImage || product.thumbnail}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>

            {gallery.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {gallery.map((img, idx) => (
                  <button
                    key={`${img}-${idx}`}
                    type="button"
                    onClick={() => setActiveImage(img)}
                    className={`aspect-[16/10] overflow-hidden rounded-xl border-2 transition-colors cursor-pointer ${
                      activeImage === img ? "border-accent" : "border-border"
                    }`}
                  >
                    <img src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info & Purchase Box */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <span className="inline-block rounded-md bg-surface-muted px-2.5 py-1 font-mono text-xs font-medium text-foreground">
                {product.category}
              </span>
              <h1 className="heading-display mt-3 text-3xl sm:text-4xl text-foreground">
                {product.name}
              </h1>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                {product.shortDescription}
              </p>
            </div>

            <div className="flex items-center justify-between border-y border-border py-4">
              <div className="flex items-baseline gap-2.5">
                {hasDiscount ? (
                  <>
                    <span className="font-mono text-3xl font-bold text-foreground">
                      {formatPrice(product.discountPrice!)}
                    </span>
                    <span className="font-mono text-base text-muted-foreground line-through">
                      {formatPrice(product.price)}
                    </span>
                  </>
                ) : (
                  <span className="font-mono text-3xl font-bold text-foreground">
                    {formatPrice(product.price)}
                  </span>
                )}
              </div>

              <div className="flex items-center gap-1.5 text-sm">
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                <span className="font-mono font-semibold text-foreground">
                  {Number(product.averageRating || 0).toFixed(1)}
                </span>
                <span className="text-muted-foreground">({product.reviewCount} reviews)</span>
              </div>
            </div>

            {/* Seller Card */}
            <div className="flex items-center gap-3.5 rounded-2xl border border-border bg-surface p-4">
              <img
                src={
                  seller.image ||
                  `https://ui-avatars.com/api/?name=${encodeURIComponent(seller.name)}&background=111315&color=FAF9F6`
                }
                alt={seller.name}
                className="h-11 w-11 rounded-full border border-border object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <Link
                    href={`/explore?sellerId=${encodeURIComponent(seller.id)}`}
                    className="truncate text-sm font-semibold text-foreground hover:text-accent"
                  >
                    {seller.name}
                  </Link>
                  {seller.isVerifiedSeller && (
                    <BadgeCheck className="h-4 w-4 shrink-0 text-success" aria-label="Verified Seller" />
                  )}
                </div>
                <p className="truncate text-xs text-muted-foreground">
                  {seller.bio || "Independent digital product creator"}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={handleBuyNow}
                disabled={authLoading}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-accent-foreground hover:bg-accent-hover disabled:opacity-60 transition-colors cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                Buy Now
              </button>
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={authLoading}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-border bg-surface px-5 py-3 text-sm font-semibold text-foreground hover:bg-surface-muted disabled:opacity-60 transition-colors cursor-pointer"
              >
                <ShoppingCart className="h-4 w-4" />
                {alreadyInCart ? "In Cart" : "Add to Cart"}
              </button>
            </div>

            {/* Technical Metadata */}
            <div className="grid grid-cols-2 gap-3 rounded-2xl border border-border bg-surface p-4 text-xs">
              <div className="flex items-center gap-2 text-muted-foreground">
                <FileArchive className="h-4 w-4 text-accent" />
                <span>
                  Format: <strong className="font-mono text-foreground">{product.fileType}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground">
                <HardDrive className="h-4 w-4 text-accent" />
                <span>
                  Size: <strong className="font-mono text-foreground">{product.fileSize}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-muted-foreground col-span-2">
                <Calendar className="h-4 w-4 text-accent" />
                <span>
                  Last Updated:{" "}
                  <strong className="font-mono text-foreground">
                    {new Date(product.updatedAt).toLocaleDateString()}
                  </strong>
                </span>
              </div>
            </div>

            {product.tags?.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                {product.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/explore?q=${encodeURIComponent(tag)}`}
                    className="rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-muted-foreground hover:border-accent hover:text-foreground"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Full Description */}
        <section className="rounded-2xl border border-border bg-surface p-6 sm:p-8">
          <h2 className="heading-display text-2xl text-foreground">Product Overview</h2>
          <p className="mt-4 whitespace-pre-line text-sm text-muted-foreground leading-relaxed">
            {product.fullDescription}
          </p>
        </section>

        {/* Verified Reviews */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-xs uppercase tracking-widest text-accent">
                Verified Purchasers
              </p>
              <h2 className="heading-display mt-1 text-3xl text-foreground">
                Customer Reviews ({reviews.length})
              </h2>
            </div>
          </div>

          {/* Review Form (Logged-in Buyers, non-self) */}
          {user && !isOwnProduct && (!myReview || editingReviewId) && (
            <form
              onSubmit={handleReviewSubmit}
              className="rounded-2xl border border-border bg-surface p-6 space-y-4"
            >
              <h3 className="text-sm font-semibold text-foreground">
                {editingReviewId ? "Update Your Review" : "Leave a Verified Review"}
              </h3>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-muted-foreground">Rating:</span>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="cursor-pointer"
                    aria-label={`Rate ${star} stars`}
                  >
                    <Star
                      className={`h-5 w-5 ${
                        star <= rating ? "fill-amber-400 text-amber-400" : "text-border"
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share how this digital asset worked in your project..."
                className="w-full rounded-lg border border-border bg-background p-3 text-sm text-foreground outline-none focus:border-accent"
              />
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground hover:bg-accent-hover disabled:opacity-60 cursor-pointer"
                >
                  {submittingReview && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingReviewId ? "Save Changes" : "Submit Review"}
                </button>
                {editingReviewId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingReviewId(null);
                      setComment("");
                      setRating(5);
                    }}
                    className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          )}

          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted-foreground">
              No verified reviews yet for this product.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {reviews.map((rev) => {
                const isMine = user?.id === rev.buyerId;
                return (
                  <div
                    key={rev._id}
                    className="rounded-2xl border border-border bg-surface p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-semibold text-foreground">{rev.buyerName}</p>
                        <p className="font-mono text-[11px] text-muted-foreground">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`h-3.5 w-3.5 ${
                              idx < rev.rating ? "fill-amber-400 text-amber-400" : "text-border"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground leading-relaxed">{rev.comment}</p>

                    {isMine && (
                      <div className="flex items-center gap-3 border-t border-border pt-3 text-xs">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingReviewId(rev._id);
                            setRating(rev.rating);
                            setComment(rev.comment);
                          }}
                          className="inline-flex items-center gap-1 font-medium text-foreground hover:text-accent cursor-pointer"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteReview(rev._id)}
                          className="inline-flex items-center gap-1 font-medium text-danger hover:underline cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </PublicShell>
  );
}
