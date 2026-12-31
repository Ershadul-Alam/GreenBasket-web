import { requireRole } from "@/lib/core/server";
import DashboardShell from "@/components/dashboard-shell";

const managerNav = [
  { label: "Overview", href: "/dashboard/manager", icon: "LayoutDashboard" },
  { label: "My Store", href: "/dashboard/manager/store", icon: "Store" },
  { label: "Add Products", href: "/dashboard/manager/products/create", icon: "PlusCircle" },
  { label: "Manage Orders", href: "/dashboard/manager/orders", icon: "Package" },
  { label: "Profile", href: "/dashboard/manager/profile", icon: "User" },
];

export default async function ManagerDashboardLayout({ children }) {
  await requireRole("storeManager");

  return (
    <DashboardShell
      title="Store Manager Dashboard"
      groupLabel="Store Operations"
      navItems={managerNav}
    >
      {children}
    </DashboardShell>
  );
}
