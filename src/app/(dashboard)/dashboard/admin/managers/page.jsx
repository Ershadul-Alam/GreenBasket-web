"use client";

import { useCallback, useEffect, useState } from "react";
import { UserCheck, ShieldOff } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { useApp } from "@/components/providers";
import { ConfirmDialog } from "@/components/confirm-dialog";

export default function ManageManagersPage() {
  const { sessionToken, sessionLoading } = useApp();
  const [managers, setManagers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toggleTarget, setToggleTarget] = useState(null);
  const [updating, setUpdating] = useState(false);

  const loadManagers = useCallback(async () => {
    if (!sessionToken) return;
    try {
      setLoading(true);
      const res = await apiFetch("/api/users/managers", {}, sessionToken);
      setManagers(res.data || []);
    } catch (err) {
      toast.error(err.message || "Failed to load Store Managers.");
    } finally {
      setLoading(false);
    }
  }, [sessionToken]);

  useEffect(() => {
    if (!sessionLoading && sessionToken) loadManagers();
  }, [sessionLoading, sessionToken, loadManagers]);

  async function handleConfirmToggle() {
    if (!toggleTarget) return;
    setUpdating(true);
    try {
      const nextActive = !toggleTarget.isActive;
      await apiFetch(
        `/api/users/${toggleTarget._id}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ isActive: nextActive }),
        },
        sessionToken
      );
      toast.success(
        `${toggleTarget.name} has been ${nextActive ? "activated" : "deactivated"}.`
      );
      setToggleTarget(null);
      await loadManagers();
    } catch (err) {
      toast.error(err.message || "Failed to update manager status.");
    } finally {
      setUpdating(false);
    }
  }

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#132A1C]">Manage Store Managers</h2>
        <p className="text-sm text-[#526B5B]">
          Activate or deactivate Store Manager accounts. Deactivated managers are blocked from
          managing stores, products, and orders.
        </p>
      </div>

      {loading ? (
        <div className="h-56 animate-pulse rounded-2xl bg-white" />
      ) : managers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C6D8CB] bg-white p-12 text-center text-sm text-[#526B5B]">
          No Store Managers registered yet.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#D6E4DA] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#D6E4DA] bg-[#F7F9F5] text-xs uppercase text-[#526B5B]">
                <tr>
                  <th className="px-4 py-3">Manager</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Assigned Store</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF3EE]">
                {managers.map((m) => (
                  <tr key={m._id}>
                    <td className="px-4 py-3 font-semibold text-[#132A1C]">{m.name}</td>
                    <td className="px-4 py-3 text-[#526B5B]">{m.email}</td>
                    <td className="px-4 py-3">{m.store?.name || "Unassigned"}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          m.isActive
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {m.isActive ? "Active" : "Deactivated"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setToggleTarget(m)}
                        className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                          m.isActive
                            ? "border border-red-200 text-red-600 hover:bg-red-50"
                            : "bg-[#14532D] text-white hover:bg-[#166534]"
                        }`}
                      >
                        {m.isActive ? <ShieldOff className="h-3.5 w-3.5" /> : <UserCheck className="h-3.5 w-3.5" />}
                        {m.isActive ? "Deactivate" : "Activate"}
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
        open={Boolean(toggleTarget)}
        title={toggleTarget?.isActive ? "Deactivate Store Manager?" : "Activate Store Manager?"}
        description={
          toggleTarget?.isActive
            ? `${toggleTarget?.name} will immediately lose access to manage their store's products and orders.`
            : `${toggleTarget?.name} will regain access to manage their assigned store.`
        }
        confirmLabel={toggleTarget?.isActive ? "Deactivate" : "Activate"}
        destructive={Boolean(toggleTarget?.isActive)}
        loading={updating}
        onConfirm={handleConfirmToggle}
        onCancel={() => setToggleTarget(null)}
      />
    </div>
  );
}
