"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PublicShell } from "@/components/PublicShell";
import { useCart } from "@/context/CartContext";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/utils";

interface VerifiedOrderPayload {
  order: {
    _id: string;
    totalAmount: number;
    transactionId: string;
  };
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");
  const gateway = searchParams.get("gateway");
  const orderId = searchParams.get("orderId");
  const { clearCart } = useCart();

  const [status, setStatus] = useState<"verifying" | "verified" | "error">("verifying");
  const [message, setMessage] = useState("Verifying your payment...");
  const [verifiedData, setVerifiedData] = useState<VerifiedOrderPayload | null>(null);

  useEffect(() => {
    let active = true;

    if (gateway === "sslcommerz" && orderId) {
      apiFetch<{
        success: boolean;
        data: {
          order: { _id: string; totalAmount: number; transactionId: string; paymentStatus: string };
        };
      }>(`/api/orders/${orderId}`)
        .then((res) => {
          if (!active) return;
          if (res.data.order.paymentStatus !== "paid") {
            setStatus("error");
            setMessage("SSLCommerz payment has not been confirmed yet.");
            return;
          }
          setVerifiedData({ order: res.data.order });
          setStatus("verified");
          setMessage("Payment confirmed via SSLCommerz! Your digital assets are ready.");
          clearCart();
        })
        .catch((err) => {
          if (!active) return;
          setStatus("error");
          setMessage(err instanceof Error ? err.message : "Could not verify SSLCommerz order.");
        });

      return () => {
        active = false;
      };
    }

    if (!sessionId) {
      setStatus("error");
      setMessage("Missing payment session ID.");
      return;
    }

    apiFetch<{ success: boolean; data: VerifiedOrderPayload }>("/api/payments/verify", {
      method: "POST",
      body: JSON.stringify({ sessionId }),
    })
      .then((res) => {
        if (!active) return;
        setVerifiedData(res.data);
        setStatus("verified");
        setMessage("Payment confirmed! Your digital assets are ready to download.");
        clearCart();
      })
      .catch((err) => {
        if (!active) return;
        setStatus("error");
        setMessage(err instanceof Error ? err.message : "Could not verify payment.");
      });

    return () => {
      active = false;
    };
  }, [sessionId, gateway, orderId, clearCart]);

  return (
    <div className="mx-auto max-w-lg px-4 py-20">
      <div className="rounded-2xl border border-border bg-surface p-8 text-center shadow-sm">
        {status === "verifying" && (
          <>
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-accent" />
            <h1 className="heading-display mt-4 text-3xl text-foreground">Confirming Payment</h1>
            <p className="mt-2 text-sm text-muted-foreground">{message}</p>
          </>
        )}

        {status === "verified" && (
          <>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success/10 text-success">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h1 className="heading-display mt-4 text-3xl text-foreground">Payment Successful</h1>
            <p className="mt-2 text-sm text-muted-foreground">{message}</p>
            {verifiedData?.order && (
              <div className="mt-5 rounded-xl border border-border bg-background p-4 text-left text-xs space-y-1.5 font-mono">
                <p>Order ID: {verifiedData.order._id}</p>
                <p>Transaction: {verifiedData.order.transactionId}</p>
                <p>Total Paid: {formatPrice(verifiedData.order.totalAmount)}</p>
              </div>
            )}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/dashboard/buyer/purchases"
                className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground hover:bg-accent-hover transition-colors"
              >
                Go to My Purchases
              </Link>
              <Link
                href="/explore"
                className="rounded-lg border border-border bg-background px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-surface-muted transition-colors"
              >
                Continue Exploring
              </Link>
            </div>
          </>
        )}

        {status === "error" && (
          <>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-danger/10 text-danger">
              <XCircle className="h-7 w-7" />
            </div>
            <h1 className="heading-display mt-4 text-3xl text-foreground">Verification Failed</h1>
            <p className="mt-2 text-sm text-muted-foreground">{message}</p>
            <div className="mt-6 flex justify-center gap-3">
              <Link
                href="/checkout"
                className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-accent-foreground"
              >
                Return to Checkout
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <PublicShell>
      <ProtectedRoute>
        <Suspense
          fallback={
            <div className="py-24 text-center text-sm text-muted-foreground">
              Loading payment verification...
            </div>
          }
        >
          <PaymentSuccessContent />
        </Suspense>
      </ProtectedRoute>
    </PublicShell>
  );
}
