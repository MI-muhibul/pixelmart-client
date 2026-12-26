"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BadgeDollarSign,
  ClipboardList,
  CreditCard,
  ExternalLink,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Package,
  PlusCircle,
  ShoppingBag,
  Tag,
  TrendingUp,
  UserCheck,
  UserCog,
  Users,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { BrandLogo } from "@/components/BrandLogo";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
}

const ROLE_NAV: Record<UserRole, NavItem[]> = {
  buyer: [
    { href: "/dashboard/buyer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/buyer/purchases", label: "My Purchases", icon: ShoppingBag },
    { href: "/dashboard/buyer/wishlist", label: "Wishlist", icon: Heart },
    { href: "/dashboard/buyer/reviews", label: "My Reviews", icon: MessageSquare },
    { href: "/dashboard/buyer/profile", label: "Profile", icon: UserCog },
  ],
  seller: [
    { href: "/dashboard/seller", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/seller/products/add", label: "Add Product", icon: PlusCircle },
    { href: "/dashboard/seller/products", label: "My Products", icon: Package },
    { href: "/dashboard/seller/sales", label: "Sales", icon: TrendingUp },
    { href: "/dashboard/seller/earnings", label: "Earnings", icon: BadgeDollarSign },
    { href: "/dashboard/seller/reviews", label: "Reviews", icon: MessageSquare },
    { href: "/dashboard/seller/profile", label: "Seller Profile", icon: UserCog },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "User Management", icon: Users },
    { href: "/dashboard/admin/sellers", label: "Seller Applications", icon: UserCheck },
    { href: "/dashboard/admin/products", label: "Product Management", icon: Package },
    { href: "/dashboard/admin/orders", label: "Order Management", icon: ClipboardList },
    { href: "/dashboard/admin/payments", label: "Payment Management", icon: CreditCard },
    { href: "/dashboard/admin/reviews", label: "Review Management", icon: MessageSquare },
    { href: "/dashboard/admin/coupons", label: "Coupons", icon: Tag },
  ],
};

interface DashboardShellProps {
  role: UserRole;
  title: string;
  subtitle?: string;
  children: ReactNode;
}

export function DashboardShell({ role, title, subtitle, children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = ROLE_NAV[role];

  async function handleLogout() {
    await signOut();
    toast.success("Logged out.");
    router.push("/");
  }

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between p-5">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <BrandLogo size="sm" />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden rounded-lg p-1.5 text-muted-foreground hover:text-foreground cursor-pointer"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="rounded-xl border border-border bg-background p-3.5">
          <div className="flex items-center gap-3">
            <img
              src={
                user?.image ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.name || "U")}&background=111315&color=FAF9F6`
              }
              alt={user?.name || "User"}
              className="h-10 w-10 rounded-full border border-border object-cover"
            />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">{user?.name}</p>
              <span className="inline-block rounded bg-accent/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-accent">
                {role}
              </span>
            </div>
          </div>
        </div>

        <nav className="space-y-1" aria-label={`${role} dashboard navigation`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-foreground text-background"
                    : "text-muted-foreground hover:bg-surface-muted hover:text-foreground",
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2 border-t border-border pt-4">
        <Link
          href="/explore"
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-muted-foreground hover:bg-surface-muted hover:text-foreground transition-colors"
        >
          <ExternalLink className="h-4 w-4" />
          <span>Browse Storefront</span>
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium text-danger hover:bg-danger/10 transition-colors cursor-pointer"
        >
          <LogOut className="h-4 w-4" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <ProtectedRoute allowedRoles={[role]}>
      <div className="min-h-screen w-full overflow-x-clip bg-background flex">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block w-64 shrink-0 border-r border-border bg-surface">
          <div className="sticky top-0 h-screen overflow-y-auto">{SidebarContent}</div>
        </aside>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-foreground/40 backdrop-blur-xs"
              onClick={() => setMobileOpen(false)}
            />
            <aside className="relative z-10 w-68 max-w-[80vw] bg-surface border-r border-border h-full overflow-y-auto">
              {SidebarContent}
            </aside>
          </div>
        )}

        {/* Main Column */}
        <div className="flex-1 min-w-0 w-full flex flex-col">
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-surface/95 px-4 sm:px-6 lg:px-8 backdrop-blur-sm">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="lg:hidden rounded-lg border border-border p-2 text-foreground cursor-pointer"
                aria-label="Open navigation"
              >
                <Menu className="h-5 w-5" />
              </button>
              <div className="min-w-0">
                <h1 className="truncate text-lg font-bold text-foreground">{title}</h1>
                {subtitle && (
                  <p className="hidden sm:block truncate text-xs text-muted-foreground">
                    {subtitle}
                  </p>
                )}
              </div>
            </div>

            <Link
              href="/"
              className="rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground hover:bg-surface-muted transition-colors"
            >
              Home
            </Link>
          </header>

          <main className="flex-1 min-w-0 w-full p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
