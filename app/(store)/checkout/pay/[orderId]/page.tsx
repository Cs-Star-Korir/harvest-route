import { createClient } from "@/lib/supabase/server"
import { notFound, redirect } from "next/navigation"
import { PayPageClient } from "./pay-client"

export default async function PayPage({
  params,
}: {
  params: Promise<{ orderId: string }>
}) {
  const { orderId } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/login?redirectTo=/checkout/pay/${orderId}`)

  const { data: order } = await supabase
    .from("orders")
    .select("id, total_amount, status, user_id")
    .eq("id", orderId)
    .single()

  if (!order || order.user_id !== user.id) notFound()

  // Already paid — redirect to orders
  if (order.status === "paid" || order.status === "delivered" || order.status === "dispatched") {
    redirect("/orders")
  }

  const orderRef = `HR-${orderId.slice(0, 8).toUpperCase()}`

  return (
    <PayPageClient
      orderId={order.id}
      totalAmount={order.total_amount}
      orderRef={orderRef}
    />
  )
}
