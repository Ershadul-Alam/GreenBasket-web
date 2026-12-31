"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  Package,
  PlusCircle,
  ShoppingBasket,
  XCircle,
} from "lucide-react";
import { apiFetch, formatCurrency } from "@/lib/api";
import { useApp } from "@/components/providers";

const COLORS = ["#14532D", "#16A34A", "#EA580C", "#0D9488", "#DC2626", "#CA8A04"];

export default function ManagerOverviewPage() {
  const { sessionToken, sessionLoading } = useApp();
  const [data, setData] = useState(null);
  const [blockedMsg, setBlockedMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionLoading || !sessionToken) return;
    apiFetch("/api/dashboard/manager", {}, sessionToken)
      .then((res) => setData(res.data))
      .catch((err) => {
        if (err.status === 403) {
          setBlockedMsg(err.message);
        }
      })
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

  if (blockedMsg) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-10 text-center">
        <AlertTriangle className="mx-auto h-12 w-12 text-red-600" />
        <h2 className="mt-4 text-xl font-bold text-red-900">Account Restricted</h2>
        <p className="mt-2 text-sm text-red-700">{blockedMsg}</p>
        <p className="mt-1 text-xs text-red-600">
          Deactivated Store Managers cannot manage products or orders until reactivated by an Admin.
        </p>
      </div>
    );
  }

  const m = data?.metrics || {};
  const cards = [
    { label: "Total Products", value: m.totalProducts || 0, icon: ShoppingBasket },
    { label: "Available Stock", value: m.availableProducts || 0, icon: CheckCircle2 },
    { label: "Low Stock", value: m.lowStockProducts || 0, icon: AlertTriangle },
    { label: "Out of Stock", value: m.outOfStockProducts || 0, icon: XCircle },
    { label: "Total Orders", value: m.totalOrders || 0, icon: Package },
    { label: "Pending Orders", value: m.pendingOrders || 0, icon: Clock },
    { label: "Completed Orders", value: m.completedOrders || 0, icon: CheckCircle2 },
    { label: "Total Sales", value: formatCurrency(m.totalSales || 0), icon: DollarSign },
  ];

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-[#132A1C]">
            {data?.store?.name || "Store"} Overview
          </h2>
          <p className="text-sm text-[#526B5B]">
            Real-time analytics scoped strictly to your assigned store.
          </p>
        </div>
        <Link href="/dashboard/manager/products/create" className="gb-btn-primary">
          <PlusCircle className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="flex items-center justify-between rounded-2xl border border-[#D6E4DA] bg-white p-5 shadow-sm"
            >
              <div>
                <p className="text-xs font-medium text-[#526B5B]">{c.label}</p>
                <p className="mt-1 text-2xl font-bold text-[#132A1C]">{c.value}</p>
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
          <h3 className="mb-4 text-base font-bold text-[#132A1C]">Monthly Store Sales</h3>
          {data?.monthlySales?.length > 0 ? (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.monthlySales}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8F5EC" />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip formatter={(val) => formatCurrency(val)} />
                  <Area type="monotone" dataKey="sales" stroke="#14532D" fill="#E8F5EC" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="py-16 text-center text-sm text-[#526B5B]">No sales data yet.</p>
          )}
        </div>

        <div className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm">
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
            <p className="py-16 text-center text-sm text-[#526B5B]">No orders received yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
