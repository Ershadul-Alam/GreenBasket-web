"use client";

import { useEffect, useState } from "react";
import { CreditCard } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatCurrency, formatDate } from "@/lib/api";
import { useApp } from "@/components/providers";

export default function AdminTransactionsPage() {
  const { sessionToken, sessionLoading } = useApp();
  const [transactions, setTransactions] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionLoading || !sessionToken) return;
    setLoading(true);
    const q = statusFilter !== "all" ? `?status=${encodeURIComponent(statusFilter)}` : "";
    apiFetch(`/api/payments/admin/transactions${q}`, {}, sessionToken)
      .then((res) => setTransactions(res.data || []))
      .catch((err) => toast.error(err.message || "Failed to load transactions."))
      .finally(() => setLoading(false));
  }, [sessionToken, sessionLoading, statusFilter]);

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#132A1C]">Payment Transactions</h2>
          <p className="text-sm text-[#526B5B]">Monitor Stripe and Cash on Delivery transactions.</p>
        </div>
        <select
          aria-label="Filter transactions by payment status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="gb-input w-48"
        >
          <option value="all">All Statuses</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="failed">Failed</option>
          <option value="refunded">Refunded</option>
        </select>
      </div>

      {loading ? (
        <div className="h-56 animate-pulse rounded-2xl bg-white" />
      ) : transactions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C6D8CB] bg-white p-14 text-center">
          <CreditCard className="mx-auto h-10 w-10 text-[#14532D]" />
          <p className="mt-3 text-lg font-bold text-[#132A1C]">No payment transactions found</p>
          <p className="mt-1 text-sm text-[#526B5B]">
            Transactions will appear here as customers complete orders.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#D6E4DA] bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#D6E4DA] bg-[#F7F9F5] text-xs uppercase text-[#526B5B]">
                <tr>
                  <th className="px-4 py-3">Transaction ID</th>
                  <th className="px-4 py-3">Order #</th>
                  <th className="px-4 py-3">Customer</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Method</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF3EE]">
                {transactions.map((t) => (
                  <tr key={t._id}>
                    <td className="max-w-[180px] truncate px-4 py-3 font-mono text-xs text-[#14532D]">
                      {t.transactionId}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold">{t.orderNumber}</td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-[#132A1C]">{t.customerName || "—"}</p>
                      <p className="text-xs text-[#526B5B]">{t.customerEmail}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold">{formatCurrency(t.amount)}</td>
                    <td className="px-4 py-3 uppercase text-xs font-semibold">{t.method}</td>
                    <td className="px-4 py-3 text-[#526B5B]">{formatDate(t.paidAt || t.createdAt)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${
                          t.status === "paid"
                            ? "bg-emerald-100 text-emerald-800"
                            : t.status === "failed"
                              ? "bg-red-100 text-red-700"
                              : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {t.status}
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
