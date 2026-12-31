"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Eye, Package, RotateCcw, XCircle } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatCurrency, formatDate } from "@/lib/api";
import { useApp } from "@/components/providers";
import { ConfirmDialog } from "@/components/confirm-dialog";

export default function CustomerOrdersPage() {
  const { sessionToken, sessionLoading } = useApp();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  const loadOrders = useCallback(async () => {
    if (!sessionToken) return;
    try {
      setLoading(true);
      const res = await apiFetch("/api/orders/my-orders", {}, sessionToken);
      setOrders(res.data || []);
    } catch (err) {
      toast.error(err.message || "Failed to fetch orders.");
    } finally {
      setLoading(false);
    }
  }, [sessionToken]);

  useEffect(() => {
    if (!sessionLoading && sessionToken) loadOrders();
  }, [sessionLoading, sessionToken, loadOrders]);

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    try {
      await apiFetch(`/api/orders/${cancelTarget._id}/cancel`, { method: "PATCH" }, sessionToken);
      toast.success(`Order ${cancelTarget.orderNumber} cancelled.`);
      setCancelTarget(null);
      await loadOrders();
    } catch (err) {
      toast.error(err.message || "Could not cancel order.");
    } finally {
      setCancelling(false);
    }
  }

  async function handleRetryStripe(checkoutGroupId) {
    try {
      const res = await apiFetch(
        `/api/payments/retry/${checkoutGroupId}`,
        { method: "POST" },
        sessionToken
      );
      if (res.data?.url) window.location.href = res.data.url;
    } catch (err) {
      toast.error(err.message || "Could not restart payment.");
    }
  }

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#132A1C]">My Orders</h2>
        <p className="text-sm text-[#526B5B]">Track deliveries, inspect receipts, or cancel eligible orders.</p>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C6D8CB] bg-white p-14 text-center">
          <Package className="mx-auto h-10 w-10 text-[#14532D]" />
          <h3 className="mt-3 text-lg font-bold text-[#132A1C]">No orders placed yet</h3>
          <p className="mt-1 text-sm text-[#526B5B]">Once you check out, your order history will appear here.</p>
          <Link href="/shop" className="gb-btn-primary mt-5">
            Browse Shop
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#D6E4DA] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#D6E4DA] bg-[#F7F9F5] text-xs uppercase text-[#526B5B]">
                <tr>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Store</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Payment</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF3EE]">
                {orders.map((ord) => {
                  const canCancel = ["pending", "confirmed"].includes(ord.orderStatus);
                  const canRetryPay =
                    ord.paymentMethod === "stripe" &&
                    ord.paymentStatus !== "paid" &&
                    ord.orderStatus !== "cancelled";
                  return (
                    <tr key={ord._id}>
                      <td className="px-4 py-3 font-mono text-xs font-semibold text-[#14532D]">
                        {ord.orderNumber}
                      </td>
                      <td className="px-4 py-3">{ord.storeName}</td>
                      <td className="px-4 py-3 text-[#526B5B]">{formatDate(ord.createdAt)}</td>
                      <td className="px-4 py-3 font-semibold">{formatCurrency(ord.totalAmount)}</td>
                      <td className="px-4 py-3">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                            ord.paymentStatus === "paid"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {ord.paymentStatus} ({ord.paymentMethod})
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-[#E8F5EC] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#14532D]">
                          {ord.orderStatus}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Link
                            href={`/dashboard/customer/orders/${ord._id}`}
                            className="inline-flex items-center gap-1 rounded-lg border border-[#D6E4DA] px-2.5 py-1.5 text-xs font-semibold text-[#14532D] hover:bg-[#E8F5EC]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Details
                          </Link>
                          {canRetryPay && (
                            <button
                              type="button"
                              onClick={() => handleRetryStripe(ord.checkoutGroupId)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[#14532D] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#166534]"
                            >
                              <RotateCcw className="h-3.5 w-3.5" />
                              Pay
                            </button>
                          )}
                          {canCancel && (
                            <button
                              type="button"
                              onClick={() => setCancelTarget(ord)}
                              className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Cancel this order?"
        description={`Order ${cancelTarget?.orderNumber} will be cancelled and reserved stock will be restored.`}
        confirmLabel="Yes, Cancel Order"
        destructive
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
