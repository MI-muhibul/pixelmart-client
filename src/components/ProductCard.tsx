"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowUpRight, Star } from "lucide-react";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types/marketplace";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const hasDiscount =
    product.discountPrice !== null &&
    product.discountPrice !== undefined &&
    product.discountPrice < product.price;

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-sm transition-shadow hover:shadow-md"
    >
      <Link
        href={`/products/${product._id}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-surface-muted"
      >
        <img
          src={product.thumbnail}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 rounded-md bg-background/90 px-2.5 py-1 font-mono text-[11px] font-medium text-foreground backdrop-blur-sm">
          {product.category}
        </span>
        {hasDiscount && (
          <span className="absolute right-3 top-3 rounded-md bg-accent px-2 py-0.5 font-mono text-[11px] font-semibold text-accent-foreground">
            SALE
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="truncate font-medium">by {product.sellerName}</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-foreground">
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            {Number(product.averageRating || 0).toFixed(1)}
          </span>
        </div>

        <Link href={`/products/${product._id}`} className="mt-2 block">
          <h3 className="line-clamp-2 text-base font-semibold leading-snug text-foreground group-hover:text-accent transition-colors">
            {product.name}
          </h3>
        </Link>

        <div className="mt-auto flex items-center justify-between gap-3 border-t border-border pt-4 mt-4">
          <div className="flex items-baseline gap-2">
            {hasDiscount ? (
              <>
                <span className="font-mono text-base font-bold text-foreground">
                  {formatPrice(product.discountPrice!)}
                </span>
                <span className="font-mono text-xs text-muted-foreground line-through">
                  {formatPrice(product.price)}
                </span>
              </>
            ) : (
              <span className="font-mono text-base font-bold text-foreground">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <Link
            href={`/products/${product._id}`}
            className="inline-flex items-center gap-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:border-accent hover:bg-accent hover:text-accent-foreground transition-colors"
          >
            View Details
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
