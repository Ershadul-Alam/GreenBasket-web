import { requireRole } from "@/lib/core/server";
import DashboardShell from "@/components/dashboard-shell";

const customerNav = [
  { label: "Overview", href: "/dashboard/customer", icon: "LayoutDashboard" },
  { label: "My Cart", href: "/dashboard/customer/cart", icon: "ShoppingCart" },
  { label: "My Orders", href: "/dashboard/customer/orders", icon: "Package" },
  { label: "Profile", href: "/dashboard/customer/profile", icon: "User" },
];

export default async function CustomerDashboardLayout({ children }) {
  await requireRole(["customer", "user", "storeManager", "admin"]);

  return (
    <DashboardShell
      title="Customer Dashboard"
      groupLabel="Shopping"
      navItems={customerNav}
    >
      {children}
    </DashboardShell>
  );
}
