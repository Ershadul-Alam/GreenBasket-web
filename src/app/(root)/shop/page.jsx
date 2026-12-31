"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import ProductCard, { ProductCardSkeleton } from "@/components/product-card";

export default function ShopPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stores, setStores] = useState([]);
  const [meta, setMeta] = useState({
    currentPage: 1,
    totalPages: 1,
    totalResults: 0,
    pageSize: 12,
  });
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
  const [filtersOpen, setFiltersOpen] = useState(false);

  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "all";
  const store = searchParams.get("store") || "all";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const stockStatus = searchParams.get("stockStatus") || "all";
  const hasDiscount = searchParams.get("hasDiscount") === "true";
  const sort = searchParams.get("sort") || "newest";
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));

  const updateParams = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([k, v]) => {
        if (v === undefined || v === null || v === "" || v === "all" || v === false) {
          next.delete(k);
        } else {
          next.set(k, String(v));
        }
      });
      if (!Object.hasOwn(updates, "page")) {
        next.set("page", "1");
      }
      router.push(`/shop?${next.toString()}`);
    },
    [router, searchParams]
  );

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  // Load categories & stores once
  useEffect(() => {
    let active = true;
    Promise.allSettled([apiFetch("/api/categories"), apiFetch("/api/stores")]).then(
      ([catRes, storeRes]) => {
        if (!active) return;
        if (catRes.status === "fulfilled") setCategories(catRes.value.data || []);
        if (storeRes.status === "fulfilled") setStores(storeRes.value.data || []);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  // Load filtered products from server-side MongoDB query
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        setLoading(true);
        const q = new URLSearchParams();
        q.set("page", String(page));
        q.set("limit", "12");
        if (search) q.set("search", search);
        if (category && category !== "all") q.set("category", category);
        if (store && store !== "all") q.set("store", store);
        if (minPrice) q.set("minPrice", minPrice);
        if (maxPrice) q.set("maxPrice", maxPrice);
        if (stockStatus && stockStatus !== "all") q.set("stockStatus", stockStatus);
        if (hasDiscount) q.set("hasDiscount", "true");
        if (sort) q.set("sort", sort);

        const res = await apiFetch(`/api/products?${q.toString()}`);
        if (!active) return;
        setProducts(res.data || []);
        if (res.meta) setMeta(res.meta);
      } catch {
        if (active) setProducts([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [page, search, category, store, minPrice, maxPrice, stockStatus, hasDiscount, sort]);

  function handleSearchSubmit(e) {
    e.preventDefault();
    updateParams({ search: searchInput.trim() });
  }

  function clearAllFilters() {
    setSearchInput("");
    router.push("/shop");
  }

  const hasActiveFilters =
    search ||
    category !== "all" ||
    store !== "all" ||
    minPrice ||
    maxPrice ||
    stockStatus !== "all" ||
    hasDiscount;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#16A34A]">
            Fresh Marketplace
          </p>
          <h1 className="gb-section-heading mt-1">Shop All Groceries</h1>
          <p className="mt-1 text-sm text-[#526B5B]">
            {loading ? "Loading products..." : `${meta.totalResults} product(s) found`}
          </p>
        </div>

        {/* Search & Sort Bar */}
        <div className="flex flex-wrap items-center gap-2.5">
          <form onSubmit={handleSearchSubmit} className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[#526B5B]" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search groceries..."
              className="gb-input w-56 pl-9 pr-3 sm:w-64"
            />
          </form>

          <select
            aria-label="Sort products"
            value={sort}
            onChange={(e) => updateParams({ sort: e.target.value })}
            className="gb-input w-auto min-w-[170px]"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="discount">Biggest Discount</option>
          </select>

          <button
            type="button"
            onClick={() => setFiltersOpen((v) => !v)}
            className="gb-btn-secondary lg:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>
        </div>
      </div>

      {/* Quick Category Pills */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => updateParams({ category: "all" })}
          className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
            category === "all"
              ? "bg-[#14532D] text-white"
              : "border border-[#D6E4DA] bg-white text-[#132A1C] hover:bg-[#E8F5EC]"
          }`}
        >
          All Categories
        </button>
        {categories.map((cat) => {
          const id = cat._id || cat.id;
          const active = category === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => updateParams({ category: id })}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? "bg-[#14532D] text-white"
                  : "border border-[#D6E4DA] bg-white text-[#132A1C] hover:bg-[#E8F5EC]"
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Sidebar Filters */}
        <aside
          className={`space-y-6 rounded-2xl border border-[#D6E4DA] bg-white p-5 shadow-sm lg:col-span-3 lg:block lg:self-start ${
            filtersOpen ? "block" : "hidden"
          }`}
        >
          <div className="flex items-center justify-between border-b border-[#D6E4DA] pb-3">
            <h2 className="text-sm font-bold text-[#132A1C]">Filter Products</h2>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearAllFilters}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#EA580C] hover:underline"
              >
                <X className="h-3 w-3" />
                Reset
              </button>
            )}
          </div>

          {/* Store Filter */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#526B5B]">
              Store
            </label>
            <select
              value={store}
              onChange={(e) => updateParams({ store: e.target.value })}
              className="gb-input"
            >
              <option value="all">All Partner Stores</option>
              {stores.map((s) => (
                <option key={s._id || s.id} value={s._id || s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>

          {/* Price Range */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#526B5B]">
              Price Range ($)
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                min="0"
                step="0.5"
                placeholder="Min"
                value={minPrice}
                onChange={(e) => updateParams({ minPrice: e.target.value })}
                className="gb-input"
              />
              <input
                type="number"
                min="0"
                step="0.5"
                placeholder="Max"
                value={maxPrice}
                onChange={(e) => updateParams({ maxPrice: e.target.value })}
                className="gb-input"
              />
            </div>
          </div>

          {/* Availability */}
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#526B5B]">
              Availability
            </label>
            <select
              value={stockStatus}
              onChange={(e) => updateParams({ stockStatus: e.target.value })}
              className="gb-input"
            >
              <option value="all">All Stock Statuses</option>
              <option value="in-stock">In Stock</option>
              <option value="low-stock">Low Stock</option>
              <option value="out-of-stock">Out of Stock</option>
            </select>
          </div>

          {/* Special Offers Toggle */}
          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#D6E4DA] bg-[#F7F9F5] p-3 text-sm font-medium text-[#132A1C]">
            <input
              type="checkbox"
              checked={hasDiscount}
              onChange={(e) => updateParams({ hasDiscount: e.target.checked })}
              className="h-4 w-4 accent-[#14532D]"
            />
            Special Offers / Discounts Only
          </label>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#C6D8CB] bg-white p-14 text-center">
              <h3 className="text-lg font-bold text-[#132A1C]">No matching products found</h3>
              <p className="mt-1 text-sm text-[#526B5B]">
                Try adjusting your search keywords, price range, or category filter.
              </p>
              <button type="button" onClick={clearAllFilters} className="gb-btn-primary mt-5">
                Clear All Filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product._id || product.id} product={product} mode="shop" />
                ))}
              </div>

              {/* Pagination */}
              {meta.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={meta.currentPage <= 1}
                    onClick={() => updateParams({ page: meta.currentPage - 1 })}
                    className="gb-btn-secondary px-3 py-2"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </button>

                  {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => updateParams({ page: p })}
                      className={`h-9 w-9 rounded-lg text-sm font-semibold transition-colors ${
                        p === meta.currentPage
                          ? "bg-[#14532D] text-white"
                          : "border border-[#D6E4DA] bg-white text-[#132A1C] hover:bg-[#E8F5EC]"
                      }`}
                    >
                      {p}
                    </button>
                  ))}

                  <button
                    type="button"
                    disabled={meta.currentPage >= meta.totalPages}
                    onClick={() => updateParams({ page: meta.currentPage + 1 })}
                    className="gb-btn-secondary px-3 py-2"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
