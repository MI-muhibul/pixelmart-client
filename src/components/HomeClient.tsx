"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Code2,
  Download,
  FileCheck2,
  Layers,
  LayoutTemplate,
  Lock,
  Sparkles,
  Star,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { AiRecommender } from "@/components/AiRecommender";
import { ProductCard } from "@/components/ProductCard";
import { SearchBar } from "@/components/SearchBar";
import { apiFetch } from "@/lib/api";
import type { CreatorSummary, Product, ReviewItem } from "@/types/marketplace";

const ASSET_PREVIEWS = [
  {
    title: "UI Kits & Systems",
    meta: "Figma · Tokens · Auto-Layout",
    icon: Layers,
    badge: "Design",
  },
  {
    title: "Next.js Templates",
    meta: "App Router · Tailwind · TS",
    icon: LayoutTemplate,
    badge: "Web",
  },
  {
    title: "Source Code Kits",
    meta: "APIs · SaaS Starters · Scripts",
    icon: Code2,
    badge: "Code",
  },
  {
    title: "E-Books & Decks",
    meta: "PDF · Keynote · Pitch Kits",
    icon: BookOpen,
    badge: "Docs",
  },
];

const WHY_PILLARS = [
  {
    icon: Lock,
    title: "Verified & Secure Purchases",
    body: "Every checkout is validated server-side with Stripe before unlocking private asset downloads.",
  },
  {
    icon: Download,
    title: "Instant Private Downloads",
    body: "Digital packages are stored privately and delivered immediately to your Buyer Library after payment.",
  },
  {
    icon: Wallet,
    title: "Creator-First 90% Revenue",
    body: "Independent creators keep 90% of every sale with transparent gross, commission, and net reporting.",
  },
  {
    icon: FileCheck2,
    title: "Curated Quality Standards",
    body: "Admin review ensures clear file types, accurate sizes, working previews, and honest ratings.",
  },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    title: "Discover & Inspect",
    body: "Search by keyword, file format, price range, or rating across vetted digital products.",
  },
  {
    step: "02",
    title: "Checkout Securely",
    body: "Review Subtotal, Discounts, and Final Amount in your cart and pay safely via Stripe.",
  },
  {
    step: "03",
    title: "Download & Review",
    body: "Access your files anytime from My Purchases and leave a verified buyer review.",
  },
];

const sectionReveal = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.45, ease: "easeOut" as const },
};

export function HomeClient() {
  const [featured, setFeatured] = useState<Product[]>([]);
  const [trending, setTrending] = useState<Product[]>([]);
  const [creators, setCreators] = useState<CreatorSummary[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadHomeData() {
      try {
        const [featRes, trendRes, creatorRes, reviewRes] = await Promise.allSettled([
          apiFetch<{ success: boolean; data: Product[] }>("/api/products/featured"),
          apiFetch<{ success: boolean; data: Product[] }>("/api/products/trending"),
          apiFetch<{ success: boolean; data: CreatorSummary[] }>("/api/products/creators"),
          apiFetch<{ success: boolean; data: ReviewItem[] }>("/api/products/reviews/highlights"),
        ]);

        if (!active) return;
        if (featRes.status === "fulfilled") setFeatured(featRes.value.data);
        if (trendRes.status === "fulfilled") setTrending(trendRes.value.data);
        if (creatorRes.status === "fulfilled") setCreators(creatorRes.value.data);
        if (reviewRes.status === "fulfilled") setReviews(reviewRes.value.data);
      } finally {
        if (active) setLoading(false);
      }
    }
    void loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-20 pb-20">
      {/* Hero Section */}
      <section className="border-b border-border bg-surface">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-7 space-y-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-3.5 py-1 font-mono text-xs text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-accent" />
              Independent Digital Asset Foundry
            </span>

            <h1 className="heading-display text-5xl sm:text-6xl leading-[1.04] text-foreground">
              Production-ready digital craft, built by independent creators.
            </h1>

            <p className="max-w-xl text-base text-muted-foreground leading-relaxed">
              Discover vetted website templates, UI kits, source-code starters, graphics, and
              creative resources. Instant, secure downloads for every purchase.
            </p>

            <SearchBar className="max-w-xl" />

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/explore"
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover transition-colors"
              >
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/become-a-seller"
                className="inline-flex items-center rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
              >
                Become a Seller
              </Link>
            </div>
          </motion.div>

          {/* Visual Preview of Digital Asset Types */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="lg:col-span-5 grid grid-cols-2 gap-4"
          >
            {ASSET_PREVIEWS.map((asset) => {
              const Icon = asset.icon;
              return (
                <Link
                  key={asset.title}
                  href={`/explore?q=${encodeURIComponent(asset.badge)}`}
                  className="group rounded-2xl border border-border bg-background p-5 transition-all hover:-translate-y-1 hover:border-accent hover:shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-surface border border-border text-accent">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-md bg-surface-muted px-2 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
                      {asset.badge}
                    </span>
                  </div>
                  <h2 className="mt-4 text-sm font-semibold text-foreground group-hover:text-accent transition-colors">
                    {asset.title}
                  </h2>
                  <p className="mt-1 font-mono text-[11px] text-muted-foreground">{asset.meta}</p>
                </Link>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Featured Products (6) */}
      <motion.section {...sectionReveal} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-widest text-accent">Curated Picks</p>
            <h2 className="heading-display mt-1 text-3xl sm:text-4xl text-foreground">
              Featured Digital Products
            </h2>
          </div>
          <Link
            href="/explore"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-accent transition-colors"
          >
            View all catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={6} />
        ) : featured.length === 0 ? (
          <EmptyCatalogNotice />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </motion.section>

      {/* Trending Products */}
      <motion.section {...sectionReveal} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-accent">
              <TrendingUp className="h-3.5 w-3.5" />
              Most Downloaded
            </p>
            <h2 className="heading-display mt-1 text-3xl sm:text-4xl text-foreground">
              Trending Assets
            </h2>
          </div>
          <Link
            href="/explore?sort=popular"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground hover:text-accent transition-colors"
          >
            Explore best sellers
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <ProductGridSkeleton count={3} />
        ) : trending.length === 0 ? (
          <EmptyCatalogNotice />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {trending.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </motion.section>

      {/* AI Product Finder */}
      <motion.section {...sectionReveal} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <AiRecommender />
      </motion.section>

      {/* Featured Creators */}
      <motion.section {...sectionReveal} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="font-mono text-xs uppercase tracking-widest text-accent">Independent Studios</p>
          <h2 className="heading-display mt-1 text-3xl sm:text-4xl text-foreground">
            Featured Creators
          </h2>
        </div>

        {creators.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted-foreground">
            Creators will appear here once approved products are published.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {creators.map((creator) => (
              <div
                key={creator.id}
                className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-5 shadow-sm"
              >
                <img
                  src={
                    creator.image ||
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(creator.name)}&background=111315&color=FAF9F6`
                  }
                  alt={creator.name}
                  className="h-14 w-14 rounded-full border border-border object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h3 className="truncate text-base font-semibold text-foreground">
                      {creator.name}
                    </h3>
                    {creator.isVerifiedSeller && (
                      <BadgeCheck className="h-4 w-4 shrink-0 text-success" aria-label="Verified Seller" />
                    )}
                  </div>
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground">
                    {creator.publishedCount} published {creator.publishedCount === 1 ? "asset" : "assets"} ·{" "}
                    {creator.totalSales} sales
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.section>

      {/* Why Choose PixelMart */}
      <motion.section {...sectionReveal} className="border-y border-border bg-surface py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="font-mono text-xs uppercase tracking-widest text-accent">Built for Trust</p>
            <h2 className="heading-display mt-1 text-3xl sm:text-4xl text-foreground">
              Why choose PixelMart
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {WHY_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-border bg-background p-6"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10 text-accent">
                    <Icon className="h-5 w-5" />
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.body}</p>
                </div>
              );
            })}
          </div>
        </div>
      </motion.section>

      {/* Customer Reviews (4+) */}
      <motion.section {...sectionReveal} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="font-mono text-xs uppercase tracking-widest text-accent">Verified Feedback</p>
          <h2 className="heading-display mt-1 text-3xl sm:text-4xl text-foreground">
            Customer Reviews
          </h2>
        </div>

        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted-foreground">
            Verified buyer reviews will appear here as orders are completed.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {reviews.slice(0, 4).map((rev) => (
              <div
                key={rev._id}
                className="flex h-full flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-sm"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-3.5 w-3.5 ${
                          idx < rev.rating ? "fill-amber-400 text-amber-400" : "text-border"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-3 line-clamp-4 text-sm text-foreground leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                </div>

                <div className="mt-5 border-t border-border pt-3">
                  <p className="text-xs font-semibold text-foreground">{rev.buyerName}</p>
                  {rev.productName && (
                    <Link
                      href={`/products/${rev.productId}`}
                      className="mt-0.5 block truncate text-xs text-accent hover:underline"
                    >
                      {rev.productName}
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.section>

      {/* Extra Section 1: How It Works */}
      <motion.section {...sectionReveal} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <p className="font-mono text-xs uppercase tracking-widest text-accent">Simple Workflow</p>
          <h2 className="heading-display mt-1 text-3xl sm:text-4xl text-foreground">
            How PixelMart works
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => (
            <div
              key={item.step}
              className="rounded-2xl border border-border bg-surface p-6"
            >
              <span className="font-mono text-xs font-bold text-accent">{item.step}</span>
              <h3 className="mt-2 text-lg font-semibold text-foreground">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.body}</p>
            </div>
          ))}
        </div>
      </motion.section>

      {/* Extra Section 2: Become a Seller CTA */}
      <motion.section {...sectionReveal} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl border border-border bg-foreground px-8 py-12 text-background sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-widest text-accent">
              Creator Program
            </p>
            <h2 className="heading-display mt-2 text-3xl sm:text-4xl text-background">
              Turn your templates, code, and designs into recurring income.
            </h2>
            <p className="mt-2 text-sm text-background/75">
              Apply in minutes, keep 90% of every verified sale, and track earnings in real time.
            </p>
          </div>
          <Link
            href="/become-a-seller"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-accent-foreground hover:bg-accent-hover transition-colors"
          >
            Start Selling
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </motion.section>
    </div>
  );
}

function ProductGridSkeleton({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="h-80 animate-pulse rounded-2xl border border-border bg-surface-muted"
        />
      ))}
    </div>
  );
}

function EmptyCatalogNotice() {
  return (
    <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted-foreground">
      No approved products available yet. Seed the database or approve products from the Admin
      Dashboard.
    </div>
  );
}
