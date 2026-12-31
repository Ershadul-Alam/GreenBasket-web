"use client";

import { useCallback, useEffect, useState } from "react";
import { Package } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatCurrency, formatDate } from "@/lib/api";
import { useApp } from "@/components/providers";

const TRANSITIONS = {
  pending: ["confirmed", "processing", "cancelled"],
  confirmed: ["processing", "ready-for-delivery", "cancelled"],
  processing: ["ready-for-delivery", "out-for-delivery", "cancelled"],
  "ready-for-delivery": ["out-for-delivery", "delivered", "cancelled"],
  "out-for-delivery": ["delivered"],
  delivered: [],
  cancelled: [],
};

export default function ManagerOrdersPage() {
  const { sessionToken, sessionLoading } = useApp();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState("");

  const loadOrders = useCallback(async () => {
    if (!sessionToken) return;
    try {
      setLoading(true);
      const res = await apiFetch("/api/orders/manager/store-orders", {}, sessionToken);
      setOrders(res.data || []);
    } catch (err) {
      toast.error(err.message || "Failed to load store orders.");
    } finally {
      setLoading(false);
    }
  }, [sessionToken]);

  useEffect(() => {
    if (!sessionLoading && sessionToken) loadOrders();
  }, [sessionLoading, sessionToken, loadOrders]);

  async function handleStatusChange(orderId, nextStatus) {
    setUpdatingId(orderId);
    try {
      await apiFetch(
        `/api/orders/${orderId}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ orderStatus: nextStatus }),
        },
        sessionToken
      );
      toast.success(`Order status updated to "${nextStatus}".`);
      await loadOrders();
    } catch (err) {
      toast.error(err.message || "Status update failed.");
    } finally {
      setUpdatingId("");
    }
  }

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#132A1C]">Manage Store Orders</h2>
        <p className="text-sm text-[#526B5B]">
          Confirm incoming orders and update fulfillment status step by step.
        </p>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C6D8CB] bg-white p-14 text-center">
          <Package className="mx-auto h-10 w-10 text-[#14532D]" />
          <p className="mt-3 text-lg font-bold text-[#132A1C]">No incoming orders yet</p>
          <p className="mt-1 text-sm text-[#526B5B]">Orders placed for your store will appear here immediately.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#D6E4DA] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#D6E4DA] bg-[#F7F9F5] text-xs uppercase text-[#526B5B]">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF3EE]">
                {orders.map((ord) => {
                  const nextOptions = TRANSITIONS[ord.orderStatus] || [];
                  return (
                    <tr key={ord._id}>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#14532D]">
                        {ord.orderNumber}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-[#132A1C]">{ord.deliveryInfo?.customerName || ord.customerName}</p>
                        <p className="text-xs text-[#526B5B]">{ord.deliveryInfo?.contactNumber}</p>
                      </td>
                      <td className="px-4 py-3 text-[#526B5B]">{formatDate(ord.createdAt)}</td>
                      <td className="px-4 py-3 font-semibold">{formatCurrency(ord.totalAmount)}</td>
                      <td className="px-4 py-3 text-xs font-semibold uppercase">
                        {ord.paymentStatus} ({ord.paymentMethod})
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-[#E8F5EC] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#14532D]">
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        {nextOptions.length === 0 ? (
                          <span className="text-xs text-[#526B5B]">Final</span>
                        ) : (
                          <select
                            disabled={updatingId === ord._id}
                            defaultValue=""
                            onChange={(e) => {
                              if (e.target.value) handleStatusChange(ord._id, e.target.value);
                            }}
                            className="gb-input w-44 py-1.5 text-xs"
                          >
                            <option value="">Change to...</option>
                            {nextOptions.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
