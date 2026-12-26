"use client";

import { useEffect, useState } from "react";
import { Bell, Download, Eye, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell } from "@/components/DashboardShell";
import { apiFetch, getStoredAuthToken } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

interface OrderItem {
  productId: string;
  productName: string;
  unitPrice: number;
  fileType: string;
  fileSize: string;
  productUpdate?: {
    note: string;
    updatedAt: string;
  };
}

interface OrderRecord {
  _id: string;
  items: OrderItem[];
  totalAmount: number;
  paymentStatus: string;
  status: string;
  transactionId?: string | null;
  createdAt: string;
}

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000";

export default function BuyerPurchasesPage() {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    apiFetch<{ success: boolean; data: OrderRecord[] }>("/api/orders/mine")
      .then((res) => setOrders(res.data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  async function handleDownload(orderId: string, productId: string, productName: string) {
    try {
      toast.info("Preparing your secure download...");
      const headers = new Headers();
      const token = getStoredAuthToken();
      if (token) headers.set("Authorization", `Bearer ${token}`);

      const res = await fetch(`${API_BASE}/api/orders/${orderId}/download/${productId}`, {
        headers,
        credentials: "include",
      });
      if (!res.ok) {
        throw new Error(`Download failed (${res.status})`);
      }

      const blob = await res.blob();
      const disposition = res.headers.get("content-disposition") ?? "";
      const match = /filename="?([^"]+)"?/i.exec(disposition);
      const filename =
        match?.[1] ??
        `${productName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-asset`;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      toast.success("Download started.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not download asset.");
    }
  }

  return (
    <DashboardShell
      role="buyer"
      title="My Purchases"
      subtitle="View order details and download your purchased digital products."
    >
      <div className="rounded-2xl border border-border bg-surface overflow-hidden">
        {loading ? (
          <div className="p-8 text-sm text-muted-foreground">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted-foreground">
            You have not placed any orders yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-background text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="px-4 py-3">Order ID</th>
                  <th className="px-4 py-3">Purchase Date</th>
                  <th className="px-4 py-3">Products</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.map((order) => (
                  <tr key={order._id} className="hover:bg-background/60">
                    <td className="px-4 py-3 font-mono text-xs">{order._id.slice(-8)}</td>
                    <td className="px-4 py-3 text-xs text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 font-medium">
                      {order.items.map((i) => i.productName).join(", ")}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold">
                      {formatPrice(order.totalAmount)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded px-2 py-0.5 font-mono text-[11px] uppercase ${
                          order.paymentStatus === "paid"
                            ? "bg-success/10 text-success"
                            : "bg-surface-muted text-muted-foreground"
                        }`}
                      >
                        {order.paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs uppercase">{order.status}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="inline-flex items-center gap-1 rounded-lg border border-border px-2.5 py-1 text-xs font-semibold hover:bg-surface-muted cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedOrder && (
        <div className="mt-6 rounded-2xl border border-border bg-surface p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Order #{selectedOrder._id}
              </h2>
              <p className="font-mono text-xs text-muted-foreground">
                Transaction: {selectedOrder.transactionId || "Pending"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="rounded-lg p-1.5 text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <ul className="divide-y divide-border">
            {selectedOrder.items.map((item) => (
              <li
                key={item.productId}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="text-sm font-semibold text-foreground">{item.productName}</p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {item.fileType} · {item.fileSize} · {formatPrice(item.unitPrice)}
                  </p>
                  {item.productUpdate && (
                    <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-md border border-accent/30 bg-accent/10 px-2.5 py-1 text-xs text-foreground">
                      <Bell className="h-3.5 w-3.5 text-accent shrink-0" />
                      <span>
                        <strong className="text-accent">New Update:</strong> {item.productUpdate.note} (
                        {new Date(item.productUpdate.updatedAt).toLocaleDateString()})
                      </span>
                    </div>
                  )}
                </div>
                {selectedOrder.paymentStatus === "paid" && (
                  <button
                    type="button"
                    onClick={() => handleDownload(selectedOrder._id, item.productId, item.productName)}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-accent-foreground hover:bg-accent-hover cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download Asset
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </DashboardShell>
  );
}
