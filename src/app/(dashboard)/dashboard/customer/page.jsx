"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";
import {
  CheckCircle2,
  Clock,
  Package,
  ShoppingBag,
  XCircle,
  ArrowRight,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatCurrency, formatDate } from "@/lib/api";
import { useApp } from "@/components/providers";

const PIE_COLORS = ["#14532D", "#16A34A", "#EA580C", "#0D9488", "#DC2626", "#CA8A04"];

export default function CustomerOverviewPage() {
  const { sessionToken, sessionLoading, user } = useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionLoading || !sessionToken) return;
    let active = true;
    apiFetch("/api/dashboard/customer", {}, sessionToken)
      .then((res) => {
        if (active) setData(res.data);
      })
      .catch((err) => {
        toast.error(err.message || "Failed to load dashboard overview.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [sessionToken, sessionLoading]);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-white" />
      </div>
    );
  }

  const m = data?.metrics || {
    totalOrders: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0,
    totalSpent: 0,
  };

  const statCards = [
    { label: "Total Orders", value: m.totalOrders, icon: Package, color: "text-[#14532D] bg-[#E8F5EC]" },
    { label: "Active / Pending", value: m.pendingOrders, icon: Clock, color: "text-amber-700 bg-amber-100" },
    { label: "Completed Orders", value: m.completedOrders, icon: CheckCircle2, color: "text-emerald-700 bg-emerald-100" },
    { label: "Cancelled Orders", value: m.cancelledOrders, icon: XCircle, color: "text-red-700 bg-red-100" },
  ];

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#132A1C]">
            Welcome back, {user?.name || "Shopper"}
          </h2>
          <p className="text-sm text-[#526B5B]">
            Track your grocery orders, active deliveries, and total spending.
          </p>
        </div>
        <Link href="/shop" className="gb-btn-primary">
          <ShoppingBag className="h-4 w-4" />
          Shop Groceries
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="flex items-center justify-between rounded-2xl border border-[#D6E4DA] bg-white p-5 shadow-sm"
            >
              <div>
                <p className="text-xs font-medium text-[#526B5B]">{card.label}</p>
                <p className="mt-1.5 text-3xl font-bold text-[#132A1C]">{card.value}</p>
              </div>
              <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.color}`}>
                <Icon className="h-6 w-6" />
              </span>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-base font-bold text-[#132A1C]">Monthly Spending ($)</h3>
          {data?.monthlySpending?.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.monthlySpending}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8F5EC" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip formatter={(val) => formatCurrency(val)} />
                  <Bar dataKey="spent" fill="#14532D" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-[#526B5B]">
              Place your first order to see monthly spending trends.
            </p>
          )}
        </div>

        <div className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-base font-bold text-[#132A1C]">Order Status Breakdown</h3>
          {data?.statusDistribution?.length > 0 ? (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.statusDistribution}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={85}
                    label={({ status, count }) => `${status}: ${count}`}
                  >
                    {data.statusDistribution.map((entry, idx) => (
                      <Cell key={entry.status} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-[#526B5B]">
              No order data available yet.
            </p>
          )}
        </div>
      </div>

      {/* Recent Orders */}
      <div className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-bold text-[#132A1C]">Recent Orders</h3>
          <Link
            href="/dashboard/customer/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] hover:underline"
          >
            View All <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {data?.recentOrders?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#D6E4DA] text-xs uppercase text-[#526B5B]">
                <tr>
                  <th className="py-3 pr-4">Order #</th>
                  <th className="py-3 pr-4">Store</th>
                  <th className="py-3 pr-4">Date</th>
                  <th className="py-3 pr-4">Total</th>
                  <th className="py-3 pr-4">Payment</th>
                  <th className="py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF3EE]">
                {data.recentOrders.map((ord) => (
                  <tr key={ord._id}>
                    <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#14532D]">
                      <Link href={`/dashboard/customer/orders/${ord._id}`} className="hover:underline">
                        {ord.orderNumber}
                      </Link>
                    </td>
                    <td className="py-3 pr-4">{ord.storeName}</td>
                    <td className="py-3 pr-4 text-[#526B5B]">{formatDate(ord.createdAt)}</td>
                    <td className="py-3 pr-4 font-semibold">{formatCurrency(ord.totalAmount)}</td>
                    <td className="py-3 pr-4 uppercase text-xs font-semibold">{ord.paymentStatus}</td>
                    <td className="py-3">
                      <span className="rounded-full bg-[#E8F5EC] px-2.5 py-0.5 text-xs font-semibold capitalize text-[#14532D]">
                        {ord.orderStatus}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-10 text-center">
            <p className="text-sm text-[#526B5B]">You haven&apos;t placed any orders yet.</p>
            <Link href="/shop" className="gb-btn-secondary mt-3">
              Browse Products
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
