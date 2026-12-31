"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatCurrency } from "@/lib/api";
import { useApp } from "@/components/providers";
import { StockBadge } from "@/components/product-card";

export default function AdminProductsPage() {
  const { sessionToken, sessionLoading } = useApp();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionLoading || !sessionToken) return;
    const q = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
    apiFetch(`/api/products/admin/all${q}`, {}, sessionToken)
      .then((res) => setProducts(res.data || []))
      .catch((err) => toast.error(err.message || "Failed to load products."))
      .finally(() => setLoading(false));
  }, [sessionToken, sessionLoading, search]);

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#132A1C]">All Platform Products</h2>
          <p className="text-sm text-[#526B5B]">Monitor inventory across all partner grocery stores.</p>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#526B5B]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products or stores..."
            className="gb-input w-64 pl-9"
          />
        </div>
      </div>

      {loading ? (
        <div className="h-56 animate-pulse rounded-2xl bg-white" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#D6E4DA] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#D6E4DA] bg-[#F7F9F5] text-xs uppercase text-[#526B5B]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Store</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF3EE]">
                {products.map((p) => (
                  <tr key={p._id}>
                    <td className="px-4 py-3 font-semibold text-[#132A1C]">{p.name}</td>
                    <td className="px-4 py-3">{p.storeName}</td>
                    <td className="px-4 py-3">{p.categoryName}</td>
                    <td className="px-4 py-3 font-semibold text-[#14532D]">
                      {formatCurrency(p.effectivePrice)} / {p.unit}
                    </td>
                    <td className="px-4 py-3">
                      <StockBadge status={p.stockStatus} />
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold">
                      {p.isActive ? "Yes" : "Archived"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
