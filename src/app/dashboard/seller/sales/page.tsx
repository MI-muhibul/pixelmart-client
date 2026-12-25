"use client";

import { useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

interface SaleRow {
  _id: string;
  orderId: string;
  purchaseDate: string;
  productName: string;
  quantity: number;
  grossSale: number;
  commission: number;
  netEarnings: number;
}

export default function SellerSalesPage() {
  const [sales, setSales] = useState<SaleRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch<{ success: boolean; data: SaleRow[] }>("/api/orders/seller/sales")
      .then((res) => setSales(res.data))
      .catch(() => setSales([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell
      role="seller"
      title="Sales History"
      subtitle="Verified paid order items associated with your digital products."
    >
      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-muted-foreground">Loading sales...</div>
        ) : sales.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            No verified paid sales recorded yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Purchase Date</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Gross Sale</th>
                  <th className="px-4 py-3">Commission (10%)</th>
                  <th className="px-4 py-3">Net Earnings (90%)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {sales.map((row, idx) => (
                  <tr key={`${row.orderId}-${idx}`} className="hover:bg-background/60">
                    <td className="px-4 py-3 font-mono text-xs">{String(row.orderId).slice(-8)}</td>
                    <td className="px-4 py-3 font-medium">{row.productName}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(row.purchaseDate).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 font-mono">{row.quantity}</td>
                    <td className="px-4 py-3 font-mono">{formatPrice(row.grossSale)}</td>
                    <td className="px-4 py-3 font-mono text-muted-foreground">
                      -{formatPrice(row.commission)}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-success">
                      {formatPrice(row.netEarnings)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
