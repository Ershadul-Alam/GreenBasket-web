"use client";

import { useCallback, useEffect, useState } from "react";
import { PlusCircle, Store } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useApp } from "@/components/providers";

export default function AdminStoresPage() {
  const { sessionToken, sessionLoading } = useApp();
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newStore, setNewStore] = useState({ name: "", address: "", contactNumber: "", description: "" });

  const loadStores = useCallback(async () => {
    if (!sessionToken) return;
    try {
      setLoading(true);
      const res = await apiFetch("/api/stores/admin/all", {}, sessionToken);
      setStores(res.data || []);
    } catch (err) {
      toast.error(err.message || "Failed to load stores.");
    } finally {
      setLoading(false);
    }
  }, [sessionToken]);

  useEffect(() => {
    if (!sessionLoading && sessionToken) loadStores();
  }, [sessionLoading, sessionToken, loadStores]);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      await apiFetch("/api/stores", { method: "POST", body: JSON.stringify(newStore) }, sessionToken);
      toast.success("Store created!");
      setNewStore({ name: "", address: "", contactNumber: "", description: "" });
      await loadStores();
    } catch (err) {
      toast.error(err.message || "Failed to create store.");
    }
  }

  async function toggleStore(store) {
    try {
      await apiFetch(
        `/api/stores/${store._id}`,
        { method: "PATCH", body: JSON.stringify({ isActive: !store.isActive }) },
        sessionToken
      );
      toast.success(`Store ${!store.isActive ? "activated" : "deactivated"}.`);
      await loadStores();
    } catch (err) {
      toast.error(err.message || "Failed to update store.");
    }
  }

  return (
    <div className="w-full space-y-6">
      <h2 className="text-2xl font-bold text-[#132A1C]">Manage Stores</h2>

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-[#D6E4DA] bg-white p-5 shadow-sm sm:grid-cols-2 lg:grid-cols-5"
      >
        <input
          required
          placeholder="Store name"
          value={newStore.name}
          onChange={(e) => setNewStore({ ...newStore, name: e.target.value })}
          className="gb-input"
        />
        <input
          placeholder="Address"
          value={newStore.address}
          onChange={(e) => setNewStore({ ...newStore, address: e.target.value })}
          className="gb-input"
        />
        <input
          placeholder="Contact number"
          value={newStore.contactNumber}
          onChange={(e) => setNewStore({ ...newStore, contactNumber: e.target.value })}
          className="gb-input"
        />
        <input
          placeholder="Short description"
          value={newStore.description}
          onChange={(e) => setNewStore({ ...newStore, description: e.target.value })}
          className="gb-input"
        />
        <button type="submit" className="gb-btn-primary">
          <PlusCircle className="h-4 w-4" />
          Add Store
        </button>
      </form>

      {loading ? (
        <div className="h-52 animate-pulse rounded-2xl bg-white" />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {stores.map((s) => (
            <div key={s._id} className="flex items-start justify-between gap-4 rounded-2xl border border-[#D6E4DA] bg-white p-5 shadow-sm">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Store className="h-4 w-4 text-[#14532D]" />
                  <h3 className="font-bold text-[#132A1C]">{s.name}</h3>
                </div>
                <p className="text-xs text-[#526B5B]">{s.address || "No address provided"}</p>
                <p className="text-xs text-[#526B5B]">
                  {s.productCount || 0} products &bull; Manager: {s.manager?.name || "Unassigned"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleStore(s)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                  s.isActive
                    ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                    : "bg-red-100 text-red-700 hover:bg-red-200"
                }`}
              >
                {s.isActive ? "Active" : "Inactive"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
