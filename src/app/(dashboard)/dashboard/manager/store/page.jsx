"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, PlusCircle, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatCurrency } from "@/lib/api";
import { useApp } from "@/components/providers";
import { StockBadge } from "@/components/product-card";
import { ConfirmDialog } from "@/components/confirm-dialog";

export default function ManagerStoreProductsPage() {
  const { sessionToken, sessionLoading } = useApp();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadData = useCallback(async () => {
    if (!sessionToken) return;
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        apiFetch("/api/products/manager/my-products", {}, sessionToken),
        apiFetch("/api/categories"),
      ]);
      setProducts(prodRes.data || []);
      setCategories(catRes.data || []);
    } catch (err) {
      toast.error(err.message || "Failed to load store products.");
    } finally {
      setLoading(false);
    }
  }, [sessionToken]);

  useEffect(() => {
    if (!sessionLoading && sessionToken) loadData();
  }, [sessionLoading, sessionToken, loadData]);

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      await apiFetch(
        `/api/products/${editing._id}`,
        {
          method: "PATCH",
          body: JSON.stringify({
            name: editing.name,
            description: editing.description,
            categoryId: editing.categoryId,
            unit: editing.unit,
            price: Number(editing.price),
            discountedPrice:
              editing.discountedPrice === "" || editing.discountedPrice === null
                ? null
                : Number(editing.discountedPrice),
            stockQuantity: Number(editing.stockQuantity),
            image: editing.image,
            isFeatured: Boolean(editing.isFeatured),
          }),
        },
        sessionToken
      );
      toast.success("Product updated successfully!");
      setEditing(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || "Failed to update product.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await apiFetch(`/api/products/${deleteTarget._id}`, { method: "DELETE" }, sessionToken);
      toast.success("Product removed from your store.");
      setDeleteTarget(null);
      await loadData();
    } catch (err) {
      toast.error(err.message || "Failed to delete product.");
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#132A1C]">My Store Products</h2>
          <p className="text-sm text-[#526B5B]">Manage inventory and pricing for your assigned store.</p>
        </div>
        <Link href="/dashboard/manager/products/create" className="gb-btn-primary">
          <PlusCircle className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C6D8CB] bg-white p-14 text-center">
          <p className="text-lg font-bold text-[#132A1C]">No products in your store yet</p>
          <p className="mt-1 text-sm text-[#526B5B]">Start adding grocery items so customers can shop.</p>
          <Link href="/dashboard/manager/products/create" className="gb-btn-primary mt-5">
            Add First Product
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#D6E4DA] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#D6E4DA] bg-[#F7F9F5] text-xs uppercase text-[#526B5B]">
                <tr>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF3EE]">
                {products.map((p) => (
                  <tr key={p._id}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={p.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&q=80"}
                          alt={p.name}
                          className="h-11 w-11 rounded-lg object-cover"
                        />
                        <div>
                          <p className="font-semibold text-[#132A1C]">{p.name}</p>
                          <p className="text-xs text-[#526B5B]">Unit: {p.unit}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">{p.categoryName}</td>
                    <td className="px-4 py-3">
                      <span className="font-bold text-[#14532D]">{formatCurrency(p.effectivePrice)}</span>
                      {p.hasDiscount && (
                        <span className="ml-1.5 text-xs text-[#526B5B] line-through">
                          {formatCurrency(p.price)}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium">{p.stockQuantity}</td>
                    <td className="px-4 py-3">
                      <StockBadge status={p.stockStatus} />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setEditing({
                              ...p,
                              discountedPrice: p.discountedPrice ?? "",
                            })
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-[#D6E4DA] px-2.5 py-1.5 text-xs font-semibold text-[#14532D] hover:bg-[#E8F5EC]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(p)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-[#D6E4DA] pb-3">
              <h3 className="text-lg font-bold text-[#132A1C]">Edit Product</h3>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-1 hover:bg-[#F7F9F5]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#132A1C]">Name</label>
                <input
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="gb-input"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#132A1C]">Category</label>
                  <select
                    value={editing.categoryId}
                    onChange={(e) => setEditing({ ...editing, categoryId: e.target.value })}
                    className="gb-input"
                  >
                    {categories.map((c) => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#132A1C]">Unit</label>
                  <input
                    required
                    value={editing.unit}
                    onChange={(e) => setEditing({ ...editing, unit: e.target.value })}
                    className="gb-input"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#132A1C]">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={editing.price}
                    onChange={(e) => setEditing({ ...editing, price: e.target.value })}
                    className="gb-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#132A1C]">Discount Price</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={editing.discountedPrice}
                    onChange={(e) => setEditing({ ...editing, discountedPrice: e.target.value })}
                    className="gb-input"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#132A1C]">Stock Qty</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={editing.stockQuantity}
                    onChange={(e) => setEditing({ ...editing, stockQuantity: e.target.value })}
                    className="gb-input"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#132A1C]">Image URL</label>
                <input
                  value={editing.image || ""}
                  onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                  className="gb-input"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#132A1C]">Description</label>
                <textarea
                  rows={3}
                  value={editing.description}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                  className="gb-input"
                />
              </div>
              <label className="flex items-center gap-2 text-sm font-medium text-[#132A1C]">
                <input
                  type="checkbox"
                  checked={Boolean(editing.isFeatured)}
                  onChange={(e) => setEditing({ ...editing, isFeatured: e.target.checked })}
                  className="h-4 w-4 accent-[#14532D]"
                />
                Feature on Homepage
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setEditing(null)} className="gb-btn-secondary">
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="gb-btn-primary">
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete product?"
        description={`"${deleteTarget?.name}" will be removed from the shop. Past order history remains intact.`}
        confirmLabel="Delete Product"
        destructive
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
