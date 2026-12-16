"use client"

import { useState, useTransition, useEffect, useCallback } from "react"
import { useRouter } from "next/navigation"
import { Phone, Loader2, CheckCircle, XCircle, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { formatKES } from "@/lib/utils"
import { createClient } from "@/lib/supabase/client"

interface PayPageClientProps {
  orderId: string
  totalAmount: number
  orderRef: string
}

type PayState = "idle" | "pending" | "success" | "failed"

export function PayPageClient({ orderId, totalAmount, orderRef }: PayPageClientProps) {
  const router = useRouter()
  const [phone, setPhone] = useState("")
  const [phoneError, setPhoneError] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()
  const [payState, setPayState] = useState<PayState>("idle")
  const [receiptNumber, setReceiptNumber] = useState<string | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  // Poll order status every 3 seconds while pending
  const pollStatus = useCallback(() => {
    if (payState !== "pending") return
    const supabase = createClient()
    const interval = setInterval(async () => {
      const { data } = await supabase
        .from("orders")
        .select("status, mpesa_receipt_number")
        .eq("id", orderId)
        .single()

      if (data?.status === "paid") {
        setReceiptNumber(data.mpesa_receipt_number)
        setPayState("success")
        clearInterval(interval)
      } else if (data?.status === "cancelled") {
        setPayState("failed")
        setErrorMessage("Payment was cancelled.")
        clearInterval(interval)
      }
    }, 3000)

    // Auto-timeout after 90 seconds
    setTimeout(() => {
      if (payState === "pending") {
        clearInterval(interval)
        setPayState("failed")
        setErrorMessage("Payment timed out. Please try again.")
      }
    }, 90000)

    return () => clearInterval(interval)
  }, [orderId, payState])

  useEffect(() => {
    if (payState === "pending") {
      return pollStatus()
    }
  }, [payState, pollStatus])

  function validatePhone() {
    if (!phone || !/^(07|01|\+2547|\+2541)\d{8}$/.test(phone)) {
      setPhoneError("Enter a valid Kenyan phone number (e.g. 0712345678)")
      return false
    }
    setPhoneError(null)
    return true
  }

  function handlePay() {
    if (!validatePhone()) return

    startTransition(async () => {
      try {
        const res = await fetch("/api/mpesa/initiate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId, phone, amount: totalAmount }),
        })
        const data = await res.json()

        if (!res.ok || data.error) {
          setErrorMessage(data.error ?? "Failed to initiate payment. Please try again.")
          setPayState("failed")
          return
        }

        setPayState("pending")
      } catch {
        setErrorMessage("Network error. Please check your connection and try again.")
        setPayState("failed")
      }
    })
  }

  return (
    <div className="mx-auto max-w-md px-4 sm:px-6 py-12">
      <div className="rounded-2xl border border-border bg-white shadow-sm overflow-hidden">
        {/* Header */}
        <div className="bg-harvest-green px-6 py-5 text-harvest-cream">
          <p className="text-sm font-medium opacity-80">Order Reference</p>
          <p className="font-mono font-bold text-lg">{orderRef}</p>
          <p className="text-2xl font-bold mt-1">{formatKES(totalAmount)}</p>
        </div>

        <div className="p-6">
          {/* Idle — payment form */}
          {payState === "idle" && (
            <div className="space-y-5">
              <div className="flex items-center gap-3 rounded-lg bg-harvest-cream border border-border p-3">
                <span className="text-2xl">📱</span>
                <div>
                  <p className="text-sm font-semibold text-harvest-bark">M-Pesa Payment</p>
                  <p className="text-xs text-muted-foreground">You&apos;ll receive a push notification on your phone</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone">M-Pesa phone number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="e.g. 0712345678"
                  value={phone}
                  onChange={(e) => { setPhone(e.target.value); setPhoneError(null) }}
                  error={phoneError ?? undefined}
                />
                <p className="text-xs text-muted-foreground">Must be the number registered with M-Pesa</p>
              </div>

              {errorMessage && (
                <div className="rounded-lg bg-destructive/10 border border-destructive/20 p-3 text-sm text-destructive">
                  {errorMessage}
                </div>
              )}

              <Button
                variant="harvest"
                size="xl"
                className="w-full gap-2"
                onClick={handlePay}
                disabled={isPending}
              >
                {isPending ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending request…</> : `Pay ${formatKES(totalAmount)}`}
              </Button>

              <p className="text-center text-xs text-muted-foreground">
                🔒 Payments are verified server-side by Safaricom. Your order is only confirmed after successful verification.
              </p>
            </div>
          )}

          {/* Pending — waiting */}
          {payState === "pending" && (
            <div className="text-center space-y-4 py-4">
              <div className="flex justify-center">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-full bg-harvest-green/10">
                  <Loader2 className="h-8 w-8 text-harvest-green animate-spin" />
                </div>
              </div>
              <h3 className="font-display text-lg font-bold text-harvest-bark">Waiting for payment…</h3>
              <p className="text-sm text-muted-foreground">
                Check your phone for the M-Pesa prompt and enter your PIN to confirm.
              </p>
              <div className="rounded-lg bg-amber-50 border border-amber-200 p-3 text-xs text-amber-700">
                📲 Check your phone now — do not close this page
              </div>
            </div>
          )}

          {/* Success */}
          {payState === "success" && (
            <div className="text-center space-y-4 py-4">
              <div className="flex justify-center">
                <CheckCircle className="h-16 w-16 text-emerald-500" />
              </div>
              <h3 className="font-display text-xl font-bold text-harvest-bark">Payment confirmed! 🎉</h3>
              {receiptNumber && (
                <p className="text-sm text-muted-foreground">
                  M-Pesa Receipt: <strong className="font-mono text-foreground">{receiptNumber}</strong>
                </p>
              )}
              <p className="text-sm text-muted-foreground">
                Your order has been confirmed and will be dispatched within 24 hours.
              </p>
              <Button variant="harvest" size="lg" className="w-full gap-2" onClick={() => router.push("/orders")}>
                View My Orders <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          )}

          {/* Failed */}
          {payState === "failed" && (
            <div className="text-center space-y-4 py-4">
              <div className="flex justify-center">
                <XCircle className="h-16 w-16 text-destructive" />
              </div>
              <h3 className="font-display text-xl font-bold text-harvest-bark">Payment failed</h3>
              <p className="text-sm text-muted-foreground">{errorMessage ?? "Payment was not completed."}</p>
              <p className="text-sm text-muted-foreground">
                Your order is saved. You can try paying again below.
              </p>
              <Button
                variant="harvest"
                size="lg"
                className="w-full"
                onClick={() => { setPayState("idle"); setErrorMessage(null) }}
              >
                Try again
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
