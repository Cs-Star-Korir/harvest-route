"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { MapPin, ArrowRight, Package } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useCart } from "@/hooks/use-cart"
import { formatKES } from "@/lib/utils"
import { createOrderAction } from "./actions"

export default function CheckoutPage() {
  const router = useRouter()
  const { items, totalPrice, clearCart } = useCart()
  const [isPending, startTransition] = useTransition()
  const [serverError, setServerError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [address, setAddress] = useState({
    label: "Home",
    street: "",
    city: "",
    county: "",
    is_default: true,
  })

  function updateAddress(field: keyof typeof address, value: string | boolean) {
    setAddress((prev) => ({ ...prev, [field]: value }))
    if (typeof value === "string") {
      setFieldErrors((prev) => ({ ...prev, [field]: "" }))
    }
  }

  function validate() {
    const errors: Record<string, string> = {}
    if (!address.street.trim()) errors.street = "Street address is required"
    if (!address.city.trim()) errors.city = "City is required"
    if (!address.county.trim()) errors.county = "County is required"
    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setServerError(null)

    startTransition(async () => {
      const result = await createOrderAction(items, address)
      if (result.success) {
        clearCart()
        router.push(`/checkout/pay/${result.orderId}`)
      } else {
        setServerError(result.error)
      }
    })
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <Package className="mx-auto h-12 w-12 text-muted-foreground/30 mb-4" />
        <h2 className="font-display text-xl font-bold text-harvest-bark">Your cart is empty</h2>
        <Button variant="harvest" className="mt-4" asChild>
          <a href="/catalog">Start shopping</a>
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl px-4 sm:px-6 py-8">
      <h1 className="font-display text-2xl font-bold text-harvest-bark mb-6">Checkout</h1>

      {serverError && (
        <div className="mb-5 rounded-lg bg-destructive/10 border border-destructive/20 px-4 py-3 text-sm text-destructive">
          {serverError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 md:grid-cols-5">
        {/* Address form — 3 cols */}
        <form onSubmit={handleSubmit} className="md:col-span-3 space-y-5">
          <div className="rounded-xl border border-border bg-white p-6">
            <div className="flex items-center gap-2 mb-5">
              <MapPin className="h-5 w-5 text-harvest-green" />
              <h2 className="font-semibold text-harvest-bark">Delivery Address</h2>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="label">Label</Label>
                <Input
                  id="label"
                  placeholder="e.g. Home, Office"
                  value={address.label}
                  onChange={(e) => updateAddress("label", e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="street">Street address</Label>
                <Input
                  id="street"
                  placeholder="e.g. 14 Waiyaki Way, Westlands"
                  value={address.street}
                  onChange={(e) => updateAddress("street", e.target.value)}
                  error={fieldErrors.street}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    placeholder="e.g. Nairobi"
                    value={address.city}
                    onChange={(e) => updateAddress("city", e.target.value)}
                    error={fieldErrors.city}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="county">County</Label>
                  <Input
                    id="county"
                    placeholder="e.g. Nairobi County"
                    value={address.county}
                    onChange={(e) => updateAddress("county", e.target.value)}
                    error={fieldErrors.county}
                  />
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={address.is_default}
                  onChange={(e) => updateAddress("is_default", e.target.checked)}
                  className="h-4 w-4 rounded border-border accent-harvest-green"
                />
                Save as default address
              </label>
            </div>
          </div>

          <Button
            type="submit"
            variant="harvest"
            size="xl"
            className="w-full gap-2"
            disabled={isPending}
          >
            {isPending ? "Placing order…" : <>Place Order <ArrowRight className="h-4 w-4" /></>}
          </Button>
        </form>

        {/* Order summary — 2 cols */}
        <div className="md:col-span-2 rounded-xl border border-border bg-white p-5 h-fit space-y-4">
          <h2 className="font-semibold text-harvest-bark">Order Summary</h2>
          <div className="space-y-2 text-sm">
            {items.map(({ product, quantity }) => (
              <div key={product.id} className="flex justify-between text-muted-foreground">
                <span className="line-clamp-1 max-w-[130px]">{product.name} ×{quantity}</span>
                <span className="font-medium text-foreground">{formatKES(product.price * quantity)}</span>
              </div>
            ))}
          </div>
          <div className="border-t border-border pt-3 flex justify-between font-bold">
            <span>Total</span>
            <span className="text-harvest-bark">{formatKES(totalPrice)}</span>
          </div>
          <p className="text-xs text-muted-foreground">🔒 Payment via M-Pesa on the next step</p>
        </div>
      </div>
    </div>
  )
}
