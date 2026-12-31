"use client";

import Link from "next/link";
import { Minus, Plus, ShoppingCart, Trash2, ArrowRight, Store } from "lucide-react";
import { formatCurrency } from "@/lib/api";
import { useApp } from "@/components/providers";

export default function CartPage() {
  const { cart, cartLoading, updateCartQuantity, removeFromCart } = useApp();
  const items = cart?.items || [];
  const summary = cart?.summary || {};

  if (items.length === 0) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-2xl border border-dashed border-[#C6D8CB] bg-white p-10 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#E8F5EC] text-[#14532D]">
          <ShoppingCart className="h-8 w-8" />
        </span>
        <h2 className="mt-4 text-xl font-bold text-[#132A1C]">Your cart is empty</h2>
        <p className="mt-1 max-w-sm text-sm text-[#526B5B]">
          Looks like you haven&apos;t added any fresh groceries yet. Explore our aisles to fill your
          basket!
        </p>
        <Link href="/shop" className="gb-btn-primary mt-6">
          Browse Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#132A1C]">My Cart</h2>
        <p className="text-sm text-[#526B5B]">
          {summary.totalQuantity || 0} item(s) ready for checkout.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Items */}
        <div className="space-y-4 lg:col-span-8">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex flex-col gap-4 rounded-2xl border border-[#D6E4DA] bg-white p-4 shadow-sm sm:flex-row sm:items-center"
            >
              <img
                src={
                  item.image ||
                  "https://images.unsplash.com/photo-1542838132-92c53300491e?w=300&q=80"
                }
                alt={item.name}
                className="h-24 w-24 shrink-0 rounded-xl object-cover"
              />

              <div className="flex-1 min-w-0">
                <Link
                  href={`/products/${item.productId}`}
                  className="text-base font-bold text-[#132A1C] hover:text-[#14532D] hover:underline"
                >
                  {item.name}
                </Link>
                <p className="mt-0.5 flex items-center gap-1 text-xs text-[#526B5B]">
                  <Store className="h-3.5 w-3.5" />
                  {item.storeName} &bull; {item.unit}
                </p>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="font-bold text-[#14532D]">
                    {formatCurrency(item.unitPrice)}
                  </span>
                  {item.hasDiscount && (
                    <span className="text-xs text-[#526B5B] line-through">
                      {formatCurrency(item.regularPrice)}
                    </span>
                  )}
                </div>
                {!item.hasSufficientStock && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    Only {item.stockQuantity} available in stock.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="inline-flex items-center rounded-lg border border-[#D6E4DA] bg-[#F7F9F5]">
                  <button
                    type="button"
                    disabled={cartLoading}
                    onClick={() => updateCartQuantity(item.productId, item.quantity - 1)}
                    aria-label="Decrease quantity"
                    className="p-2 text-[#14532D] hover:bg-[#E8F5EC] disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[2rem] text-center text-sm font-bold">{item.quantity}</span>
                  <button
                    type="button"
                    disabled={cartLoading || item.quantity >= item.stockQuantity}
                    onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                    aria-label="Increase quantity"
                    className="p-2 text-[#14532D] hover:bg-[#E8F5EC] disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-[#132A1C]">
                    {formatCurrency(item.lineTotal)}
                  </span>
                  <button
                    type="button"
                    disabled={cartLoading}
                    onClick={() => removeFromCart(item.productId)}
                    aria-label={`Remove ${item.name}`}
                    className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm lg:col-span-4 lg:self-start">
          <h3 className="text-lg font-bold text-[#132A1C]">Order Summary</h3>
          <div className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between text-[#526B5B]">
              <span>Total Quantity</span>
              <span className="font-semibold text-[#132A1C]">{summary.totalQuantity}</span>
            </div>
            <div className="flex justify-between text-[#526B5B]">
              <span>Subtotal</span>
              <span className="font-semibold text-[#132A1C]">{formatCurrency(summary.subtotal)}</span>
            </div>
            {summary.discount > 0 && (
              <div className="flex justify-between text-[#16A34A]">
                <span>Product Discounts</span>
                <span className="font-semibold">-{formatCurrency(summary.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#526B5B]">
              <span>Delivery Charge</span>
              <span className="font-semibold text-[#132A1C]">
                {summary.deliveryCharge === 0 ? "FREE" : formatCurrency(summary.deliveryCharge)}
              </span>
            </div>
            <div className="border-t border-[#D6E4DA] pt-3 flex justify-between text-base font-bold text-[#132A1C]">
              <span>Estimated Total</span>
              <span className="text-[#14532D]">{formatCurrency(summary.totalAmount)}</span>
            </div>
          </div>

          {summary.deliveryCharge > 0 && (
            <p className="mt-3 rounded-lg bg-[#E8F5EC] p-2.5 text-xs text-[#14532D]">
              Add {formatCurrency((summary.freeDeliveryThreshold || 50) - summary.subtotal)} more
              for free delivery!
            </p>
          )}

          <Link href="/dashboard/customer/checkout" className="gb-btn-primary mt-5 w-full py-3">
            Proceed to Checkout
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
