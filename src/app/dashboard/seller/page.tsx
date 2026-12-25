"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeDollarSign,
  CheckCircle2,
  Clock,
  Package,
  Star,
  TrendingUp,
  XCircle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardShell } from "@/components/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { Product } from "@/types/marketplace";

interface SellerStats {
  totalProducts: number;
  approvedProducts: number;
  pendingProducts: number;
  rejectedProducts: number;
  averageRating: number;
  totalSales: number;
  grossSales: number;
  platformCommission: number;
  netEarnings: number;
  monthlyStats: Array<{ month: string; sales: number; gross: number; net: number }>;
  bestSellingProducts: Product[];
}

export default function SellerOverviewPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<SellerStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== "seller") return;
    apiFetch<{ success: boolean; data: SellerStats }>("/api/stats/seller")
      .then((res) => setStats(res.data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, [user?.role]);

  const kpis = [
    { label: "Total Products", value: stats?.totalProducts ?? 0, icon: Package },
    { label: "Approved", value: stats?.approvedProducts ?? 0, icon: CheckCircle2 },
    { label: "Pending", value: stats?.pendingProducts ?? 0, icon: Clock },
    { label: "Rejected", value: stats?.rejectedProducts ?? 0, icon: XCircle },
    { label: "Total Sales", value: stats?.totalSales ?? 0, icon: TrendingUp },
    { label: "Net Earnings (90%)", value: formatPrice(stats?.netEarnings ?? 0), icon: BadgeDollarSign },
    {
      label: "Avg Rating",
      value: `${Number(stats?.averageRating ?? 0).toFixed(1)}★`,
      icon: Star,
    },
  ];

  return (
    <DashboardShell
      role="seller"
      title="Seller Overview"
      subtitle="Live product approval status, monthly earnings, and top-performing assets."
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

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-2xl border border-border bg-surface p-6">
              <h2 className="text-base font-semibold text-foreground mb-4">
                Monthly Gross Sales &amp; Net Earnings
              </h2>
              {stats?.monthlyStats?.length ? (
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={stats.monthlyStats}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E4DF" />
                      <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Area
                        type="monotone"
                        dataKey="gross"
                        name="Gross ($)"
                        stroke="#111315"
                        fill="#111315"
                        fillOpacity={0.12}
                      />
                      <Area
                        type="monotone"
                        dataKey="net"
                        name="Net ($)"
                        stroke="#E04F26"
                        fill="#E04F26"
                        fillOpacity={0.2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-72 items-center justify-center text-sm text-muted-foreground">
                  No verified paid sales data yet.
                </div>
              )}
            </div>

            <div className="lg:col-span-5 rounded-2xl border border-border bg-surface p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-semibold text-foreground">Best-Selling Products</h2>
                <Link
                  href="/dashboard/seller/products"
                  className="text-xs font-semibold text-accent hover:underline"
                >
                  Manage all
                </Link>
              </div>
              {stats?.bestSellingProducts?.length ? (
                <ul className="divide-y divide-border text-sm">
                  {stats.bestSellingProducts.map((prod) => (
                    <li key={prod._id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">{prod.name}</p>
                        <p className="font-mono text-xs text-muted-foreground">
                          {prod.totalSales} sales · {formatPrice(prod.price)}
                        </p>
                      </div>
                      <span className="rounded bg-surface-muted px-2 py-0.5 font-mono text-[11px] uppercase">
                        {prod.status}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground">No products published yet.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
