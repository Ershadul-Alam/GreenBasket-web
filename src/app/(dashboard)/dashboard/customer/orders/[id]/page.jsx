"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, CheckCircle2, MapPin, Phone, User } from "lucide-react";
import { toast } from "sonner";
import { apiFetch, formatCurrency, formatDate } from "@/lib/api";
import { useApp } from "@/components/providers";

const TIMELINE = [
  "pending",
  "confirmed",
  "processing",
  "ready-for-delivery",
  "out-for-delivery",
  "delivered",
];

export default function OrderDetailsPage() {
  const { id } = useParams();
  const { sessionToken, sessionLoading } = useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (sessionLoading || !sessionToken || !id) return;
    apiFetch(`/api/orders/${id}`, {}, sessionToken)
      .then((res) => setData(res.data))
      .catch((err) => toast.error(err.message || "Failed to load order details."))
      .finally(() => setLoading(false));
  }, [sessionToken, sessionLoading, id]);

  if (loading) return <div className="h-72 animate-pulse rounded-2xl bg-white" />;
  if (!data?.order) {
    return (
      <div className="rounded-2xl bg-white p-10 text-center">
        <p className="font-semibold text-[#132A1C]">Order not found.</p>
        <Link href="/dashboard/customer/orders" className="gb-btn-primary mt-4">
          Back to Orders
        </Link>
      </div>
    );
  }

  const { order, payment } = data;
  const activeStepIdx = TIMELINE.indexOf(order.orderStatus);

  return (
    <div className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/dashboard/customer/orders"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#14532D] hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to My Orders
          </Link>
          <h2 className="mt-1 text-2xl font-bold text-[#132A1C]">
            Order {order.orderNumber}
          </h2>
          <p className="text-sm text-[#526B5B]">
            Placed on {formatDate(order.createdAt)} &bull; {order.storeName}
          </p>
        </div>
        <span className="rounded-full bg-[#E8F5EC] px-4 py-1.5 text-sm font-semibold capitalize text-[#14532D]">
          {order.orderStatus}
        </span>
      </div>

      {/* Status Timeline */}
      {order.orderStatus !== "cancelled" && (
        <div className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm">
          <h3 className="mb-4 text-sm font-bold text-[#132A1C]">Order Progress</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {TIMELINE.map((step, idx) => {
              const reached = idx <= activeStepIdx;
              return (
                <div
                  key={step}
                  className={`flex flex-col items-center rounded-xl border p-3 text-center ${
                    reached
                      ? "border-[#16A34A] bg-[#E8F5EC] text-[#14532D]"
                      : "border-[#D6E4DA] bg-[#F7F9F5] text-[#526B5B]"
                  }`}
                >
                  <CheckCircle2 className={`h-5 w-5 ${reached ? "text-[#16A34A]" : "text-[#C6D8CB]"}`} />
                  <span className="mt-1.5 text-[11px] font-semibold capitalize">
                    {step.replaceAll("-", " ")}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm lg:col-span-8">
          <h3 className="mb-4 text-base font-bold text-[#132A1C]">Ordered Items</h3>
          <div className="divide-y divide-[#EDF3EE]">
            {order.items?.map((item, idx) => (
              <div key={idx} className="flex items-center gap-4 py-3">
                <img
                  src={item.image || "https://images.unsplash.com/photo-1542838132-92c53300491e?w=200&q=80"}
                  alt={item.name}
                  className="h-14 w-14 rounded-lg object-cover"
                />
                <div className="flex-1">
                  <p className="font-semibold text-[#132A1C]">{item.name}</p>
                  <p className="text-xs text-[#526B5B]">
                    {item.quantity} &times; {formatCurrency(item.unitPrice)} ({item.unit})
                  </p>
                </div>
                <span className="font-bold text-[#14532D]">{formatCurrency(item.lineTotal)}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6 lg:col-span-4">
          <div className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm">
            <h3 className="mb-3 text-base font-bold text-[#132A1C]">Delivery Details</h3>
            <div className="space-y-2 text-sm text-[#526B5B]">
              <p className="flex items-center gap-2">
                <User className="h-4 w-4 text-[#14532D]" />
                {order.deliveryInfo?.customerName}
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#14532D]" />
                {order.deliveryInfo?.contactNumber}
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#14532D]" />
                {order.deliveryInfo?.deliveryAddress}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-[#D6E4DA] bg-white p-6 shadow-sm">
            <h3 className="mb-3 text-base font-bold text-[#132A1C]">Payment Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-[#526B5B]">
                <span>Subtotal</span>
                <span>{formatCurrency(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-[#16A34A]">
                  <span>Discount</span>
                  <span>-{formatCurrency(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#526B5B]">
                <span>Delivery</span>
                <span>{formatCurrency(order.deliveryCharge)}</span>
              </div>
              <div className="flex justify-between border-t border-[#D6E4DA] pt-2 font-bold text-[#132A1C]">
                <span>Total</span>
                <span className="text-[#14532D]">{formatCurrency(order.totalAmount)}</span>
              </div>
              <div className="mt-3 rounded-lg bg-[#F7F9F5] p-3 text-xs text-[#526B5B]">
                <p>
                  Method: <strong className="uppercase text-[#132A1C]">{order.paymentMethod}</strong>
                </p>
                <p>
                  Status: <strong className="uppercase text-[#14532D]">{order.paymentStatus}</strong>
                </p>
                {payment?.transactionId && (
                  <p className="mt-1 truncate font-mono">TX: {payment.transactionId}</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
