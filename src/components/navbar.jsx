"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ShoppingCart,
  Menu,
  X,
  LayoutDashboard,
  User,
  Package,
  LogOut,
  ChevronDown,
} from "lucide-react";
import { toast } from "sonner";
import { signOut } from "@/lib/auth-client";
import { getDashboardPath } from "@/lib/api";
import { useApp } from "@/components/providers";
import { BrandLogo } from "@/components/brand-logo";

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, userRole, cartCount, sessionLoading } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const dashboardHref = getDashboardPath(userRole);
  const profileHref = `${dashboardHref}/profile`;

  async function handleLogout() {
    try {
      await signOut();
      setDropdownOpen(false);
      setMobileOpen(false);
      toast.success("Logged out successfully.");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Failed to log out. Please try again.");
    }
  }

  const navLinkClass = (href) => {
    const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
    return `text-sm font-medium transition-colors ${
      active ? "text-[#14532D] font-semibold" : "text-[#526B5B] hover:text-[#14532D]"
    }`;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#D6E4DA] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <BrandLogo />

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-7 md:flex">
          <Link href="/" className={navLinkClass("/")}>
            Home
          </Link>
          <Link href="/shop" className={navLinkClass("/shop")}>
            Shop
          </Link>
          {user && (
            <Link href={dashboardHref} className={navLinkClass("/dashboard")}>
              Dashboard
            </Link>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/dashboard/customer/cart"
            aria-label={`Shopping cart with ${cartCount} items`}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D6E4DA] bg-[#F7F9F5] text-[#14532D] transition-colors hover:bg-[#E8F5EC]"
          >
            <ShoppingCart className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EA580C] px-1 text-[11px] font-bold text-white shadow-sm">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>

          {sessionLoading ? (
            <div className="h-9 w-28 animate-pulse rounded-lg bg-[#E8F5EC]" />
          ) : !user ? (
            <>
              <Link href="/login" className="gb-btn-secondary px-4 py-2">
                Login
              </Link>
              <Link href="/register" className="gb-btn-primary px-4 py-2">
                Register
              </Link>
            </>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-lg border border-[#D6E4DA] bg-white px-2.5 py-1.5 text-sm font-medium text-[#132A1C] transition-colors hover:bg-[#E8F5EC]"
              >
                {user.image ? (
                  <img
                    src={user.image}
                    alt={user.name || "User"}
                    className="h-7 w-7 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#14532D] text-xs font-bold text-white">
                    {(user.name || user.email || "U").charAt(0).toUpperCase()}
                  </span>
                )}
                <span className="max-w-[120px] truncate">{user.name || "Account"}</span>
                <ChevronDown className="h-4 w-4 text-[#526B5B]" />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-[#D6E4DA] bg-white p-1.5 shadow-lg">
                  <div className="border-b border-[#D6E4DA] px-3 py-2">
                    <p className="truncate text-sm font-semibold text-[#132A1C]">{user.name}</p>
                    <p className="truncate text-xs text-[#526B5B]">{user.email}</p>
                    <span className="mt-1 inline-block rounded-full bg-[#E8F5EC] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#14532D]">
                      {userRole === "storeManager" ? "Store Manager" : userRole}
                    </span>
                  </div>
                  <Link
                    href={dashboardHref}
                    onClick={() => setDropdownOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#132A1C] hover:bg-[#E8F5EC]"
                  >
                    <LayoutDashboard className="h-4 w-4 text-[#14532D]" />
                    Dashboard
                  </Link>
                  {userRole === "customer" && (
                    <Link
                      href="/dashboard/customer/orders"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#132A1C] hover:bg-[#E8F5EC]"
                    >
                      <Package className="h-4 w-4 text-[#14532D]" />
                      My Orders
                    </Link>
                  )}
                  <Link
                    href={profileHref}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[#132A1C] hover:bg-[#E8F5EC]"
                  >
                    <User className="h-4 w-4 text-[#14532D]" />
                    Profile Settings
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Mobile Buttons */}
        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/dashboard/customer/cart"
            aria-label={`Cart (${cartCount})`}
            className="relative inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D6E4DA] bg-[#F7F9F5] text-[#14532D]"
          >
            <ShoppingCart className="h-4 w-4" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#EA580C] px-1 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#D6E4DA] text-[#14532D]"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[#D6E4DA] bg-white px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            <Link
              href="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#132A1C] hover:bg-[#E8F5EC]"
            >
              Home
            </Link>
            <Link
              href="/shop"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#132A1C] hover:bg-[#E8F5EC]"
            >
              Shop
            </Link>
            {user ? (
              <>
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-[#132A1C] hover:bg-[#E8F5EC]"
                >
                  Dashboard
                </Link>
                <Link
                  href={profileHref}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg px-3 py-2 text-sm font-medium text-[#132A1C] hover:bg-[#E8F5EC]"
                >
                  Profile Settings
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  Logout
                </button>
              </>
            ) : (
              <div className="mt-1 grid grid-cols-2 gap-2">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="gb-btn-secondary w-full"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="gb-btn-primary w-full"
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
