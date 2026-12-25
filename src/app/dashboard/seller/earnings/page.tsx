"use client";

import { useEffect, useState } from "react";
import { BadgeDollarSign, Percent, Wallet } from "lucide-react";
import { DashboardShell } from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

interface SellerStatsSummary {
  grossSales: number;
  platformCommission: number;
  netEarnings: number;
  totalSales: number;
}

interface SaleRow {
  orderId: string;
  purchaseDate: string;
  productName: string;
  grossSale: number;
  commission: number;
  netEarnings: number;
}

export default function SellerEarningsPage() {
  const [summary, setSummary] = useState<SellerStatsSummary | null>(null);
  const [history, setHistory] = useState<SaleRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      apiFetch<{ success: boolean; data: SellerStatsSummary }>("/api/stats/seller"),
      apiFetch<{ success: boolean; data: SaleRow[] }>("/api/orders/seller/sales"),
    ])
      .then(([sRes, hRes]) => {
        setSummary(sRes.data);
        setHistory(hRes.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      role="seller"
      title="Earnings & Commission"
      subtitle="90% creator net earnings and 10% platform fee calculated from verified orders."
    >
      <div className="space-y-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-2">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-semibold uppercase tracking-wider">Gross Sales</span>
              <Wallet className="h-4 w-4 text-accent" />
            </div>
            <p className="font-mono text-2xl font-bold">
              {formatPrice(summary?.grossSales ?? 0)}
            </p>
          </div>
          <div className="rounded-2xl border border-border bg-surface p-5 space-y-2">
            <div className="flex items-center justify-between text-muted-foreground">
              <span className="text-xs font-semibold uppercase tracking-wider">
                Platform Commission (10%)
              </span>
              <Percent className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="font-mono text-2xl font-bold text-muted-foreground">
              {formatPrice(summary?.platformCommission ?? 0)}
            </p>
          </div>
          <div className="rounded-2xl border border-success/30 bg-surface p-5 space-y-2">
            <div className="flex items-center justify-between text-success">
              <span className="text-xs font-semibold uppercase tracking-wider">
                Estimated Net Earnings (90%)
              </span>
              <BadgeDollarSign className="h-4 w-4" />
            </div>
            <p className="font-mono text-2xl font-bold text-success">
              {formatPrice(summary?.netEarnings ?? 0)}
            </p>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6 space-y-4">
          <h2 className="text-base font-semibold text-foreground">Verified Earnings History</h2>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading earnings history...</p>
          ) : history.length === 0 ? (
            <p className="text-sm text-muted-foreground">No verified earnings yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 pr-4">Product</th>
                    <th className="py-2.5 pr-4">Gross</th>
                    <th className="py-2.5 pr-4">Fee (10%)</th>
                    <th className="py-2.5">Net (90%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {history.map((item, idx) => (
                    <tr key={`${item.orderId}-${idx}`}>
                      <td className="py-3 pr-4 text-xs text-muted-foreground">
                        {new Date(item.purchaseDate).toLocaleDateString()}
                      </td>
                      <td className="py-3 pr-4 font-medium">{item.productName}</td>
                      <td className="py-3 pr-4 font-mono">{formatPrice(item.grossSale)}</td>
                      <td className="py-3 pr-4 font-mono text-muted-foreground">
                        -{formatPrice(item.commission)}
                      </td>
                      <td className="py-3 font-mono font-semibold text-success">
                        {formatPrice(item.netEarnings)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
