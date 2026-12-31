"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Leaf,
  MapPin,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
  Store,
  Tag,
  Truck,
  UserPlus,
} from "lucide-react";
import { apiFetch, formatCurrency } from "@/lib/api";
import ProductCard, { ProductCardSkeleton } from "@/components/product-card";

const HERO_SLIDES = [
  {
    id: 1,
    badge: "Fresh Harvest Daily",
    title: "Farm-Fresh Groceries Delivered to Your Door",
    description:
      "Shop crisp organic vegetables, seasonal fruits, and neighborhood bakery staples with same-day local delivery.",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=1600&q=80",
    ctaHref: "/shop",
    ctaLabel: "Shop Now",
  },
  {
    id: 2,
    badge: "Weekly Special Offers",
    title: "Save Up to 25% on Pantry & Organic Favorites",
    description:
      "Discover limited-time markdowns on cold-pressed olive oil, artisan sourdough, dairy, and wholesome snacks.",
    image: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=1600&q=80",
    ctaHref: "/shop?hasDiscount=true",
    ctaLabel: "Shop Offers",
  },
  {
    id: 3,
    badge: "Trusted Partner Stores",
    title: "Your Favorite Local Markets in One Smart Basket",
    description:
      "Browse curated grocery stores side by side, check out once with COD or Stripe, and track every order live.",
    image: "https://images.unsplash.com/photo-1608686207856-001b95cf60ca?w=1600&q=80",
    ctaHref: "/categories",
    ctaLabel: "Explore Aisles",
  },
];

const BENEFITS = [
  {
    icon: Leaf,
    title: "Fresh & Quality Products",
    description: "Hand-picked produce and verified daily essentials straight from local partner stores.",
  },
  {
    icon: Tag,
    title: "Affordable Prices",
    description: "Transparent everyday pricing plus real-time special offers and free delivery over $50.",
  },
  {
    icon: Truck,
    title: "Fast Home Delivery",
    description: "Reliable order tracking from store confirmation through doorstep delivery.",
  },
  {
    icon: ShieldCheck,
    title: "Secure Payment System",
    description: "Pay flexibly with Cash on Delivery or Stripe Checkout verified securely on our server.",
  },
];

const STEPS = [
  {
    step: "01",
    icon: UserPlus,
    title: "Create Your Account",
    description: "Sign up in seconds as a customer or partner Store Manager.",
  },
  {
    step: "02",
    icon: ShoppingCart,
    title: "Browse & Add to Cart",
    description: "Filter by category, store, price, or ask GreenBasket Assistant for meal ideas.",
  },
  {
    step: "03",
    icon: CreditCard,
    title: "Checkout with COD or Stripe",
    description: "Enter your delivery address and pay securely with server-verified totals.",
  },
  {
    step: "04",
    icon: Clock,
    title: "Track & Receive Delivery",
    description: "Follow live status updates until your fresh groceries arrive at your door.",
  },
];

function SectionReveal({ children, className = "" }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.45 }}
      className={className}
    >
      {children}
    </motion.section>
  );
}

export default function HomePage() {
  const [slide, setSlide] = useState(0);
  const [featured, setFeatured] = useState([]);
  const [offers, setOffers] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const [featRes, offerRes, catRes, storeRes] = await Promise.allSettled([
          apiFetch("/api/products/featured?limit=8"),
          apiFetch("/api/products/special-offers?limit=4"),
          apiFetch("/api/categories"),
          apiFetch("/api/stores"),
        ]);
        if (!active) return;
        if (featRes.status === "fulfilled") setFeatured(featRes.value.data || []);
        if (offerRes.status === "fulfilled") setOffers(offerRes.value.data || []);
        if (catRes.status === "fulfilled") setCategories(catRes.value.data || []);
        if (storeRes.status === "fulfilled") setStores(storeRes.value.data || []);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const current = HERO_SLIDES[slide];

  return (
    <div className="space-y-20 pb-20">
      {/* 1. Hero Section with 3 Grocery Sliders */}
      <section className="relative mx-auto mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative h-[460px] overflow-hidden rounded-3xl bg-[#132A1C] shadow-lg sm:h-[520px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{ opacity: 0.4, scale: 1.03 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0.4 }}
              transition={{ duration: 0.55 }}
              className="absolute inset-0"
            >
              <img
                src={current.image}
                alt={current.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0F2618]/92 via-[#0F2618]/70 to-[#0F2618]/20" />
            </motion.div>
          </AnimatePresence>

          <div className="relative z-10 flex h-full max-w-2xl flex-col justify-center px-6 sm:px-12 lg:px-16">
            <motion.span
              key={`badge-${current.id}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#16A34A]/90 px-3.5 py-1 text-xs font-semibold text-white"
            >
              <Sparkles className="h-3.5 w-3.5" />
              {current.badge}
            </motion.span>
            <motion.h1
              key={`title-${current.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="mt-4 text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl"
            >
              {current.title}
            </motion.h1>
            <motion.p
              key={`desc-${current.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="mt-4 text-sm leading-relaxed text-white/85 sm:text-base"
            >
              {current.description}
            </motion.p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href={current.ctaHref}
                className="inline-flex items-center gap-2 rounded-lg bg-[#16A34A] px-6 py-3 text-sm font-semibold text-white shadow-md transition-colors hover:bg-[#15803D]"
              >
                {current.ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/shop"
                className="inline-flex items-center gap-2 rounded-lg border border-white/30 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur-sm transition-colors hover:bg-white/20"
              >
                Browse All Products
              </Link>
            </div>
          </div>

          {/* Slider Controls */}
          <button
            type="button"
            onClick={() => setSlide((p) => (p - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
            aria-label="Previous slide"
            className="absolute left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition hover:bg-black/55"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setSlide((p) => (p + 1) % HERO_SLIDES.length)}
            aria-label="Next slide"
            className="absolute right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/35 text-white backdrop-blur-sm transition hover:bg-black/55"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute bottom-5 left-1/2 z-10 flex -translate-x-1/2 gap-2">
            {HERO_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => setSlide(idx)}
                className={`h-2.5 rounded-full transition-all ${
                  idx === slide ? "w-8 bg-[#86EFAC]" : "w-2.5 bg-white/50 hover:bg-white/80"
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 2. Featured Products (Dynamic from MongoDB) */}
      <SectionReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16A34A]">
              Handpicked Picks
            </p>
            <h2 className="gb-section-heading mt-1">Featured Products</h2>
          </div>
          <Link href="/shop" className="gb-btn-secondary">
            View All Products
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <ProductCardSkeleton key={i} />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#C6D8CB] bg-white p-12 text-center">
            <p className="text-base font-semibold text-[#132A1C]">No featured products yet</p>
            <p className="mt-1 text-sm text-[#526B5B]">
              Check back soon or explore our full grocery catalog.
            </p>
            <Link href="/shop" className="gb-btn-primary mt-4">
              Visit Shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product._id || product.id} product={product} mode="featured" />
            ))}
          </div>
        )}
      </SectionReveal>

      {/* 3. Special Offers (Dynamic) */}
      <SectionReveal className="bg-[#E8F5EC]/70 py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#EA580C]">
                Limited-Time Deals
              </p>
              <h2 className="gb-section-heading mt-1">Special Offers</h2>
            </div>
            <Link href="/shop?hasDiscount=true" className="gb-btn-secondary">
              All Deals
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : offers.length === 0 ? (
            <div className="rounded-2xl border border-[#D6E4DA] bg-white p-10 text-center text-sm text-[#526B5B]">
              No active discounts right now. New weekly deals drop every Monday!
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {offers.map((product) => (
                <article
                  key={product._id || product.id}
                  className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#D6E4DA] bg-white shadow-sm"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EDF3EE]">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-[#EA580C] px-3 py-1 text-xs font-bold text-white shadow">
                      Save {product.discountPercent}%
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <h3 className="line-clamp-2 min-h-[2.75rem] text-base font-semibold text-[#132A1C]">
                      {product.name}
                    </h3>
                    <p className="mt-1 text-xs text-[#526B5B]">{product.storeName}</p>
                    <div className="mt-3 flex items-baseline gap-2">
                      <span className="text-xl font-bold text-[#EA580C]">
                        {formatCurrency(product.discountedPrice)}
                      </span>
                      <span className="text-sm text-[#526B5B] line-through">
                        {formatCurrency(product.price)}
                      </span>
                      <span className="text-xs text-[#526B5B]">/ {product.unit}</span>
                    </div>
                    <Link
                      href={`/products/${product._id || product.id}`}
                      className="gb-btn-primary mt-4 w-full"
                    >
                      Shop Now
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </SectionReveal>

      {/* 4. Popular Categories (Extra Section 1 - Dynamic) */}
      <SectionReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#16A34A]">
              Shop by Aisle
            </p>
            <h2 className="gb-section-heading mt-1">Popular Categories</h2>
          </div>
          <Link href="/categories" className="gb-btn-secondary">
            All Categories
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {loading
            ? Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-44 animate-pulse rounded-2xl bg-[#E8F5EC]" />
              ))
            : categories.slice(0, 6).map((cat) => (
                <Link
                  key={cat._id || cat.id}
                  href={`/shop?category=${encodeURIComponent(cat._id || cat.id)}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#D6E4DA] bg-white shadow-sm transition-all hover:-translate-y-1 hover:border-[#16A34A] hover:shadow-md"
                >
                  <div className="aspect-square w-full overflow-hidden bg-[#EDF3EE]">
                    <img
                      src={
                        cat.image ||
                        "https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&q=80"
                      }
                      alt={cat.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-3 text-center">
                    <h3 className="truncate text-sm font-semibold text-[#132A1C]">{cat.name}</h3>
                    <p className="text-xs text-[#526B5B]">{cat.productCount || 0} items</p>
                  </div>
                </Link>
              ))}
        </div>
      </SectionReveal>

      {/* 5. Why Choose GreenBasket? */}
      <SectionReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16A34A]">
            Our Promise
          </p>
          <h2 className="gb-section-heading mt-1">Why Choose GreenBasket?</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#526B5B]">
            Built for everyday freshness, fair pricing, and effortless online grocery delivery.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFITS.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.title}
                className="flex flex-col rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8F5EC] text-[#14532D]">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-base font-bold text-[#132A1C]">{b.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#526B5B]">{b.description}</p>
              </div>
            );
          })}
        </div>
      </SectionReveal>

      {/* 6. Partner Stores (Extra Section 2 - Dynamic) */}
      {stores.length > 0 && (
        <SectionReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#16A34A]">
                Local Markets
              </p>
              <h2 className="gb-section-heading mt-1">Featured Partner Stores</h2>
            </div>
            <Link href="/shop" className="gb-btn-secondary">
              Browse Stores
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {stores.slice(0, 4).map((store) => (
              <div
                key={store._id || store.id}
                className="flex flex-col gap-4 rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#E8F5EC]">
                  {store.logo ? (
                    <img
                      src={store.logo}
                      alt={store.name}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-[#14532D]">
                      <Store className="h-8 w-8" />
                    </div>
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-[#132A1C]">{store.name}</h3>
                  <p className="mt-1 line-clamp-2 text-sm text-[#526B5B]">{store.description}</p>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-[#526B5B]">
                    <MapPin className="h-3.5 w-3.5 text-[#16A34A]" />
                    {store.address || "Local delivery partner"}
                  </p>
                  <div className="mt-3">
                    <Link
                      href={`/shop?store=${encodeURIComponent(store._id || store.id)}`}
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#14532D] hover:text-[#16A34A]"
                    >
                      Shop {store.productCount || 0} products
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </SectionReveal>
      )}

      {/* 7. How It Works (Extra Section 3) */}
      <SectionReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16A34A]">
            Simple Process
          </p>
          <h2 className="gb-section-heading mt-1">How It Works</h2>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className="relative rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm"
              >
                <span className="text-xs font-bold tracking-wider text-[#16A34A]">
                  STEP {s.step}
                </span>
                <div className="mt-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[#14532D] text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-bold text-[#132A1C]">{s.title}</h3>
                <p className="mt-1.5 text-sm text-[#526B5B]">{s.description}</p>
              </div>
            );
          })}
        </div>
      </SectionReveal>

      {/* 8. CTA Banner */}
      <SectionReveal className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-6 rounded-3xl bg-[#14532D] px-8 py-12 text-center text-white shadow-lg md:flex-row md:text-left">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold sm:text-3xl">
              Ready to fill your basket with fresh groceries?
            </h2>
            <p className="mt-2 text-sm text-white/80">
              Free delivery on orders of $50 or more. Use GreenBasket Assistant anytime for meal
              plans and quick recommendations.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              href="/shop"
              className="inline-flex items-center gap-2 rounded-lg bg-[#16A34A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#15803D]"
            >
              Start Shopping
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/register"
              className="inline-flex items-center gap-2 rounded-lg border border-white/30 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              Create Account
            </Link>
          </div>
        </div>
      </SectionReveal>
    </div>
  );
}
