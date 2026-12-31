"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Banknote, CreditCard, Loader2, ShieldCheck, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatCurrency } from "@/lib/api";
import { useApp } from "@/components/providers";

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, sessionToken, user, refreshCart } = useApp();
  const [customerName, setCustomerName] = useState("");
  const [contactNumber, setContactNumber] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name || "");
      setContactNumber((prev) => prev || user.phone || "");
      setDeliveryAddress((prev) => prev || user.address || "");
    }
  }, [user]);

  const items = cart?.items || [];
  const summary = cart?.summary || {};

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[#C6D8CB] bg-white p-12 text-center">
        <ShoppingCart className="mx-auto h-10 w-10 text-[#14532D]" />
        <h2 className="mt-3 text-xl font-bold text-[#132A1C]">Nothing to check out</h2>
        <p className="mt-1 text-sm text-[#526B5B]">Add groceries to your cart before proceeding.</p>
        <Link href="/shop" className="gb-btn-primary mt-5">
          Go to Shop
        </Link>
      </div>
    );
  }

  async function handleCheckout(e) {
    e.preventDefault();
    if (customerName.trim().length < 2) {
      toast.error("Please enter your full name.");
      return;
    }
    if (contactNumber.trim().length < 7) {
      toast.error("Please enter a valid contact number.");
      return;
    }
    if (deliveryAddress.trim().length < 8) {
      toast.error("Please enter a complete delivery address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch(
        "/api/orders/checkout",
        {
          method: "POST",
          body: JSON.stringify({
            paymentMethod,
            deliveryInfo: {
              customerName: customerName.trim(),
              contactNumber: contactNumber.trim(),
              deliveryAddress: deliveryAddress.trim(),
            },
          }),
        },
        sessionToken
      );

      if (paymentMethod === "cod") {
        await refreshCart();
        toast.success("Order placed with Cash on Delivery!");
        router.push(
          `/success?method=cod&checkoutGroupId=${encodeURIComponent(res.data?.checkoutGroupId || "")}`
        );
        return;
      }

      if (res.data?.url) {
        window.location.href = res.data.url;
      } else {
        toast.error("Could not start Stripe Checkout. Please try again.");
      }
    } catch (err) {
      toast.error(err.message || "Checkout failed. Please review your details and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#132A1C]">Checkout</h2>
        <p className="text-sm text-[#526B5B]">
          All totals are calculated and verified securely on our server from live database prices.
        </p>
      </div>

      <form onSubmit={handleCheckout} className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Delivery Information */}
          <div className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-base font-bold text-[#132A1C]">Delivery Information</h3>
            <div className="space-y-4">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">
                  Customer Name
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Full name for delivery"
                  className="gb-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">
                  Contact Number
                </label>
                <input
                  type="tel"
                  required
                  value={contactNumber}
                  onChange={(e) => setContactNumber(e.target.value)}
                  placeholder="+1 555 0123"
                  className="gb-input"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">
                  Delivery Address
                </label>
                <textarea
                  rows={3}
                  required
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="House/Apt, Street, Area, City, Postal Code"
                  className="gb-input"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm">
            <h3 className="mb-4 text-base font-bold text-[#132A1C]">Payment Method</h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  paymentMethod === "cod"
                    ? "border-[#14532D] bg-[#E8F5EC]/70"
                    : "border-[#D6E4DA] bg-white hover:bg-[#F7F9F5]"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => setPaymentMethod("cod")}
                  className="mt-1 accent-[#14532D]"
                />
                <div>
                  <span className="flex items-center gap-1.5 text-sm font-bold text-[#132A1C]">
                    <Banknote className="h-4 w-4 text-[#14532D]" />
                    Cash on Delivery
                  </span>
                  <span className="mt-0.5 block text-xs text-[#526B5B]">
                    Pay with cash when your groceries arrive.
                  </span>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                  paymentMethod === "stripe"
                    ? "border-[#14532D] bg-[#E8F5EC]/70"
                    : "border-[#D6E4DA] bg-white hover:bg-[#F7F9F5]"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="stripe"
                  checked={paymentMethod === "stripe"}
                  onChange={() => setPaymentMethod("stripe")}
                  className="mt-1 accent-[#14532D]"
                />
                <div>
                  <span className="flex items-center gap-1.5 text-sm font-bold text-[#132A1C]">
                    <CreditCard className="h-4 w-4 text-[#14532D]" />
                    Stripe Card Payment
                  </span>
                  <span className="mt-0.5 block text-xs text-[#526B5B]">
                    Secure card checkout via Stripe API verification.
                  </span>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm lg:col-span-5 lg:self-start">
          <h3 className="text-base font-bold text-[#132A1C]">Backend-Verified Breakdown</h3>
          <div className="mt-4 max-h-60 space-y-2.5 overflow-y-auto border-b border-[#D6E4DA] pb-4">
            {items.map((it) => (
              <div key={it.productId} className="flex items-center justify-between gap-2 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium text-[#132A1C]">{it.name}</p>
                  <p className="text-xs text-[#526B5B]">
                    {it.quantity} &times; {formatCurrency(it.unitPrice)} ({it.unit})
                  </p>
                </div>
                <span className="shrink-0 font-semibold">{formatCurrency(it.lineTotal)}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between text-[#526B5B]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#132A1C]">{formatCurrency(summary.subtotal)}</span>
            </div>
            {summary.discount > 0 && (
              <div className="flex justify-between text-[#16A34A]">
                <span>Product Discount</span>
                <span className="font-semibold">-{formatCurrency(summary.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#526B5B]">
              <span>Delivery Charge</span>
              <span className="font-semibold text-[#132A1C]">
                {summary.deliveryCharge === 0 ? "FREE" : formatCurrency(summary.deliveryCharge)}
              </span>
            </div>
            <div className="flex justify-between border-t border-[#D6E4DA] pt-3 text-lg font-bold text-[#132A1C]">
              <span>Total Payable</span>
              <span className="text-[#14532D]">{formatCurrency(summary.totalAmount)}</span>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="gb-btn-primary mt-6 w-full py-3">
            {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
            {submitting
              ? paymentMethod === "stripe"
                ? "Redirecting to Stripe..."
                : "Placing Order..."
              : paymentMethod === "stripe"
                ? `Pay ${formatCurrency(summary.totalAmount)} with Stripe`
                : `Place COD Order (${formatCurrency(summary.totalAmount)})`}
          </button>

          <p className="mt-3 flex items-center justify-center gap-1.5 text-xs text-[#526B5B]">
            <ShieldCheck className="h-4 w-4 text-[#16A34A]" />
            Protected server-side pricing &amp; verification
          </p>
        </div>
      </form>
    </div>
  );
}
