import { NextRequest, NextResponse } from "next/server"
import { createServiceClient } from "@/lib/supabase/server"
import { extractReceiptNumber, type DarajaCallback } from "@/lib/mpesa"

/**
 * Daraja callback endpoint — must be publicly reachable (no auth).
 * This route is excluded from the middleware matcher in middleware.ts.
 *
 * Security model:
 * - Daraja sends a signed HTTPS POST — we validate ResultCode
 * - We ONLY update order status to 'paid' when ResultCode === 0
 * - Any other ResultCode leaves the order as 'pending'
 */
export async function POST(request: NextRequest) {
  try {
    const body: DarajaCallback = await request.json()
    const { stkCallback } = body.Body

    console.log("[mpesa/callback] received:", {
      CheckoutRequestID: stkCallback.CheckoutRequestID,
      ResultCode: stkCallback.ResultCode,
    })

    const serviceClient = createServiceClient()

    // Find order by CheckoutRequestID
    const { data: order } = await serviceClient
      .from("orders")
      .select("id, status")
      .eq("mpesa_checkout_request_id", stkCallback.CheckoutRequestID)
      .single()

    if (!order) {
      console.error("[mpesa/callback] no order found for CheckoutRequestID:", stkCallback.CheckoutRequestID)
      // Still return 200 — Daraja retries on non-200
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" })
    }

    if (order.status !== "pending") {
      // Already processed — idempotent
      return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" })
    }

    if (stkCallback.ResultCode === 0) {
      // ✅ Payment successful
      const receiptNumber = extractReceiptNumber(body)

      await serviceClient
        .from("orders")
        .update({
          status: "paid",
          mpesa_receipt_number: receiptNumber,
          paid_at: new Date().toISOString(),
        })
        .eq("id", order.id)

      console.log("[mpesa/callback] order paid:", order.id, "receipt:", receiptNumber)
    } else {
      // ❌ Payment failed or cancelled — order stays pending
      console.log("[mpesa/callback] payment failed:", {
        orderId: order.id,
        ResultCode: stkCallback.ResultCode,
        ResultDesc: stkCallback.ResultDesc,
      })
    }

    // Always return 200 to Daraja
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" })
  } catch (error) {
    console.error("[mpesa/callback] unexpected error:", error)
    // Return 200 to prevent Daraja from retrying with bad data
    return NextResponse.json({ ResultCode: 0, ResultDesc: "Accepted" })
  }
}
