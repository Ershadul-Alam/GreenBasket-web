"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CreditCard,
  Home,
  LayoutDashboard,
  Layers,
  LogOut,
  Package,
  PlusCircle,
  ShoppingBasket,
  ShoppingCart,
  Store,
  User,
  UserCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { signOut } from "@/lib/auth-client";
import { useApp } from "@/components/providers";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

const navIcons = {
  CreditCard,
  Home,
  LayoutDashboard,
  Layers,
  Package,
  PlusCircle,
  ShoppingBasket,
  ShoppingCart,
  Store,
  User,
  UserCheck,
  Users,
};

export default function DashboardShell({ title, groupLabel, navItems, children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, cartCount } = useApp();

  async function handleLogout() {
    await signOut();
    toast.success("Logged out successfully.");
    router.push("/");
    router.refresh();
  }

  return (
    <SidebarProvider>
      <Sidebar className="border-r border-[#D6E4DA] bg-white text-[#132A1C]">
        <SidebarHeader className="border-b border-[#D6E4DA] px-4 py-4">
          <Link href="/" className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#14532D]">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#14532D] text-white">
              <ShoppingBasket className="h-4 w-4" />
            </span>
            <span>
              Green<span className="text-[#16A34A]">Basket</span>
            </span>
          </Link>
          <p className="mt-1 text-xs font-medium text-[#526B5B]">{title}</p>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-wider text-[#526B5B]">
              {groupLabel}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map((item) => {
                  const Icon = navIcons[item.icon] || LayoutDashboard;
                  const isActive = pathname === item.href;

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        render={<Link href={item.href} />}
                        isActive={isActive}
                        className={
                          isActive
                            ? "bg-[#14532D] text-white hover:bg-[#14532D] hover:text-white"
                            : "text-[#132A1C] hover:bg-[#E8F5EC] hover:text-[#14532D]"
                        }
                      >
                        <Icon className="size-4" />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>

          <SidebarGroup>
            <SidebarGroupLabel className="text-[11px] font-semibold uppercase tracking-wider text-[#526B5B]">
              Marketplace
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/" />}
                    className="text-[#132A1C] hover:bg-[#E8F5EC] hover:text-[#14532D]"
                  >
                    <Home className="size-4" />
                    <span>Home</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/shop" />}
                    className="text-[#132A1C] hover:bg-[#E8F5EC] hover:text-[#14532D]"
                  >
                    <ShoppingBasket className="size-4" />
                    <span>Browse Shop</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>

        <SidebarFooter className="border-t border-[#D6E4DA] p-3">
          {user && (
            <div className="mb-2 flex items-center gap-2.5 rounded-lg bg-[#F7F9F5] p-2">
              {user.image ? (
                <img src={user.image} alt={user.name} className="h-8 w-8 rounded-full object-cover" />
              ) : (
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#14532D] text-xs font-bold text-white">
                  {(user.name || "U").charAt(0).toUpperCase()}
                </span>
              )}
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#132A1C]">{user.name}</p>
                <p className="truncate text-[11px] text-[#526B5B]">{user.email}</p>
              </div>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-red-600 transition-colors hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="min-h-screen w-full bg-[#F7F9F5] text-[#132A1C]">
        <header className="sticky top-0 z-30 flex h-14 w-full items-center justify-between border-b border-[#D6E4DA] bg-white/95 px-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <SidebarTrigger className="text-[#14532D]" />
            <Separator orientation="vertical" className="h-5 bg-[#D6E4DA]" />
            <h1 className="text-sm font-semibold text-[#132A1C]">{title}</h1>
          </div>
          <Link
            href="/dashboard/customer/cart"
            className="relative inline-flex items-center gap-1.5 rounded-lg border border-[#D6E4DA] bg-[#F7F9F5] px-3 py-1.5 text-xs font-semibold text-[#14532D] hover:bg-[#E8F5EC]"
          >
            <ShoppingCart className="h-3.5 w-3.5" />
            Cart ({cartCount})
          </Link>
        </header>
        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
