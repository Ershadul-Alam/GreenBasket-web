"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShoppingCart,
  Store,
  Truck,
} from "lucide-react";
import { apiFetch, formatCurrency } from "@/lib/api";
import { useApp } from "@/components/providers";
import { StockBadge } from "@/components/product-card";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user, sessionLoading, addToCart } = useApp();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  // Mandatory auth redirect fallback (preserves intended product route)
  useEffect(() => {
    if (!sessionLoading && !user) {
      router.replace(`/login?callbackUrl=${encodeURIComponent(`/products/${id}`)}`);
    }
  }, [sessionLoading, user, router, id]);

  useEffect(() => {
    if (!id || !user) return;
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const res = await apiFetch(`/api/products/${id}`);
        if (active) setProduct(res.data);
      } catch (err) {
        if (active) setError(err.message || "Product not found.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id, user]);

  async function handleAddToCart() {
    if (!product || adding) return;
    setAdding(true);
    await addToCart(product._id || product.id, quantity);
    setAdding(false);
  }

  if (sessionLoading || !user || loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2">
          <div className="aspect-square w-full animate-pulse rounded-3xl bg-[#E8F5EC]" />
          <div className="space-y-4">
            <div className="h-5 w-1/3 animate-pulse rounded bg-[#E8F5EC]" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-[#E8F5EC]" />
            <div className="h-24 w-full animate-pulse rounded bg-[#E8F5EC]" />
            <div className="h-12 w-1/2 animate-pulse rounded bg-[#E8F5EC]" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold text-[#132A1C]">Product unavailable</h1>
        <p className="mt-2 text-sm text-[#526B5B]">{error || "We could not find this item."}</p>
        <Link href="/shop" className="gb-btn-primary mt-6">
          <ArrowLeft className="h-4 w-4" />
          Back to Shop
        </Link>
      </div>
    );
  }

  const isOutOfStock = product.stockQuantity <= 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/shop"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#14532D] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Shop
      </Link>

      <div className="grid grid-cols-1 gap-10 rounded-3xl border border-[#D6E4DA] bg-white p-6 shadow-sm md:grid-cols-2 md:p-10">
        {/* Product Image */}
        <div className="relative aspect-square w-full overflow-hidden rounded-2xl bg-[#EDF3EE]">
          <img
            src={
              product.image ||
              product.images?.[0] ||
              "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80"
            }
            alt={product.name}
            className="h-full w-full object-cover"
          />
          {product.hasDiscount && (
            <span className="absolute left-4 top-4 rounded-full bg-[#EA580C] px-3 py-1 text-xs font-bold text-white shadow">
              {product.discountPercent}% OFF
            </span>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#E8F5EC] px-3 py-1 text-xs font-semibold text-[#14532D]">
              {product.categoryName}
            </span>
            <StockBadge status={product.stockStatus} />
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#132A1C]">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-[#14532D]">
              {formatCurrency(product.effectivePrice ?? product.price)}
            </span>
            {product.hasDiscount && (
              <span className="text-lg text-[#526B5B] line-through">
                {formatCurrency(product.price)}
              </span>
            )}
            <span className="text-sm font-medium text-[#526B5B]">per {product.unit}</span>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#526B5B]">{product.description}</p>

          <div className="mt-5 text-sm text-[#132A1C]">
            <span className="font-semibold">Available Stock:</span>{" "}
            {isOutOfStock ? (
              <span className="font-medium text-red-600">Currently out of stock</span>
            ) : (
              <span>
                {product.stockQuantity} {product.unit}
              </span>
            )}
          </div>

          {/* Quantity & Add to Cart */}
          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center rounded-lg border border-[#D6E4DA] bg-[#F7F9F5]">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1 || isOutOfStock}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-[#14532D] hover:bg-[#E8F5EC] disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-[2.5rem] text-center text-sm font-bold text-[#132A1C]">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= product.stockQuantity || isOutOfStock}
                onClick={() => setQuantity((q) => Math.min(product.stockQuantity, q + 1))}
                className="p-3 text-[#14532D] hover:bg-[#E8F5EC] disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAddToCart}
              disabled={isOutOfStock || adding}
              className="gb-btn-primary flex-1 py-3 text-sm"
            >
              <ShoppingCart className="h-4 w-4" />
              {adding
                ? "Adding to Cart..."
                : isOutOfStock
                  ? "Out of Stock"
                  : `Add to Cart — ${formatCurrency((product.effectivePrice ?? product.price) * quantity)}`}
            </button>
          </div>

          <div className="mt-6 flex items-center gap-2 rounded-xl bg-[#E8F5EC]/70 px-4 py-3 text-xs font-medium text-[#14532D]">
            <Truck className="h-4 w-4 shrink-0" />
            Free local delivery on orders of $50 or more. Pay with Cash on Delivery or Stripe.
          </div>

          {/* Store Info */}
          <div className="mt-auto pt-8">
            <div className="rounded-2xl border border-[#D6E4DA] bg-[#F7F9F5] p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-[#132A1C]">
                <Store className="h-4 w-4 text-[#16A34A]" />
                Sold by {product.storeName || product.store?.name || "Partner Store"}
              </div>
              {product.store?.address && (
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-[#526B5B]">
                  <MapPin className="h-3.5 w-3.5" />
                  {product.store.address}
                </p>
              )}
              {product.store?.contactNumber && (
                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#526B5B]">
                  <Phone className="h-3.5 w-3.5" />
                  {product.store.contactNumber}
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
