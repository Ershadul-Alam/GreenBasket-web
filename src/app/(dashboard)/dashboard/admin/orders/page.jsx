"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { apiFetch, formatCurrency, formatDate } from "@/lib/api";
import { useApp } from "@/components/providers";

export default function AdminOrdersPage() {
  const { sessionToken, sessionLoading } = useApp();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionLoading || !sessionToken) return;
    const q = status !== "all" ? `?status=${encodeURIComponent(status)}` : "";
    apiFetch(`/api/orders/admin/all${q}`, {}, sessionToken)
      .then((res) => setOrders(res.data || []))
      .catch((err) => toast.error(err.message || "Failed to load orders."))
      .finally(() => setLoading(false));
  }, [sessionToken, sessionLoading, status]);

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold text-[#132A1C]">All Orders</h2>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="gb-input w-48">
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="processing">Processing</option>
          <option value="ready-for-delivery">Ready for Delivery</option>
          <option value="out-for-delivery">Out for Delivery</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {loading ? (
        <div className="h-56 animate-pulse rounded-2xl bg-white" />
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C6D8CB] bg-white p-12 text-center text-sm text-[#526B5B]">
          No orders found for the selected filter.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#D6E4DA] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#D6E4DA] bg-[#F7F9F5] text-xs uppercase text-[#526B5B]">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Store</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF3EE]">
                {orders.map((o) => (
                  <tr key={o._id}>
                    <td className="px-4 py-3 font-mono text-xs font-semibold text-[#14532D]">{o.orderNumber}</td>
                    <td className="px-4 py-3">{o.deliveryInfo?.customerName || o.customerName}</td>
                    <td className="px-4 py-3">{o.storeName}</td>
                    <td className="px-4 py-3 text-[#526B5B]">{formatDate(o.createdAt)}</td>
                    <td className="px-4 py-3 font-semibold">{formatCurrency(o.totalAmount)}</td>
                    <td className="px-4 py-3 text-xs font-semibold uppercase">
                      {o.paymentStatus} ({o.paymentMethod})
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-[#E8F5EC] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#14532D]">
                        {o.orderStatus}
                      </span>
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
