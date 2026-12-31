"use client";

import { useCallback, useEffect, useState } from "react";
import { PlusCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useApp } from "@/components/providers";
import { ConfirmDialog } from "@/components/confirm-dialog";

export default function AdminCategoriesPage() {
  const { sessionToken, sessionLoading } = useApp();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: "", description: "", image: "" });
  const [deleteTarget, setDeleteTarget] = useState(null);

  const loadCategories = useCallback(async () => {
    if (!sessionToken) return;
    try {
      setLoading(true);
      const res = await apiFetch("/api/categories/admin/all", {}, sessionToken);
      setCategories(res.data || []);
    } catch (err) {
      toast.error(err.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  }, [sessionToken]);

  useEffect(() => {
    if (!sessionLoading && sessionToken) loadCategories();
  }, [sessionLoading, sessionToken, loadCategories]);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await apiFetch("/api/categories", { method: "POST", body: JSON.stringify(form) }, sessionToken);
      toast.success("Category created!");
      setForm({ name: "", description: "", image: "" });
      await loadCategories();
    } catch (err) {
      toast.error(err.message || "Failed to create category.");
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      await apiFetch(`/api/categories/${deleteTarget._id}`, { method: "DELETE" }, sessionToken);
      toast.success("Category deleted.");
      setDeleteTarget(null);
      await loadCategories();
    } catch (err) {
      toast.error(err.message || "Cannot delete category.");
      setDeleteTarget(null);
    }
  }

  return (
    <div className="w-full space-y-6">
      <h2 className="text-2xl font-bold text-[#132A1C]">Manage Categories</h2>

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-[#D6E4DA] bg-white p-5 shadow-sm md:grid-cols-4"
      >
        <input
          required
          placeholder="Category name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="gb-input"
        />
        <input
          placeholder="Description"
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="gb-input"
        />
        <input
          placeholder="Image URL"
          value={form.image}
          onChange={(e) => setForm({ ...form, image: e.target.value })}
          className="gb-input"
        />
        <button type="submit" className="gb-btn-primary">
          <PlusCircle className="h-4 w-4" />
          Add Category
        </button>
      </form>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-white" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#D6E4DA] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#D6E4DA] bg-[#F7F9F5] text-xs uppercase text-[#526B5B]">
                <tr>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Products</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF3EE]">
                {categories.map((c) => (
                  <tr key={c._id}>
                    <td className="px-4 py-3 font-semibold text-[#132A1C]">{c.name}</td>
                    <td className="px-4 py-3 text-[#526B5B]">{c.description || "—"}</td>
                    <td className="px-4 py-3">{c.productCount || 0}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(c)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete category?"
        description={`Categories still referenced by products cannot be deleted. Delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
