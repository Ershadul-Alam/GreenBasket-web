"use client";

import { useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { XCircle, ShoppingCart, Package } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { useApp } from "@/components/providers";
import { BrandLogo } from "@/components/brand-logo";

function CancelContent() {
  const params = useSearchParams();
  const checkoutGroupId = params.get("checkoutGroupId") || "";
  const { sessionToken } = useApp();

  useEffect(() => {
    if (sessionToken && checkoutGroupId) {
      apiFetch(
        "/api/payments/mark-cancelled",
        {
          method: "POST",
          body: JSON.stringify({ checkoutGroupId }),
        },
        sessionToken
      ).catch(() => {});
    }
  }, [sessionToken, checkoutGroupId]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9F5] px-4 py-12">
      <BrandLogo className="mb-8" />
      <div className="w-full max-w-md rounded-3xl border border-[#D6E4DA] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-700">
          <XCircle className="h-9 w-9" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[#132A1C]">Payment Cancelled</h1>
        <p className="mt-2 text-sm text-[#526B5B]">
          No charges were made. Your shopping cart has been kept intact so you can complete
          checkout whenever you&apos;re ready.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/customer/checkout" className="gb-btn-primary">
            Return to Checkout
          </Link>
          <Link href="/dashboard/customer/cart" className="gb-btn-secondary">
            <ShoppingCart className="h-4 w-4" />
            View Cart
          </Link>
          <Link href="/dashboard/customer/orders" className="gb-btn-secondary">
            <Package className="h-4 w-4" />
            My Orders
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function CancelPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F9F5]" />}>
      <CancelContent />
    </Suspense>
  );
}
