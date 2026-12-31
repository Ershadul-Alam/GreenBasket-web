"use client";

import Link from "next/link";
import { ShoppingBasket } from "lucide-react";

export function BrandLogo({ className = "", dark = false }) {
  return (
    <Link
      href="/"
      className={`inline-flex items-center gap-2.5 text-xl font-bold tracking-tight ${
        dark ? "text-white" : "text-[#14532D]"
      } ${className}`}
    >
      <span
        className={`flex h-9 w-9 items-center justify-center rounded-xl ${
          dark ? "bg-[#16A34A] text-white" : "bg-[#14532D] text-white"
        }`}
      >
        <ShoppingBasket className="h-5 w-5" />
      </span>
      <span>
        Green<span className={dark ? "text-[#86EFAC]" : "text-[#16A34A]"}>Basket</span>
      </span>
    </Link>
  );
}
