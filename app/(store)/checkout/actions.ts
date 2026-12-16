"use server"

import { createClient, createServiceClient } from "@/lib/supabase/server"
import { redirect } from "next/navigation"
import type { CartItem } from "@/types/database"

export type OrderResult =
  | { success: true; orderId: string }
  | { success: false; error: string }

export async function createOrderAction(
  cartItems: CartItem[],
  addressData: {
    label: string
    street: string
    city: string
    county: string
    is_default: boolean
  }
): Promise<OrderResult> {
  const supabase = await createClient()
  const serviceClient = createServiceClient()

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect("/login?redirectTo=/checkout")

  if (cartItems.length === 0) {
    return { success: false, error: "Your cart is empty." }
  }

  // ── Verify stock for all items ─────────────────────────────────────────────
  const productIds = cartItems.map((i) => i.product.id)
  const { data: dbProducts } = await serviceClient
    .from("products")
    .select("id, name, stock_count")
    .in("id", productIds)

  for (const item of cartItems) {
    const dbProduct = dbProducts?.find((p) => p.id === item.product.id)
    if (!dbProduct || dbProduct.stock_count < item.quantity) {
      return {
        success: false,
        error: `"${item.product.name}" doesn't have enough stock. Please update your cart.`,
      }
    }
  }

  // ── Upsert address ─────────────────────────────────────────────────────────
  const { data: address, error: addressError } = await serviceClient
    .from("addresses")
    .insert({
      user_id: user.id,
      ...addressData,
    })
    .select("id")
    .single()

  if (addressError || !address) {
    return { success: false, error: "Failed to save delivery address." }
  }

  // ── Calculate total ────────────────────────────────────────────────────────
  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  )

  // ── Create order ───────────────────────────────────────────────────────────
  const { data: order, error: orderError } = await serviceClient
    .from("orders")
    .insert({
      user_id: user.id,
      address_id: address.id,
      status: "pending",
      total_amount: totalAmount,
    })
    .select("id")
    .single()

  if (orderError || !order) {
    return { success: false, error: "Failed to create order. Please try again." }
  }

  // ── Insert order items ─────────────────────────────────────────────────────
  const orderItems = cartItems.map((item) => ({
    order_id: order.id,
    product_id: item.product.id,
    quantity: item.quantity,
    unit_price: item.product.price,
  }))

  const { error: itemsError } = await serviceClient
    .from("order_items")
    .insert(orderItems)

  if (itemsError) {
    return { success: false, error: "Failed to save order items." }
  }

  // ── Decrement stock ────────────────────────────────────────────────────────
  for (const item of cartItems) {
    await serviceClient
      .from("products")
      .update({ stock_count: (dbProducts?.find((p) => p.id === item.product.id)?.stock_count ?? 0) - item.quantity })
      .eq("id", item.product.id)
  }

  return { success: true, orderId: order.id }
}
