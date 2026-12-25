"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, MessageSquare, ShoppingBag, Wallet } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

interface BuyerStats {
  totalPurchases: number;
  totalAmountSpent: number;
  downloadableProducts: number;
  totalReviews: number;
  recentPurchases: Array<{
    _id: string;
    totalAmount: number;
    createdAt: string;
    items: Array<{ productId: string; productName: string }>;
  }>;
  recentDownloads: Array<{
    _id: string;
    lastDownloadedAt: string;
    items: Array<{ productId: string; productName: string }>;
  }>;
}

export default function BuyerOverviewPage() {
  const [stats, setStats] = useState<BuyerStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: BuyerStats }>("/api/stats/buyer")
      .then((res) => setStats(res.data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, []);

  const kpis = [
    { label: "Total Purchases", value: stats?.totalPurchases ?? 0, icon: ShoppingBag },
    {
      label: "Total Spent",
      value: formatPrice(stats?.totalAmountSpent ?? 0),
      icon: Wallet,
    },
    { label: "Downloadable Assets", value: stats?.downloadableProducts ?? 0, icon: Download },
    { label: "Reviews Written", value: stats?.totalReviews ?? 0, icon: MessageSquare },
  ];

  return (
    <DashboardShell
      role="buyer"
      title="Buyer Overview"
      subtitle="Your purchases, downloadable assets, and review activity."
    >
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-surface-muted" />
          ))}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((kpi) => {
              const Icon = kpi.icon;
              return (
                <div
                  key={kpi.label}
                  className="rounded-2xl border border-border bg-surface p-5 space-y-2"
                >
                  <div className="flex items-center justify-between text-muted-foreground">
                    <span className="text-xs font-semibold uppercase tracking-wider">
                      {kpi.label}
                    </span>
                    <Icon className="h-4 w-4 text-accent" />
                  </div>
                  <p className="font-mono text-2xl font-bold text-foreground">{kpi.value}</p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-foreground">Recent Purchases</h2>
                <Link
                  href="/dashboard/buyer/purchases"
                  className="text-xs font-semibold text-accent hover:underline"
                >
                  View all
                </Link>
              </div>
              {stats?.recentPurchases?.length ? (
                <ul className="divide-y divide-border text-sm">
                  {stats.recentPurchases.map((order) => (
                    <li key={order._id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {order.items.map((i) => i.productName).join(", ")}
                        </p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <span className="font-mono font-semibold text-foreground">
                        {formatPrice(order.totalAmount)}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No purchases yet.</p>
              )}
            </div>

            <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
              <h2 className="text-base font-semibold text-foreground">
                Recently Accessed Downloads
              </h2>
              {stats?.recentDownloads?.length ? (
                <ul className="divide-y divide-border text-sm">
                  {stats.recentDownloads.map((order) => (
                    <li key={order._id} className="py-3 flex items-center justify-between gap-3">
                      <p className="truncate font-medium text-foreground">
                        {order.items.map((i) => i.productName).join(", ")}
                      </p>
                      <span className="font-mono text-xs text-muted-foreground">
                        {new Date(order.lastDownloadedAt).toLocaleDateString()}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No downloads recorded yet. Visit My Purchases to download your assets.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
