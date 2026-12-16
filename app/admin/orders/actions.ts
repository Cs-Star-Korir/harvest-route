"use server"

import { createClient, createServiceClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import { logAdminAction } from "@/lib/audit"
import type { OrderStatus } from "@/types/database"

export type OrderActionResult =
  | { success: true }
  | { success: false; error: string }

export async function updateOrderStatusAction(
  orderId: string,
  newStatus: OrderStatus
): Promise<OrderActionResult> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login")

  const { data: profile } = await supabase.from("users").select("role").eq("id", user.id).single()
  if (!profile || (profile.role !== "admin" && profile.role !== "super_admin")) {
    return { success: false, error: "Unauthorized" }
  }

  const serviceClient = createServiceClient()
  const { data: existing } = await serviceClient.from("orders").select("status").eq("id", orderId).single()
  if (!existing) return { success: false, error: "Order not found" }

  const { error } = await serviceClient
    .from("orders")
    .update({ status: newStatus })
    .eq("id", orderId)

  if (error) return { success: false, error: "Failed to update order status." }

  await logAdminAction({
    adminId: user.id,
    action: "ORDER_STATUS_CHANGED",
    entityType: "order",
    entityId: orderId,
    details: { from: existing.status, to: newStatus },
  })

  return { success: true }
}
