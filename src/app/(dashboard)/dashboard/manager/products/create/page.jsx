"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, PlusCircle, Upload } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useApp } from "@/components/providers";

export default function CreateProductPage() {
  const router = useRouter();
  const { sessionToken, sessionLoading } = useApp();
  const [categories, setCategories] = useState([]);
  const [store, setStore] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    name: "",
    description: "",
    categoryId: "",
    price: "",
    discountedPrice: "",
    unit: "kg",
    stockQuantity: "",
    image: "",
    isFeatured: false,
  });

  useEffect(() => {
    if (sessionLoading || !sessionToken) return;
    Promise.all([
      apiFetch("/api/categories"),
      apiFetch("/api/stores/my-store", {}, sessionToken),
    ])
      .then(([catRes, storeRes]) => {
        const cats = catRes.data || [];
        setCategories(cats);
        setStore(storeRes.data);
        if (cats.length > 0) {
          setForm((prev) => ({ ...prev, categoryId: prev.categoryId || cats[0]._id }));
        }
      })
      .catch((err) => toast.error(err.message || "Could not load store information."));
  }, [sessionToken, sessionLoading]);

  async function handleImageUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      toast.info("No ImgBB API key configured — paste an image URL directly below.");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("image", file);
      const res = await fetch(`https://api.imgbb.com/1/upload?key=${apiKey}`, {
        method: "POST",
        body: fd,
      });
      const json = await res.json();
      if (json?.data?.url) {
        setForm((prev) => ({ ...prev, image: json.data.url }));
        toast.success("Product image uploaded!");
      } else {
        toast.error("Image upload failed. You can paste a direct URL instead.");
      }
    } catch {
      toast.error("Image upload error.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.categoryId || !form.price || form.stockQuantity === "") {
      toast.error("Please fill in all required product fields.");
      return;
    }
    setSubmitting(true);
    try {
      await apiFetch(
        "/api/products",
        {
          method: "POST",
          body: JSON.stringify({
            ...form,
            price: Number(form.price),
            discountedPrice: form.discountedPrice ? Number(form.discountedPrice) : null,
            stockQuantity: Number(form.stockQuantity),
          }),
        },
        sessionToken
      );
      toast.success("Product added to your store!");
      router.push("/dashboard/manager/store");
    } catch (err) {
      toast.error(err.message || "Failed to create product.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="w-full max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#132A1C]">Add New Product</h2>
        <p className="text-sm text-[#526B5B]">
          Products created here are strictly assigned to{" "}
          <strong>{store?.name || "your store"}</strong>.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm"
      >
        {/* Image Upload */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">
              Upload Product Image
            </label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-[#C6D8CB] bg-[#F7F9F5] px-4 py-3 text-sm font-semibold text-[#14532D] hover:bg-[#E8F5EC]">
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {uploading ? "Uploading..." : "Choose Image File"}
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">
              Or Image URL
            </label>
            <input
              type="url"
              value={form.image}
              onChange={(e) => setForm({ ...form, image: e.target.value })}
              placeholder="https://..."
              className="gb-input"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Category</label>
            <select
              required
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              className="gb-input"
            >
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Store Name</label>
            <input
              type="text"
              disabled
              value={store?.name || "Loading store..."}
              className="gb-input bg-[#F7F9F5] opacity-80"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Product Name</label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Organic Fuji Apples"
            className="gb-input"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Description</label>
          <textarea
            rows={3}
            required
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Describe freshness, origin, and best uses..."
            className="gb-input"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Price ($)</label>
            <input
              type="number"
              step="0.01"
              min="0.01"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              className="gb-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">
              Discounted ($)
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              value={form.discountedPrice}
              onChange={(e) => setForm({ ...form, discountedPrice: e.target.value })}
              placeholder="Optional"
              className="gb-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Unit</label>
            <select
              value={form.unit}
              onChange={(e) => setForm({ ...form, unit: e.target.value })}
              className="gb-input"
            >
              <option value="kg">kg</option>
              <option value="g">g</option>
              <option value="litre">litre</option>
              <option value="ml">ml</option>
              <option value="pcs">pcs</option>
              <option value="dozen">dozen</option>
              <option value="pack">pack</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#132A1C]">Stock Qty</label>
            <input
              type="number"
              min="0"
              required
              value={form.stockQuantity}
              onChange={(e) => setForm({ ...form, stockQuantity: e.target.value })}
              className="gb-input"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm font-medium text-[#132A1C]">
          <input
            type="checkbox"
            checked={form.isFeatured}
            onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
            className="h-4 w-4 accent-[#14532D]"
          />
          Display in Homepage Featured Products
        </label>

        <button type="submit" disabled={submitting} className="gb-btn-primary py-3">
          {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <PlusCircle className="h-4 w-4" />}
          {submitting ? "Saving Product..." : "Add Product"}
        </button>
      </form>
    </div>
  );
}
