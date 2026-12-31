"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, Send } from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/brand-logo";

function XLogo({ className = "h-4 w-4" }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor" className={className}>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");

  function handleNewsletter(e) {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    toast.success("Subscribed to GreenBasket weekly deals & fresh picks!");
    setEmail("");
  }

  return (
    <footer className="mt-auto border-t border-[#1C6B3D] bg-[#132A1C] text-white/85">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-4">
            <BrandLogo dark />
            <p className="text-sm leading-relaxed text-white/70">
              Fresh produce, organic pantry staples, and daily essentials delivered directly from
              trusted neighborhood stores to your doorstep.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GreenBasket on X"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white transition-colors hover:bg-[#16A34A]"
              >
                <XLogo className="h-4 w-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GreenBasket on Facebook"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-sm font-bold text-white transition-colors hover:bg-[#16A34A]"
              >
                f
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GreenBasket on Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-xs font-bold text-white transition-colors hover:bg-[#16A34A]"
              >
                IG
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Quick Links
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link href="/" className="text-white/70 transition-colors hover:text-[#86EFAC]">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/shop" className="text-white/70 transition-colors hover:text-[#86EFAC]">
                  Shop All Groceries
                </Link>
              </li>
              <li>
                <Link href="/categories" className="text-white/70 transition-colors hover:text-[#86EFAC]">
                  Categories
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-white/70 transition-colors hover:text-[#86EFAC]">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="text-white/70 transition-colors hover:text-[#86EFAC]">
                  Contact &amp; Support
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Terms */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Contact &amp; Policies
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/70">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#86EFAC]" />
                <span>214 Meadow Lane, Greenfield District</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#86EFAC]" />
                <span>+1 (555) 014-8890</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#86EFAC]" />
                <span>support@greenbasket.market</span>
              </li>
              <li className="pt-1">
                <Link href="/about#terms" className="text-white/70 underline hover:text-[#86EFAC]">
                  Terms of Service &amp; Privacy
                </Link>
              </li>
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Fresh Deals Newsletter
            </h3>
            <p className="mt-4 text-sm text-white/70">
              Get weekly farm-fresh specials and exclusive discounts straight to your inbox.
            </p>
            <form onSubmit={handleNewsletter} className="mt-4 flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/50 focus:border-[#86EFAC] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Subscribe"
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#16A34A] px-3.5 py-2 text-white transition-colors hover:bg-[#15803D]"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} GreenBasket Marketplace. All rights reserved.</p>
          <p>Fresh groceries delivered with care &bull; Cash on Delivery &amp; Stripe Secured</p>
        </div>
      </div>
    </footer>
  );
}
