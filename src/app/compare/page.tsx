"use client";

import Link from "next/link";
import { Scale, Trash2 } from "lucide-react";
import { PublicShell } from "@/components/PublicShell";
import { useCompare } from "@/context/CompareContext";
import { formatPrice } from "@/lib/utils";

export default function ComparePage() {
  const { compareItems, removeCompare, clearCompare } = useCompare();

  return (
    <PublicShell>
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-border pb-6">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-accent">Side by Side</p>
            <h1 className="heading-display mt-1 text-4xl text-foreground">Product Comparison</h1>
          </div>
          {compareItems.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="rounded-lg border border-border px-4 py-2 text-xs font-semibold hover:bg-surface-muted cursor-pointer"
            >
              Clear All
            </button>
          )}
        </div>

        {compareItems.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface p-12 text-center space-y-4">
            <Scale className="mx-auto h-8 w-8 text-muted-foreground" />
            <h2 className="heading-display text-2xl text-foreground">
              No products selected to compare
            </h2>
            <p className="text-sm text-muted-foreground">
              Click the scale icon on up to 3 product cards to compare them side by side.
            </p>
            <Link
              href="/explore"
              className="inline-block rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground"
            >
              Explore Products
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-border bg-surface">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border bg-background">
                  <th className="p-4 text-xs uppercase text-muted-foreground w-44">Feature</th>
                  {compareItems.map((item) => (
                    <th key={item._id} className="p-4 min-w-[220px] align-top">
                      <div className="space-y-3">
                        <img
                          src={item.thumbnail}
                          alt={item.name}
                          className="aspect-[16/10] w-full rounded-xl object-cover border border-border"
                        />
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            href={`/products/${item._id}`}
                            className="font-semibold text-foreground hover:text-accent"
                          >
                            {item.name}
                          </Link>
                          <button
                            type="button"
                            onClick={() => removeCompare(item._id)}
                            className="text-muted-foreground hover:text-danger cursor-pointer"
                            aria-label="Remove"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Price</td>
                  {compareItems.map((item) => (
                    <td key={item._id} className="p-4 font-mono font-bold">
                      {item.discountPrice && item.discountPrice < item.price
                        ? `${formatPrice(item.discountPrice)} (was ${formatPrice(item.price)})`
                        : formatPrice(item.price)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Category</td>
                  {compareItems.map((item) => (
                    <td key={item._id} className="p-4">{item.category}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-muted-foreground">File Type</td>
                  {compareItems.map((item) => (
                    <td key={item._id} className="p-4 font-mono">{item.fileType}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-muted-foreground">File Size</td>
                  {compareItems.map((item) => (
                    <td key={item._id} className="p-4 font-mono">{item.fileSize}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Rating</td>
                  {compareItems.map((item) => (
                    <td key={item._id} className="p-4 font-mono">
                      {Number(item.averageRating || 0).toFixed(1)}★ ({item.reviewCount})
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Total Sales</td>
                  {compareItems.map((item) => (
                    <td key={item._id} className="p-4 font-mono">{item.totalSales}</td>
                  ))}
                </tr>
                <tr>
                  <td className="p-4 font-medium text-muted-foreground">Action</td>
                  {compareItems.map((item) => (
                    <td key={item._id} className="p-4">
                      <Link
                        href={`/products/${item._id}`}
                        className="inline-block rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground"
                      >
                        View Details
                      </Link>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PublicShell>
  );
}
