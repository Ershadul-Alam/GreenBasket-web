"use client";

import { useEffect, useState, Suspense, useCallback } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2, Loader2, AlertCircle, Package, RotateCcw, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatCurrency } from "@/lib/api";
import { useApp } from "@/components/providers";
import { BrandLogo } from "@/components/brand-logo";

function SuccessContent() {
  const params = useSearchParams();
  const sessionId = params.get("session_id") || "";
  const checkoutGroupId = params.get("checkoutGroupId") || "";
  const paymentMethod = params.get("method") || "stripe";

  const { sessionToken, sessionLoading, refreshCart } = useApp();
  const [status, setStatus] = useState(paymentMethod === "cod" ? "cod" : "verifying");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const verifyPayment = useCallback(async () => {
    if (paymentMethod === "cod") {
      setStatus("cod");
      await refreshCart();
      return;
    }
    if (!sessionId) {
      setStatus("error");
      setError("Missing Stripe checkout session ID. Please check your Orders page.");
      return;
    }
    if (!sessionToken) return;

    try {
      setStatus("verifying");
      setError("");
      const res = await apiFetch(
        "/api/payments/verify-stripe",
        {
          method: "POST",
          body: JSON.stringify({ sessionId, checkoutGroupId }),
        },
        sessionToken
      );

      setResult(res.data);
      if (res.data?.status === "paid") {
        setStatus("paid");
        await refreshCart();
        toast.success("Payment verified! Your order is confirmed.");
      } else {
        setStatus("pending");
        toast.info("Payment is still processing. You can check again in a moment.");
      }
    } catch (err) {
      setStatus("error");
      setError(
        err.message || "We could not verify your payment right now. Your session is safe — please retry."
      );
    }
  }, [sessionId, checkoutGroupId, sessionToken, paymentMethod, refreshCart]);

  useEffect(() => {
    if (paymentMethod === "cod") {
      verifyPayment();
      return;
    }
    if (!sessionLoading && sessionToken) {
      verifyPayment();
    }
  }, [sessionLoading, sessionToken, paymentMethod, verifyPayment]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9F5] px-4 py-12">
      <BrandLogo className="mb-8" />
      <div className="w-full max-w-lg rounded-3xl border border-[#D6E4DA] bg-white p-8 text-center shadow-sm">
        {status === "verifying" && (
          <>
            <Loader2 className="mx-auto h-12 w-12 animate-spin text-[#16A34A]" />
            <h1 className="mt-4 text-2xl font-bold text-[#132A1C]">Verifying your payment...</h1>
            <p className="mt-2 text-sm text-[#526B5B]">
              Please wait while we confirm your Stripe payment securely with our server.
            </p>
          </>
        )}

        {(status === "paid" || status === "cod") && (
          <>
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F5EC] text-[#14532D]">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-[#132A1C]">
              {status === "cod" ? "Order Placed Successfully!" : "Payment Verified & Order Confirmed!"}
            </h1>
            <p className="mt-2 text-sm text-[#526B5B]">
              {status === "cod"
                ? "Your Cash on Delivery order has been sent to the store manager."
                : "Thank you for shopping with GreenBasket. Your order is now confirmed and being prepared."}
            </p>

            {result && (
              <div className="mt-6 space-y-2 rounded-2xl border border-[#D6E4DA] bg-[#F7F9F5] p-4 text-left text-sm">
                <div className="flex justify-between">
                  <span className="text-[#526B5B]">Transaction ID</span>
                  <span className="max-w-[210px] truncate font-mono text-xs font-semibold text-[#132A1C]">
                    {result.transactionId}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#526B5B]">Amount Paid</span>
                  <span className="font-bold text-[#14532D]">
                    {formatCurrency(result.amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#526B5B]">Order(s)</span>
                  <span className="font-semibold text-[#132A1C]">
                    {result.orders?.map((o) => o.orderNumber).join(", ")}
                  </span>
                </div>
              </div>
            )}

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/dashboard/customer/orders" className="gb-btn-primary">
                <Package className="h-4 w-4" />
                View My Orders
              </Link>
              <Link href="/shop" className="gb-btn-secondary">
                <ShoppingBag className="h-4 w-4" />
                Continue Shopping
              </Link>
            </div>
          </>
        )}

        {status === "pending" && (
          <>
            <AlertCircle className="mx-auto h-12 w-12 text-amber-500" />
            <h1 className="mt-4 text-2xl font-bold text-[#132A1C]">Payment Pending</h1>
            <p className="mt-2 text-sm text-[#526B5B]">
              Stripe has not confirmed this payment as paid yet. Please check again in a few seconds.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={verifyPayment} className="gb-btn-primary">
                <RotateCcw className="h-4 w-4" />
                Re-check Status
              </button>
              <Link href="/dashboard/customer/orders" className="gb-btn-secondary">
                My Orders
              </Link>
            </div>
          </>
        )}

        {status === "error" && (
          <>
            <AlertCircle className="mx-auto h-12 w-12 text-red-500" />
            <h1 className="mt-4 text-2xl font-bold text-[#132A1C]">Verification Issue</h1>
            <p className="mt-2 text-sm text-[#526B5B]">{error}</p>
            <p className="mt-2 text-xs text-[#526B5B]">
              Your account remains logged in and your order can be checked safely from your dashboard.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button type="button" onClick={verifyPayment} className="gb-btn-primary">
                <RotateCcw className="h-4 w-4" />
                Retry Verification
              </button>
              <Link href="/dashboard/customer/orders" className="gb-btn-secondary">
                My Orders
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F9F5]" />}>
      <SuccessContent />
    </Suspense>
  );
}
