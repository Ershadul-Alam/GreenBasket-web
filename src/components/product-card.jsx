"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ShoppingCart, Eye, Store, Check } from "lucide-react";
import { formatCurrency } from "@/lib/api";
import { useApp } from "@/components/providers";

export function StockBadge({ status }) {
  if (status === "out-of-stock") {
    return (
      <span className="inline-flex items-center rounded-full bg-red-100 px-2.5 py-0.5 text-[11px] font-semibold text-red-700">
        Out of Stock
      </span>
    );
  }
  if (status === "low-stock") {
    return (
      <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
        Low Stock
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full bg-[#E8F5EC] px-2.5 py-0.5 text-[11px] font-semibold text-[#14532D]">
      In Stock
    </span>
  );
}

export default function ProductCard({ product, mode = "featured" }) {
  const router = useRouter();
  const { addToCart } = useApp();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const id = product._id || product.id;
  const isOutOfStock = product.stockStatus === "out-of-stock" || product.stockQuantity <= 0;
  const image =
    product.image ||
    product.images?.[0] ||
    "https://images.unsplash.com/photo-1542838132-92c53300491e?w=600&q=80";

  async function handleAddToCart(e) {
    e.preventDefault();
    if (isOutOfStock || adding) return;
    setAdding(true);
    const res = await addToCart(id, 1);
    setAdding(false);
    if (res?.requiresAuth) {
      router.push(`/login?callbackUrl=${encodeURIComponent(`/products/${id}`)}`);
      return;
    }
    if (res?.ok) {
      setJustAdded(true);
      setTimeout(() => setJustAdded(false), 1400);
    }
  }

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#D6E4DA] bg-white shadow-sm transition-shadow hover:shadow-md"
    >
      {/* Equal aspect-ratio image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EDF3EE]">
        <img
          src={image}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        {product.hasDiscount && product.discountPercent > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-[#EA580C] px-2.5 py-1 text-xs font-bold text-white shadow-sm">
            {product.discountPercent}% OFF
          </span>
        )}
        <div className="absolute right-3 top-3">
          <StockBadge status={product.stockStatus} />
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-[#526B5B]">
          <span className="truncate font-medium text-[#16A34A]">
            {product.categoryName || "Grocery"}
          </span>
          <span className="shrink-0 rounded bg-[#F7F9F5] px-1.5 py-0.5 text-[11px] font-medium text-[#526B5B]">
            {product.unit || "pcs"}
          </span>
        </div>

        <h3 className="mt-1.5 line-clamp-2 min-h-[2.75rem] text-base font-semibold leading-snug text-[#132A1C]">
          {product.name}
        </h3>

        <p className="mt-1 flex items-center gap-1.5 truncate text-xs text-[#526B5B]">
          <Store className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{product.storeName || "GreenBasket Store"}</span>
        </p>

        {/* Price */}
        <div className="mt-3 flex items-baseline gap-2">
          <span className="text-lg font-bold text-[#14532D]">
            {formatCurrency(product.effectivePrice ?? product.price)}
          </span>
          {product.hasDiscount && (
            <span className="text-xs text-[#526B5B] line-through">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>

        {/* Actions pushed to bottom for equal card heights */}
        <div className="mt-auto flex items-center gap-2 pt-4">
          {mode === "shop" ? (
            <>
              <Link href={`/products/${id}`} className="gb-btn-primary flex-1 px-3 py-2 text-xs">
                <Eye className="h-3.5 w-3.5" />
                View Details
              </Link>
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock || adding}
                aria-label={`Add ${product.name} to cart`}
                className="gb-btn-secondary shrink-0 px-3 py-2"
              >
                {justAdded ? (
                  <Check className="h-4 w-4 text-[#16A34A]" />
                ) : (
                  <ShoppingCart className="h-4 w-4" />
                )}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={isOutOfStock || adding}
                className="gb-btn-primary flex-1 px-3 py-2 text-xs"
              >
                {justAdded ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Added
                  </>
                ) : adding ? (
                  "Adding..."
                ) : isOutOfStock ? (
                  "Out of Stock"
                ) : (
                  <>
                    <ShoppingCart className="h-3.5 w-3.5" />
                    Add to Cart
                  </>
                )}
              </button>
              <Link
                href={`/products/${id}`}
                className="gb-btn-secondary shrink-0 px-3 py-2 text-xs"
                aria-label={`View ${product.name}`}
              >
                <Eye className="h-3.5 w-3.5" />
              </Link>
            </>
          )}
        </div>
      </div>
    </motion.article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#D6E4DA] bg-white">
      <div className="aspect-[4/3] w-full animate-pulse bg-[#E8F5EC]" />
      <div className="flex flex-1 flex-col space-y-3 p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-[#E8F5EC]" />
        <div className="h-5 w-4/5 animate-pulse rounded bg-[#E8F5EC]" />
        <div className="h-3 w-1/2 animate-pulse rounded bg-[#E8F5EC]" />
        <div className="h-6 w-1/4 animate-pulse rounded bg-[#E8F5EC]" />
        <div className="mt-auto h-9 w-full animate-pulse rounded-lg bg-[#E8F5EC]" />
      </div>
    </div>
  );
}
