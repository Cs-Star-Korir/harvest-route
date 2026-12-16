import { createServiceClient } from "@/lib/supabase/server"
import { formatKES } from "@/lib/utils"
import { Leaf, Printer } from "lucide-react"

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string; to?: string }>
}) {
  const { from, to } = await searchParams
  const supabase = createServiceClient()

  const fromDate = from ?? new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)
  const toDate = to ?? new Date().toISOString().slice(0, 10)

  const fromISO = new Date(fromDate).toISOString()
  const toISO = new Date(toDate + "T23:59:59").toISOString()

  const [{ data: orders }, { data: topProducts }] = await Promise.all([
    supabase
      .from("orders")
      .select("id, status, total_amount, created_at, users(full_name)")
      .in("status", ["paid", "dispatched", "delivered"])
      .gte("paid_at", fromISO)
      .lte("paid_at", toISO)
      .order("paid_at", { ascending: false }),
    supabase
      .from("order_items")
      .select("quantity, unit_price, products(name)")
      .gte("orders.paid_at", fromISO)
      .lte("orders.paid_at", toISO),
  ])

  const totalRevenue = orders?.reduce((s, o) => s + Number(o.total_amount), 0) ?? 0
  const avgOrderValue = orders && orders.length > 0 ? totalRevenue / orders.length : 0

  return (
    <div className="space-y-6">
      {/* Print controls — hidden when printing */}
      <div className="flex items-center justify-between print:hidden">
        <div>
          <h1 className="font-display text-2xl font-bold text-harvest-bark">Sales Report</h1>
          <p className="text-sm text-muted-foreground">Paid orders only</p>
        </div>
        <button
          onClick={() => window?.print()}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-white px-3 py-2 text-sm font-medium hover:bg-muted transition-colors"
        >
          <Printer className="h-4 w-4" /> Print Report
        </button>
      </div>

      {/* Date range filter */}
      <form className="flex flex-wrap items-end gap-3 print:hidden">
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">From</label>
          <input type="date" name="from" defaultValue={fromDate}
            className="h-9 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-harvest-green" />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-muted-foreground">To</label>
          <input type="date" name="to" defaultValue={toDate}
            className="h-9 rounded-md border border-border bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-harvest-green" />
        </div>
        <button type="submit"
          className="h-9 rounded-md bg-harvest-green px-4 text-sm font-medium text-harvest-cream hover:bg-harvest-green/90 transition-colors">
          Generate
        </button>
      </form>

      {/* Printable report content */}
      <div className="rounded-xl border border-border bg-white p-6 space-y-6 print:border-0 print:p-0">
        {/* Report header — visible when printing */}
        <div className="hidden print:flex items-center gap-3 border-b border-border pb-4 mb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-harvest-green">
            <Leaf className="h-5 w-5 text-harvest-cream" />
          </div>
          <div>
            <p className="font-display text-xl font-bold text-harvest-bark">Harvest Route</p>
            <p className="text-xs text-muted-foreground">Sales Report — {fromDate} to {toDate}</p>
          </div>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Orders", value: String(orders?.length ?? 0) },
            { label: "Total Revenue", value: formatKES(totalRevenue) },
            { label: "Avg Order Value", value: formatKES(avgOrderValue) },
          ].map(({ label, value }) => (
            <div key={label} className="rounded-lg border border-border p-4">
              <p className="text-xs text-muted-foreground">{label}</p>
              <p className="font-display text-xl font-bold text-harvest-bark mt-1">{value}</p>
            </div>
          ))}
        </div>

        {/* Orders table */}
        <div>
          <h2 className="font-semibold text-harvest-bark text-sm mb-3">All Orders in Range</h2>
          <table className="w-full text-xs border-collapse">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left pb-2 font-medium text-muted-foreground">Order</th>
                <th className="text-left pb-2 font-medium text-muted-foreground">Customer</th>
                <th className="text-left pb-2 font-medium text-muted-foreground">Date</th>
                <th className="text-right pb-2 font-medium text-muted-foreground">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/50">
              {orders?.map((order) => (
                <tr key={order.id}>
                  <td className="py-2 font-mono font-semibold">HR-{order.id.slice(0, 8).toUpperCase()}</td>
                  <td className="py-2 text-muted-foreground">{(order.users as any)?.full_name ?? "—"}</td>
                  <td className="py-2 text-muted-foreground">
                    {new Date(order.created_at).toLocaleDateString("en-KE")}
                  </td>
                  <td className="py-2 text-right font-semibold">{formatKES(order.total_amount)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-harvest-green/30">
                <td colSpan={3} className="pt-2 font-semibold">Total</td>
                <td className="pt-2 text-right font-bold text-harvest-bark">{formatKES(totalRevenue)}</td>
              </tr>
            </tfoot>
          </table>

          {(!orders || orders.length === 0) && (
            <p className="text-center text-sm text-muted-foreground py-8">No paid orders in this date range.</p>
          )}
        </div>
      </div>
    </div>
  )
}
