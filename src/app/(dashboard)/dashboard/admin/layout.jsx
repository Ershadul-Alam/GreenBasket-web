import { requireRole } from "@/lib/core/server";
import DashboardShell from "@/components/dashboard-shell";

const adminNav = [
  { label: "Overview", href: "/dashboard/admin", icon: "LayoutDashboard" },
  { label: "Store Managers", href: "/dashboard/admin/managers", icon: "UserCheck" },
  { label: "Stores", href: "/dashboard/admin/stores", icon: "Store" },
  { label: "Categories", href: "/dashboard/admin/categories", icon: "Layers" },
  { label: "Products", href: "/dashboard/admin/products", icon: "ShoppingBasket" },
  { label: "Orders", href: "/dashboard/admin/orders", icon: "Package" },
  { label: "Users", href: "/dashboard/admin/users", icon: "Users" },
  { label: "Transactions", href: "/dashboard/admin/transactions", icon: "CreditCard" },
  { label: "Profile", href: "/dashboard/admin/profile", icon: "User" },
];

export default async function AdminDashboardLayout({ children }) {
  await requireRole("admin");

  return (
    <DashboardShell
      title="Admin Dashboard"
      groupLabel="Platform Control"
      navItems={adminNav}
    >
      {children}
    </DashboardShell>
  );
}
