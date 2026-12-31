"use client";

import { useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  ShoppingBasket,
  Store,
  UserCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatCurrency } from "@/lib/api";
import { useApp } from "@/components/providers";

const COLORS = ["#14532D", "#16A34A", "#EA580C", "#0D9488", "#DC2626", "#CA8A04"];

export default function AdminOverviewPage() {
  const { sessionToken, sessionLoading } = useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionLoading || !sessionToken) return;
    apiFetch("/api/dashboard/admin", {}, sessionToken)
      .then((res) => setData(res.data))
      .catch((err) => toast.error(err.message || "Failed to load admin analytics."))
      .finally(() => setLoading(false));
  }, [sessionToken, sessionLoading]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-white" />
        ))}
      </div>
    );
  }

  const m = data?.metrics || {};
  const kpis = [
    { label: "Total Customers", value: m.totalCustomers || 0, icon: Users },
    { label: "Store Managers", value: m.totalStoreManagers || 0, icon: UserCheck },
    { label: "Total Stores", value: m.totalStores || 0, icon: Store },
    { label: "Total Products", value: m.totalProducts || 0, icon: ShoppingBasket },
    { label: "Total Orders", value: m.totalOrders || 0, icon: Package },
    { label: "Pending Orders", value: m.pendingOrders || 0, icon: Clock },
    { label: "Delivered Orders", value: m.deliveredOrders || 0, icon: CheckCircle2 },
    { label: "Total Revenue", value: formatCurrency(m.totalRevenue || 0), icon: DollarSign },
  ];

  return (
    <div className="w-full space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-[#132A1C]">Platform Analytics Overview</h2>
        <p className="text-sm text-[#526B5B]">
          Calculated live on MongoDB via aggregation pipelines across all stores and orders.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((k) => {
          const Icon = k.icon;
          return (
            <div
              key={k.label}
              className="flex items-center justify-between rounded-2xl border border-[#D6E4DA] bg-white p-5 shadow-sm"
            >
              <div>
                <p className="text-xs font-medium text-[#526B5B]">{k.label}</p>
                <p className="mt-1 text-2xl font-bold text-[#132A1C]">{k.value}</p>
              </div>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F5EC] text-[#14532D]">
                <Icon className="h-5 w-5" />
              </span>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-base font-bold text-[#132A1C]">Monthly Revenue &amp; Orders</h3>
          {data?.monthlyTrends?.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8F5EC" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Line type="monotone" dataKey="revenue" stroke="#14532D" strokeWidth={2.5} name="Revenue ($)" />
                  <Line type="monotone" dataKey="orders" stroke="#EA580C" strokeWidth={2.5} name="Orders" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-20 text-center text-sm text-[#526B5B]">No order trends yet.</p>
          )}
        </div>

        <div className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-base font-bold text-[#132A1C]">Products by Category</h3>
          {data?.categoryPerformance?.length > 0 ? (
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.categoryPerformance}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8F5EC" />
                  <XAxis dataKey="category" fontSize={11} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="productCount" fill="#16A34A" radius={[6, 6, 0, 0]} name="Products" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-20 text-center text-sm text-[#526B5B]">No category data yet.</p>
          )}
        </div>

        <div className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm lg:col-span-2">
          <h3 className="mb-4 text-base font-bold text-[#132A1C]">Order Status Distribution</h3>
          {data?.statusDistribution?.length > 0 ? (
            <div className="h-64">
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
                      <Cell key={entry.status} fill={COLORS[idx % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-[#526B5B]">No orders recorded yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
