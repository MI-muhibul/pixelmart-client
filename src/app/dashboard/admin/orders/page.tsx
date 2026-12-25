"use client";

import { useCallback, useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { Pagination } from "@/components/Pagination";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { PaginationMeta } from "@/types/marketplace";

interface AdminOrderRow {
  _id: string;
  buyerName: string;
  buyerEmail: string;
  items: Array<{ productName: string }>;
  totalAmount: number;
  paymentStatus: string;
  status: string;
  createdAt: string;
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ total: 0, page: 1, totalPages: 1, limit: 10 });
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadOrders = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (q.trim()) params.set("q", q.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);

      const res = await apiFetch<{ success: boolean; data: AdminOrderRow[]; meta: PaginationMeta }>(
        `/api/admin/orders?${params.toString()}`,
      );
      setOrders(res.data);
      setMeta(res.meta);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  }, [page, q, statusFilter]);

  useEffect(() => {
    void loadOrders();
  }, [loadOrders]);

  return (
    <DashboardShell
      role="admin"
      title="Order Management"
      subtitle="Audit marketplace orders by Order ID, buyer email, and fulfillment status."
    >
      <div className="mb-5 flex flex-wrap gap-3">
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search Order ID or Buyer Email..."
          className="w-full sm:w-80 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm outline-none focus:border-accent"
        />
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="rounded-lg border border-border bg-surface px-3.5 py-2 text-sm outline-none focus:border-accent"
        >
          <option value="all">All Statuses</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
        </select>
      </div>

      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-muted-foreground">Loading orders...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Products</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Order Status</th>
                  <th className="px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-background/60">
                    <td className="px-4 py-3 font-mono text-xs" title={order._id}>
                      {order._id.slice(-8)}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{order.buyerName}</p>
                      <p className="text-xs text-muted-foreground">{order.buyerEmail}</p>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {order.items.map((i) => i.productName).join(", ")}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold">
                      {formatPrice(order.totalAmount)}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs uppercase">
                      {order.paymentStatus}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs uppercase">{order.status}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-6">
        <Pagination
          page={meta.page}
          totalPages={meta.totalPages}
          total={meta.total}
          limit={meta.limit}
          onPageChange={setPage}
        />
      </div>
    </DashboardShell>
  );
}
