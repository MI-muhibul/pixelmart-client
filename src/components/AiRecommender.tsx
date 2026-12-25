"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle, Loader2, Sparkles } from "lucide-react";
import { ProductCard } from "@/components/ProductCard";
import { apiFetch } from "@/lib/api";
import type { Product } from "@/types/marketplace";

interface RecommendationItem {
  product: Product;
  reason: string;
}

const EXAMPLE_QUERIES = [
  "Next.js SaaS dashboard template under $60",
  "Clean Figma UI kit for fintech mobile app",
  "Developer portfolio or landing page starter",
];

export function AiRecommender() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);

  async function runRecommendation(promptText: string) {
    const trimmed = promptText.trim();
    if (trimmed.length < 3) {
      setError("Please enter at least 3 characters describing what you need.");
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const res = await apiFetch<{
        success: boolean;
        data: { summary: string; recommendations: RecommendationItem[] };
      }>("/api/ai/recommend", {
        method: "POST",
        body: JSON.stringify({ query: trimmed }),
      });

      setSummary(res.data.summary);
      setRecommendations(res.data.recommendations);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "AI recommender is temporarily unavailable. Please try again.",
      );
      setRecommendations([]);
      setSummary(null);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void runRecommendation(query);
  }

  return (
    <section className="rounded-3xl border border-border bg-surface p-6 sm:p-8 shadow-sm space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-accent">
            <Sparkles className="h-3.5 w-3.5" />
            AI Discovery Assistant
          </span>
          <h2 className="heading-display mt-1 text-2xl sm:text-3xl text-foreground">
            Describe your project, get tailored asset picks
          </h2>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="e.g. Modern Next.js e-commerce starter with Tailwind and dark mode..."
          className="flex-1 rounded-xl border border-border bg-background px-4 py-2.5 text-sm text-foreground outline-none focus:border-accent"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-foreground px-5 py-2.5 text-sm font-semibold text-background hover:bg-accent disabled:opacity-60 transition-colors cursor-pointer"
        >
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4 text-accent" />
          )}
          Ask AI Finder
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">Try:</span>
        {EXAMPLE_QUERIES.map((example) => (
          <button
            key={example}
            type="button"
            onClick={() => {
              setQuery(example);
              void runRecommendation(example);
            }}
            className="rounded-full border border-border bg-background px-3 py-1 text-xs text-muted-foreground hover:border-accent hover:text-foreground transition-colors cursor-pointer"
          >
            {example}
          </button>
        ))}
      </div>

      {loading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-64 animate-pulse rounded-2xl bg-surface-muted" />
          ))}
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-danger/30 bg-danger/5 p-4 text-sm text-danger">
          <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
          <p>{error}</p>
        </div>
      )}

      {!loading && summary && (
        <div className="space-y-4">
          <p className="rounded-xl border border-border bg-background px-4 py-3 text-sm text-foreground">
            {summary}
          </p>
          {recommendations.length > 0 && (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recommendations.map((item) => (
                <div key={item.product._id} className="flex flex-col gap-2">
                  <ProductCard product={item.product} />
                  <p className="rounded-lg bg-background px-3 py-2 text-xs text-muted-foreground border border-border">
                    <strong className="text-foreground">Why it fits:</strong> {item.reason}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
