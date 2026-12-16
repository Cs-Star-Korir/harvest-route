import { NextRequest, NextResponse } from "next/server"
import { createClient, createServiceClient } from "@/lib/supabase/server"
import { initiateStkPush } from "@/lib/mpesa"

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { orderId, phone, amount } = body

    if (!orderId || !phone || !amount) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Verify the order belongs to this user
    const serviceClient = createServiceClient()
    const { data: order } = await serviceClient
      .from("orders")
      .select("id, user_id, status")
      .eq("id", orderId)
      .single()

    if (!order || order.user_id !== user.id) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 })
    }

    if (order.status !== "pending") {
      return NextResponse.json({ error: "Order is not in pending state" }, { status: 400 })
    }

    // Format phone: ensure 254XXXXXXXXX format
    const normalizedPhone = phone
      .replace(/^\+/, "")
      .replace(/^0/, "254")

    const result = await initiateStkPush({
      phone: normalizedPhone,
      amount,
      orderId,
    })

    // Store CheckoutRequestID on order
    await serviceClient
      .from("orders")
      .update({ mpesa_checkout_request_id: result.CheckoutRequestID })
      .eq("id", orderId)

    return NextResponse.json({
      CheckoutRequestID: result.CheckoutRequestID,
      message: result.CustomerMessage,
    })
  } catch (error) {
    console.error("[mpesa/initiate] error:", error)
    return NextResponse.json(
      { error: "Failed to initiate payment. Please try again." },
      { status: 500 }
    )
  }
}
