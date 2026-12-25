"use client";

import { useCallback, useEffect, useState } from "react";
import { DashboardShell } from "@/components/DashboardShell";
import { Pagination } from "@/components/Pagination";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { PaginationMeta } from "@/types/marketplace";

interface AdminPaymentRow {
  _id: string;
  transactionId: string;
  orderId: string;
  buyerEmail: string;
  gateway: string;
  amount: number;
  status: string;
  validatedAt?: string;
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<AdminPaymentRow[]>([]);
  const [meta, setMeta] = useState<PaginationMeta>({ total: 0, page: 1, totalPages: 1, limit: 10 });
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const loadPayments = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (q.trim()) params.set("q", q.trim());
      if (statusFilter !== "all") params.set("status", statusFilter);

      const res = await apiFetch<{
        success: boolean;
        data: AdminPaymentRow[];
        meta: PaginationMeta;
      }>(`/api/admin/payments?${params.toString()}`);
      setPayments(res.data);
      setMeta(res.meta);
    } catch {
      setPayments([]);
    } finally {
      setLoading(false);
    }
  }, [page, q, statusFilter]);

  useEffect(() => {
    void loadPayments();
  }, [loadPayments]);

  return (
    <DashboardShell
      role="admin"
      title="Payment Management"
      subtitle="Audit verified gateway transactions without exposing sensitive payment credentials."
    >
      <div className="mb-5 flex flex-wrap gap-3">
        <input
          type="search"
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setPage(1);
          }}
          placeholder="Search Transaction ID..."
          className="w-full sm:w-72 rounded-lg border border-border bg-surface px-3.5 py-2 text-sm outline-none focus:border-accent"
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
          <option value="paid">Paid</option>
          <option value="failed">Failed</option>
        </select>
      </div>

      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-muted-foreground">Loading payments...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Buyer</th>
                  <th className="px-4 py-3">Gateway</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Validated Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payments.map((pay) => (
                  <tr key={pay._id} className="hover:bg-background/60">
                    <td className="px-4 py-3 font-mono text-xs">{pay.transactionId}</td>
                    <td className="px-4 py-3 font-mono text-xs">
                      {String(pay.orderId).slice(-8)}
                    </td>
                    <td className="px-4 py-3 text-xs">{pay.buyerEmail}</td>
                    <td className="px-4 py-3 font-mono text-xs uppercase">{pay.gateway}</td>
                    <td className="px-4 py-3 font-mono font-semibold">
                      {formatPrice(pay.amount)}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded bg-success/10 px-2 py-0.5 font-mono text-[11px] uppercase text-success">
                        {pay.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {pay.validatedAt ? new Date(pay.validatedAt).toLocaleDateString() : "—"}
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
