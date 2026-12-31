"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { apiFetch } from "@/lib/api";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch("/api/categories")
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#16A34A]">
          Explore Aisles
        </p>
        <h1 className="gb-section-heading mt-1">Grocery Categories</h1>
        <p className="mt-2 max-w-2xl text-sm text-[#526B5B]">
          Browse fresh produce, dairy, bakery, pantry staples, beverages, and organic snacks from
          our partner grocery stores.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="h-64 animate-pulse rounded-2xl bg-[#E8F5EC]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((cat) => (
            <Link
              key={cat._id || cat.id}
              href={`/shop?category=${encodeURIComponent(cat._id || cat.id)}`}
              className="group overflow-hidden rounded-2xl border border-[#D6E4DA] bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#EDF3EE]">
                <img
                  src={
                    cat.image ||
                    "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&q=80"
                  }
                  alt={cat.name}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-bold text-[#132A1C]">{cat.name}</h2>
                  <span className="rounded-full bg-[#E8F5EC] px-2.5 py-0.5 text-xs font-semibold text-[#14532D]">
                    {cat.productCount || 0} items
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-[#526B5B]">{cat.description}</p>
                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#14532D] group-hover:text-[#16A34A]">
                  Browse aisle <ArrowRight className="h-4 w-4" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
