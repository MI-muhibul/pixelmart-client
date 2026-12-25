"use client";

import { useEffect, useState } from "react";
import {
  BadgeDollarSign,
  ClipboardList,
  Clock,
  Package,
  ShoppingBag,
  Store,
  Users,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DashboardShell } from "@/components/DashboardShell";
import { useAuth } from "@/context/AuthContext";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

interface AdminStats {
  totalUsers: number;
  totalSellers: number;
  totalBuyers: number;
  totalProducts: number;
  pendingApprovals: number;
  totalOrders: number;
  verifiedGrossRevenue: number;
  monthlyRevenue: Array<{ month: string; orders: number; revenue: number }>;
  userRegistrations: Array<{ month: string; users: number }>;
  categoryDistribution: Array<{ category: string; count: number }>;
}

const PIE_COLORS = ["#E04F26", "#111315", "#0F8A5F", "#5A5D62", "#D97706", "#2563EB"];

export default function AdminOverviewPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.role !== "admin") return;
    apiFetch<{ success: boolean; data: AdminStats }>("/api/stats/admin")
      .then((res) => setStats(res.data))
      .catch(() => setStats(null))
      .finally(() => setLoading(false));
  }, [user?.role]);

  const kpis = [
    { label: "Total Users", value: stats?.totalUsers ?? 0, icon: Users },
    { label: "Sellers", value: stats?.totalSellers ?? 0, icon: Store },
    { label: "Buyers", value: stats?.totalBuyers ?? 0, icon: ShoppingBag },
    { label: "Total Products", value: stats?.totalProducts ?? 0, icon: Package },
    { label: "Pending Approvals", value: stats?.pendingApprovals ?? 0, icon: Clock },
    { label: "Total Orders", value: stats?.totalOrders ?? 0, icon: ClipboardList },
    {
      label: "Verified Revenue",
      value: formatPrice(stats?.verifiedGrossRevenue ?? 0),
      icon: BadgeDollarSign,
    },
  ];

  return (
    <DashboardShell
      role="admin"
      title="Admin Overview"
      subtitle="Platform-wide users, catalog approvals, revenue, and category analytics."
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

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Monthly Revenue */}
            <div className="rounded-2xl border border-border bg-surface p-6">
              <h2 className="text-sm font-semibold text-foreground mb-4">
                Monthly Verified Revenue ($)
              </h2>
              {stats?.monthlyRevenue?.length ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.monthlyRevenue}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E4DF" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="revenue" fill="#E04F26" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center text-xs text-muted-foreground">
                  No verified revenue data yet.
                </div>
              )}
            </div>

            {/* User Registrations */}
            <div className="rounded-2xl border border-border bg-surface p-6">
              <h2 className="text-sm font-semibold text-foreground mb-4">
                Monthly User Registrations
              </h2>
              {stats?.userRegistrations?.length ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.userRegistrations}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#E5E4DF" />
                      <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Bar dataKey="users" fill="#111315" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center text-xs text-muted-foreground">
                  No registration history yet.
                </div>
              )}
            </div>

            {/* Category Distribution */}
            <div className="rounded-2xl border border-border bg-surface p-6">
              <h2 className="text-sm font-semibold text-foreground mb-4">
                Product Category Distribution
              </h2>
              {stats?.categoryDistribution?.length ? (
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.categoryDistribution}
                        dataKey="count"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        label
                      >
                        {stats.categoryDistribution.map((_, idx) => (
                          <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex h-64 items-center justify-center text-xs text-muted-foreground">
                  No products in catalog yet.
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
