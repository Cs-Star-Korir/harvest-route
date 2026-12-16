import { createClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import Link from "next/link"
import { formatKES } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Package, ShoppingBag } from "lucide-react"
import type { OrderStatus } from "@/types/database"

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "⏳ Pending payment",
  paid: "✅ Paid",
  dispatched: "🚚 Dispatched",
  delivered: "✅ Delivered",
  cancelled: "❌ Cancelled",
}

const STATUS_VARIANTS: Record<OrderStatus, "pending" | "paid" | "dispatched" | "delivered" | "cancelled"> = {
  pending: "pending",
  paid: "paid",
  dispatched: "dispatched",
  delivered: "delivered",
  cancelled: "cancelled",
}

export default async function OrdersPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login?redirectTo=/orders")

  const { data: orders } = await supabase
    .from("orders")
    .select(`
      id, status, total_amount, created_at, paid_at, mpesa_receipt_number,
      order_items(
        quantity, unit_price,
        products(name, image_url)
      ),
      addresses(street, city, county)
    `)
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  if (!orders || orders.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mb-4 flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-harvest-cream border border-border">
            <ShoppingBag className="h-9 w-9 text-muted-foreground/40" />
          </div>
        </div>
        <h2 className="font-display text-2xl font-bold text-harvest-bark">No orders yet</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Your order history will appear here after your first purchase.
        </p>
        <Button variant="harvest" size="lg" className="mt-6" asChild>
          <Link href="/catalog">Start shopping</Link>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 py-8">
      <h1 className="font-display text-2xl font-bold text-harvest-bark mb-6">My Orders</h1>

      <div className="space-y-4">
        {orders.map((order) => {
          const orderRef = `HR-${order.id.slice(0, 8).toUpperCase()}`
          const status = order.status as OrderStatus
          const isPending = status === "pending"

          return (
            <div
              key={order.id}
              className="rounded-xl border border-border bg-white overflow-hidden"
            >
              {/* Order header */}
              <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-border">
                <div>
                  <p className="font-mono font-semibold text-harvest-bark text-sm">{orderRef}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {new Date(order.created_at).toLocaleDateString("en-KE", {
                      day: "numeric", month: "long", year: "numeric"
                    })}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={STATUS_VARIANTS[status]}>
                    {STATUS_LABELS[status]}
                  </Badge>
                  <span className="font-semibold text-harvest-bark text-sm whitespace-nowrap">
                    {formatKES(order.total_amount)}
                  </span>
                </div>
              </div>

              {/* Items preview */}
              <div className="px-5 py-3 space-y-1.5">
                {(order.order_items as any[]).map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm">
                    <span className="text-muted-foreground">
                      {item.products?.name ?? "Product"} ×{item.quantity}
                    </span>
                    <span className="text-muted-foreground">
                      {formatKES(item.unit_price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              {/* Footer — receipt + pay button */}
              <div className="flex items-center justify-between gap-3 px-5 py-3 bg-harvest-cream/50 border-t border-border">
                {order.mpesa_receipt_number ? (
                  <p className="text-xs text-muted-foreground">
                    Receipt: <span className="font-mono font-medium text-foreground">{order.mpesa_receipt_number}</span>
                  </p>
                ) : (
                  <span />
                )}

                {isPending && (
                  <Button variant="harvest" size="sm" asChild>
                    <Link href={`/checkout/pay/${order.id}`}>Complete payment</Link>
                  </Button>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
