import { createServiceClient } from "@/lib/supabase/server"
import { formatKES } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { OrderStatusSelector } from "./order-status-selector"
import type { OrderStatus } from "@/types/database"

const STATUS_VARIANTS: Record<OrderStatus, "pending" | "paid" | "dispatched" | "delivered" | "cancelled"> = {
  pending: "pending", paid: "paid", dispatched: "dispatched",
  delivered: "delivered", cancelled: "cancelled",
}

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>
}) {
  const { status: statusFilter } = await searchParams
  const supabase = createServiceClient()

  let query = supabase
    .from("orders")
    .select("id, status, total_amount, created_at, users(full_name, email)")
    .order("created_at", { ascending: false })

  if (statusFilter && statusFilter !== "all") {
    query = query.eq("status", statusFilter)
  }

  const { data: orders } = await query

  const statuses = ["all", "pending", "paid", "dispatched", "delivered", "cancelled"]

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl font-bold text-harvest-bark">Orders</h1>
        <p className="text-sm text-muted-foreground">{orders?.length ?? 0} orders</p>
      </div>

      {/* Status filter chips */}
      <div className="flex flex-wrap gap-2">
        {statuses.map((s) => {
          const active = (statusFilter ?? "all") === s
          return (
            <a
              key={s}
              href={s === "all" ? "/admin/orders" : `/admin/orders?status=${s}`}
              className={`rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors ${
                active ? "border-harvest-green bg-harvest-green text-harvest-cream" : "border-border text-muted-foreground hover:border-harvest-green hover:text-harvest-green"
              }`}
            >
              {s}
            </a>
          )
        })}
      </div>

      <div className="rounded-xl border border-border bg-white overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/40 border-b border-border">
            <tr>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground">Order</th>
              <th className="text-left px-4 py-3 font-medium text-muted-foreground hidden sm:table-cell">Customer</th>
              <th className="text-right px-4 py-3 font-medium text-muted-foreground">Total</th>
              <th className="text-center px-4 py-3 font-medium text-muted-foreground">Status</th>
              <th className="text-center px-4 py-3 font-medium text-muted-foreground">Update</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {orders?.map((order) => {
              const ref = `HR-${order.id.slice(0, 8).toUpperCase()}`
              const status = order.status as OrderStatus
              return (
                <tr key={order.id} className="hover:bg-muted/20 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-mono text-xs font-semibold text-harvest-bark">{ref}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString("en-KE", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <p className="text-xs text-muted-foreground">
                      {(order.users as any)?.full_name ?? (order.users as any)?.email ?? "—"}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-xs">{formatKES(order.total_amount)}</td>
                  <td className="px-4 py-3 text-center">
                    <Badge variant={STATUS_VARIANTS[status]} className="text-[10px]">{status}</Badge>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <OrderStatusSelector orderId={order.id} currentStatus={status} />
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {(!orders || orders.length === 0) && (
          <div className="py-12 text-center text-muted-foreground text-sm">No orders found.</div>
        )}
      </div>
    </div>
  )
}
