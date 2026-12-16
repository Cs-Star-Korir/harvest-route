"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Leaf, LayoutDashboard, Package, ShoppingBag, BarChart3, ClipboardList, Users, LogOut } from "lucide-react"
import { logoutAction } from "@/app/(auth)/actions"
import { cn } from "@/lib/utils"

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/audit-log", label: "Audit Log", icon: ClipboardList },
]

interface AdminNavProps {
  user: { full_name: string; email: string; role: string }
}

export function AdminNav({ user }: AdminNavProps) {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-white shadow-sm">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6 gap-4">
        {/* Brand */}
        <Link href="/admin" className="flex items-center gap-2 flex-shrink-0">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-harvest-green">
            <Leaf className="h-3.5 w-3.5 text-harvest-cream" />
          </div>
          <span className="font-display font-bold text-harvest-bark text-sm hidden sm:block">
            Harvest Route <span className="text-xs font-normal text-muted-foreground">Admin</span>
          </span>
        </Link>

        {/* Nav links */}
        <nav className="flex items-center gap-1 overflow-x-auto scrollbar-none flex-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/admin" && pathname.startsWith(href))
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors",
                  active
                    ? "bg-harvest-green text-harvest-cream"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                <Icon className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">{label}</span>
              </Link>
            )
          })}
        </nav>

        {/* User + logout */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="hidden md:block text-xs text-muted-foreground max-w-[120px] truncate">
            {user.full_name || user.email}
          </span>
          <form action={logoutAction}>
            <button
              type="submit"
              className="flex items-center gap-1 rounded-md px-2 py-1.5 text-xs text-muted-foreground hover:bg-muted transition-colors"
              aria-label="Sign out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </form>
        </div>
      </div>
    </header>
  )
}
