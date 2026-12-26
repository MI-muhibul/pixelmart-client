"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, PackageSearch, RotateCcw, X } from "lucide-react";
import { AiRecommender } from "@/components/AiRecommender";
import { Pagination } from "@/components/Pagination";
import { ProductCard } from "@/components/ProductCard";
import { PublicShell } from "@/components/PublicShell";
import { SearchBar } from "@/components/SearchBar";
import { apiFetch } from "@/lib/api";
import type { Category, PaginationMeta, Product } from "@/types/marketplace";

const FILE_TYPES = ["ZIP", "FIG", "PDF", "PSD", "PPTX", "HTML", "JSON"];
const RATINGS = [
  { label: "All ratings", value: "" },
  { label: "4★ & up", value: "4" },
  { label: "3★ & up", value: "3" },
  { label: "2★ & up", value: "2" },
];

function ExploreContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const q = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";
  const minPrice = searchParams.get("minPrice") ?? "";
  const maxPrice = searchParams.get("maxPrice") ?? "";
  const rating = searchParams.get("rating") ?? "";
  const fileType = searchParams.get("fileType") ?? "";
  const sellerId = searchParams.get("sellerId") ?? "";
  const sort = searchParams.get("sort") ?? "recent";
  const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
  const limit = Math.min(50, Math.max(1, Number(searchParams.get("limit") ?? "20") || 20));

  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    totalPages: 1,
    limit: 20,
  });
  const [loading, setLoading] = useState(true);

  const updateParams = useCallback(
    (updates: Record<string, string | number | null>) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (value === null || value === "") {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      }
      if (!("page" in updates)) {
        next.set("page", "1");
      }
      const qs = next.toString();
      router.replace(qs ? `/explore?${qs}` : "/explore");
    },
    [router, searchParams],
  );

  useEffect(() => {
    let active = true;
    apiFetch<{ success: boolean; data: Category[] }>("/api/categories")
      .then((res) => {
        if (active) setCategories(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (minPrice) params.set("minPrice", minPrice);
    if (maxPrice) params.set("maxPrice", maxPrice);
    if (rating) params.set("rating", rating);
    if (fileType) params.set("fileType", fileType);
    if (sellerId) params.set("sellerId", sellerId);
    if (sort) params.set("sort", sort);
    params.set("page", String(page));
    params.set("limit", String(limit));

    apiFetch<{ success: boolean; data: Product[]; meta: PaginationMeta }>(
      `/api/products?${params.toString()}`,
    )
      .then((res) => {
        if (!active) return;
        setProducts(res.data);
        setMeta(res.meta);
      })
      .catch(() => {
        if (!active) return;
        setProducts([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, category, minPrice, maxPrice, rating, fileType, sellerId, sort, page, limit]);

  function resetAll() {
    router.replace("/explore");
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-6 border-b border-border pb-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-widest text-accent">Catalog</p>
          <h1 className="heading-display mt-1 text-4xl sm:text-5xl text-foreground">
            Explore Digital Products
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Filter by category, price range, rating, or file format.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:w-[540px]">
          <SearchBar
            key={q}
            defaultValue={q}
            onSearch={(nextQ) => updateParams({ q: nextQ || null })}
            className="flex-1"
          />
          <select
            aria-label="Sort products"
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="h-11 rounded-xl border border-border bg-surface px-3.5 text-sm font-medium text-foreground outline-none focus:border-accent cursor-pointer"
          >
            <option value="recent">Recently Added</option>
            <option value="popular">Best Selling</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
          <select
            aria-label="Products per page"
            value={String(limit)}
            onChange={(e) => updateParams({ limit: e.target.value })}
            className="h-11 rounded-xl border border-border bg-surface px-3 text-sm font-medium text-foreground outline-none focus:border-accent cursor-pointer"
          >
            <option value="20">20 / page</option>
            <option value="12">12 / page</option>
            <option value="40">40 / page</option>
          </select>
        </div>
      </div>

      <div className="mt-6">
        <AiRecommender />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Filters Sidebar */}
        <aside className="lg:col-span-3 space-y-6 rounded-2xl border border-border bg-surface p-5 h-fit">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
              <Filter className="h-4 w-4 text-accent" />
              Filters
            </span>
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-accent cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          </div>

          <div>
            <label htmlFor="filter-category" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Category
            </label>
            <select
              id="filter-category"
              value={category}
              onChange={(e) => updateParams({ category: e.target.value || null })}
              className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Price Range (USD)
            </span>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <input
                type="number"
                min={0}
                placeholder="Min"
                value={minPrice}
                onChange={(e) => updateParams({ minPrice: e.target.value || null })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
              />
              <input
                type="number"
                min={0}
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => updateParams({ maxPrice: e.target.value || null })}
                className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label htmlFor="filter-rating" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Minimum Rating
            </label>
            <select
              id="filter-rating"
              value={rating}
              onChange={(e) => updateParams({ rating: e.target.value || null })}
              className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
            >
              {RATINGS.map((r) => (
                <option key={r.label} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="filter-filetype" className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              File Type
            </label>
            <select
              id="filter-filetype"
              value={fileType}
              onChange={(e) => updateParams({ fileType: e.target.value || null })}
              className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-none focus:border-accent"
            >
              <option value="">All File Types</option>
              {FILE_TYPES.map((ft) => (
                <option key={ft} value={ft}>
                  {ft}
                </option>
              ))}
            </select>
          </div>
        </aside>

        {/* Results Grid */}
        <div className="lg:col-span-9 space-y-8">
          {sellerId && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-accent/30 bg-accent/5 px-4 py-2.5 text-sm">
              <span className="font-medium text-foreground">
                {products[0]?.sellerName ? `Creator: ${products[0].sellerName}` : "Filtered by Creator"}
              </span>
              <button
                type="button"
                onClick={() => updateParams({ sellerId: null })}
                aria-label="Clear creator filter"
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-muted-foreground hover:bg-surface hover:text-foreground transition-colors cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
                Clear
              </button>
            </div>
          )}
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div
                  key={idx}
                  className="h-80 animate-pulse rounded-2xl border border-border bg-surface-muted"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-border bg-surface p-12 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-muted-foreground">
                <PackageSearch className="h-6 w-6" />
              </div>
              <h2 className="heading-display text-2xl text-foreground">No matching products found</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Try adjusting your search keywords, price bounds, or active filters.
              </p>
              <button
                type="button"
                onClick={resetAll}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-accent-foreground hover:bg-accent-hover transition-colors cursor-pointer"
              >
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id} product={product} />
                ))}
              </div>

              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                total={meta.total}
                limit={meta.limit}
                onPageChange={(nextPage) => updateParams({ page: nextPage })}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ExplorePage() {
  return (
    <PublicShell>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-muted-foreground">
            Loading catalog...
          </div>
        }
      >
        <ExploreContent />
      </Suspense>
    </PublicShell>
  );
}
