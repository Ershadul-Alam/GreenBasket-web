import Link from "next/link";
import { Leaf, ShieldCheck, Store, Truck } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-14 sm:px-6 lg:px-8">
      <section className="rounded-3xl border border-[#D6E4DA] bg-white p-8 shadow-sm sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#16A34A]">
          About GreenBasket
        </p>
        <h1 className="gb-section-heading mt-2">
          Connecting Neighborhood Grocery Stores with Smart Home Delivery
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#526B5B] sm:text-base">
          GreenBasket is a modern smart grocery marketplace designed to make everyday shopping
          faster, fresher, and more transparent. Customers browse real-time inventory from multiple
          local stores, compare offers, get AI-powered meal suggestions from GreenBasket Assistant,
          and check out effortlessly using Cash on Delivery or Stripe.
        </p>
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
          {[
            { icon: Leaf, title: "Quality First", text: "Partner stores keep stock and pricing accurate every day." },
            { icon: Store, title: "Local Store Empowerment", text: "Store Managers operate isolated dashboards for their own inventory and orders." },
            { icon: Truck, title: "Reliable Delivery", text: "Order statuses update step by step from pending to doorstep delivery." },
            { icon: ShieldCheck, title: "Verified Checkout", text: "All prices, discounts, and Stripe payments are verified strictly on the backend." },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-2xl bg-[#F7F9F5] p-5">
                <Icon className="h-6 w-6 text-[#14532D]" />
                <h2 className="mt-3 text-base font-bold text-[#132A1C]">{item.title}</h2>
                <p className="mt-1 text-sm text-[#526B5B]">{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section id="terms" className="rounded-3xl border border-[#D6E4DA] bg-white p-8 shadow-sm">
        <h2 className="text-xl font-bold text-[#132A1C]">Terms of Service &amp; Privacy</h2>
        <p className="mt-3 text-sm leading-relaxed text-[#526B5B]">
          GreenBasket computes all order totals, discounts, and delivery charges server-side using
          live MongoDB product records. Card payments are processed securely by Stripe and verified
          server-side without exposing payment secrets. Your delivery information is shared strictly
          with the partner store fulfilling your order.
        </p>
        <Link href="/shop" className="gb-btn-primary mt-6">
          Start Shopping
        </Link>
      </section>
    </div>
  );
}
