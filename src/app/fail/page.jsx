import Link from "next/link";
import { AlertTriangle, ShoppingCart, Package } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

export default function FailPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9F5] px-4 py-12">
      <BrandLogo className="mb-8" />
      <div className="w-full max-w-md rounded-3xl border border-[#D6E4DA] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-red-100 text-red-600">
          <AlertTriangle className="h-9 w-9" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-[#132A1C]">Payment Failed</h1>
        <p className="mt-2 text-sm text-[#526B5B]">
          Your payment could not be completed. Your cart items remain saved and your account is
          still logged in. You can retry checkout anytime.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard/customer/checkout" className="gb-btn-primary">
            Retry Checkout
          </Link>
          <Link href="/dashboard/customer/cart" className="gb-btn-secondary">
            <ShoppingCart className="h-4 w-4" />
            My Cart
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
