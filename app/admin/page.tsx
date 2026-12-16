import { createServiceClient } from "@/lib/supabase/server"
import { formatKES } from "@/lib/utils"
import Link from "next/link"
import { TrendingUp, ShoppingBag, AlertTriangle, ArrowRight } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import type { OrderStatus } from "@/types/database"

const STATUS_VARIANTS: Record<OrderStatus, "pending" | "paid" | "dispatched" | "delivered" | "cancelled"> = {
  pending: "pending", paid: "paid", dispatched: "dispatched",
  delivered: "delivered", cancelled: "cancelled",
}

export default async function AdminDashboard() {
  const supabase = createServiceClient()

  // Today's stats
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const [
    { count: totalOrdersToday },
    { data: paidToday },
    { data: lowStockProducts },
    { data: recentOrders },
  ] = await Promise.all([
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .gte("created_at", today.toISOString()),
    supabase
      .from("orders")
      .select("total_amount")
      .eq("status", "paid")
      .gte("paid_at", today.toISOString()),
    supabase
      .from("products")
      .select("id, name, stock_count")
      .eq("is_active", true)
      .lte("stock_count", 5)
      .order("stock_count"),
    supabase
      .from("orders")
      .select("id, status, total_amount, created_at, users(full_name)")
      .order("created_at", { ascending: false })
      .limit(5),
  ])

  const revenueToday = paidToday?.reduce((sum, o) => sum + Number(o.total_amount), 0) ?? 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-harvest-bark">Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          {new Date().toLocaleDateString("en-KE", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={<ShoppingBag className="h-5 w-5 text-harvest-green" />}
          label="Orders today"
          value={String(totalOrdersToday ?? 0)}
        />
        <StatCard
          icon={<TrendingUp className="h-5 w-5 text-harvest-gold" />}
          label="Revenue today"
          value={formatKES(revenueToday)}
        />
        <StatCard
          icon={<AlertTriangle className="h-5 w-5 text-destructive" />}
          label="Low stock items"
          value={String(lowStockProducts?.length ?? 0)}
          alert={!!lowStockProducts && lowStockProducts.length > 0}
        />
      </div>

      {/* Low stock alert */}
      {lowStockProducts && lowStockProducts.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <h2 className="font-semibold text-amber-800 text-sm">Low Stock Alert</h2>
          </div>
          <ul className="space-y-1.5">
            {lowStockProducts.map((p) => (
              <li key={p.id} className="flex items-center justify-between text-sm">
                <span className="text-amber-700">{p.name}</span>
                <span className="font-semibold text-amber-800">
                  {p.stock_count} unit{p.stock_count !== 1 ? "s" : ""} left
                </span>
              </li>
            ))}
          </ul>
          <Button variant="outline" size="sm" className="mt-3 border-amber-300 text-amber-700 hover:bg-amber-100" asChild>
            <Link href="/admin/products">Manage stock</Link>
          </Button>
        </div>
      )}

      {/* Recent orders */}
      <div className="rounded-xl border border-border bg-white overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-semibold text-harvest-bark">Recent Orders</h2>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/admin/orders" className="gap-1 text-xs">View all <ArrowRight className="h-3 w-3" /></Link>
          </Button>
        </div>
        <div className="divide-y divide-border">
          {recentOrders?.map((order) => {
            const ref = `HR-${order.id.slice(0, 8).toUpperCase()}`
            const status = order.status as OrderStatus
            return (
              <div key={order.id} className="flex items-center justify-between gap-4 px-5 py-3">
                <div>
                  <p className="font-mono text-xs font-semibold text-harvest-bark">{ref}</p>
                  <p className="text-xs text-muted-foreground">{(order.users as any)?.full_name ?? "—"}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={STATUS_VARIANTS[status]} className="text-[10px]">{status}</Badge>
                  <span className="text-xs font-semibold">{formatKES(order.total_amount)}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function StatCard({
  icon, label, value, alert,
}: {
  icon: React.ReactNode
  label: string
  value: string
  alert?: boolean
}) {
  return (
    <div className={`rounded-xl border p-5 bg-white ${alert ? "border-amber-200" : "border-border"}`}>
      <div className="flex items-center gap-2 mb-2">{icon}<span className="text-xs text-muted-foreground">{label}</span></div>
      <p className="font-display text-2xl font-bold text-harvest-bark">{value}</p>
    </div>
  )
}
